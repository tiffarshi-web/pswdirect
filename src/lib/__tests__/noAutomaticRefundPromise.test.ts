import { describe, it, expect } from "vitest";
import { execSync } from "node:child_process";
import { readFileSync } from "node:fs";
import {
  CANCELLATION_CONFIRMED_TEXT,
  CANCELLATION_FAILED_TEXT,
} from "@/lib/businessConfig";

/**
 * Owner rule: cancelling an order never creates, promises or implies a refund.
 * Refund wording reaches a client only after the office approves a refund for
 * that specific order.
 */
const grep = (pattern: string, paths: string): string => {
  try {
    return execSync(`grep -rIn -i -E "${pattern}" ${paths} --exclude-dir=__tests__ || true`, { encoding: "utf8" });
  } catch {
    return "";
  }
};

describe("a cancellation never promises a refund", () => {
  it("has no automatic refund promise in client screens, templates or emails", () => {
    const hits = grep(
      "full refund|refund is being processed|refund available|refund request submitted|eligible for (a )?refund|will be refunded|refund will be",
      "src/components/client src/components/booking src/components/ServiceRequestForm.tsx src/lib/businessConfig.ts src/lib/messageTemplates.ts src/pages supabase/functions/send-order-cancelled-email",
    );
    expect(hits.trim()).toBe("");
  });

  it("does not imply that cancelling early earns a refund", () => {
    const hits = grep("within 4 hours", "src/components/client src/components/booking src/lib/messageTemplates.ts src/lib/businessConfig.ts");
    expect(hits.trim()).toBe("");
  });

  it("shows a client cancellation result with no refund statement", () => {
    expect(CANCELLATION_CONFIRMED_TEXT).not.toMatch(/refund/i);
    expect(CANCELLATION_FAILED_TEXT).not.toMatch(/refund/i);
  });

  it("never requests a refund or changes payment fields when a client cancels", () => {
    const screen = readFileSync("src/components/client/UpcomingBookingsSection.tsx", "utf8");
    expect(screen).not.toMatch(/process-refund/);
    const store = readFileSync("src/lib/bookingStore.ts", "utf8");
    const cancel = store.slice(store.indexOf("export const cancelBooking"), store.indexOf("// Assign PSW to booking"));
    expect(cancel).not.toMatch(/wasRefunded|paymentStatus/);
  });

  it("puts refund wording in the cancellation email only after office approval", () => {
    const email = readFileSync("supabase/functions/send-order-cancelled-email/index.ts", "utf8");
    expect(email).not.toMatch(/was_refunded/);
    expect(email).not.toMatch(/cancellation_note/.source + "\\s*\\|\\|");
    const refundLines = email.split("\n").filter((l) => /<p>.*refund/i.test(l));
    expect(refundLines.length).toBe(1);
    expect(refundLines[0]).toMatch(/refundApproved \?/);
    expect(email).toMatch(/cancellation_refund_decision === "refunded"/);
  });
});
