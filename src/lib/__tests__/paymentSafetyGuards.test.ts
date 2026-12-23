import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import {
  isPaymentCleared,
  amountMatchesOrderTotal,
  isPermanentFinalizeError,
  webhookRetryDecision,
} from "../../../supabase/functions/_shared/paymentSafety";
import { isApprovedForManualPayment } from "@/components/admin/ManualPayoutsSection";

const read = (p: string) => readFileSync(p, "utf8");
const migration = read("drizzle/migrations/0009_payment_safety_and_payout_fixes.sql");

describe("unpaid orders are never dispatched or claimed", () => {
  it("clears only paid orders and office invoice orders with no card payment", () => {
    expect(isPaymentCleared("paid", "pi_1")).toBe(true);
    expect(isPaymentCleared("paid", null)).toBe(true);
    expect(isPaymentCleared("invoice-pending", null)).toBe(true);
    expect(isPaymentCleared("invoice-pending", "pi_1")).toBe(false);
    expect(isPaymentCleared("pending", null)).toBe(false);
    expect(isPaymentCleared("awaiting_payment", null)).toBe(false);
    expect(isPaymentCleared("payment_failed", "pi_1")).toBe(false);
    expect(isPaymentCleared(null, null)).toBe(false);
  });

  it("pins every public order to the unpaid draft, even with no payment_status", () => {
    const src = read("supabase/functions/create-booking/index.ts");
    const gate = src.slice(src.indexOf("if (!callerIsAdmin) {", src.indexOf("PUBLIC_ALLOWED")));
    const block = gate.slice(0, gate.indexOf("if (effectivePI)"));
    // The assignment must sit outside the inner "payment_status &&" condition.
    expect(block).toMatch(/\n {6}effectivePaymentStatusIn = "awaiting_payment";/);
    expect(src).not.toMatch(/const effectivePaymentStatus = payment_status \|\|/);
  });

  it("enforces the same rule in the database for open jobs and claiming", () => {
    expect(migration).toMatch(/AND public\.booking_payment_cleared\(b\.payment_status, b\.stripe_payment_intent_id\)/);
    expect(migration).toMatch(/IF NOT public\.booking_payment_cleared\(v_booking\.payment_status, v_booking\.stripe_payment_intent_id\)/);
    expect(migration).not.toMatch(/b\.stripe_payment_intent_id IS NULL OR COALESCE\(b\.payment_status/);
  });

  it("checks payment before broadcasting or re-broadcasting", () => {
    expect(read("supabase/functions/notify-psws/index.ts")).toMatch(/PAYMENT_NOT_CLEARED/);
    expect(read("supabase/functions/dispatch-escalation/index.ts")).toMatch(/isPaymentCleared\(b\.payment_status/);
  });
});

describe("captured amount is verified before an order is marked paid", () => {
  it("accepts only the stored order total, within one cent", () => {
    expect(amountMatchesOrderTotal(80, 8000)).toBe(true);
    expect(amountMatchesOrderTotal("113.00", 11300)).toBe(true);
    expect(amountMatchesOrderTotal(80, 8001)).toBe(true);
    expect(amountMatchesOrderTotal(80, 2000)).toBe(false);
    expect(amountMatchesOrderTotal(80, 10000)).toBe(false);
    expect(amountMatchesOrderTotal(0, 8000)).toBe(false);
    expect(amountMatchesOrderTotal(null, 8000)).toBe(false);
    expect(amountMatchesOrderTotal(80, null)).toBe(false);
  });

  it("raises the mismatch before the paid update in the database", () => {
    const fn = migration.slice(migration.indexOf("FUNCTION public.admin_finalize_paid_booking_from_stripe"));
    const check = fn.indexOf("amount_mismatch");
    const markPaid = fn.indexOf("SET payment_status = 'paid'");
    expect(check).toBeGreaterThan(0);
    expect(check).toBeLessThan(markPaid);
  });
});

describe("failed webhook processing can be retried", () => {
  const now = Date.parse("2026-12-23T02:00:00Z");
  it("skips only events that were fully processed", () => {
    expect(webhookRetryDecision("processed", "2026-12-23T01:59:59Z", now)).toBe("skip");
    expect(webhookRetryDecision("error", "2026-12-23T01:59:59Z", now)).toBe("process");
    expect(webhookRetryDecision("failed", "2026-12-23T01:59:59Z", now)).toBe("process");
    expect(webhookRetryDecision("received", "2026-12-23T01:00:00Z", now)).toBe("process");
  });
  it("does not run the same event twice at once", () => {
    expect(webhookRetryDecision("received", "2026-12-23T01:59:30Z", now)).toBe("in_flight");
  });
  it("retries temporary failures and parks only permanent ones", () => {
    expect(isPermanentFinalizeError("amount_mismatch: expected_cents=8000 received_cents=2000")).toBe(true);
    expect(isPermanentFinalizeError("canceling statement due to statement timeout")).toBe(false);
    expect(isPermanentFinalizeError(undefined)).toBe(false);
  });
});

describe("care report is marked sent only after delivery", () => {
  it("no longer stamps the report as sent when it is submitted", () => {
    const fn = migration.slice(migration.indexOf("FUNCTION public.notify_client_on_care_sheet_submitted"));
    expect(fn.slice(0, fn.indexOf("$function$;"))).not.toMatch(/NEW\.care_sheet_sent_at\s*:=/);
  });
  it("stamps it in the email function only on a successful send", () => {
    expect(read("supabase/functions/send-care-sheet-email/index.ts")).toMatch(
      /care_sheet_sent_at: resp\.ok \? \(b\.care_sheet_sent_at \|\| new Date\(\)\.toISOString\(\)\) : b\.care_sheet_sent_at/,
    );
  });
});

describe("manual payouts need an approved earning", () => {
  it("offers only approved earnings for payout", () => {
    expect(isApprovedForManualPayment({ earning_status: "approved_for_manual_payment", requires_admin_review: false })).toBe(true);
    expect(isApprovedForManualPayment({ earning_status: "pending_office_review", requires_admin_review: false })).toBe(false);
    expect(isApprovedForManualPayment({ earning_status: "pending_care_sheet", requires_admin_review: false })).toBe(false);
    expect(isApprovedForManualPayment({ earning_status: "approved_for_manual_payment", requires_admin_review: true })).toBe(false);
    expect(isApprovedForManualPayment({ earning_status: null, requires_admin_review: false })).toBe(false);
  });
  it("refuses unapproved earnings in the database", () => {
    expect(migration).toMatch(/has not been approved for manual payment/);
    expect(migration).toMatch(/TG_OP = 'INSERT' AND v_status IS DISTINCT FROM 'approved_for_manual_payment'/);
  });
});

describe("caregiver shift release", () => {
  it("compares the assigned caregiver as text", () => {
    const fn = migration.slice(migration.indexOf("FUNCTION public.psw_unclaim_shift"));
    expect(fn).toMatch(/_psw text := public\.current_psw_profile_id\(\)/);
    expect(fn).not.toMatch(/_psw uuid/);
  });
});
