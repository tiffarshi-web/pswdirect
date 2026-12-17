import { describe, expect, it } from "vitest";
import { normalizeCanadianPostalCode } from "@/lib/postalCodeUtils";

describe("manual order postal validation", () => {
  it("rejects the reported transposed postal code without guessing a correction", () => {
    expect(normalizeCanadianPostalCode("1MP 1J3")).toEqual({
      formatted: null,
      error: "Enter a valid Canadian postal code like L4M 2R1",
    });
  });

  it("accepts and formats a Canadian postal code in letter-digit order", () => {
    expect(normalizeCanadianPostalCode(" m1p1j3 ")).toEqual({
      formatted: "M1P 1J3",
      error: null,
    });
  });
});