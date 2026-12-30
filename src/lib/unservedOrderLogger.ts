import { supabase } from "@/integrations/supabase/client";
import { getCoordinatesFromPostalCode, normalizeCanadianPostalCode } from "@/lib/postalCodeUtils";

interface UnservedOrderData {
  postalCode: string;
  city?: string;
  address?: string;
  serviceType?: string;
  tasks?: string[];
  requestedStartTime?: string;
  radiusCheckedKm: number | null;
  pswCountFound: number;
  reason?: string;
  severity?: "low" | "medium" | "high" | "critical";
  sourceTable?: string;
  sourceEventId?: string;
  notes?: string;
  distanceKm?: number;
  clientName?: string;
  clientPhone?: string;
  clientEmail?: string;
  bookingId?: string;
  bookingCode?: string;
  paymentIntentId?: string;
  paymentStatus?: string;
  fullClientPayload?: Record<string, any>;
}

// Best-effort recovery of contact info from upstream payload so we never
// drop a row with blank client name/phone/email when the data exists somewhere.
const enrichClientInfo = (d: UnservedOrderData) => {
  const p = d.fullClientPayload || {};
  const pick = (...keys: string[]) =>
    keys.map(k => p[k]).find(v => typeof v === "string" && v.trim()) || null;
  return {
    client_name: d.clientName || pick("clientName", "client_name", "name", "fullName") || null,
    client_phone: d.clientPhone || pick("clientPhone", "client_phone", "phone", "phoneNumber") || null,
    client_email: d.clientEmail || pick("clientEmail", "client_email", "email") || null,
    address: d.address || pick("address", "fullAddress", "serviceAddress", "street") || null,
  };
};

const SAVE_ATTEMPT_TIMEOUT_MS = 8000;

/** True only when the office log confirmed it stored the request. */
const confirmsSaved = (reply: any): boolean => reply?.ok === true;

const withTimeout = async (attempt: () => Promise<boolean>): Promise<boolean> => {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race([
      attempt(),
      new Promise<boolean>((resolve) => { timer = setTimeout(() => resolve(false), SAVE_ATTEMPT_TIMEOUT_MS); }),
    ]);
  } catch {
    return false;
  } finally {
    clearTimeout(timer);
  }
};

/**
 * Sends a booking request that could not go ahead to the office.
 * Never throws. Returns true only when the office log confirmed the save, so
 * callers can tell the client to phone when it did not arrive.
 * Deduplication: same phone+postal within 15 minutes updates the existing row.
 */
export const logUnservedOrder = async (data: UnservedOrderData): Promise<boolean> => {
  try {
    const enriched = enrichClientInfo(data);
    const hasContact = [enriched.client_phone, enriched.client_email, data.paymentIntentId].some((v) => !!v?.trim());
    if (!hasContact) {
      console.info("[UnservedOrder] Skipped — anonymous abandoned session (no phone/email/payment_intent_id)");
      return false;
    }

    const normalized = normalizeCanadianPostalCode(data.postalCode);
    const postalFsa = normalized.formatted
      ? normalized.formatted.substring(0, 3).toUpperCase()
      : data.postalCode?.substring(0, 3).toUpperCase() || null;

    const coords = getCoordinatesFromPostalCode(data.postalCode);
    const body = {
      postal_code_raw: normalized.formatted ?? data.postalCode,
      postal_fsa: postalFsa,
      city: data.city ?? null,
      address: enriched.address,
      service_type: data.serviceType ?? null,
      tasks: data.tasks ?? null,
      requested_start_time: data.requestedStartTime ?? null,
      radius_checked_km: data.radiusCheckedKm,
      psw_count_found: data.pswCountFound,
      lat: coords?.lat ?? null,
      lng: coords?.lng ?? null,
      reason: data.reason || "NO_PSW_IN_RADIUS",
      severity: data.severity ?? null,
      source_table: data.sourceTable ?? null,
      source_event_id: data.sourceEventId ?? null,
      booking_id: data.bookingId ?? null,
      booking_code: data.bookingCode ?? null,
      payment_status: data.paymentStatus ?? null,
      notes: data.notes ?? null,
      client_name: enriched.client_name,
      client_phone: enriched.client_phone,
      client_email: enriched.client_email,
      distance_km: data.distanceKm ?? null,
    };

    // Route through the log-unserved-order edge function. The public RLS
    // INSERT policy has been removed; only service_role (the edge function)
    // can write to unserved_orders.
    const saved =
      (await withTimeout(async () => {
        const { data: reply, error } = await supabase.functions.invoke("log-unserved-order", { body });
        return !error && confirmsSaved(reply);
      })) ||
      // Second try without the visitor's session, so a stale sign-in cannot block it.
      (await withTimeout(async () => {
        const response = await fetch(`${import.meta.env.VITE_SUPABASE_URL}/functions/v1/log-unserved-order`, {
          method: "POST",
          headers: { apikey: import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY, "Content-Type": "application/json" },
          body: JSON.stringify(body),
        });
        return response.ok && confirmsSaved(await response.json());
      }));

    if (!saved) console.warn("[UnservedOrder] The office log did not confirm this request");
    return saved;
  } catch (err) {
    console.warn("[UnservedOrder] Non-blocking error:", err);
    return false;
  }
};
