// Server-side rules for creating a card payment against an order.
// Pure functions only (no Deno/Supabase imports) so they are unit-testable.
//
//  1. The amount charged always comes from the order stored on the server.
//     A browser-supplied amount is never used, not even as a fallback.
//  2. A payment reference may only be attached to an order by someone
//     authorized for it, and only while the order is still payable.

export const MIN_CHARGE_CENTS = 2000;

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
export const isUuid = (v: unknown): v is string => typeof v === "string" && UUID_RE.test(v);

export type ChargeResolution =
  | { ok: true; cents: number }
  | { ok: false; error: "order_total_missing" | "below_minimum" };

/** Convert a stored order total (dollars) into the cents to charge. */
export function resolveChargeCents(storedTotal: unknown): ChargeResolution {
  if (storedTotal === null || storedTotal === undefined || storedTotal === "") {
    return { ok: false, error: "order_total_missing" };
  }
  const n = Number(storedTotal);
  if (!Number.isFinite(n) || n <= 0) return { ok: false, error: "order_total_missing" };
  const cents = Math.round(n * 100);
  if (cents < MIN_CHARGE_CENTS) return { ok: false, error: "below_minimum" };
  return { ok: true, cents };
}

export interface PayableOrder {
  userId: string | null;
  clientEmail: string | null;
  paymentStatus: string | null;
  status: string | null;
}

export interface PaymentCaller {
  isAdmin: boolean;
  userId: string | null;
  email: string | null;
}

export type AttachDecision =
  | { ok: true }
  | { ok: false; error: "already_paid" | "order_not_payable" | "not_authorized"; httpStatus: number };

const CLOSED_STATUSES = new Set(["cancelled", "completed", "archived", "refunded"]);
const norm = (v: string | null | undefined) => (v || "").trim().toLowerCase();

/**
 * May this caller start a payment for (and attach its reference to) this order?
 *  - a paid or closed order never accepts a new payment reference;
 *  - office admins may pay any open order;
 *  - an order that belongs to an account may only be paid by that account
 *    (same user, or signed in with the order's email);
 *  - a guest order (no account) is payable by whoever holds its private,
 *    unguessable order reference — the sequential order number is never accepted.
 */
export function authorizePaymentAttach(order: PayableOrder, caller: PaymentCaller): AttachDecision {
  if (norm(order.paymentStatus) === "paid") {
    return { ok: false, error: "already_paid", httpStatus: 409 };
  }
  if (CLOSED_STATUSES.has(norm(order.status))) {
    return { ok: false, error: "order_not_payable", httpStatus: 409 };
  }
  if (caller.isAdmin) return { ok: true };
  if (order.userId) {
    const sameUser = !!caller.userId && caller.userId === order.userId;
    const sameEmail = !!caller.email && !!order.clientEmail && norm(caller.email) === norm(order.clientEmail);
    if (sameUser || sameEmail) return { ok: true };
    return { ok: false, error: "not_authorized", httpStatus: 403 };
  }
  return { ok: true };
}
