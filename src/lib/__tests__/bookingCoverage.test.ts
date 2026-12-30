import { beforeEach, describe, expect, it, vi } from "vitest";

const check = vi.fn();
const log = vi.fn();
vi.mock("@/lib/postalCodeUtils", async (original) => ({
  ...(await original<typeof import("@/lib/postalCodeUtils")>()),
  isWithinAnyPSWCoverageAsync: (postal: string) => check(postal),
}));
vi.mock("@/lib/unservedOrderLogger", () => ({ logUnservedOrder: (data: unknown) => log(data) }));
vi.mock("@/integrations/supabase/client", () => ({
  supabase: { from: () => ({ select: async () => ({ data: [], error: null }) }) },
}));

import { checkBookingCoverage } from "@/lib/bookingCoverage";

const home = { address: "1 Main St, York, ON", city: "York", postalCode: "M6M 1A1" };
const hospital = { address: "Lakeridge Health", postalCode: "L1G 2B9" };
const lead = { form: "guest" as const, clientPhone: "416-555-0100", services: ["Companionship"] };
const answers = (status: string) => check.mockResolvedValue({ status, withinCoverage: status === "covered", activeRadiusKm: 50 });

describe("checkBookingCoverage", () => {
  beforeEach(() => { check.mockReset(); log.mockReset().mockResolvedValue(true); });

  it("checks home care at the home address and lets a covered address continue", async () => {
    answers("covered");
    expect((await checkBookingCoverage({ home, lead })).canContinue).toBe(true);
    expect(check).toHaveBeenCalledWith("M6M 1A1");
    expect(log).not.toHaveBeenCalled();
  });

  it("checks transport at the pick-up address", async () => {
    answers("not_covered");
    const result = await checkBookingCoverage({ home, pickup: hospital, lead });
    expect(check.mock.calls).toEqual([["L1G 2B9"]]);
    expect(result.field).toBe("pickup");
    expect(log.mock.calls[0][0]).toMatchObject({ postalCode: "L1G 2B9", reason: "NO_PSW_IN_RADIUS" });
    expect(log.mock.calls[0][0].notes).toContain("M6M 1A1");
  });

  it("never records or shows a failed lookup as no coverage", async () => {
    for (const fail of [() => answers("unverified"), () => check.mockRejectedValue(new Error("offline"))]) {
      fail();
      const result = await checkBookingCoverage({ home, lead });
      expect(result.status).toBe("unverified");
      expect(result.message).toMatch(/couldn't check/i);
      expect(result.message).not.toMatch(/expanding/i);
      expect(log.mock.lastCall![0].reason).toBe("OTHER");
    }
  });

  it("promises a follow-up only when the office received the request", async () => {
    answers("not_covered");
    expect((await checkBookingCoverage({ home, lead })).message).toMatch(/will contact you/i);
    log.mockResolvedValue(false);
    const lost = await checkBookingCoverage({ home, lead });
    expect(lost.message).not.toMatch(/will contact you/i);
    expect(lost.message).toMatch(/call us/i);
  });

  it("asks to fix an impossible postal code instead of calling it out of area", async () => {
    const result = await checkBookingCoverage({ home, pickup: { ...hospital, postalCode: "M6O 1A1" }, lead });
    expect(result).toMatchObject({ status: "invalid_postal", field: "pickup", canContinue: false });
    expect(check).not.toHaveBeenCalled();
  });

  it("keeps bookings to Ontario, at home and at pick-up", async () => {
    answers("covered");
    const outside = { address: "2 Rue A, Gatineau", postalCode: "J8X 1A1" };
    expect((await checkBookingCoverage({ home: outside, lead })).status).toBe("province_closed");
    expect((await checkBookingCoverage({ home, pickup: outside, lead })).status).toBe("province_closed");
    expect(check).not.toHaveBeenCalled();
  });
});
