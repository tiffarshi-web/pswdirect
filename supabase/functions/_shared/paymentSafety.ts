// Payment-safety rules shared by order creation, dispatch and the Stripe
// webhook. Pure functions only (no Deno/npm imports) so they can be unit
// tested from the app's test runner. The database enforces the same
// "cleared" rule in public.booking_payment_cleared().

/**
 * An order may be dispatched or claimed only when it is paid, or when the
 * office created it as an invoice order with no card payment attached.
 */
export function isPaymentCleared(
  paymentStatus: string | null | undefined,
  stripePaymentIntentId: string | null | undefined,
): boolean {
  const status = paymentStatus ?? "";
  if (status === "paid") return true;
  return status === "invoice-pending" && !(stripePaymentIntentId ?? "").trim();
}

/**
 * True when the amount Stripe captured (in cents) equals the order total
 * stored on the server (in dollars), within one cent. An order with no
 * stored total can never be verified.
 */
export function amountMatchesOrderTotal(
  orderTotalDollars: number | string | null | undefined,
  receivedCents: number | null | undefined,
): boolean {
  const expected = Math.round(Number(orderTotalDollars ?? 0) * 100);
  if (!Number.isFinite(expected) || expected <= 0) return false;
  if (typeof receivedCents !== "number" || !Number.isFinite(receivedCents)) return false;
  return Math.abs(expected - receivedCents) <= 1;
}

/**
 * Finalization failures that retrying can never fix. They are parked in the
 * office recovery queue and acknowledged; anything else is retried by Stripe.
 */
export function isPermanentFinalizeError(message: string | null | undefined): boolean {
  return /amount_mismatch|booking_already_paid_with_different_payment_intent|booking_not_found/.test(
    message ?? "",
  );
}

export const WEBHOOK_IN_FLIGHT_MS = 2 * 60 * 1000;

/**
 * What to do when Stripe delivers an event id that is already recorded:
 *  - "skip"      it was fully processed — acknowledge, do nothing;
 *  - "in_flight" another delivery started it moments ago — ask Stripe to retry later;
 *  - "process"   an earlier attempt failed or stalled — run it again.
 */
export function webhookRetryDecision(
  existingStatus: string | null | undefined,
  receivedAtIso: string | null | undefined,
  nowMs: number,
): "skip" | "in_flight" | "process" {
  if (existingStatus === "processed") return "skip";
  if (existingStatus === "received") {
    const receivedMs = receivedAtIso ? Date.parse(receivedAtIso) : NaN;
    if (Number.isFinite(receivedMs) && nowMs - receivedMs < WEBHOOK_IN_FLIGHT_MS) return "in_flight";
  }
  return "process";
}
