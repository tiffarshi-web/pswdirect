import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import {
  authorizePaymentAttach,
  isUuid,
  resolveChargeCents,
} from "../../../supabase/functions/_shared/paymentOrder";

import { parseFunctionReply } from "@/components/admin/CareReportResendSection";

const read = (p: string) => readFileSync(p, "utf8");
const migration = read("drizzle/migrations/0010_refund_marker_client_cancel_care_report_review_attendance_distance.sql");
const fnBody = (name: string) => {
  const start = migration.indexOf(`FUNCTION public.${name}(`);
  return migration.slice(start, migration.indexOf("$function$;", start));
};

describe("payment amount always comes from the stored order total", () => {
  it("charges the stored total and refuses a missing or too-small one", () => {
    expect(resolveChargeCents(80)).toEqual({ ok: true, cents: 8000 });
    expect(resolveChargeCents("113.00")).toEqual({ ok: true, cents: 11300 });
    expect(resolveChargeCents(null)).toEqual({ ok: false, error: "order_total_missing" });
    expect(resolveChargeCents(0)).toEqual({ ok: false, error: "order_total_missing" });
    expect(resolveChargeCents(19.99)).toEqual({ ok: false, error: "below_minimum" });
  });

  it("never reads an amount from the browser request", () => {
    const src = read("supabase/functions/create-payment-intent/index.ts");
    expect(src).not.toMatch(/reqBody\.amount|\{ amount,|chargeAmount = amount|using client amount/);
    expect(src).toMatch(/error: "order_required"/);
    expect(src).toMatch(/error: "order_lookup_failed"/);
  });
});

describe("a payment reference is attached only by an authorized caller to a payable order", () => {
  const open = { userId: "u1", clientEmail: "Client@Example.com", paymentStatus: "awaiting_payment", status: "awaiting_payment" };
  const guest = { isAdmin: false, userId: null, email: null };

  it("refuses paid and closed orders for everyone, including the office", () => {
    const admin = { isAdmin: true, userId: "a", email: "a@x.ca" };
    expect(authorizePaymentAttach({ ...open, paymentStatus: "paid" }, admin)).toMatchObject({ ok: false, error: "already_paid" });
    expect(authorizePaymentAttach({ ...open, status: "cancelled" }, admin)).toMatchObject({ ok: false, error: "order_not_payable" });
  });

  it("lets only the owning account or the office pay an account's order", () => {
    expect(authorizePaymentAttach(open, { isAdmin: false, userId: "u1", email: null })).toEqual({ ok: true });
    expect(authorizePaymentAttach(open, { isAdmin: false, userId: "u2", email: "client@example.com" })).toEqual({ ok: true });
    expect(authorizePaymentAttach(open, { isAdmin: true, userId: "a", email: null })).toEqual({ ok: true });
    expect(authorizePaymentAttach(open, { isAdmin: false, userId: "u2", email: "other@example.com" })).toMatchObject({ ok: false, error: "not_authorized" });
    expect(authorizePaymentAttach(open, guest)).toMatchObject({ ok: false, error: "not_authorized" });
  });

  it("accepts only a private order id, never the sequential order number", () => {
    expect(isUuid("CDT-000588")).toBe(false);
    expect(isUuid("588")).toBe(false);
    expect(isUuid("3f2b6c1e-9a4d-4e8b-b1a7-2c5d8e9f0a1b")).toBe(true);
    const src = read("supabase/functions/create-payment-intent/index.ts");
    expect(src).not.toMatch(/\.eq\("booking_code", bookingCode\)/);
    expect(src).toMatch(/\.eq\("id", verifiedBookingUuid\)\s*\.neq\("payment_status", "paid"\)/);
  });
});

describe("\"Refund needed\" is an office-only marker", () => {
  it("is admin-only and never touches the order, payment or refund fields", () => {
    const fn = fnBody("admin_set_refund_needed");
    expect(fn).toMatch(/IF NOT public\.is_admin\(\)/);
    expect(fn).not.toMatch(/UPDATE public\.bookings/);
    expect(fn).not.toMatch(/was_refunded|refund_amount|cancellation_refund_decision|process-refund|_invoke_edge_function/);
    expect(migration).toMatch(/ON public\.order_refund_markers\s+FOR SELECT TO authenticated USING \(public\.is_admin\(\)\)/);
  });

  it("is not read by any client-facing screen, email or printed document", () => {
    for (const p of [
      "src/components/client/UpcomingBookingsSection.tsx",
      "src/components/admin/InvoiceDocument.tsx",
      "supabase/functions/send-order-cancelled-email/index.ts",
    ]) {
      expect(read(p)).not.toMatch(/order_refund_markers|refund_needed|refundNeeded/);
    }
  });
});

describe("a client can cancel their own upcoming order without any refund", () => {
  const fn = fnBody("client_cancel_booking");
  it("checks ownership and that the visit has not started", () => {
    expect(fn).toMatch(/v_row\.user_id = v_uid OR/);
    expect(fn).toMatch(/v_row\.status NOT IN \('pending', 'active', 'awaiting_payment'\)\s+OR v_row\.checked_in_at IS NOT NULL/);
  });
  it("keeps the record and changes no payment or refund field", () => {
    expect(fn).not.toMatch(/DELETE FROM/);
    expect(fn).not.toMatch(/payment_status\s*=|was_refunded|refund_amount|refunded_at|cancellation_refund_decision|process-refund/);
    expect(read("src/lib/bookingStore.ts")).toMatch(/rpc\("client_cancel_booking", \{ p_booking_id: bookingUuid \}\)/);
  });
});

describe("care reports are resent only by an office user, one at a time", () => {
  it("reads a successful send whether the reply arrives as text or as an object", () => {
    expect(parseFunctionReply('{"success":true}')?.success).toBe(true);
    expect(parseFunctionReply({ success: true })?.success).toBe(true);
    expect(parseFunctionReply('{"skipped":"care_sheet_voided"}')?.success).toBeUndefined();
    expect(parseFunctionReply("not json")).toBeNull();
  });
  it("sends only from the confirmed resend action", () => {
    const ui = read("src/components/admin/CareReportResendSection.tsx");
    expect(ui.match(/send-care-sheet-email/g)?.length).toBe(1);
    expect(ui).toMatch(/onClick=\{\(e\) => \{ e\.preventDefault\(\); if \(confirmRow\) resend\.mutate\(confirmRow\); \}\}/);
    expect(fnBody("admin_care_report_resend_queue")).not.toMatch(/_invoke_edge_function/);
  });
  it("no longer stamps a report sent when the visit is completed", () => {
    const m = read("drizzle/migrations/0011_care_report_not_stamped_on_completion.sql");
    expect(m).not.toMatch(/NEW\.care_sheet_sent_at\s*:=/);
    expect(m).not.toMatch(/'send-care-sheet-email'/);
  });
});

describe("check-in and sign-out distance is calculated on the server", () => {
  const fn = fnBody("enforce_server_attendance_distance");
  it("replaces the phone's distance and flags outside or unverifiable positions for review", () => {
    expect(fn).toMatch(/NEW\.check_in_distance_m := v_dist;/);
    expect(fn).toMatch(/IF v_dist > v_radius THEN\s+NEW\.check_in_outside_radius := true;/);
    expect(fn).toMatch(/CASE WHEN v_has_fix THEN 'no_reference' ELSE 'no_location' END/);
    expect(fn).toMatch(/NEW\.sign_out_distance_m := v_dist;/);
    expect(migration).toMatch(/BEFORE UPDATE OF checked_in_at, signed_out_at ON public\.bookings/);
  });
});
