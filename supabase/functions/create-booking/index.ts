import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { resolveRecipient } from "../_shared/emailAddress.ts";
import { createClient } from "npm:@supabase/supabase-js@2";
import Stripe from "npm:stripe@14.21.0";
import { verifyStripePayment } from "../_shared/verifyStripePayment.ts";
import { extractCity } from "../_shared/resilientGeocode.ts";
import { startLocation } from "../_shared/startLocation.ts";
import {
  computeOrderTotals,
  resolveServiceCode,
  resolveServiceCodeStrict,
  toLegacyCategory,
  fromLegacyCategory,
  isTaxableService,
  HST_RATE_BPS,
  taxBpsForProvince,
  type ProvinceTaxConfig,
  type ServiceCode,
} from "../_shared/pricingTax.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

// Simple in-memory rate limiter (per-isolate; resets on cold start)
const rateLimitMap = new Map<string, { count: number; resetAt: number }>();
const RATE_LIMIT_MAX = 10;
const RATE_LIMIT_WINDOW_MS = 60_000;

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const entry = rateLimitMap.get(ip);
  if (!entry || now > entry.resetAt) {
    rateLimitMap.set(ip, { count: 1, resetAt: now + RATE_LIMIT_WINDOW_MS });
    return false;
  }
  entry.count++;
  return entry.count > RATE_LIMIT_MAX;
}

function getClientIp(req: Request): string {
  return req.headers.get("x-forwarded-for")?.split(",")[0]?.trim()
    || req.headers.get("cf-connecting-ip")
    || "unknown";
}

/**
 * Compute hours between two time strings (HH:MM or HH:MM:SS).
 */
function computeHours(startTime: string, endTime: string): number {
  const [sh, sm] = startTime.split(":").map(Number);
  const [eh, em] = endTime.split(":").map(Number);
  const startMinutes = sh * 60 + sm;
  let endMinutes = eh * 60 + em;
  if (endMinutes <= startMinutes) endMinutes += 24 * 60;
  return (endMinutes - startMinutes) / 60;
}

/**
 * Determine the highest-priority service category from task names by looking up service_tasks.
 */
async function determineServiceCategory(
  supabase: any,
  serviceTypeArr: string[]
): Promise<{ category: string; taxableFraction: number }> {
  if (!serviceTypeArr || serviceTypeArr.length === 0) {
    return { category: "standard", taxableFraction: 0 };
  }

  // Look up tasks by name
  const { data: tasks, error } = await supabase
    .from("service_tasks")
    .select("task_name, service_category, included_minutes, apply_hst, is_active")
    .in("task_name", serviceTypeArr);

  if (error || !tasks || tasks.length === 0) {
    console.warn("Could not look up service_tasks, defaulting to standard:", error);
    return { category: "standard", taxableFraction: 0 };
  }

  // Determine highest-priority category
  let category = "standard";
  for (const t of tasks) {
    if (t.service_category === "hospital-discharge") {
      category = "hospital-discharge";
      break;
    }
    if (t.service_category === "doctor-appointment") {
      category = "doctor-appointment";
    }
  }

  // Calculate taxable fraction based on included_minutes and apply_hst
  const totalMinutes = tasks.reduce((s: number, t: any) => s + (t.included_minutes || 30), 0);
  const taxableMinutes = tasks
    .filter((t: any) => t.apply_hst)
    .reduce((s: number, t: any) => s + (t.included_minutes || 30), 0);
  const taxableFraction = totalMinutes > 0 ? taxableMinutes / totalMinutes : 0;

  return { category, taxableFraction };
}

/**
 * Fetch category-based rates from app_settings → "category_rates".
 * Falls back to defaults if not configured.
 */
async function getCategoryRates(supabase: any): Promise<{
  standard: { firstHour: number; per30Min: number };
  "doctor-appointment": { firstHour: number; per30Min: number };
  "hospital-discharge": { firstHour: number; per30Min: number };
  minimumBookingFee: number;
}> {
  const defaults = {
    standard: { firstHour: 30, per30Min: 15 },
    "doctor-appointment": { firstHour: 35, per30Min: 17.5 },
    "hospital-discharge": { firstHour: 40, per30Min: 20 },
    minimumBookingFee: 30,
  };

  try {
    const { data } = await supabase
      .from("app_settings")
      .select("setting_value")
      .eq("setting_key", "category_rates")
      .maybeSingle();

    if (data?.setting_value) {
      const parsed = JSON.parse(data.setting_value);
      return {
        standard: parsed.standard || defaults.standard,
        "doctor-appointment": parsed["doctor-appointment"] || defaults["doctor-appointment"],
        "hospital-discharge": parsed["hospital-discharge"] || defaults["hospital-discharge"],
        minimumBookingFee: parsed.minimumBookingFee ?? defaults.minimumBookingFee,
      };
    }
  } catch (e) {
    console.warn("Failed to fetch category_rates, using defaults:", e);
  }

  return defaults;
}

/**
 * Calculate price using category-based rates (matches client-side logic).
 * firstHour + additional 30-min blocks.
 */
function calculateCategoryPrice(
  durationHours: number,
  rates: { firstHour: number; per30Min: number }
): number {
  const additionalHalfHours = Math.max(0, Math.round((durationHours - 1) * 2));
  return rates.firstHour + additionalHalfHours * rates.per30Min;
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  const clientIp = getClientIp(req);
  if (isRateLimited(clientIp)) {
    return new Response(
      JSON.stringify({ error: "Too many requests. Please try again later." }),
      { status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, serviceRoleKey);

    const body = await req.json();
    const {
      user_id,
      client_name,
      client_first_name,
      client_last_name,
      client_email,
      client_phone,
      client_address,
      client_postal_code,
      patient_name,
      patient_first_name,
      patient_last_name,
      patient_address,
      patient_postal_code,
      patient_relationship,
      preferred_gender,
      preferred_languages,
      scheduled_date,
      start_time,
      end_time,
      service_type,
      payment_status,
      stripe_payment_intent_id,
      is_asap,
      is_transport_booking,
      pickup_address,
      pickup_postal_code,
      special_notes,
      parking_fee,
      dropoff_address,
      care_conditions,
      care_conditions_other,
      street_number,
      street_name,
      unit_number,
      buzzer_code,
      entry_point,
      // Invoice / insurance billing fields
      payer_type,
      payer_name,
      payment_terms_days,
      due_date,
      cc_email,
      booking_group_id,
      visit_index,
      // Geocode hints from client (optional)
      geocode_lat,
      geocode_lng,
      geocode_confidence,
      geocode_source: client_geocode_source,
    } = body;

    // Validate required fields
    if (!client_email || !client_name || !scheduled_date || !start_time || !end_time || !service_type) {
      return new Response(
        JSON.stringify({ error: "Missing required fields: client_email, client_name, scheduled_date, start_time, end_time, service_type" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // ── EMAIL FORMAT GUARD ──
    // A malformed address here poisons every downstream email for the booking
    // (confirmation, receipt, invoice, cancellation), so reject it at creation
    // instead of storing it and failing silently later.
    const _rcptIn = resolveRecipient(client_email);
    if (!_rcptIn.ok) {
      return new Response(
        JSON.stringify({
          error: "invalid_email",
          message: `"${client_email}" is not a valid email address. Please check for typos (e.g. a missing dot before "com").`,
        }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }
    const normalizedClientEmail = _rcptIn.email;


    // Normalize postal codes to "A1A 1A1" format
    const normalizePostal = (pc: string | null | undefined): string | null => {
      if (!pc) return null;
      const cleaned = pc.trim().toUpperCase().replace(/[\s-]/g, "");
      if (cleaned.length === 6) return `${cleaned.slice(0, 3)} ${cleaned.slice(3)}`;
      return pc.trim().toUpperCase();
    };

    // Normalize phone to (XXX) XXX-XXXX format
    const normalizePhone = (ph: string | null | undefined): string | null => {
      if (!ph) return null;
      let digits = ph.replace(/\D/g, "");
      if (digits.length === 11 && digits.startsWith("1")) digits = digits.slice(1);
      if (digits.length === 10) return `(${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(6)}`;
      return ph.trim();
    };

    // ── Address normalization ──
    const SUFFIX_MAP: Record<string, string> = {
      road: "Rd", rd: "Rd", street: "St", st: "St", avenue: "Ave", ave: "Ave",
      boulevard: "Blvd", blvd: "Blvd", drive: "Dr", dr: "Dr", court: "Ct", ct: "Ct",
      crescent: "Cres", cres: "Cres", lane: "Ln", ln: "Ln", place: "Pl", pl: "Pl",
      terrace: "Terr", terr: "Terr", circle: "Cir", cir: "Cir", trail: "Trl", trl: "Trl",
      way: "Way", highway: "Hwy", hwy: "Hwy", parkway: "Pkwy", pkwy: "Pkwy",
      gardens: "Gdns", gdns: "Gdns", gate: "Gate", square: "Sq", sq: "Sq",
      path: "Path", grove: "Grv", grv: "Grv", heights: "Hts", hts: "Hts",
    };

    const normStreetNum = (v: string | null | undefined): string | null => {
      if (!v) return null;
      const t = v.trim().replace(/\s+/g, "");
      return t || null;
    };

    const normStreetName = (v: string | null | undefined): string | null => {
      if (!v) return null;
      const t = v.trim().replace(/\s+/g, " ");
      if (!t) return null;
      const words = t.split(" ");
      return words.map((w, i) => {
        const clean = w.replace(/\.+$/, "");
        const lower = clean.toLowerCase();
        if (i >= words.length - 2 && SUFFIX_MAP[lower]) return SUFFIX_MAP[lower];
        return clean.charAt(0).toUpperCase() + clean.slice(1).toLowerCase();
      }).join(" ");
    };

    // Parse street from full address if split fields are missing
    let finalStreetNumber = normStreetNum(street_number);
    let finalStreetName = normStreetName(street_name);
    if (!finalStreetNumber && !finalStreetName) {
      const addr = (patient_address || client_address || "").split(",")[0].trim();
      const match = addr.match(/^(\d+[A-Za-z]?(?:-\d+)?)\s+(.+)$/);
      if (match) {
        finalStreetNumber = normStreetNum(match[1]);
        finalStreetName = normStreetName(match[2]);
      }
    }

    const normalizedClientPostal = normalizePostal(client_postal_code);
    const normalizedPatientPostal = normalizePostal(patient_postal_code);
    const normalizedPickupPostal = normalizePostal(pickup_postal_code);
    const normalizedPhone = normalizePhone(client_phone);

    // ── PROVINCE SERVICE GUARD ──
    // A booking may only be created in a province whose client bookings are
    // enabled in public.provinces (Ontario today; Alberta only once an admin
    // turns on Enable Alberta Live Bookings). Enforced server-side so a
    // manipulated frontend or a direct API call cannot reach payment.
    const FSA_TO_PROVINCE: Record<string, string> = {
      A: "NL", B: "NS", C: "PE", E: "NB", G: "QC", H: "QC", J: "QC",
      K: "ON", L: "ON", M: "ON", N: "ON", P: "ON",
      R: "MB", S: "SK", T: "AB", V: "BC", X: "NT", Y: "YT",
    };
    const PROVINCE_TOKENS: Record<string, string> = {
      ON: "ON", QC: "QC", BC: "BC", AB: "AB", MB: "MB", SK: "SK", NS: "NS",
      NB: "NB", NL: "NL", PE: "PE", PEI: "PE", YT: "YT", NT: "NT", NU: "NU",
      ONTARIO: "ON", QUEBEC: "QC", "QUÉBEC": "QC", "BRITISH COLUMBIA": "BC",
      ALBERTA: "AB", MANITOBA: "MB", SASKATCHEWAN: "SK", "NOVA SCOTIA": "NS",
      "NEW BRUNSWICK": "NB", NEWFOUNDLAND: "NL", LABRADOR: "NL",
      "PRINCE EDWARD ISLAND": "PE", YUKON: "YT", "NORTHWEST TERRITORIES": "NT",
      NUNAVUT: "NU",
    };
    // Only inspect comma-delimited segments so street names such as
    // "Quebec Ave, Toronto, ON" are never mistaken for a province.
    const addressSegments = [patient_address, client_address, pickup_address, dropoff_address]
      .filter(Boolean)
      .flatMap((a: string) => a.split(","))
      .map((s: string) => s.trim().toUpperCase())
      .filter(Boolean);
    let detectedProvince: string | null = null;
    for (const seg of addressSegments) {
      const provinceOnly = seg.replace(/\s+[A-Z]\d[A-Z]\s*\d[A-Z]\d$/, "").trim();
      if (PROVINCE_TOKENS[provinceOnly]) { detectedProvince = PROVINCE_TOKENS[provinceOnly]; break; }
    }
    const servicePostal = normalizedPatientPostal || normalizedClientPostal;
    if (!detectedProvince && servicePostal && /^[A-Z]/.test(servicePostal)) {
      detectedProvince = FSA_TO_PROVINCE[servicePostal[0]] ?? null;
    }

    // Unclear address: never guess a province, never reach payment. The order
    // is stopped here and an address-review record is kept for the office.
    if (!detectedProvince) {
      console.warn("🚫 Booking rejected — service province could not be established");
      try {
        await supabase.from("province_review_queue").insert({
          record_table: "booking_attempt",
          record_id: `${normalizedClientEmail || "unknown"}:${Date.now()}`,
          record_label: (patient_address || client_address || "").split(",")[0] || null,
          reason: "Service province could not be established from the address at checkout",
        });
      } catch (e) {
        console.error("Address review record failed", e);
      }
      return new Response(
        JSON.stringify({
          error: "address_review_required",
          province: null,
          message:
            "We couldn't confirm the province for this address. Please check the address and postal code, or call our office and we'll book it for you.",
        }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const serviceProvince = detectedProvince;

    type ProvinceRow = {
      name: string;
      is_active: boolean;
      bookings_enabled: boolean;
      payments_enabled: boolean;
      provider_type: string;
      policy_version: string;
      agreement_version: string | null;
      cities: string[] | null;
    };
    let provinceRow: ProvinceRow | null = null;
    try {
      const { data: pRow } = await supabase
        .from("provinces")
        .select("name, is_active, bookings_enabled, payments_enabled, provider_type, policy_version, agreement_version, cities")
        .eq("code", serviceProvince)
        .maybeSingle();
      provinceRow = pRow as ProvinceRow | null;
    } catch (e) {
      console.error("Province lookup failed", e);
    }

    // Province must exist, be active, be open for client bookings AND be open
    // for payment. All four are checked before any Stripe work happens.
    if (!provinceRow || !provinceRow.is_active || !provinceRow.bookings_enabled || !provinceRow.payments_enabled) {
      const provinceName = provinceRow?.name || serviceProvince;
      console.warn("🚫 Booking rejected — province not live", {
        serviceProvince,
        exists: !!provinceRow,
        active: provinceRow?.is_active,
        bookings: provinceRow?.bookings_enabled,
        payments: provinceRow?.payments_enabled,
      });
      return new Response(
        JSON.stringify({
          error: "service_area_restricted",
          province: serviceProvince,
          message: serviceProvince === "ON"
            ? "PSW Direct currently provides bookable services in Ontario."
            : `PSW Direct is coming soon to ${provinceName}. Bookings are not open there yet.`,
        }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const requiredProviderType = provinceRow.provider_type || "PSW";
    const provincialPolicyVersion = provinceRow.policy_version || "on-v1";
    const provincialAgreementVersion = provinceRow.agreement_version || "on-provider-v1";
    if (!requiredProviderType) {
      return new Response(
        JSON.stringify({ error: "province_not_configured", province: serviceProvince, message: "This province is not fully configured yet. Please contact our office." }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }



    // ═══════════════════════════════════════════════════════════════
    // CLIENT IDENTITY MATCHING — auto-link to existing client by phone
    // (highest priority) or email. Prevents fragmented client records.
    // ═══════════════════════════════════════════════════════════════
    let canonicalEmail = normalizedClientEmail;
    let canonicalName = client_name;
    let canonicalPhone = normalizedPhone;
    try {
      const { data: match } = await supabase.rpc("find_canonical_client", {
        p_phone: client_phone || null,
        p_email: normalizedClientEmail || null,
      });
      const m = Array.isArray(match) ? match[0] : match;
      if (m && m.client_email) {
        canonicalEmail = m.client_email;
        canonicalName = m.client_name || canonicalName;
        canonicalPhone = m.client_phone || canonicalPhone;
        console.log("🔗 Linked to existing client:", canonicalEmail, "via", m.match_source);
      }
    } catch (e) {
      console.warn("find_canonical_client failed (continuing with raw values):", e);
    }

    // ═══════════════════════════════════════════════════════════════
    // SERVER-SIDE PRICING: Category-based rates matching client logic
    // ═══════════════════════════════════════════════════════════════
    const computedHours = computeHours(start_time, end_time);
    if (computedHours <= 0 || computedHours > 24) {
      return new Response(
        JSON.stringify({ error: "Invalid time range. Shift must be between 0 and 24 hours." }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Normalize service_type to array
    const serviceTypeArr: string[] = Array.isArray(service_type) ? service_type : [service_type];

    // ── AUTHORITATIVE SERVICE CODE ──
    // Service labels/aliases are normalized FIRST (pricingTax.ts). The
    // service_tasks lookup is only a secondary signal: when the DB knows a
    // task belongs to a transport category we honour it, but an unmatched
    // label (e.g. "Hospital Pick-up/Drop-off (Discharge)") can no longer
    // silently downgrade an order to non-taxable Home Care.
    const { category: dbCategory } = await determineServiceCategory(supabase, serviceTypeArr);
    // STRICT: an unknown or blank service identifier is rejected outright —
    // it must never silently fall through to non-taxable Home Care.
    let aliasCode;
    try {
      aliasCode = resolveServiceCodeStrict(serviceTypeArr);
    } catch (_e) {
      return new Response(
        JSON.stringify({
          error: "unsupported_service_type",
          message: `Unrecognised service type: ${JSON.stringify(serviceTypeArr)}. The order was not created.`,
        }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }
    const dbCode = fromLegacyCategory(dbCategory);
    const serviceCode =
      aliasCode === "hospital_discharge" || dbCode === "hospital_discharge"
        ? "hospital_discharge"
        : aliasCode === "doctor_escort" || dbCode === "doctor_escort"
          ? "doctor_escort"
          : "home_care";
    const category = toLegacyCategory(serviceCode);
    if (dbCategory !== category) {
      console.log(`🧾 Tax normalization — service_tasks said "${dbCategory}", authoritative code is "${serviceCode}"`);
    }

    // ── Minimum booking duration enforcement (server-authoritative) ──
    // Home Care (standard) requires a 2-hour minimum. Transport categories unchanged.
    const MIN_HOURS_BY_CATEGORY: Record<string, number> = {
      standard: 2,
      "doctor-appointment": 1,
      "hospital-discharge": 1,
    };
    const minHours = MIN_HOURS_BY_CATEGORY[category] ?? 1;
    if (computedHours < minHours) {
      // Allow verified admins to create shorter shifts (admin workflows preserved)
      let isAdminCaller = false;
      try {
        const authHeader = req.headers.get("Authorization");
        if (authHeader) {
          const anonKeyCheck = Deno.env.get("SUPABASE_ANON_KEY")!;
          const authClientCheck = createClient(supabaseUrl, anonKeyCheck, {
            global: { headers: { Authorization: authHeader } },
          });
          const { data: userData } = await authClientCheck.auth.getUser();
          if (userData?.user?.id) {
            const { data: adminCheck } = await supabase.rpc("has_role", { _user_id: userData.user.id, _role: "admin" });
            isAdminCaller = adminCheck === true;
          }
        }
      } catch (_e) {
        isAdminCaller = false;
      }

      if (!isAdminCaller) {
        return new Response(
          JSON.stringify({
            error: `Minimum booking duration for this service is ${minHours} hour${minHours === 1 ? "" : "s"}.`,
          }),
          { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      console.log(`ℹ️ Admin caller bypassed ${minHours}h minimum (requested ${computedHours}h)`);
    }


    // ── CUSTOMER PRICING TIER (server-authoritative) ──
    // Never derived from the browser, a coupon, sign-in state or email casing.
    // resolve_client_pricing_tier() normalizes the address, honours any
    // administrator-set tier, and otherwise grandfathers anyone who already
    // ordered before the 2026 price list took effect.
    let pricingTier = "standard_2026";
    try {
      const { data: tierData, error: tierErr } = await supabase.rpc("resolve_client_pricing_tier", {
        p_email: canonicalEmail,
      });
      if (tierErr) throw tierErr;
      if (tierData === "legacy_2026" || tierData === "standard_2026") pricingTier = tierData;
    } catch (e) {
      // Fail safe to the grandfathered (lower) rate rather than overcharging.
      pricingTier = "legacy_2026";
      console.warn("resolve_client_pricing_tier failed; defaulting to legacy rates:", e);
    }
    console.log("🏷️ Pricing tier resolved:", pricingTier);

    // Fetch category-based rates from app_settings (legacy Ontario engine)
    const categoryRates = await getCategoryRates(supabase);
    const rates = categoryRates[category as keyof typeof categoryRates] || categoryRates.standard;

    // Calculate subtotal using category-based pricing
    let serverSubtotal = calculateCategoryPrice(computedHours, rates as { firstHour: number; per30Min: number });
    let serverHourlyRate = serverSubtotal / computedHours; // effective hourly rate for storage
    let minimumAdjustmentCents = 0;
    let billedHours = computedHours;
    let rateSource = "app_settings.category_rates";

    // ── RATE CARD (provincial_pricing, tier-aware) ──
    // Ontario legacy customers keep the historical category_rates engine so
    // their totals are byte-identical to what they have always paid. Every
    // other combination resolves an explicit rate card; a live province with
    // no card is refused rather than silently charged Ontario prices.
    let provincialPayout: number | null = null;
    const usesRateCard = serviceProvince !== "ON" || pricingTier !== "legacy_2026";
    if (usesRateCard) {
      const { data: ppRows } = await supabase
        .from("provincial_pricing")
        .select("service_id, pricing_tier, client_hourly_price, provider_hourly_payout, minimum_booking_hours")
        .eq("province", serviceProvince)
        .eq("pricing_tier", pricingTier)
        .eq("active", true)
        .in("service_id", [category, "default"]);
      const priceRow =
        (ppRows || []).find((r: { service_id: string }) => r.service_id === category) ||
        (ppRows || []).find((r: { service_id: string }) => r.service_id === "default");
      if (!priceRow?.client_hourly_price) {
        console.warn("🚫 No rate card configured", { serviceProvince, category, pricingTier });
        return new Response(
          JSON.stringify({
            error: "provincial_pricing_not_configured",
            province: serviceProvince,
            message: "Pricing for this province has not been set up yet. Please contact our office.",
          }),
          { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } },
        );
      }
      const cardMinHours = Number(priceRow.minimum_booking_hours) || 0;
      billedHours = Math.max(computedHours, cardMinHours);
      serverHourlyRate = Number(priceRow.client_hourly_price);
      // Integer cents only — never floating-point money.
      const rateCents = Math.round(serverHourlyRate * 100);
      const workedCents = Math.round(rateCents * computedHours);
      const billedCents = Math.round(rateCents * billedHours);
      minimumAdjustmentCents = billedCents - workedCents;
      serverSubtotal = billedCents / 100;
      if (priceRow.provider_hourly_payout) provincialPayout = Number(priceRow.provider_hourly_payout);
      rateSource = `provincial_pricing:${serviceProvince}:${category}:${pricingTier}`;
      console.log("🍁 Rate card applied —", JSON.stringify({ serviceProvince, pricingTier, serverHourlyRate, billedHours }));
    }


    // Surge: check app_settings for any active surge, default to 0
    let serverFlatSurge = 0;
    try {
      const { data: surgeData } = await supabase
        .from("app_settings")
        .select("setting_value")
        .eq("setting_key", "surge_flat_amount")
        .maybeSingle();
      if (surgeData?.setting_value) {
        const parsed = Number(surgeData.setting_value);
        if (!isNaN(parsed) && parsed >= 0 && parsed <= 200) {
          serverFlatSurge = parsed;
        }
      }
    } catch {
      // No surge configured, default to 0
    }

    // ── RUSH (ASAP) FEE — server-authoritative, integer cents ──
    // Configured in app_settings: asap_pricing_enabled + asap_multiplier.
    // The browser never determines this amount.
    const rushSelected = is_asap === true;
    let serverRushFee = 0;
    if (rushSelected) {
      let rushEnabled = true;
      let rushMultiplier = 1.25;
      try {
        const { data: asapRows } = await supabase
          .from("app_settings")
          .select("setting_key, setting_value")
          .in("setting_key", ["asap_pricing_enabled", "asap_multiplier"]);
        for (const row of asapRows || []) {
          if (row.setting_key === "asap_pricing_enabled") {
            rushEnabled = String(row.setting_value) === "true";
          } else if (row.setting_key === "asap_multiplier") {
            const m = Number(row.setting_value);
            if (isFinite(m) && m >= 1 && m <= 3) rushMultiplier = m;
          }
        }
      } catch {
        // fall back to defaults above
      }
      if (rushEnabled && rushMultiplier > 1) {
        const subtotalCents = Math.round(serverSubtotal * 100);
        const rushCents = Math.round(subtotalCents * (rushMultiplier - 1));
        serverRushFee = rushCents / 100;
      }
      console.log("⚡ Rush pricing —", JSON.stringify({ rushEnabled, rushMultiplier, serverRushFee }));
    }

    // surge_amount carries every surcharge line (rush + flat surge) so downstream
    // total arithmetic (PaymentIntent verification, invoices) stays consistent.
    const serverSurge = Math.round((serverFlatSurge + serverRushFee) * 100) / 100;

    let preTax = Math.round((serverSubtotal + serverSurge) * 100) / 100;

    // Apply minimum booking fee
    if (preTax < categoryRates.minimumBookingFee) {
      preTax = categoryRates.minimumBookingFee;
    }

    // Authoritative taxability (integer-cents engine, shared by every channel)
    const isTaxable = isTaxableService(serviceCode);


    // ═══════════════════════════════════════════════════════════════
    // PROVIDER PAY RATE SNAPSHOT — locked to this booking forever.
    // Phase 8 rule: the rate comes ONLY from the approved provincial rate
    // table (Ontario PSW = $21.00/hour for every service). It is never derived
    // from the client price, the service category or any premium.
    // ═══════════════════════════════════════════════════════════════
    let snapshotPswPayRate: number | null = null;
    try {
      const { data: rateRow } = await supabase
        .from("provider_earning_rates")
        .select("rate_cents")
        .eq("province", serviceProvince || "ON")
        .eq("provider_type", "psw")
        .eq("is_active", true)
        .maybeSingle();
      if (rateRow?.rate_cents) snapshotPswPayRate = Number(rateRow.rate_cents) / 100;
    } catch (e) {
      console.warn("Could not read approved provider rate:", e);
    }
    if (provincialPayout != null) {
      console.log("ℹ️ Rate-card provider payout is informational only and is NOT applied:", provincialPayout);
    }
    console.log("🔒 Provider pay rate locked to booking:", snapshotPswPayRate, "province:", serviceProvince);

    // ── PROVINCE TAX (fail closed outside Ontario) ──
    // Ontario keeps its HST rules untouched. Any other province must have an
    // approved per-service tax matrix; otherwise the order is refused.
    let provinceTaxBps: number | undefined;
    if (serviceProvince !== "ON") {
      const { data: taxRow } = await supabase
        .from("provinces").select("tax_config").eq("code", serviceProvince).maybeSingle();
      const bps = taxBpsForProvince(
        (taxRow?.tax_config ?? null) as ProvinceTaxConfig | null,
        serviceCode as ServiceCode,
        serviceProvince,
      );
      if (bps == null) {
        console.warn("🚫 Booking rejected — province tax treatment not approved", { serviceProvince, serviceCode });
        return new Response(
          JSON.stringify({ error: "province_tax_not_configured", province: serviceProvince,
            message: "Bookings are not open in this province yet." }),
          { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      provinceTaxBps = bps;
    }

    // ── AUTHORITATIVE TOTALS (integer cents) ──
    const breakdown = computeOrderTotals({
      subtotal: preTax,
      parking: parking_fee,
      service: serviceCode,
      taxBps: provinceTaxBps,
    });
    const serverParkingFee = breakdown.parking;
    const hstAmount = breakdown.hst;
    const serverTotal = breakdown.total;

    // ── IMMUTABLE PRICING SNAPSHOT ──
    // Written once; a DB trigger blocks any later rewrite. Receipts and
    // reconciliation read this, never today's price list.
    const pricingSnapshot = {
      version: 1,
      pricing_rule_version: "2026-09-price-list",
      calculated_at: new Date().toISOString(),
      service_code: serviceCode,
      service_category: category,
      province: serviceProvince,
      currency: "CAD",
      pricing_tier: pricingTier,
      rate_source: rateSource,
      base_hourly_rate_cents: Math.round(serverHourlyRate * 100),
      hours: computedHours,
      billed_hours: billedHours,
      minimum_adjustment_cents: minimumAdjustmentCents,
      surge_cents: Math.round(serverFlatSurge * 100),
      rush_cents: Math.round(serverRushFee * 100),
      subtotal_cents: breakdown.subtotalCents,
      tax_classification: isTaxable ? "hst_taxable" : "exempt",
      tax_rate_bps: isTaxable ? HST_RATE_BPS : 0,
      tax_cents: breakdown.hstCents,
      parking_cents: breakdown.parkingCents,
      discount_cents: 0,
      total_cents: breakdown.totalCents,
    };


    console.log(
      "💰 Pricing breakdown —",
      JSON.stringify({
        serviceCode,
        subtotalCents: breakdown.subtotalCents,
        hstCents: breakdown.hstCents,
        parkingCents: breakdown.parkingCents,
        totalCents: breakdown.totalCents,
        isTaxable,
      })
    );

    // ═══════════════════════════════════════════════════════════════
    // PAYMENT AUTHORITY GATE
    // Never trust client-supplied `payment_status` or
    // `stripe_payment_intent_id`. Only admins may set privileged values
    // like "paid"/"invoice-pending" or attach a PaymentIntent id. Any
    // PaymentIntent id must be independently verified with Stripe.
    // Public callers are pinned to the safe "awaiting_payment" draft flow.
    // ═══════════════════════════════════════════════════════════════
    let callerIsAdmin = false;
    try {
      const authHeader = req.headers.get("Authorization");
      if (authHeader?.startsWith("Bearer ")) {
        const anonKey = Deno.env.get("SUPABASE_ANON_KEY")!;
        const authClient = createClient(supabaseUrl, anonKey, {
          global: { headers: { Authorization: authHeader } },
        });
        const token = authHeader.replace("Bearer ", "");
        const { data: claims } = await authClient.auth.getClaims(token);
        const callerId = claims?.claims?.sub as string | undefined;
        if (callerId) {
          const { data: adminRole } = await supabase
            .from("user_roles").select("role")
            .eq("user_id", callerId).eq("role", "admin").maybeSingle();
          callerIsAdmin = !!adminRole;
        }
      }
    } catch (e) {
      console.warn("[create-booking] admin check failed, treating as public:", e);
    }

    let effectivePaymentStatusIn: string = payment_status;
    let effectivePI: string | null = stripe_payment_intent_id || null;

    const PUBLIC_ALLOWED = new Set(["awaiting_payment"]);
    if (!callerIsAdmin) {
      if (payment_status && !PUBLIC_ALLOWED.has(payment_status)) {
        console.warn("[create-booking] blocked non-admin attempt to set payment_status", {
          attempted: payment_status,
          ip: clientIp,
        });
      }
      // Always pin public callers to the unpaid draft — including when the
      // request leaves payment_status out. Previously an omitted value fell
      // through to "invoice-pending", which confirmed and dispatched an
      // order nobody had paid for.
      effectivePaymentStatusIn = "awaiting_payment";
      if (effectivePI) {
        console.warn("[create-booking] ignoring client-supplied stripe_payment_intent_id (non-admin)", {
          attempted: effectivePI,
          ip: clientIp,
        });
        effectivePI = null;
      }
    } else if (effectivePI) {
      // Admin path with a PI attached — verify with Stripe before honoring it.
      const stripeSecret = Deno.env.get("STRIPE_SECRET_KEY");
      if (!stripeSecret) {
        return new Response(
          JSON.stringify({ error: "Payment verification unavailable" }),
          { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      const stripe = new Stripe(stripeSecret, { apiVersion: "2023-10-16" });
      const verification = await verifyStripePayment(stripe, effectivePI, {
        expectedAmountCents: Math.round(serverTotal * 100),
        expectedCurrency: "cad",
      });
      if (!verification.ok) {
        console.error("[create-booking] Stripe verification FAILED", {
          pi: effectivePI,
          code: verification.code,
          reason: verification.reason,
        });
        return new Response(
          JSON.stringify({ error: verification.reason, code: verification.code }),
          { status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      // Idempotency: PI must not already be attached to another booking
      const { data: dupBooking } = await supabase
        .from("bookings").select("id").eq("stripe_payment_intent_id", effectivePI).maybeSingle();
      if (dupBooking) {
        console.warn("[create-booking] duplicate PI replay blocked", { pi: effectivePI });
        return new Response(
          JSON.stringify({ error: "PaymentIntent already used", code: "duplicate_pi" }),
          { status: 409, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
    }

    // ═══════════════════════════════════════════════════════════════
    // BOOKING-FIRST ARCHITECTURE
    // When payment_status === "awaiting_payment", the row is created
    // BEFORE Stripe is charged. status is held at "awaiting_payment" so
    // PSWs cannot see/claim the job until the webhook flips it to "pending".
    // ═══════════════════════════════════════════════════════════════
    const isDraftBooking = effectivePaymentStatusIn === "awaiting_payment";
    const initialBookingStatus = isDraftBooking ? "awaiting_payment" : "pending";
    const initialPaymentStatus = effectivePaymentStatusIn || "invoice-pending";


    // Insert booking WITHOUT booking_code — the DB trigger assigns it
    const { data, error } = await supabase
      .from("bookings")
      .insert({
        user_id: user_id || null,
        client_name: canonicalName,
        client_first_name: client_first_name || null,
        client_last_name: client_last_name || null,
        client_email: canonicalEmail,
        client_phone: canonicalPhone,
        client_address,
        client_postal_code: normalizedClientPostal,
        patient_name,
        patient_first_name: patient_first_name || null,
        patient_last_name: patient_last_name || null,
        patient_address,
        patient_postal_code: normalizedPatientPostal,
        patient_relationship: patient_relationship || null,
        preferred_gender: preferred_gender || null,
        preferred_languages: preferred_languages || null,
        scheduled_date,
        start_time,
        end_time,
        hours: computedHours,
        hourly_rate: Math.round(serverHourlyRate * 100) / 100,
        psw_pay_rate: snapshotPswPayRate,
        subtotal: Math.round(serverSubtotal * 100) / 100,
        surge_amount: serverSurge,
        rush_fee: Math.round(serverRushFee * 100) / 100,
        parking_fee: serverParkingFee,
        total: serverTotal,
        is_taxable: isTaxable,
        pricing_tier: pricingTier,
        pricing_snapshot: pricingSnapshot,

        hst_amount: hstAmount,
        service_type: serviceTypeArr,
        status: initialBookingStatus,
        payment_status: initialPaymentStatus,
        stripe_payment_intent_id: effectivePI,
        is_asap: is_asap || false,
        is_transport_booking: is_transport_booking || false,
        pickup_address: pickup_address || null,
        pickup_postal_code: normalizedPickupPostal,
        dropoff_address: dropoff_address || null,
        special_notes: special_notes || null,
        care_conditions: care_conditions || [],
        care_conditions_other: care_conditions_other || null,
        street_number: finalStreetNumber,
        street_name: finalStreetName,
        unit_number: unit_number || null,
        buzzer_code: buzzer_code || null,
        entry_point: entry_point || null,
        psw_assigned: null,
        psw_first_name: null,
        payer_type: payer_type || "client",
        payer_name: payer_name || null,
        payment_terms_days: payment_terms_days || null,
        due_date: due_date || null,
        cc_email: cc_email || null,
        booking_group_id: booking_group_id || null,
        visit_index: visit_index ?? null,
        // Provincial context — the province guard above is the authority.
        service_province: serviceProvince,
        service_city: extractCity(patient_address || client_address, null) || null,
        pricing_region: serviceProvince,
        required_provider_type: requiredProviderType,
        provincial_policy_version: provincialPolicyVersion,
        provincial_agreement_version: provincialAgreementVersion,
      })
      .select("id, booking_code, created_at, scheduled_date, start_time, end_time, total, status, payment_status, service_type, client_name, client_email")
      .single();

    if (error) {
      console.error("❌ Booking insert error:", error);
      return new Response(
        JSON.stringify({ error: "Failed to create booking. Please try again." }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    console.log("✅ Booking created:", data.id, "Code:", data.booking_code, "Category:", category, "HST:", hstAmount, "Total:", serverTotal, "Draft:", isDraftBooking);

    // ═══════════════════════════════════════════════════════════════
    // BOOKING-FIRST: For draft bookings (awaiting_payment), return early.
    // No emails, no invoices, no dispatch. The stripe-webhook will:
    //   1. Flip payment_status: awaiting_payment → paid
    //   2. Flip status: awaiting_payment → pending
    //   3. Trigger confirmation email + invoice + PSW dispatch
    // ═══════════════════════════════════════════════════════════════
    if (isDraftBooking) {
      console.log("🧾 Draft booking created (awaiting_payment) — skipping email/invoice/dispatch:", data.booking_code);
      return new Response(
        JSON.stringify({
          booking_id: data.id,
          booking_code: data.booking_code,
          created_at: data.created_at,
          scheduled_date: data.scheduled_date,
          start_time: data.start_time,
          end_time: data.end_time,
          subtotal: Math.round(serverSubtotal * 100) / 100,
          surge_amount: serverSurge,
          rush_fee: Math.round(serverRushFee * 100) / 100,
          rush_selected: rushSelected,
          parking_fee: serverParkingFee,
          hst: hstAmount,
          total: data.total,
          status: data.status,
          payment_status: data.payment_status,
          service_type: data.service_type,
          service_category: category,
          client_name: data.client_name,
          client_email: data.client_email,
          draft: true,
        }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // ── Send order confirmation email to client (admin/manual orders only) ──
    // For Stripe-paid orders, the stripe-webhook sends confirmation after payment succeeds.
    if (!effectivePI) {
      try {
        const { data: existingConfirmation } = await supabase
          .from("email_history")
          .select("id")
          .eq("template_key", "order-confirmation")
          .eq("to_email", canonicalEmail)
          .ilike("subject", `%${data.booking_code}%`)
          .maybeSingle();

        if (!existingConfirmation) {
          const serviceLabel = serviceTypeArr.join(", ") || "Home Care";
          const cityOrPostal = (patient_address || client_address || "").split(",").slice(-2, -1)[0]?.trim()
            || normalizedPatientPostal || normalizedClientPostal || "Ontario";
          const firstName = client_first_name || client_name?.split(" ")[0] || "there";

          const confirmHtml = `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"/><meta name="viewport" content="width=device-width,initial-scale=1"/>
<style>*{margin:0;padding:0;box-sizing:border-box}body{font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;color:#1a1a2e;background:#f9fafb}
.wrap{max-width:600px;margin:0 auto;background:#fff;border-radius:12px;overflow:hidden;border:1px solid #e5e7eb}
.hdr{background:#1a1a2e;padding:32px 24px;text-align:center}.hdr h1{color:#fff;font-size:22px;margin-bottom:4px}.hdr p{color:#94a3b8;font-size:13px}
.body{padding:32px 24px}.body h2{font-size:18px;color:#1a1a2e;margin-bottom:16px}
.body p{font-size:14px;color:#4b5563;line-height:1.7;margin-bottom:16px}
.details{background:#f1f5f9;border-radius:8px;padding:20px;margin:20px 0}
.details .row{display:flex;justify-content:space-between;padding:8px 0;font-size:14px;border-bottom:1px solid #e2e8f0}
.details .row:last-child{border-bottom:none}.details .label{color:#6b7280;font-weight:500}.details .val{color:#1a1a2e;font-weight:600}
.next{background:#f0fdf4;border:1px solid #bbf7d0;border-radius:8px;padding:16px;margin:20px 0}
.next h3{font-size:14px;color:#166534;margin-bottom:8px}.next ul{list-style:none;padding:0}.next li{font-size:13px;color:#15803d;padding:4px 0}
.next li::before{content:"\\2713 ";font-weight:bold}
.ftr{text-align:center;padding:24px;border-top:1px solid #e5e7eb}.ftr p{font-size:11px;color:#9ca3af;line-height:1.6}
</style></head><body>
<div class="wrap">
<div class="hdr"><h1>PSW Direct</h1><p>Your Order is Confirmed</p></div>
<div class="body">
<h2>Hello ${firstName},</h2>
<p>Your order has been successfully received and confirmed.</p>
<p>We are currently assigning a Personal Support Worker (PSW) to your request. Please be patient while we match you with the best available provider in your area.</p>
<div class="details">
<div class="row"><span class="label">Order Reference</span><span class="val">${data.booking_code}</span></div>
<div class="row"><span class="label">Service Type</span><span class="val">${serviceLabel}</span></div>
<div class="row"><span class="label">Date</span><span class="val">${scheduled_date}</span></div>
<div class="row"><span class="label">Time</span><span class="val">${start_time} – ${end_time}</span></div>
<div class="row"><span class="label">Duration</span><span class="val">${computedHours}h</span></div>
<div class="row"><span class="label">Location</span><span class="val">${cityOrPostal}</span></div>
</div>
<div class="next">
<h3>What Happens Next</h3>
<ul><li>A PSW will be assigned shortly</li><li>You will receive a follow-up notification once your PSW accepts the job</li></ul>
</div>
<p>If you have any urgent questions, please contact us at <strong>(249) 288-4787</strong>.</p>
<p>Thank you for choosing PSW Direct.</p>
</div>
<div class="ftr"><p>PSW Direct — Private Home Care, Ontario<br/>(249) 288-4787 · pswdirect.com</p></div>
</div></body></html>`;

          const emailUrl = `${supabaseUrl}/functions/v1/send-email`;
          const confirmRes = await fetch(emailUrl, {
            method: "POST",
            headers: { "Content-Type": "application/json", Authorization: `Bearer ${serviceRoleKey}` },
            body: JSON.stringify({
              to: canonicalEmail,
              subject: `Your PSW Direct Order is Confirmed — ${data.booking_code}`,
              body: `Hello ${firstName}, your order ${data.booking_code} has been confirmed. We are assigning a PSW to your request.`,
              htmlBody: confirmHtml,
              template_key: "order-confirmation",
            }),
          });

          if (confirmRes.ok) {
            console.log("📧 Order confirmation email sent to", canonicalEmail, "for", data.booking_code);
            await supabase.from("email_history").insert({
              template_key: "order-confirmation",
              to_email: canonicalEmail,
              subject: `Your PSW Direct Order is Confirmed — ${data.booking_code}`,
              html: confirmHtml,
              status: "sent",
            });
          } else {
            console.warn("⚠️ Order confirmation email failed:", await confirmRes.text());
          }
        } else {
          console.log("⏭️ Order confirmation already sent for", data.booking_code);
        }
      } catch (confirmErr) {
        console.warn("⚠️ Order confirmation email error (non-fatal):", confirmErr);
      }
    }

    // ── Geocode service address (resilient pipeline; never fails the order) ──
    try {
      const start = startLocation({
        is_transport_booking,
        pickup_address,
        pickup_postal_code: normalizedPickupPostal,
        patient_address,
        patient_postal_code: normalizedPatientPostal,
        client_address,
        client_postal_code: normalizedClientPostal,
      });
      const serviceAddress = start.address;
      const fallbackPostal = start.isPickup ? start.postalCode : normalizedPatientPostal || normalizedClientPostal || null;
      const rawAddressSnapshot = [serviceAddress, fallbackPostal || ""]
        .filter(Boolean)
        .join(" ")
        .trim();
      let geoLat: number | null = null;
      let geoLng: number | null = null;
      let geoSource: string | null = null;
      let geoStatus: "success" | "approximate" | "postal_fallback" | "failed" = "failed";
      let geoConfidence: number | null = null;
      let errorCode: string | null = null;
      let errorMsg: string | null = null;
      let attempts = 0;

      // 0) Trust client autocomplete coords if provided
      const cLat = parseFloat(geocode_lat);
      const cLng = parseFloat(geocode_lng);
      // The address search fills the home address, so it cannot place a pick-up.
      if (!start.isPickup && !isNaN(cLat) && !isNaN(cLng) && cLat !== 0 && cLng !== 0) {
        geoLat = cLat;
        geoLng = cLng;
        geoSource = client_geocode_source || "client_autocomplete";
        geoConfidence = parseFloat(geocode_confidence) || 0.6;
        geoStatus = geoConfidence >= 0.4 ? "success" : "approximate";
      }

      const tryNominatim = async (url: string): Promise<any[] | null> => {
        try {
          const ctrl = new AbortController();
          const t = setTimeout(() => ctrl.abort(), 6000);
          const res = await fetch(url, {
            headers: { "User-Agent": "PSWDirect/1.0", "Accept-Language": "en-CA" },
            signal: ctrl.signal,
          });
          clearTimeout(t);
          if (res.status === 429) {
            errorCode = "RATE_LIMITED";
            errorMsg = "Nominatim rate limit (429)";
            return null;
          }
          if (!res.ok) {
            errorCode = "API_TIMEOUT";
            errorMsg = `HTTP ${res.status}`;
            return null;
          }
          return await res.json();
        } catch (e) {
          errorCode = "API_TIMEOUT";
          errorMsg = String((e as Error)?.message || e);
          return null;
        }
      };

      // 0b) Google (authoritative) before any OpenStreetMap attempt.
      if (geoLat === null && serviceAddress.trim().length >= 5) {
        try {
          const { googleGeocodeAddress, googleMapsConfigured } = await import("../_shared/googleGeocode.ts");
          const { stripUnitNoise } = await import("../_shared/resilientGeocode.ts");
          const { validateGeocode } = await import("../_shared/geoSanity.ts");
          if (googleMapsConfigured()) {
            attempts++;
            const postalForQuery = start.postalCode || "";
            const cleaned = stripUnitNoise(serviceAddress);
            const query = [cleaned, postalForQuery, "Ontario", "Canada"].filter(Boolean).join(", ");
            const hit = await googleGeocodeAddress(query);
            if (hit) {
              const sanity = await validateGeocode(hit.lat, hit.lng, {
                postalCode: postalForQuery || null,
                address: serviceAddress,
              });
              if (sanity.ok) {
                geoLat = hit.lat;
                geoLng = hit.lng;
                geoSource = `google_${hit.precision}`;
                const exact = hit.precision === "rooftop" || hit.precision === "street";
                geoConfidence = hit.precision === "rooftop" ? 0.95 : hit.precision === "street" ? 0.8 : 0.3;
                geoStatus = exact ? (hit.partialMatch ? "approximate" : "success") : "postal_fallback";
                errorCode = null;
                errorMsg = null;
              } else {
                console.warn(`⚠️ Google geocode rejected — ${sanity.distanceKm?.toFixed(1)}km from postal/city reference`);
              }
            }
          }
        } catch (e) {
          console.error("Google geocode stage failed:", String((e as Error)?.message || e));
        }
      }

      // 1) Full-address attempt + 1 retry on transient failure
      if (geoLat === null && serviceAddress.trim().length >= 5) {
        const { stripUnitNoise } = await import("../_shared/resilientGeocode.ts");
        const { validateGeocode } = await import("../_shared/geoSanity.ts");
        const cleanedAddress = stripUnitNoise(serviceAddress);
        const fullQuery = cleanedAddress.includes("Canada")
          ? cleanedAddress
          : [cleanedAddress, "Ontario", "Canada"].filter(Boolean).join(", ");
        const url = `https://nominatim.openstreetmap.org/search?format=json&addressdetails=1&q=${encodeURIComponent(fullQuery)}&limit=1&countrycodes=ca`;
        for (let i = 0; i < 2 && geoLat === null; i++) {
          attempts++;
          const data = await tryNominatim(url);
          if (Array.isArray(data) && data.length > 0) {
            const lat = parseFloat(data[0].lat);
            const lng = parseFloat(data[0].lon);
            if (!isNaN(lat) && !isNaN(lng)) {
              // Sanity check: reject matches that land in the wrong town.
              const sanity = await validateGeocode(lat, lng, {
                // Only validate against a postal code belonging to the same
                // address being geocoded — a client billing postal in another
                // city would wrongly reject a valid patient-address match.
                postalCode: start.postalCode,
                address: serviceAddress,
              });
              if (!sanity.ok) {
                console.warn(
                  `⚠️ Geocode rejected — ${sanity.distanceKm?.toFixed(1)}km from postal/city reference (${fullQuery})`,
                );
                errorCode = "GEOCODE_OUT_OF_AREA";
                errorMsg = `Street match ${sanity.distanceKm?.toFixed(1)}km from postal reference; rejected`;
                break;
              }
              geoLat = lat;
              geoLng = lng;
              geoSource = "full_address";
              geoConfidence = typeof data[0].importance === "number" ? data[0].importance : 0.5;
              geoStatus = geoConfidence >= 0.4 ? "success" : "approximate";
              errorCode = null;
              errorMsg = null;
              break;
            } else {
              errorCode = "INVALID_ADDRESS";
              errorMsg = "Non-numeric coordinates returned";
            }
          } else if (errorCode === null) {
            errorCode = "ZERO_RESULTS";
            errorMsg = "No matches for full address";
          }
          if (i === 0 && geoLat === null) {
            await new Promise((r) => setTimeout(r, 800));
          }
        }
      }


      // 2) Postal-code centroid fallback
      if (geoLat === null && fallbackPostal) {
        const pc = fallbackPostal
          .replace(/[^A-Za-z0-9]/g, "")
          .toUpperCase();
        if (pc.length >= 3) {
          attempts++;
          const data = await tryNominatim(
            `https://nominatim.openstreetmap.org/search?postalcode=${pc}&country=CA&format=json&limit=1`
          );
          if (Array.isArray(data) && data.length > 0) {
            geoLat = parseFloat(data[0].lat);
            geoLng = parseFloat(data[0].lon);
            geoSource = "postal_fallback";
            geoStatus = "postal_fallback";
            geoConfidence = 0.3;
            errorCode = "POSTAL_CODE_ONLY_MATCH";
            errorMsg = "Resolved via postal-code centroid only";
          }
        }
      }
      // 3) Resilient rescue — full multi-stage fallback including city + known-city table.
      //    Only runs if we still have no coordinates. Guarantees a usable lat/lng for
      //    any address where we can identify a Canadian city.
      if (geoLat === null || geoLng === null) {
        try {
          const { resilientGeocode, isGeocodeSuccess } = await import("../_shared/resilientGeocode.ts");
          const rescue = await resilientGeocode({
            address: serviceAddress || null,
            postalCode: fallbackPostal,
            city: null,
            province: "ON",
          });
          attempts += rescue.attempts;
          if (isGeocodeSuccess(rescue)) {
            geoLat = rescue.lat;
            geoLng = rescue.lng;
            geoSource = rescue.source;
            geoConfidence = rescue.confidence;
            geoStatus = rescue.fallback_level >= 5 ? "postal_fallback" : "approximate";
            errorCode = null;
            errorMsg = null;
            console.log(`🩹 Rescue geocode succeeded for booking (level=${rescue.fallback_level}, source=${rescue.source})`);
          } else {
            errorCode = rescue.error_code;
            errorMsg = rescue.error_message;
          }
        } catch (rescueErr) {
          console.warn("Rescue geocoder error (non-fatal):", rescueErr);
        }
      }

      const updates: Record<string, any> = {
        geocode_status: geoStatus,
        geocode_error_code: errorCode,
        geocode_error_message: errorMsg,
        geocode_attempts: attempts,
        geocode_last_attempt_at: new Date().toISOString(),
        geocode_confidence: geoConfidence,
        geocode_raw_address: rawAddressSnapshot || null,
        geocode_source: geoSource,
        geocode_updated_at: new Date().toISOString(),
      };
      if (geoLat !== null && geoLng !== null && !isNaN(geoLat) && !isNaN(geoLng)) {
        updates.service_latitude = geoLat;
        updates.service_longitude = geoLng;
      }
      await supabase.from("bookings").update(updates).eq("id", data.id);

      if (geoStatus === "success") {
        console.log(`📍 Geocoded ${data.booking_code}: ${geoLat},${geoLng} (${geoSource}, conf=${geoConfidence})`);
      } else {
        console.warn(`⚠️ Geocode ${geoStatus} for ${data.booking_code} (${errorCode || "n/a"})`);
        // Soft notify admin so non-success addresses surface in Unserved
        try {
          // dedupe_key is unique: one address problem can only ever raise one
          // office alert, no matter how many times this path runs.
          await supabase.from("notification_queue").upsert(
            {
              template_key: "admin-geocode-flag",
              to_email: Deno.env.get("ADMIN_NOTIFY_EMAIL") || "barrie@pswdirect.ca",
              dedupe_key: `admin-geocode-flag:v1:${data.id}`,
              channel: "email",
              payload: {
                booking_code: data.booking_code,
                booking_id: data.id,
                geocode_status: geoStatus,
                geocode_error_code: errorCode,
                raw_address: rawAddressSnapshot,
              },
              status: "pending",
            },
            { onConflict: "dedupe_key", ignoreDuplicates: true },
          );
        } catch (notifyErr) {
          console.warn("admin geocode notify enqueue failed (non-fatal):", notifyErr);
        }
      }
    } catch (geoErr) {
      console.warn("⚠️ Geocode pipeline error (non-fatal):", geoErr);
    }

    // ── Auto-generate invoice for admin-created orders (no Stripe webhook) ──
    // Use the server-decided value, never the raw request field.
    const effectivePaymentStatus = effectivePaymentStatusIn || "invoice-pending";
    if (!effectivePI) {
      try {
        // Generate proper invoice number
        let invoiceNumber = data.booking_code;
        try {
          const { data: invNum } = await supabase.rpc("generate_invoice_number");
          if (invNum) invoiceNumber = invNum;
        } catch (e) {
          console.warn("⚠️ Could not generate invoice number for admin order:", e);
        }

        const serviceTypeLabel = serviceTypeArr.join(", ") || "Home Care";
        const docStatus = effectivePaymentStatus === "paid" ? "paid" : "pending_payment";

        const invoiceHtml = `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8" /><meta name="viewport" content="width=device-width,initial-scale=1" />
<title>Invoice ${invoiceNumber}</title>
<style>
*{margin:0;padding:0;box-sizing:border-box}body{font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;color:#1a1a2e;background:#fff}
.inv{max-width:680px;margin:0 auto;padding:40px 32px}.hdr{display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:32px}
.brand h1{font-size:24px;color:#1a1a2e;margin-bottom:4px}.brand p{font-size:12px;color:#6b7280;line-height:1.5}
.meta{text-align:right}.meta .num{font-size:18px;font-weight:700}.meta .dt{font-size:12px;color:#6b7280;margin-top:4px}
.badge{display:inline-block;padding:6px 16px;border-radius:6px;font-size:13px;font-weight:700;letter-spacing:.5px;margin-top:8px}
.badge-paid{background:#f0fdf4;color:#166534;border:1px solid #16653430}
.badge-pending{background:#fefce8;color:#854d0e;border:1px solid #854d0e30}
hr{border:none;border-top:1px solid #e5e7eb;margin:24px 0}.stitle{font-size:11px;text-transform:uppercase;letter-spacing:1px;color:#9ca3af;font-weight:600;margin-bottom:12px}
.grid{display:grid;grid-template-columns:1fr 1fr;gap:16px;margin-bottom:24px}.blk label{display:block;font-size:11px;color:#9ca3af;text-transform:uppercase;letter-spacing:.5px;margin-bottom:4px}.blk p{font-size:14px;color:#1f2937}
table.pr{width:100%;border-collapse:collapse;margin:16px 0}table.pr td{padding:10px 0;font-size:14px}table.pr td:last-child{text-align:right;font-variant-numeric:tabular-nums}
table.pr tr.tot td{border-top:2px solid #1a1a2e;font-weight:700;font-size:16px;padding-top:14px}
.ftr{text-align:center;margin-top:40px;padding-top:24px;border-top:1px solid #e5e7eb}.ftr p{font-size:11px;color:#9ca3af;line-height:1.6}
@media print{body{print-color-adjust:exact;-webkit-print-color-adjust:exact}.inv{padding:20px}}
@media(max-width:480px){.hdr{flex-direction:column;gap:16px}.meta{text-align:left}.grid{grid-template-columns:1fr}}
</style></head><body>
<div class="inv">
<div class="hdr"><div class="brand"><h1>PSW Direct</h1><p>239 Grove St E, Barrie, ON L4M 2R1<br/>(249) 288-4787<br/>pswdirect.com</p></div>
<div class="meta"><div class="num">${invoiceNumber}</div><div class="dt">Issued: ${new Date().toLocaleDateString("en-CA",{year:"numeric",month:"long",day:"numeric"})}</div><div class="badge ${docStatus === "paid" ? "badge-paid" : "badge-pending"}">${docStatus === "paid" ? "PAID" : "PENDING PAYMENT"}</div></div></div>
<hr/>
<div class="stitle">Client Information</div>
<div class="grid"><div class="blk"><label>Name</label><p>${client_name}</p></div><div class="blk"><label>Email</label><p>${client_email}</p></div>${client_phone ? `<div class="blk"><label>Phone</label><p>${client_phone}</p></div>` : ""}${(patient_address || client_address || normalizedPatientPostal || normalizedClientPostal) ? `<div class="blk"><label>Service Address</label><p style="white-space:pre-line;">${[patient_address || client_address || "", normalizedPatientPostal || normalizedClientPostal || ""].filter(Boolean).join("\n")}</p></div>` : ""}</div>
${payer_type === "insurance" ? `<div class="grid"><div class="blk"><label>Payer</label><p>Insurance — ${payer_name || "N/A"}</p></div>${payment_terms_days ? `<div class="blk"><label>Terms</label><p>Net ${payment_terms_days} days</p></div>` : ""}</div>` : ""}
<hr/>
<div class="stitle">Service Details</div>
<div class="grid">
<div class="blk"><label>Order Reference</label><p>${data.booking_code}</p></div>
<div class="blk"><label>Service Type</label><p>${serviceTypeLabel}</p></div>
<div class="blk"><label>Service Date</label><p>${scheduled_date}</p></div>
<div class="blk"><label>Time</label><p>${start_time} – ${end_time}</p></div>
<div class="blk"><label>Duration</label><p>${computedHours}h</p></div>
</div>
${special_notes && String(special_notes).trim() ? `<div class="stitle">Special Notes</div>
<div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:8px;padding:12px 14px;font-size:13px;line-height:1.6;white-space:pre-line;color:#334155;margin-bottom:8px;">${String(special_notes).trim().replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;")}</div>` : ""}
<hr/>
<div class="stitle">Pricing Breakdown</div>
<table class="pr">
<tr><td>Subtotal</td><td>$${serverSubtotal.toFixed(2)}</td></tr>
${serverRushFee > 0 ? `<tr><td>Rush Fee</td><td>$${serverRushFee.toFixed(2)}</td></tr>` : ""}
${serverSurge - serverRushFee > 0.004 ? `<tr><td>Surge Fee</td><td>$${(serverSurge - serverRushFee).toFixed(2)}</td></tr>` : ""}
${serverParkingFee > 0 ? `<tr><td>Parking Fee</td><td>$${serverParkingFee.toFixed(2)}</td></tr>` : ""}
${hstAmount > 0 ? `<tr><td>HST (13%)</td><td>$${hstAmount.toFixed(2)}</td></tr>` : ""}
<tr class="tot"><td>Total</td><td>$${serverTotal.toFixed(2)} CAD</td></tr>
</table>
<div class="ftr"><p>PSW Direct — Private Home Care, Ontario<br/>(249) 288-4787 · pswdirect.com<br/>Thank you for choosing PSW Direct.</p></div>
</div></body></html>`;

        const pricingSnapshot = {
          subtotal: Math.round(serverSubtotal * 100) / 100,
          surgeAmount: serverSurge,
          rushAmount: Math.round(serverRushFee * 100) / 100,
          parkingFee: serverParkingFee,
          hstAmount,
          total: serverTotal,
          hours: computedHours,
          serviceType: serviceTypeLabel,
          category,
          isTaxable,
          isAsap: is_asap || false,
          scheduledDate: scheduled_date,
          startTime: start_time,
          endTime: end_time,
          capturedAt: new Date().toISOString(),
        };

        const { error: invoiceErr } = await supabase
          .from("invoices")
          .upsert({
            booking_id: data.id,
            invoice_number: invoiceNumber,
            booking_code: data.booking_code,
            client_email,
            client_name,
            invoice_type: "client_invoice",
            subtotal: Math.round(serverSubtotal * 100) / 100,
            tax: hstAmount,
            surge_amount: Math.round((serverSurge - serverRushFee) * 100) / 100,
            rush_amount: Math.round(serverRushFee * 100) / 100,
            total: serverTotal,
            currency: "CAD",
            status: "generated",
            document_status: docStatus,
            service_type: serviceTypeLabel,
            duration_hours: computedHours,
            pricing_snapshot: pricingSnapshot,
            html_snapshot: invoiceHtml,
            payer_type: payer_type || "client",
            payer_name: payer_name || null,
            payment_terms_days: payment_terms_days || null,
            due_date: due_date || null,
            paid_at: effectivePaymentStatus === "paid" ? new Date().toISOString() : null,
            client_phone: (typeof client_phone !== "undefined" ? client_phone : null) || null,
            client_address: patient_address || client_address || null,
            client_postal_code: normalizedPatientPostal || normalizedClientPostal || null,
            client_province: "ON",
          }, { onConflict: "booking_id,invoice_type" });

        if (invoiceErr) {
          console.warn("⚠️ Admin order invoice insert failed:", invoiceErr.message);
        } else {
          console.log(`📄 [${data.booking_code}] Invoice ${invoiceNumber} created for admin order (${docStatus})`);
          // Send invoice email immediately on booking creation
          if (data.client_email) {
            try {
              await fetch(`${supabaseUrl}/functions/v1/send-invoice-email`, {
                method: "POST",
                headers: { "Content-Type": "application/json", Authorization: `Bearer ${serviceRoleKey}` },
                body: JSON.stringify({ booking_id: data.id }),
              });
              console.log(`📧 [${data.booking_code}] Invoice email dispatched on creation`);
            } catch (e) {
              console.warn("⚠️ Auto invoice email failed:", (e as any)?.message || e);
            }
          }
        }
      } catch (e) {
        console.warn("⚠️ Admin order invoice generation error:", e);
      }
    }


    // Dispatch notification ONLY for confirmed-paid orders.
    // For Stripe-paid client bookings, the stripe-webhook handles dispatch on payment_intent.succeeded.
    // This path is only for admin-created orders that are marked "paid" at creation time.
    if (effectivePaymentStatus === "paid" && !effectivePI) {
      try {
        const notifyUrl = `${supabaseUrl}/functions/v1/notify-psws`;
        const notifyResponse = await fetch(notifyUrl, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${serviceRoleKey}`,
          },
          body: JSON.stringify({
            booking_id: data.id,
            booking_code: data.booking_code,
            city: extractCity(patient_address || client_address, null) || "",
            service_type: serviceTypeArr,
            scheduled_date: data.scheduled_date,
            start_time: data.start_time,
            end_time,
            hours: computedHours,
            is_asap: is_asap || false,
            patient_postal_code: patient_postal_code || client_postal_code || null,
            patient_address: patient_address || client_address || null,
            preferred_gender: preferred_gender || null,
            preferred_languages: preferred_languages || null,
            is_transport_booking: is_transport_booking || false,
          }),
        });

        const notifyResult = await notifyResponse.text();
        if (!notifyResponse.ok) {
          console.warn("PSW notification request failed:", notifyResponse.status, notifyResult);
        } else {
          console.log("📣 PSW notification request completed:", notifyResult);
        }
      } catch (e) {
        console.warn("Push notification setup failed:", e);
      }
    } else if (effectivePaymentStatus === "invoice-pending" && !effectivePI) {
      // Admin-created invoice-pending orders: dispatch immediately so PSWs can claim
      try {
        const notifyUrl = `${supabaseUrl}/functions/v1/notify-psws`;
        const notifyResponse = await fetch(notifyUrl, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${serviceRoleKey}`,
          },
          body: JSON.stringify({
            booking_id: data.id,
            booking_code: data.booking_code,
            city: extractCity(patient_address || client_address, null) || "",
            service_type: serviceTypeArr,
            scheduled_date: data.scheduled_date,
            start_time: data.start_time,
            end_time,
            hours: computedHours,
            is_asap: is_asap || false,
            patient_postal_code: patient_postal_code || client_postal_code || null,
            patient_address: patient_address || client_address || null,
            preferred_gender: preferred_gender || null,
            preferred_languages: preferred_languages || null,
            is_transport_booking: is_transport_booking || false,
          }),
        });
        const notifyResult = await notifyResponse.text();
        console.log("📣 Admin order dispatch completed:", notifyResponse.status, notifyResult);
      } catch (e) {
        console.warn("Admin order dispatch failed:", e);
      }
    } else {
      console.log("⏳ Skipping PSW dispatch — Stripe payment pending, webhook will handle dispatch (status:", effectivePaymentStatus, ", PI:", effectivePI ? "yes" : "no", ")");
    }

    return new Response(
      JSON.stringify({
        booking_id: data.id,
        booking_code: data.booking_code,
        created_at: data.created_at,
        scheduled_date: data.scheduled_date,
        start_time: data.start_time,
        end_time: data.end_time,
        subtotal: Math.round(serverSubtotal * 100) / 100,
        surge_amount: serverSurge,
        rush_fee: Math.round(serverRushFee * 100) / 100,
        rush_selected: rushSelected,
        parking_fee: serverParkingFee,
        hst: hstAmount,
        total: data.total,
        status: data.status,
        payment_status: data.payment_status,
        service_type: data.service_type,
        service_category: category,
        client_name: data.client_name,
        client_email: data.client_email,
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error: unknown) {
    console.error("Create booking error:", error);
    return new Response(
      JSON.stringify({ error: "An unexpected error occurred. Please try again." }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
