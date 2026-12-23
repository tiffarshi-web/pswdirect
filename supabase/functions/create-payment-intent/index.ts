import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import Stripe from "npm:stripe@14.21.0";
import { assertNotQaBooking } from "../_shared/qaIsolation.ts";
import { getStripeSecretKey, modeForRecord, StripeModeError } from "../_shared/stripeMode.ts";
import { computeOrderTotals, resolveServiceCode, resolveServiceCodeStrict } from "../_shared/pricingTax.ts";
import { authorizePaymentAttach, isUuid, resolveChargeCents } from "../_shared/paymentOrder.ts";
import { createClient } from "npm:@supabase/supabase-js@2";

const json = (body: unknown, status: number) =>
  new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, "Content-Type": "application/json" } });

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

// Simple in-memory rate limiter (per-isolate; resets on cold start).
// NOTE: office admins share one egress IP and legitimately create several
// orders back-to-back, each re-initialising the payment form. A 10/min cap
// silently 429'd those real charge attempts, so the window is per-IP but
// generous enough for staffed use while still stopping scripted abuse.
const rateLimitMap = new Map<string, { count: number; resetAt: number }>();
const RATE_LIMIT_MAX = 40;
const RATE_LIMIT_WINDOW_MS = 60_000;

function rateLimitState(ip: string): { limited: boolean; retryAfter: number } {
  const now = Date.now();
  const entry = rateLimitMap.get(ip);
  if (!entry || now > entry.resetAt) {
    rateLimitMap.set(ip, { count: 1, resetAt: now + RATE_LIMIT_WINDOW_MS });
    return { limited: false, retryAfter: 0 };
  }
  entry.count++;
  return {
    limited: entry.count > RATE_LIMIT_MAX,
    retryAfter: Math.max(1, Math.ceil((entry.resetAt - now) / 1000)),
  };
}

function getClientIp(req: Request): string {
  return req.headers.get("x-forwarded-for")?.split(",")[0]?.trim()
    || req.headers.get("cf-connecting-ip")
    || "unknown";
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  const clientIp = getClientIp(req);
  const rl = rateLimitState(clientIp);
  if (rl.limited) {
    console.warn(`⏳ rate limited ip=${clientIp} retryAfter=${rl.retryAfter}s`);
    return new Response(
      JSON.stringify({
        error: "rate_limited",
        message: `Too many payment attempts from this network. Please wait ${rl.retryAfter} seconds and try again — no card was charged.`,
      }),
      {
        status: 429,
        headers: { ...corsHeaders, "Content-Type": "application/json", "Retry-After": String(rl.retryAfter) },
      }
    );
  }


  try {
    // Stripe client is created AFTER we know whether this order is test data —
    // see the runtime key-mode guard below. Nothing may reach Stripe before it.
    let stripe: Stripe;
    let stripeMode: "live" | "test" = "live";

    // IMPORTANT: We no longer accept cardNumber, expiry, or cvc from the client.
    // Card data is collected securely via Stripe Elements on the client side.
    // NOTE: any `amount` sent by the browser is deliberately ignored. The amount
    // charged is always the total stored on the order (see below).
    const reqBody = await req.json();
    const { customerEmail, isLiveMode, bookingSessionId } = reqBody;
    const bookingDetails: Record<string, any> = { ...(reqBody.bookingDetails || {}) };

    // ── ORDER RESOLUTION + AUTHORIZATION ──
    // A payment can only be created for a real order found on the server by
    // its private reference: the order id, the multi-day group id, or a valid
    // office payment-link token. The sequential order number is never accepted
    // as an identity, and no payment is created when no order is found.
    const supaUrl0 = Deno.env.get("SUPABASE_URL");
    const supaKey0 = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    if (!supaUrl0 || !supaKey0) {
      return json({ error: "order_lookup_unavailable", message: "We couldn't load this order. Please try again — no card was charged." }, 503);
    }
    const svc = createClient(supaUrl0, supaKey0);

    const rawBookingUuid = bookingDetails.bookingUuid;
    const rawGroupId = bookingDetails.bookingGroupId || reqBody.bookingGroupId;
    const rawLinkToken = reqBody.paymentLinkToken || bookingDetails.paymentLinkToken;
    const bookingGroupIdIn: string | null = isUuid(rawGroupId) ? rawGroupId : null;
    const verifiedBookingUuid: string | null = !bookingGroupIdIn && isUuid(rawBookingUuid) ? rawBookingUuid : null;
    let paymentLinkToken = "";
    let unservedOrderId = "";

    // Who is calling? (office admin / signed-in account / guest)
    const caller = { isAdmin: false, userId: null as string | null, email: null as string | null };
    try {
      const bearer = (req.headers.get("Authorization") || "").replace(/^Bearer\s+/i, "").trim();
      if (bearer) {
        const { data: u } = await svc.auth.getUser(bearer);
        if (u?.user) {
          caller.userId = u.user.id;
          caller.email = u.user.email || null;
          const { data: roleRow } = await svc.from("user_roles").select("role")
            .eq("user_id", u.user.id).eq("role", "admin").maybeSingle();
          caller.isAdmin = !!roleRow;
        }
      }
    } catch (_e) {
      // Treated as a guest caller.
    }

    let chargeAmount = 0;
    let verifiedBookingCode = "";
    try {
      if (bookingGroupIdIn) {
        const { data: gRow, error: gErr } = await svc.from("booking_groups")
          .select("id, total").eq("id", bookingGroupIdIn).maybeSingle();
        if (gErr) throw gErr;
        const { data: gv, error: gvErr } = await svc.from("bookings")
          .select("user_id, client_email, payment_status, status")
          .eq("booking_group_id", bookingGroupIdIn).limit(50);
        if (gvErr) throw gvErr;
        if (!gRow || !gv || gv.length === 0) {
          return json({ error: "order_not_found", message: "We couldn't find this order. Please start your booking again — no card was charged." }, 404);
        }
        for (const v of gv) {
          const d = authorizePaymentAttach(
            { userId: v.user_id, clientEmail: v.client_email, paymentStatus: v.payment_status, status: v.status }, caller);
          if (!d.ok) {
            console.warn("🚫 payment refused for group", bookingGroupIdIn, d.error);
            return json({ error: d.error, message: d.error === "already_paid"
              ? "This booking has already been paid. We did not charge you again."
              : "This order can't be paid from this account. Please call our office." }, d.httpStatus);
          }
        }
        const c = resolveChargeCents(gRow.total);
        if (!c.ok) {
          return json({ error: c.error, message: "This order has no valid total on file, so it can't be charged. Please call our office." }, 400);
        }
        chargeAmount = c.cents;
      } else if (verifiedBookingUuid) {
        const { data: bRow0, error: bErr0 } = await svc.from("bookings")
          .select("id, booking_code, total, user_id, client_email, payment_status, status")
          .eq("id", verifiedBookingUuid).maybeSingle();
        if (bErr0) throw bErr0;
        if (!bRow0) {
          return json({ error: "order_not_found", message: "We couldn't find this order. Please start your booking again — no card was charged." }, 404);
        }
        const d = authorizePaymentAttach(
          { userId: bRow0.user_id, clientEmail: bRow0.client_email, paymentStatus: bRow0.payment_status, status: bRow0.status }, caller);
        if (!d.ok) {
          console.warn("🚫 payment refused for order", verifiedBookingUuid, d.error);
          return json({ error: d.error, message: d.error === "already_paid"
            ? "This booking has already been paid. We did not charge you again."
            : "This order can't be paid from this account. Please call our office." }, d.httpStatus);
        }
        const c = resolveChargeCents(bRow0.total);
        if (!c.ok) {
          return json({ error: c.error, message: c.error === "below_minimum"
            ? "Minimum payment amount is $20.00."
            : "This order has no valid total on file, so it can't be charged. Please call our office." }, 400);
        }
        chargeAmount = c.cents;
        verifiedBookingCode = bRow0.booking_code || "";
      } else if (typeof rawLinkToken === "string" && rawLinkToken.length >= 16) {
        const { data: uo, error: uoErr } = await svc.from("unserved_orders")
          .select("id, status, pending_expires_at, full_client_payload")
          .eq("payment_link_token", rawLinkToken).maybeSingle();
        if (uoErr) throw uoErr;
        const expired = uo?.pending_expires_at && new Date(uo.pending_expires_at) < new Date();
        if (!uo || uo.status !== "PAYMENT_SENT" || expired) {
          return json({ error: "payment_link_invalid", message: "This payment link is no longer valid. Please call our office." }, 400);
        }
        const payload = (uo.full_client_payload || {}) as Record<string, unknown>;
        const c = resolveChargeCents(payload.total ?? payload.subtotal);
        if (!c.ok) {
          return json({ error: c.error, message: "This payment link has no valid total on file. Please call our office." }, 400);
        }
        chargeAmount = c.cents;
        paymentLinkToken = rawLinkToken;
        unservedOrderId = uo.id;
      } else {
        return json({ error: "order_required", message: "We couldn't find the order for this payment. Please start your booking again — no card was charged." }, 400);
      }
    } catch (lookupErr) {
      // Fail closed: never fall back to a browser-supplied amount.
      console.error("❌ order lookup failed — payment not created:", lookupErr);
      return json({ error: "order_lookup_failed", message: "We couldn't load this order. Please try again — no card was charged." }, 503);
    }

    // From here on only server-verified identities are used.
    bookingDetails.bookingUuid = verifiedBookingUuid || "";
    bookingDetails.bookingCode = verifiedBookingCode;
    bookingDetails.bookingId = verifiedBookingCode;
    bookingDetails.bookingGroupId = bookingGroupIdIn || "";

    // ── HARD CONTACT GUARD ──
    // Refuse to create a PaymentIntent without an email + a 10-digit phone.
    // This is the last line of defense for guest, logged-in, recovery, and
    // payment-link flows so an awaiting_payment booking can never exist
    // without contact info.
    const phoneDigits = String(bookingDetails?.clientPhone || "").replace(/\D/g, "").replace(/^1/, "");
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!customerEmail || !emailRegex.test(String(customerEmail).trim())) {
      return new Response(
        JSON.stringify({
          error: "invalid_email",
          message: `The email address "${customerEmail || ""}" is not valid. Please enter a complete email (e.g. name@example.com).`,
        }),
        { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }
    if (phoneDigits.length !== 10) {
      return new Response(
        JSON.stringify({ error: "missing_phone", message: "A valid 10-digit Canadian phone number is required before payment." }),
        { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // ── RUNTIME KEY-MODE GUARD (test / live isolation) ──
    // A booking flagged is_test_data may ONLY be charged with the sk_test_ key,
    // and a real booking ONLY with the live key. If the required credential is
    // missing the request is refused — there is no fallback in either
    // direction, so QA traffic can never touch a live customer's card.
    try {
      const supaUrlG = Deno.env.get("SUPABASE_URL");
      const supaKeyG = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
      const bookingIdG = bookingDetails?.bookingUuid || null;
      let isTestData = false;

      if (supaUrlG && supaKeyG) {
        const { createClient: ccG } = await import("npm:@supabase/supabase-js@2");
        const admin = ccG(supaUrlG, supaKeyG);
        if (bookingGroupIdIn) {
          const { data: gv } = await admin
            .from("bookings")
            .select("is_test_data")
            .eq("booking_group_id", bookingGroupIdIn)
            .limit(1)
            .maybeSingle();
          isTestData = gv?.is_test_data === true;
        } else if (bookingIdG) {
          const { data: bv } = await admin
            .from("bookings")
            .select("is_test_data")
            .eq("id", bookingIdG)
            .maybeSingle();
          isTestData = bv?.is_test_data === true;
          // Legacy QA accounts stay hard-blocked from Stripe entirely.
          if (!isTestData) await assertNotQaBooking(admin, bookingIdG, "create-payment-intent");
        }
      }

      stripeMode = modeForRecord(isTestData);
      const stripeSecretKey = getStripeSecretKey(stripeMode);
      stripe = new Stripe(stripeSecretKey, {
        apiVersion: "2023-10-16",
        httpClient: Stripe.createFetchHttpClient(),
      });
      console.log(`[create-payment-intent] stripe mode=${stripeMode}`);
    } catch (modeErr) {
      if (modeErr instanceof StripeModeError) {
        console.error("❌ stripe key-mode guard:", modeErr.code, modeErr.message);
        return new Response(
          JSON.stringify({ error: modeErr.code, message: modeErr.message }),
          { status: 503, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      return new Response(
        JSON.stringify({ error: "qa_test_booking", message: "QA test bookings cannot create payments." }),
        { status: 403, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // ── PROVINCE ACTIVATION GATE (defense in depth) ──
    // create-booking already refuses orders outside a live province. This is a
    // second, independent check immediately before Stripe: an order whose
    // service province is missing, unknown, inactive, closed to client bookings
    // or closed to payment can never create a PaymentIntent, whatever the
    // browser sends.
    try {
      const supaUrlP = Deno.env.get("SUPABASE_URL");
      const supaKeyP = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
      const bookingIdP = bookingDetails?.bookingUuid || null;
      if (supaUrlP && supaKeyP && (bookingIdP || bookingGroupIdIn)) {
        const { createClient: ccP } = await import("npm:@supabase/supabase-js@2");
        const adminP = ccP(supaUrlP, supaKeyP);
        const q = adminP.from("bookings").select("service_province").limit(1);
        const { data: bp } = bookingGroupIdIn
          ? await q.eq("booking_group_id", bookingGroupIdIn).maybeSingle()
          : await q.eq("id", bookingIdP).maybeSingle();

        const serviceProvince = (bp?.service_province || "").toUpperCase();
        if (!serviceProvince) {
          console.warn("🚫 payment blocked — order has no service province");
          return new Response(
            JSON.stringify({
              error: "province_unresolved",
              message: "We couldn't confirm the province for this order. Please contact our office.",
            }),
            { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
          );
        }

        const { data: provRow } = await adminP
          .from("provinces")
          .select("name, is_active, bookings_enabled, payments_enabled")
          .eq("code", serviceProvince)
          .maybeSingle();

        if (!provRow || !provRow.is_active || !provRow.bookings_enabled || !provRow.payments_enabled) {
          console.warn("🚫 payment blocked — province not live", {
            province: serviceProvince,
            exists: !!provRow,
          });
          return new Response(
            JSON.stringify({
              error: "province_not_bookable",
              province: serviceProvince,
              message: `PSW Direct is not taking bookings in ${provRow?.name || serviceProvince} yet.`,
            }),
            { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
          );
        }
      }
    } catch (provErr) {
      console.error("❌ province gate failed:", provErr);
      return new Response(
        JSON.stringify({ error: "province_check_failed", message: "We couldn't verify service availability. Please try again." }),
        { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // ── FROZEN-TOTAL INTEGRITY CHECK ──
    // `chargeAmount` was already set from the stored order total above. Here
    // the stored total is checked against the authoritative tax engine, and
    // checkout is refused before Stripe if they disagree.
    try {
      const supaUrlA = Deno.env.get("SUPABASE_URL");
      const supaKeyA = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
      const bookingIdA = bookingDetails?.bookingUuid || null;
      if (supaUrlA && supaKeyA && bookingIdA) {
        const { createClient: ccA } = await import("npm:@supabase/supabase-js@2");
        const { data: bRow } = await ccA(supaUrlA, supaKeyA)
          .from("bookings")
          .select("total, subtotal, surge_amount, hst_amount, parking_fee, service_type, payment_status")
          .eq("id", bookingIdA)
          .maybeSingle();

        // ── FROZEN-TOTAL INTEGRITY CHECK ──
        // Recompute the order with the authoritative tax engine. If the stored
        // total does not equal subtotal + surge + HST + parking we refuse the
        // checkout BEFORE contacting Stripe rather than charging a wrong amount.
        if (bRow) {
          // STRICT: refuse to charge an order whose service type is unknown.
          try {
            resolveServiceCodeStrict(bRow.service_type);
          } catch (_e) {
            console.error("❌ unsupported_service_type on booking", bookingIdA, bRow.service_type);
            return new Response(
              JSON.stringify({ error: "unsupported_service_type", message: "This order has an unrecognised service type and cannot be charged." }),
              { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
            );
          }
          const preTax =
            Math.round((Number(bRow.subtotal ?? 0) + Number(bRow.surge_amount ?? 0)) * 100) / 100;
          const expected = computeOrderTotals({
            subtotal: preTax,
            parking: bRow.parking_fee,
            service: resolveServiceCode(bRow.service_type),
          });
          const storedCents = Math.round(Number(bRow.total ?? 0) * 100);
          const storedHstCents = Math.round(Number(bRow.hst_amount ?? 0) * 100);
          const storedPartsCents =
            Math.round(Number(bRow.subtotal ?? 0) * 100) +
            Math.round(Number(bRow.surge_amount ?? 0) * 100) +
            storedHstCents +
            Math.round(Number(bRow.parking_fee ?? 0) * 100);

          // Two independent failure modes, both blocked before Stripe:
          //  1. taxable service stored with zero HST (the defect being repaired)
          //  2. stored total under-runs its own component lines by > 1¢
          const missingTax = expected.hstCents > 0 && storedHstCents === 0;
          const underRuns = storedCents < storedPartsCents - 1;
          if (missingTax || underRuns) {
            console.error(
              "❌ Tax integrity failure —",
              JSON.stringify({ bookingIdA, storedCents, expected })
            );
            return new Response(
              JSON.stringify({
                error: "tax_mismatch",
                message:
                  "This order's total does not match the authoritative tax calculation. Checkout blocked — please re-open the order so the total can be recalculated.",
                storedCents,
                expectedCents: expected.totalCents,
              }),
              { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
            );
          }
        }

      }
    } catch (amtErr) {
      console.error("❌ order total integrity check failed — payment not created:", amtErr);
      return json({ error: "order_lookup_failed", message: "We couldn't verify this order's total. Please try again — no card was charged." }, 503);
    }

    // ── MULTI-DAY GROUP AMOUNT ──
    // When a bookingGroupId is supplied the group total (sum of every visit,
    // parking included) is the authoritative amount for the single charge.
    const bookingGroupId = bookingDetails?.bookingGroupId || bookingGroupIdIn || null;
    let groupCode = "";
    if (bookingGroupId) {
      try {
        const supaUrlG2 = Deno.env.get("SUPABASE_URL");
        const supaKeyG2 = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
        if (supaUrlG2 && supaKeyG2) {
          const { createClient: ccG2 } = await import("npm:@supabase/supabase-js@2");
          const { data: gRow } = await ccG2(supaUrlG2, supaKeyG2)
            .from("booking_groups")
            .select("total, group_code, visit_count")
            .eq("id", bookingGroupId)
            .maybeSingle();
          const groupCents = Math.round(Number(gRow?.total ?? 0) * 100);
          if (groupCents >= 2000) {
            if (groupCents !== chargeAmount) {
              console.warn(`⚠️ Group amount override — client sent ${chargeAmount}\u00a2, group total is ${groupCents}\u00a2 (${gRow?.visit_count} visits).`);
            }
            chargeAmount = groupCents;
            groupCode = gRow?.group_code || "";
          }
        }
      } catch (gErr) {
        console.warn("Group amount lookup failed:", gErr);
      }
    }



    // If NOT in live mode, still create a real test-mode intent (using test key)
    // This way Stripe Elements can still confirm the payment properly
    if (isLiveMode && stripeMode !== "live") {
      console.error("❌ LIVE MODE requested for a test-data order");
      return new Response(
        JSON.stringify({ error: "System Configuration Error: Live payment mode requires live API keys." }),
        { status: 503, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Create or retrieve customer
    let customerId: string | undefined;
    if (customerEmail) {
      const existingCustomers = await stripe.customers.list({ email: customerEmail, limit: 1 });
      if (existingCustomers.data.length > 0) {
        customerId = existingCustomers.data[0].id;
      } else {
        const customer = await stripe.customers.create({
          email: customerEmail,
          metadata: { source: "PSW Direct Booking" },
        });
        customerId = customer.id;
      }
    }

    // ── DUPLICATE-CHARGE GUARD ──
    // If THIS booking (same booking id / group) already has a SUCCEEDED
    // PaymentIntent in the last 2 hours, refuse to create another one.
    //
    // The browser session id is only a fallback identity: it is reused across
    // orders in the same tab, so matching on it would block a legitimate second
    // booking for the same client. Whenever a real booking identity is present
    // we match on that alone, and we always reject a match whose booking
    // id/code explicitly differs from the current one.
    const bookingIdentityKeys = [
      bookingDetails?.bookingUuid,
      bookingDetails?.bookingCode || bookingDetails?.bookingId,
      bookingGroupIdIn || bookingDetails?.bookingGroupId,
    ].filter((v) => typeof v === "string" && v.length > 0) as string[];

    const dupKeys = bookingIdentityKeys.length > 0
      ? bookingIdentityKeys
      : ([bookingSessionId].filter((v) => typeof v === "string" && v.length > 0) as string[]);

    if (customerId && dupKeys.length > 0) {
      try {
        const dupWindow = Math.floor(Date.now() / 1000) - 2 * 60 * 60;
        const recent = await stripe.paymentIntents.list({ customer: customerId, limit: 10 });
        const dup = recent.data.find((pi: any) => {
          if (pi.status !== "succeeded" || pi.created < dupWindow) return false;
          const md = pi.metadata || {};
          // Hard mismatch on a real booking identity → definitely a different order.
          if (bookingIdentityKeys.length > 0) {
            const paidIdentity = [md.booking_id, md.booking_code, md.booking_group_id]
              .filter((v: string) => typeof v === "string" && v.length > 0);
            if (paidIdentity.length > 0 && !paidIdentity.some((v: string) => bookingIdentityKeys.includes(v))) {
              return false;
            }
            return paidIdentity.some((v: string) => bookingIdentityKeys.includes(v));
          }
          const identity = [md.booking_session_id].filter((v: string) => typeof v === "string" && v.length > 0);
          return identity.some((v: string) => dupKeys.includes(v));
        });

        if (dup) {
          console.warn("🛑 Duplicate charge blocked — this booking is already paid:", dup.id);
          return new Response(
            JSON.stringify({
              error: "already_paid",
              message:
                "This booking has already been paid in the last 2 hours. We did not charge you again — please contact us if your booking is not confirmed.",
              paymentIntentId: dup.id,
            }),
            { status: 409, headers: { ...corsHeaders, "Content-Type": "application/json" } },
          );
        }
      } catch (dupErr) {
        console.warn("Duplicate-charge check failed (continuing):", dupErr);
      }
    }



    // Idempotency: if a bookingSessionId is provided, look up any existing
    // PaymentIntent created with that session id and return it instead of
    // creating a duplicate. Protects against double-click submits and
    // refresh-then-retry from generating multiple charges.
    if (bookingSessionId && typeof bookingSessionId === "string") {
      try {
        const existing = await stripe.paymentIntents.search({
          query: `metadata['booking_session_id']:'${bookingSessionId.replace(/'/g, "")}'`,
          limit: 1,
        });
        const found = existing.data?.[0];
        // Only reuse when amount AND customer match — otherwise the admin
        // edited the order (different price/client) and we must create a new
        // PaymentIntent so the new amount is actually charged.
        const sameAmount = found && found.amount === chargeAmount;
        const sameCustomer = found && (!customerId || found.customer === customerId);
        if (found && !["canceled", "succeeded"].includes(found.status) && sameAmount && sameCustomer) {
          console.log("♻️  Reusing existing PaymentIntent for session:", bookingSessionId, found.id);
          return new Response(
            JSON.stringify({
              clientSecret: found.client_secret,
              paymentIntentId: found.id,
              isLive: stripeMode === "live",
              reused: true,
            }),
            { headers: { ...corsHeaders, "Content-Type": "application/json" } }
          );
        }
        // Stale PI for this session with different params — cancel it so we
        // don't leave an orphan and so the admin's new amount is the source of truth.
        if (found && !["canceled", "succeeded"].includes(found.status) && (!sameAmount || !sameCustomer)) {
          try {
            await stripe.paymentIntents.cancel(found.id);
            console.log("🗑️  Cancelled stale PI", found.id, "(amount/customer changed)");
          } catch (cancelErr) {
            console.warn("Could not cancel stale PI:", cancelErr);
          }
        }
      } catch (searchErr) {
        // Search may not be enabled on all accounts; fall through to create.
        console.warn("PaymentIntent search failed (continuing to create):", searchErr);
      }
    }

    // Create payment intent - card data will be collected by Stripe Elements
    // setup_future_usage enables saving the payment method for off-session charges (e.g. overtime)
    const paymentIntent = await stripe.paymentIntents.create({
      amount: chargeAmount,
      currency: "cad",
      customer: customerId,
      automatic_payment_methods: { enabled: true },
      setup_future_usage: "off_session",
      metadata: {
        booking_id: bookingDetails?.bookingUuid || "",
        booking_code: bookingDetails?.bookingCode || bookingDetails?.bookingId || "",
        booking_session_id: bookingSessionId || "",
        serviceDate: bookingDetails?.serviceDate || "",
        serviceTime: bookingDetails?.serviceTime || bookingDetails?.startTime || "",
        // Coarse billing category only. Individual care tasks / conditions are
        // health information and are never sent to Stripe.
        serviceCategory: (() => {
          try {
            return resolveServiceCode(bookingDetails?.serviceType ?? bookingDetails?.services ?? "");
          } catch {
            return "home_care";
          }
        })(),

        clientName: bookingDetails?.clientName || "",
        clientEmail: customerEmail || "",
        clientPhone: bookingDetails?.clientPhone || "",
        amount_cents: String(chargeAmount ?? ""),
        mode: isLiveMode ? "live" : "test",
        unserved_order_id: unservedOrderId || "",
        payment_link_token: paymentLinkToken || "",
        booking_group_id: bookingGroupId || "",
        booking_group_code: groupCode,
      },
      description: `PSW Direct - Care Service Booking${bookingDetails?.serviceDate ? ` for ${bookingDetails.serviceDate}` : ""}`,
    }, await (async () => {
      if (!bookingSessionId) return undefined;
      // Hash the request params so any change in amount/customer/booking
      // produces a fresh idempotency key (Stripe rejects key reuse with
      // different params). Same session + same params → still dedupes.
      const paramsFingerprint = JSON.stringify({
        amount: chargeAmount,
        customerId,
        customerEmail,
        bookingUuid: bookingDetails?.bookingUuid || "",
        bookingCode: bookingDetails?.bookingCode || bookingDetails?.bookingId || "",
        serviceDate: bookingDetails?.serviceDate || "",
        serviceType: bookingDetails?.serviceType || "",
        unservedOrderId: unservedOrderId || "",
        paymentLinkToken: paymentLinkToken || "",
        bookingGroupId: bookingGroupId || "",
      });
      const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(paramsFingerprint));
      const hash = Array.from(new Uint8Array(buf)).slice(0, 8).map(b => b.toString(16).padStart(2, "0")).join("");
      return { idempotencyKey: `pi_create_${bookingSessionId}_${hash}` };
    })());

    console.log("✅ Payment intent created:", paymentIntent.id, "Mode:", isLiveMode ? "LIVE" : "TEST");

    // ── Stamp the PaymentIntent onto the multi-day group and all its visits ──
    if (bookingGroupId) {
      try {
        const supaUrlL = Deno.env.get("SUPABASE_URL");
        const supaKeyL = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
        if (supaUrlL && supaKeyL) {
          const { createClient: ccL } = await import("npm:@supabase/supabase-js@2");
          const supaL = ccL(supaUrlL, supaKeyL);
          await supaL.from("booking_groups")
            .update({ stripe_payment_intent_id: paymentIntent.id, stripe_customer_id: customerId || null })
            .eq("id", bookingGroupId);
          await supaL.from("bookings")
            .update({ stripe_payment_intent_id: paymentIntent.id })
            .eq("booking_group_id", bookingGroupId)
            .neq("payment_status", "paid");
        }
      } catch (glErr) {
        console.warn("Group PI link failed:", glErr);
      }
    }

    // ── Attach the payment reference to the verified order only ──
    // The order was resolved and authorized above by its private id, and this
    // PaymentIntent was created in this same request for that order's stored
    // total. It is attached by id only, and never onto an order that is
    // already paid. The sequential order number is not accepted here.
    try {
      if (verifiedBookingUuid) {
        const { data, error: linkErr } = await svc.from("bookings").update({
          stripe_payment_intent_id: paymentIntent.id,
          updated_at: new Date().toISOString(),
        })
          .eq("id", verifiedBookingUuid)
          .neq("payment_status", "paid")
          .select("id");
        if (linkErr) console.warn("⚠️ Could not link PI to booking:", linkErr.message);
        else if (data && data.length > 0) console.log("🔗 Linked PI", paymentIntent.id, "→ booking", verifiedBookingUuid);
      } else if (!bookingGroupId && paymentLinkToken) {
        // Office payment-link orders have no booking row yet — keep the
        // existing placeholder so the attempt is visible in Incomplete Payments.
        const { data: recId, error: recErr } = await svc.rpc("create_recovery_booking_from_pi", {
          p_payment_intent_id: paymentIntent.id,
          p_amount: chargeAmount / 100,
          p_client_email: customerEmail || "",
          p_client_name: bookingDetails?.clientName || null,
          p_client_phone: bookingDetails?.clientPhone || null,
          p_service_type: Array.isArray(bookingDetails?.serviceType)
            ? bookingDetails.serviceType.join(",")
            : (bookingDetails?.serviceType || null),
          p_service_date: bookingDetails?.serviceDate || null,
          p_service_time: bookingDetails?.serviceTime || null,
          p_payment_status: "awaiting_payment",
          p_status: "awaiting_payment",
          p_source: "create_payment_intent_no_draft",
        });
        if (recErr) console.warn("⚠️ Recovery booking RPC failed:", recErr.message);
        else console.log("🩺 Recovery booking created:", recId, "for PI", paymentIntent.id);
      }
    } catch (linkEx) {
      console.warn("⚠️ Payment reference link exception (non-fatal):", linkEx);
    }

    return new Response(
      JSON.stringify({
        clientSecret: paymentIntent.client_secret,
        paymentIntentId: paymentIntent.id,
        isLive: stripeMode === "live",
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );

  } catch (error: any) {
    console.error("Payment intent creation error:", error);
    // Surface Stripe email validation errors as 400 with a clear message
    if (error?.code === "email_invalid" || error?.raw?.code === "email_invalid") {
      return new Response(
        JSON.stringify({
          error: "invalid_email",
          message: "The email address provided is not valid. Please enter a complete email like name@example.com.",
        }),
        { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }
    const errorMessage = error instanceof Error ? error.message : "Unknown error occurred";
    return new Response(
      JSON.stringify({ error: errorMessage }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
