import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "npm:@supabase/supabase-js@2";
import { sendProgressierPush } from "../_shared/progressierPush.ts";
import { sendNativePush } from "../_shared/fcmPush.ts";
import { resilientGeocode, isGeocodeSuccess, extractCity } from "../_shared/resilientGeocode.ts";
import { getQaBookingInfo, resolveQaRecipient, qaSafeContent } from "../_shared/qaIsolation.ts";
import { isPaymentCleared } from "../_shared/paymentSafety.ts";
import { startLocation } from "../_shared/startLocation.ts";
import { readServiceRadiusKm } from "../_shared/serviceRadius.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const SITE_URL = "https://pswdirect.ca";

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const progressierApiKey = Deno.env.get("PROGRESSIER_API_KEY");
    const resendApiKey = Deno.env.get("RESEND_API_KEY");
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const anonKey = Deno.env.get("SUPABASE_ANON_KEY")!;
    const supabase = createClient(supabaseUrl, serviceRoleKey);

    // ── AUTH: accept either (a) the service-role key (internal edge-function calls)
    //    or (b) a valid JWT belonging to an admin user. Reject everything else. ──
    const authHeader = req.headers.get("Authorization") || "";
    const bearer = authHeader.startsWith("Bearer ") ? authHeader.slice(7) : "";
    let authorized = false;

    // (c) database-originated call carrying a single-use internal handshake token
    const internalToken = req.headers.get("x-internal-invoke-token") || "";
    if (internalToken) {
      try {
        const { data: tokenRow } = await supabase
          .from("internal_invoke_tokens")
          .select("token, function_name, created_at, used_at")
          .eq("token", internalToken)
          .maybeSingle();
        const fresh =
          tokenRow &&
          !tokenRow.used_at &&
          tokenRow.function_name === "notify-psws" &&
          Date.now() - new Date(tokenRow.created_at).getTime() < 10 * 60 * 1000;
        if (fresh) {
          await supabase
            .from("internal_invoke_tokens")
            .update({ used_at: new Date().toISOString() })
            .eq("token", internalToken);
          authorized = true;
        }
      } catch (e) {
        console.warn("notify-psws internal token check failed:", e);
      }
    }

    if (!authorized && bearer && bearer === serviceRoleKey) {
      authorized = true;
    } else if (bearer) {
      try {
        const authClient = createClient(supabaseUrl, anonKey, {
          global: { headers: { Authorization: `Bearer ${bearer}` } },
        });
        const { data: userResp } = await authClient.auth.getUser(bearer);
        if (userResp?.user) {
          const { data: roleRow } = await authClient
            .from("user_roles")
            .select("role")
            .eq("user_id", userResp.user.id)
            .eq("role", "admin")
            .maybeSingle();
          if (roleRow) authorized = true;
        }
      } catch (e) {
        console.warn("notify-psws auth check failed:", e);
      }
    }
    if (!authorized) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const body = await req.json();

    // ── Push-only mode: send a targeted push notification and return ──
    if (body._push_only && body._target_emails && body._push_title) {
      let pushSummary = { attempted: 0, succeeded: 0, failed: 0 };
      if (progressierApiKey) {
        const result = await sendProgressierPush(
          body._target_emails,
          {
            title: body._push_title,
            body: body._push_body || "",
            url: body._push_url || "/psw",
          },
          {
            apiKey: progressierApiKey,
            supabase,
            logContext: { source: "notify-psws:_push_only" },
          },
        );
        pushSummary = { attempted: result.attempted, succeeded: result.succeeded, failed: result.failed };
        console.log(`📱 [push-only] Progressier fan-out:`, pushSummary);
      } else {
        console.warn("Push-only requested but PROGRESSIER_API_KEY is not configured.");
      }
      // Worker app (native) devices — independent of the browser push channel.
      const nativeOnly = await sendNativePush(
        supabase,
        body._target_emails,
        {
          title: body._push_title,
          body: body._push_body || "",
          url: body._push_url || "/psw",
        },
        "notify-psws:_push_only",
      );
      pushSummary = {
        attempted: pushSummary.attempted + nativeOnly.attempted,
        succeeded: pushSummary.succeeded + nativeOnly.succeeded,
        failed: pushSummary.failed + nativeOnly.failed,
      };
      return new Response(
        JSON.stringify({ sent: pushSummary.succeeded > 0, mode: "push_only", ...pushSummary }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const {
      booking_id,
      booking_code: bookingCodeRaw,
      service_type,
      scheduled_date,
      start_time,
      end_time,
      hours,
      is_asap,
      patient_lat,
      patient_lng,
      preferred_gender,
      preferred_languages,
      is_transport_booking,
    } = body;
    // Replaced below by the pick-up address for transport orders.
    let { city, patient_postal_code, patient_address } = body;

    // ── Resolve booking_code from booking_id when not supplied ──
    // Prevents broken deep links like /psw/jobs/undefined on admin-triggered pings.
    let booking_code: string | undefined = bookingCodeRaw;
    if (booking_id) {
      const { data: bRow, error: bErr } = await supabase
        .from("bookings")
        .select("booking_code, payment_status, stripe_payment_intent_id, is_transport_booking, pickup_address, pickup_postal_code")
        .eq("id", booking_id)
        .maybeSingle();
      if (bErr) console.warn("⚠️ booking lookup failed:", bErr.message);
      const start = bRow ? startLocation(bRow) : null;
      if (start?.isPickup) {
        patient_address = start.address || null;
        patient_postal_code = start.postalCode;
        city = extractCity(start.address, null) || "";
      }
      if (!booking_code) {
        booking_code = bRow?.booking_code || undefined;
        if (booking_code) console.log(`🔗 Resolved booking_code=${booking_code} from booking_id=${booking_id}`);
      }
      // ── Payment safety: never broadcast an order that is not paid ──
      // (office invoice orders with no card payment attached are allowed).
      if (bRow && !isPaymentCleared(bRow.payment_status, bRow.stripe_payment_intent_id)) {
        console.warn(`⛔ [${booking_code}] not broadcast — payment not cleared (${bRow.payment_status})`);
        return new Response(
          JSON.stringify({ sent: false, blocked: true, reason: "PAYMENT_NOT_CLEARED", targeted_count: 0 }),
          { headers: { ...corsHeaders, "Content-Type": "application/json" } },
        );
      }
    }

    // ── Idempotency: reject if dispatch already exists for this booking ──
    // `force_rebroadcast` lets an admin intentionally re-ping an unassigned order.
    const forceRebroadcast = body.force_rebroadcast === true;
    if (booking_code && !forceRebroadcast) {
      try {
        const { data: existingDispatch } = await supabase
          .from("dispatch_logs")
          .select("id")
          .eq("booking_code", booking_code)
          .limit(1);
        if (existingDispatch && existingDispatch.length > 0) {
          console.log(`⏭️ [${booking_code}] Dispatch already exists — skipping duplicate notify-psws call`);
          return new Response(
            JSON.stringify({ sent: false, booking_code, reason: "ALREADY_DISPATCHED", targeted_count: 0 }),
            { headers: { ...corsHeaders, "Content-Type": "application/json" } }
          );
        }
      } catch (e) {
        console.warn(`⚠️ [${booking_code}] Dispatch dedup check failed, proceeding:`, e);
      }
    }

    // ── Declare matchLog EARLY so it's available in all code paths ──
    const matchLog: Record<string, any> = {
      booking_code,
      booking_id: booking_id || null,
      geocoded: false,
      radius_km: 0,
      timestamp: new Date().toISOString(),
    };

    // ══════════════════════════════════════════════════════════════
    // QA ISOLATION BRANCH — must run BEFORE any geocoding/fan-out.
    // A test booking never uses the radius fan-out, never touches
    // unserved_orders, never alerts admins, and reaches exactly one
    // allow-listed QA PSW (or nobody at all).
    // ══════════════════════════════════════════════════════════════
    const qaInfo = await getQaBookingInfo(supabase, booking_id);
    if (qaInfo.isTest) {
      const recipient = await resolveQaRecipient(supabase, qaInfo.targetPswId, `notify-psws:${booking_code}`);
      if (!recipient) {
        try {
          await supabase.from("dispatch_logs").insert({
            booking_id: booking_id || null,
            booking_code: booking_code || "unknown",
            matched_psw_ids: [],
            matched_psw_emails: [],
            channels_sent: [],
            notes: "QA_ISOLATION_BLOCKED — test booking recipient not allow-listed (fail-closed).",
          });
        } catch (_e) { /* non-fatal */ }
        return new Response(
          JSON.stringify({ sent: false, qa_test: true, blocked: true, reason: "QA_RECIPIENT_NOT_ALLOWLISTED", targeted_count: 0 }),
          { headers: { ...corsHeaders, "Content-Type": "application/json" } },
        );
      }

      const qa = qaSafeContent(booking_code);
      let qaPush = { attempted: 0, succeeded: 0, failed: 0 };
      if (progressierApiKey) {
        const r = await sendProgressierPush(
          [recipient.email],
          { title: qa.title, body: qa.body, url: `/psw/jobs/${booking_code}` },
          { apiKey: progressierApiKey, supabase, logContext: { source: "notify-psws:qa_test" } },
        );
        qaPush = { attempted: r.attempted, succeeded: r.succeeded, failed: r.failed };
      }
      const qaNative = await sendNativePush(
        supabase,
        [recipient.email],
        { title: qa.title, body: qa.body, url: `/psw/jobs/${booking_code}` },
        "notify-psws:qa_test",
      );
      qaPush = {
        attempted: qaPush.attempted + qaNative.attempted,
        succeeded: qaPush.succeeded + qaNative.succeeded,
        failed: qaPush.failed + qaNative.failed,
      };

      try {
        await supabase.from("notifications").insert({
          user_email: recipient.email,
          title: qa.title,
          body: qa.body,
          type: "qa_test_job",
        });
      } catch (_e) { /* non-fatal */ }

      try {
        await supabase.from("dispatch_logs").insert({
          booking_id: booking_id || null,
          booking_code: booking_code || "unknown",
          matched_psw_ids: [recipient.pswId],
          matched_psw_emails: [recipient.email],
          channels_sent: ["in_app", ...(qaPush.succeeded > 0 ? ["push"] : [])],
          notes: "QA_ISOLATION — targeted single allow-listed QA PSW. No fan-out, no unserved, no admin alert.",
        });
      } catch (_e) { /* non-fatal */ }

      return new Response(
        JSON.stringify({ sent: true, qa_test: true, targeted_count: 1, broadcast: false, channels: ["in_app", "push"], push: qaPush }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
    }



    // ── Build content labels early ──
    const serviceLabel = Array.isArray(service_type)
      ? service_type.slice(0, 2).join(", ")
      : service_type || "Care Service";
    const locationLabel = city || "your area";
    const dateLabel = is_asap ? "ASAP" : scheduled_date || "upcoming";
    const hoursLabel = hours ? `${hours} hours` : "";
    const deepLinkPath = `/psw/jobs/${booking_code}`;
    const deepLinkUrl = `${SITE_URL}${deepLinkPath}`;

    // ── Privacy-safe location indicator (postal prefix only, never full address) ──
    const postalPrefix = patient_postal_code
      ? patient_postal_code.replace(/[^A-Za-z0-9]/g, "").toUpperCase().slice(0, 3)
      : null;
    const privacyLocationLabel = city && postalPrefix
      ? `${city}, ON (${postalPrefix})`
      : city
        ? `${city}, ON`
        : postalPrefix
          ? `Near ${postalPrefix}`
          : null;

    // Never log the client's street address: dispatch logs are read by staff
    // tooling and support exports. Postal prefix and city are enough to debug.
    console.log(
      `📋 [${booking_code}] Dispatch started — postalPrefix=${(patient_postal_code || "").slice(0, 3)}, city=${city}`,
    );

    // ── Step 1: Get location coordinates.
    // Strategy: (a) trust caller-supplied coords, (b) reuse stored booking coords,
    // (c) run resilient multi-stage geocoding across all address slots.
    let lat = patient_lat != null ? Number(patient_lat) : null;
    let lng = patient_lng != null ? Number(patient_lng) : null;
    if ((lat !== null && isNaN(lat)) || (lng !== null && isNaN(lng))) { lat = null; lng = null; }

    // Fetch full booking row up front — used for stored coords, fallback slots, and city.
    let bookingRow: any = null;
    if (booking_id) {
      try {
        const { data } = await supabase
          .from("bookings")
          .select("service_latitude, service_longitude, geocode_status, geocode_source, is_transport_booking, pickup_address, pickup_postal_code, dropoff_address, client_address, client_postal_code, patient_address, patient_postal_code, service_province")
          .eq("id", booking_id)
          .maybeSingle();
        bookingRow = data || null;
      } catch (e) {
        console.warn(`⚠️ [${booking_code}] Booking fetch error:`, e);
      }
    }

    // (b) Reuse stored coordinates when present and geocode_status !== 'failed'.
    if ((lat === null || lng === null) && bookingRow?.service_latitude != null && bookingRow?.service_longitude != null) {
      const sLat = Number(bookingRow.service_latitude);
      const sLng = Number(bookingRow.service_longitude);
      if (!isNaN(sLat) && !isNaN(sLng) && sLat !== 0 && sLng !== 0) {
        lat = sLat;
        lng = sLng;
        matchLog.geocode_source = bookingRow.geocode_source || "stored_coords";
        matchLog.geocode_reused = true;
      }
    }

    // (c) Resilient multi-stage geocoding across all address slots.
    if (lat === null || lng === null) {
      const slots = [
        { addr: bookingRow?.patient_address || patient_address, postal: bookingRow?.patient_postal_code || patient_postal_code, label: "patient" },
        { addr: bookingRow?.dropoff_address, postal: null, label: "dropoff" },
        { addr: bookingRow?.pickup_address, postal: bookingRow?.pickup_postal_code, label: "pickup" },
        { addr: bookingRow?.client_address, postal: bookingRow?.client_postal_code, label: "client" },
      ];
      // Transport is matched from the pick-up only; the home is its destination.
      const usable = bookingRow && startLocation(bookingRow).isPickup ? slots.filter((slot) => slot.label === "pickup") : slots;
      for (const slot of usable) {
        if (!slot.addr && !slot.postal) continue;
        const result = await resilientGeocode({
          address: slot.addr || null,
          city: city || extractCity(slot.addr, null),
          postalCode: slot.postal || null,
          // Province-aware: geocode within the booking's own province (Ontario for
          // every legacy record). Never assume Ontario for a multi-province order.
          province: (bookingRow?.service_province || "ON") as string,
        });
        if (isGeocodeSuccess(result)) {
          lat = result.lat;
          lng = result.lng;
          matchLog.geocode_source = `${slot.label}:${result.source}`;
          matchLog.geocode_precision = result.precision;
          matchLog.geocode_fallback_level = result.fallback_level;
          matchLog.geocode_attempts = result.attempts;
          matchLog.geocode_confidence = result.confidence;
          break;
        } else {
          matchLog.geocode_last_error = { slot: slot.label, code: result.error_code, message: result.error_message, attempts: result.attempts };
        }
      }
    }

    if (lat === null || lng === null) {
      console.error(`❌ [${booking_code}] Geocode failed after resilient fallback — marking as unserved`);
      matchLog.geocode_failed = true;
      matchLog.reason = "GEOCODE_FAILED";

      // Persist attention flag on booking
      if (booking_id) {
        try {
          await supabase.from("bookings").update({
            geocode_status: "failed",
            geocode_error_code: matchLog.geocode_last_error?.code || "ALL_STAGES_FAILED",
            geocode_error_message: matchLog.geocode_last_error?.message || "All fallback stages failed",
            geocode_last_attempt_at: new Date().toISOString(),
          }).eq("id", booking_id);
        } catch (e) { console.warn(`⚠️ [${booking_code}] geocode_status update failed:`, e); }
      }

      // Log to dispatch_logs
      try {
        await supabase.from("dispatch_logs").insert({
          booking_id: booking_id || null,
          booking_code: booking_code || "unknown",
          matched_psw_ids: [],
          matched_psw_emails: [],
          channels_sent: [],
          notes: `GEOCODE_FAILED — ${JSON.stringify(matchLog)}`,
        });
      } catch (e) { console.warn("Dispatch log (geocode fail) error:", e); }

      // Create unserved_orders record
      try {
        await supabase.from("unserved_orders").insert({
          booking_id: booking_id || null,
          postal_code_raw: patient_postal_code || null,
          postal_fsa: patient_postal_code ? patient_postal_code.replace(/[^A-Za-z0-9]/g, "").toUpperCase().slice(0, 3) : null,
          city: city || null,
          client_email: null,
          service_type: Array.isArray(service_type) ? service_type.join(", ") : service_type || null,
          requested_start_time: scheduled_date && start_time ? `${scheduled_date}T${start_time}` : null,
          radius_checked_km: 0,
          psw_count_found: 0,
          reason: "GEOCODE_FAILED",
          notes: `All geocoding attempts failed — booking=${booking_code}, postal_fsa=${patient_postal_code?.slice(0,3) || "n/a"}`,
          status: "PENDING",
          pending_expires_at: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
        });
        console.log(`📝 [${booking_code}] Unserved order created (GEOCODE_FAILED)`);
      } catch (e) { console.warn("Unserved order insert (geocode fail) error:", e); }

      return new Response(
        JSON.stringify({
          sent: false,
          booking_code,
          targeted_count: 0,
          broadcast: false,
          channels: [],
          reason: "GEOCODE_FAILED",
        }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    matchLog.geocoded = true;
    matchLog.lat = lat;
    matchLog.lng = lng;

    // ── Persist geocoded coordinates back to booking (only if not already reused) ──
    if (booking_id && !matchLog.geocode_reused) {
      try {
        await supabase.from("bookings").update({
          service_latitude: lat,
          service_longitude: lng,
          geocode_source: matchLog.geocode_source || "dispatch_geocode",
          geocode_status: matchLog.geocode_fallback_level >= 5 ? "city_fallback" : "success",
          geocode_updated_at: new Date().toISOString(),
        }).eq("id", booking_id);
        console.log(`📍 [${booking_code}] Persisted geocode: ${lat},${lng} (${matchLog.geocode_source}, level=${matchLog.geocode_fallback_level})`);
      } catch (e) { console.warn(`⚠️ [${booking_code}] Geocode persist error (non-fatal):`, e); }
    }

    // ── Step 2: Get the radius the office saved ──
    // null = could not be read. No number is guessed: the authoritative gate
    // below then applies the database's own copy of the setting, and nobody is
    // notified unless that gate succeeds.
    const radiusKm = await readServiceRadiusKm(supabase);
    let lookupFailed = false;

    matchLog.radius_km = radiusKm;

    // ── Step 3: Find nearby PSWs ──
    let matchedPsws: { id: string; email: string; phone?: string; first_name: string }[] = [];

    const { data: nearbyPsws, error: rpcError } = await supabase.rpc("get_nearby_psws", {
      p_lat: lat, p_lng: lng, p_radius_km: radiusKm ?? 1000,
    });

    if (rpcError) {
      lookupFailed = true;
      console.error(`❌ [${booking_code}] get_nearby_psws RPC error:`, rpcError);
      matchLog.rpc_error = rpcError.message;
    }

    matchLog.psws_in_radius = nearbyPsws?.length || 0;

    // ── Priority Window: when client has language/gender preference,
    //    HARD filter for the first 30 minutes. After 30 minutes,
    //    open to all eligible PSWs (fallback). The dispatch-escalation
    //    cron re-broadcasts after the window expires.
    const PRIORITY_WINDOW_MS = 30 * 60 * 1000;
    let bookingAgeMs = 0;
    if (booking_id) {
      try {
        const { data: bk } = await supabase
          .from("bookings").select("created_at").eq("id", booking_id).maybeSingle();
        if (bk?.created_at) bookingAgeMs = Date.now() - new Date(bk.created_at).getTime();
      } catch { /* default 0 = fresh */ }
    }
    const withinPriorityWindow = bookingAgeMs < PRIORITY_WINDOW_MS;
    matchLog.priority_window = { active: withinPriorityWindow, age_minutes: Math.round(bookingAgeMs / 60000) };

    if (nearbyPsws && nearbyPsws.length > 0) {
      let filtered = nearbyPsws;

      // Gender filter — HARD inside priority window, soft (fallback) afterward
      if (preferred_gender && preferred_gender !== "any" && preferred_gender !== "no-preference" && preferred_gender !== "no_preference") {
        const gm = filtered.filter((p: any) => p.gender?.toLowerCase() === preferred_gender.toLowerCase());
        matchLog.gender_filter = { requested: preferred_gender, matched: gm.length, total: filtered.length, hard: withinPriorityWindow };
        if (withinPriorityWindow) {
          filtered = gm; // hard filter — even if 0
        } else if (gm.length > 0) {
          filtered = gm;
        } else {
          matchLog.gender_filter.fallback = true;
        }
      }

      // Language filter — HARD inside priority window, soft afterward
      if (preferred_languages && Array.isArray(preferred_languages) && preferred_languages.length > 0) {
        const reqLangs = preferred_languages.map((l: string) => String(l).toLowerCase());
        const lm = filtered.filter((p: any) =>
          p.languages?.some((pl: string) => reqLangs.includes(String(pl).toLowerCase()))
        );
        matchLog.language_filter = { requested: preferred_languages, matched: lm.length, total: filtered.length, hard: withinPriorityWindow };
        if (withinPriorityWindow) {
          filtered = lm; // hard filter — even if 0
        } else if (lm.length > 0) {
          filtered = lm;
        } else {
          matchLog.language_filter.fallback = true;
        }
      }

      // Get full profile data (email, phone, transport)
      const pswIds = filtered.map((p: any) => p.id);
      if (pswIds.length > 0) {
        const { data: profileData, error: profileError } = await supabase
          .from("psw_profiles")
          .select("id, email, phone, first_name, has_own_transport")
          .in("id", pswIds);

        if (profileError) {
          lookupFailed = true;
          matchLog.profile_error = profileError.message;
        }
        if (profileData) {
          let profiles = profileData;
          // Transport filter (hard): only for Doctor Escort / Hospital Discharge, NOT Home Care
          const serviceTypes = Array.isArray(service_type) ? service_type : [service_type].filter(Boolean);
          const isTransportService = is_transport_booking || serviceTypes.some((s: string) =>
            /doctor|escort|hospital|discharge/i.test(s)
          );
          if (isTransportService) {
            const before = profiles.length;
            profiles = profiles.filter((p: any) => {
              const val = (p.has_own_transport || "").toLowerCase().trim();
              // Only 'yes-car' PSWs can drive clients. 'yes-transit' = public transit, not eligible.
              return val === "yes-car";
            });
            matchLog.transport_filter = { required: true, service_based: true, before, after: profiles.length };
          } else {
            matchLog.transport_filter = { required: false, reason: "Home Care or non-transport service" };
          }
          matchedPsws = profiles.map((p: any) => ({
            id: p.id, email: p.email, phone: p.phone, first_name: p.first_name,
          }));
        }
      }
    }

    // ── AUTHORITATIVE GATE ─────────────────────────────────────────────
    // Intersect with the single server-side eligibility source of truth so a
    // PSW can never be notified about a job they cannot see, count or claim.
    if (booking_id && matchedPsws.length > 0) {
      try {
        const { data: eligible, error: eligErr } = await supabase.rpc(
          "eligible_psws_for_booking",
          { p_booking_id: booking_id, p_radius_km: radiusKm },
        );
        if (eligErr) {
          console.warn(`[${booking_code}] eligible_psws_for_booking failed — keeping filter result:`, eligErr.message);
          matchLog.authoritative_gate = { applied: false, error: eligErr.message };
          if (radiusKm === null) { matchedPsws = []; lookupFailed = true; }
        } else {
          const eligibleMap = new Map<string, any>((eligible || []).map((e: any) => [e.psw_id, e]));
          const before = matchedPsws.length;
          const dropped = matchedPsws.filter((p: any) => !eligibleMap.has(p.id)).map((p: any) => p.id);
          matchedPsws = matchedPsws
            .filter((p: any) => eligibleMap.has(p.id))
            .map((p: any) => ({ ...p, distance_km: eligibleMap.get(p.id)?.distance_km ?? null }));
          matchLog.authoritative_gate = {
            applied: true,
            radius_km: radiusKm,
            before,
            after: matchedPsws.length,
            dropped_psw_ids: dropped,
            eligible: matchedPsws.map((p: any) => ({ psw_id: p.id, distance_km: p.distance_km })),
          };
        }
      } catch (e) {
        console.warn(`[${booking_code}] eligibility gate threw (ignored):`, e);
        matchLog.authoritative_gate = { applied: false, error: String(e) };
        if (radiusKm === null) { matchedPsws = []; lookupFailed = true; }
      }
    } else if (radiusKm === null && matchedPsws.length > 0) {
      matchedPsws = [];
      lookupFailed = true;
    }

    const matchingEmails = matchedPsws.map(p => p.email).filter(Boolean);
    matchLog.final_matched_count = matchingEmails.length;
    matchLog.broadcast = false;
    console.log(`🔍 [${booking_code}] Dispatch match results:`, JSON.stringify(matchLog));

    // ── If zero PSWs matched after all filters, mark as unserved ──
    if (matchingEmails.length === 0) {
      // A lookup that failed is not evidence that nobody is in the radius.
      const unservedReason = lookupFailed ? "DISPATCH_FAILED" : (nearbyPsws?.length || 0) === 0 ? "NO_PSW_IN_RADIUS" : "NO_PSW_AFTER_FILTERS";
      matchLog.reason = unservedReason;
      console.warn(`⚠️ [${booking_code}] No eligible PSWs — reason: ${unservedReason}`);

      try {
        await supabase.from("unserved_orders").insert({
          booking_id: booking_id || null,
          postal_code_raw: patient_postal_code || null,
          postal_fsa: patient_postal_code ? patient_postal_code.replace(/[^A-Za-z0-9]/g, "").toUpperCase().slice(0, 3) : null,
          city: city || null,
          lat,
          lng,
          service_type: Array.isArray(service_type) ? service_type.join(", ") : service_type || null,
          requested_start_time: scheduled_date && start_time ? `${scheduled_date}T${start_time}` : null,
          radius_checked_km: radiusKm,
          psw_count_found: nearbyPsws?.length || 0,
          reason: unservedReason,
          notes: `Matched 0 PSWs after filters. ${JSON.stringify(matchLog)}`,
          status: "PENDING",
          pending_expires_at: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
        });
        console.log(`📝 [${booking_code}] Unserved order created (${unservedReason})`);
      } catch (e) { console.warn("Unserved order insert error:", e); }

      // Still log to dispatch_logs even for unserved
      try {
        await supabase.from("dispatch_logs").insert({
          booking_id: booking_id || null,
          booking_code: booking_code || "unknown",
          matched_psw_ids: [],
          matched_psw_emails: [],
          channels_sent: [],
          notes: `${unservedReason} — ${JSON.stringify(matchLog)}`,
        });
      } catch (e) { console.warn("Dispatch log (unserved) error:", e); }

      return new Response(
        JSON.stringify({
          sent: false,
          booking_code,
          targeted_count: 0,
          broadcast: false,
          channels: [],
          reason: unservedReason,
        }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const channelsSent: string[] = [];

    // ── Step 4: In-app notifications ──
    try {
      const rows = matchingEmails.map((email) => ({
        user_email: email,
        title: is_asap ? "🚨 ASAP Job Available!" : "📋 New Job Available!",
        body: is_asap
          ? `Urgent: ${serviceLabel} needed now${privacyLocationLabel ? ` in ${privacyLocationLabel}` : ""}. Tap to claim!`
          : `${privacyLocationLabel || locationLabel} • ${dateLabel} at ${start_time || "TBD"} • ${serviceLabel}`,
        type: "new_job",
      }));
      const { error: nErr } = await supabase.from("notifications").insert(rows);
      if (!nErr) {
        channelsSent.push("in_app");
        console.log(`📬 [${booking_code}] Created ${rows.length} in-app notifications`);
      } else {
        console.warn(`⚠️ [${booking_code}] In-app notification insert error:`, nErr);
      }
    } catch (e) { console.warn(`⚠️ [${booking_code}] In-app notification error:`, e); }

    // ── Step 5: Push notification via Progressier (per-recipient, retryable) ──
    if (progressierApiKey && matchingEmails.length > 0) {
      const title = is_asap ? "🚨 ASAP Job Available!" : "📋 New Job Available!";
      const notifBody = is_asap
        ? `Urgent: ${serviceLabel} needed now in ${locationLabel}. Claim it now!`
        : `${locationLabel} • ${hoursLabel || dateLabel} • ${serviceLabel}`;

      console.log(`📱 [${booking_code}] Push fan-out → ${matchingEmails.length} PSWs, url=${deepLinkPath}`);
      const pushResult = await sendProgressierPush(
        matchingEmails,
        { title, body: notifBody, url: deepLinkPath },
        {
          apiKey: progressierApiKey,
          supabase,
          logContext: { booking_id: booking_id || null, booking_code, source: "notify-psws" },
        },
      );
      matchLog.push_delivery = {
        attempted: pushResult.attempted,
        succeeded: pushResult.succeeded,
        failed: pushResult.failed,
      };
      if (pushResult.succeeded > 0) channelsSent.push("push");
      console.log(
        `📱 [${booking_code}] Push result — attempted=${pushResult.attempted} ok=${pushResult.succeeded} failed=${pushResult.failed}`,
      );
    }

    // ── Step 5b: Native push to Worker-app devices (separate from Progressier) ──
    if (matchingEmails.length > 0) {
      const nativeTitle = is_asap ? "🚨 ASAP Job Available!" : "📋 New Job Available!";
      const nativeBody = is_asap
        ? `Urgent: ${serviceLabel} needed now in ${locationLabel}. Claim it now!`
        : `${locationLabel} • ${hoursLabel || dateLabel} • ${serviceLabel}`;
      const nativeResult = await sendNativePush(
        supabase,
        matchingEmails,
        { title: nativeTitle, body: nativeBody, url: deepLinkPath },
        "notify-psws",
      );
      matchLog.native_push_delivery = {
        configured: nativeResult.configured,
        attempted: nativeResult.attempted,
        succeeded: nativeResult.succeeded,
        failed: nativeResult.failed,
      };
      if (nativeResult.succeeded > 0 && !channelsSent.includes("push")) channelsSent.push("push");
    }

    // ── Step 6: Email backup to matched PSWs ──
    if (resendApiKey && matchedPsws.length > 0) {
      try {
        let emailsSent = 0;
        for (const psw of matchedPsws.slice(0, 20)) {
          if (!psw.email) continue;
          const htmlBody = `
            <div style="font-family:sans-serif;max-width:500px;margin:0 auto;padding:20px;">
              <h2 style="color:#2563eb;">New Job Available</h2>
              <p>Hi ${psw.first_name || "there"},</p>
              <p>A new care job is available${privacyLocationLabel ? ` in <strong>${privacyLocationLabel}</strong>` : ""}:</p>
              <ul>
                <li><strong>Tasks:</strong> ${serviceLabel}</li>
                ${privacyLocationLabel ? `<li><strong>Location:</strong> ${privacyLocationLabel}</li>` : ""}
                <li><strong>Date:</strong> ${dateLabel}</li>
                <li><strong>Time:</strong> ${start_time || "TBD"} – ${end_time || "TBD"}</li>
                ${hoursLabel ? `<li><strong>Duration:</strong> ${hoursLabel}</li>` : ""}
              </ul>
              <p style="margin-top:20px;">
                <a href="${deepLinkUrl}" style="background:#2563eb;color:#fff;padding:12px 24px;text-decoration:none;border-radius:6px;display:inline-block;font-weight:bold;">
                  View &amp; Accept Job
                </a>
              </p>
              <p style="color:#666;font-size:12px;margin-top:20px;">First to accept gets the job. This link expires once the shift is claimed.</p>
            </div>
          `;

          const emailRes = await fetch("https://connector-gateway.lovable.dev/resend/emails", {
            method: "POST",
            headers: { "Content-Type": "application/json", Authorization: `Bearer ${resendApiKey}` },
            body: JSON.stringify({
              from: "PSW Direct <admin@psadirect.ca>",
              to: psw.email,
              subject: is_asap ? "🚨 ASAP Job Available — Claim Now" : `📋 New Job in ${locationLabel}`,
              html: htmlBody,
            }),
          });
          await emailRes.text(); // consume body
          emailsSent++;
        }
        if (emailsSent > 0) {
          channelsSent.push("email");
          console.log(`📧 [${booking_code}] Sent email to ${emailsSent} PSWs`);
        }
      } catch (e) { console.warn(`⚠️ [${booking_code}] Email backup error:`, e); }
    }

    // ── Step 7: SMS backup (Twilio — skip if not configured) ──
    const twilioSid = Deno.env.get("TWILIO_ACCOUNT_SID");
    const twilioAuth = Deno.env.get("TWILIO_AUTH_TOKEN");
    const twilioFrom = Deno.env.get("TWILIO_FROM_NUMBER");

    if (twilioSid && twilioAuth && twilioFrom) {
      try {
        const smsBody = is_asap
          ? `🚨 ASAP PSW job in ${locationLabel}. ${serviceLabel}. Claim now: ${deepLinkUrl}`
          : `New PSW job in ${locationLabel} for ${hoursLabel || dateLabel}. ${serviceLabel}. View: ${deepLinkUrl}`;

        let smsSent = 0;
        for (const psw of matchedPsws.slice(0, 20)) {
          if (!psw.phone) continue;
          const phone = psw.phone.replace(/\D/g, "");
          if (phone.length < 10) continue;
          const toNumber = phone.length === 10 ? `+1${phone}` : `+${phone}`;

          const smsRes = await fetch(`https://api.twilio.com/2010-04-01/Accounts/${twilioSid}/Messages.json`, {
            method: "POST",
            headers: {
              "Content-Type": "application/x-www-form-urlencoded",
              Authorization: `Basic ${btoa(`${twilioSid}:${twilioAuth}`)}`,
            },
            body: new URLSearchParams({ To: toNumber, From: twilioFrom, Body: smsBody }),
          });
          await smsRes.text(); // consume body
          smsSent++;
        }
        if (smsSent > 0) {
          channelsSent.push("sms");
          console.log(`📱 [${booking_code}] Sent SMS to ${smsSent} PSWs`);
        }
      } catch (e) { console.warn(`⚠️ [${booking_code}] SMS backup error:`, e); }
    }

    // ── Step 8: Log dispatch to dispatch_logs ──
    try {
      await supabase.from("dispatch_logs").insert({
        booking_id: booking_id || null,
        booking_code: booking_code || "unknown",
        matched_psw_ids: matchedPsws.map(p => p.id),
        matched_psw_emails: matchingEmails,
        channels_sent: channelsSent,
        notes: `Targeted ${matchingEmails.length} PSWs. ${JSON.stringify(matchLog)}`,
      });
      console.log(`✅ [${booking_code}] Dispatch logged — ${channelsSent.length} channels, ${matchingEmails.length} PSWs`);
    } catch (e) { console.warn(`⚠️ [${booking_code}] Dispatch log error:`, e); }

    return new Response(
      JSON.stringify({
        sent: true,
        booking_code,
        targeted_count: matchingEmails.length,
        broadcast: false,
        channels: channelsSent,
        deep_link: deepLinkPath,
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error: unknown) {
    const errMsg = error instanceof Error ? error.message : String(error);
    console.error("❌ notify-psws fatal error:", errMsg);
    return new Response(
      JSON.stringify({ sent: false, error: errMsg }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
