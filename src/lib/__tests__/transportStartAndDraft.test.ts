import { describe, expect, it, vi } from "vitest";

vi.mock("@/integrations/supabase/client", () => ({ supabase: {} }));

import { startLocation } from "../../../supabase/functions/_shared/startLocation";
import { draftBookingKey } from "@/lib/bookingStore";

const order = {
  patient_address: "1 Main St, York, ON",
  patient_postal_code: "M6M 1A1",
  client_address: "9 Billing Rd, Ottawa, ON",
  client_postal_code: "K1P 5M7",
  pickup_address: "Lakeridge Health, Oshawa",
  pickup_postal_code: "L1G 2B9",
};

describe("startLocation", () => {
  it("measures transport from the pick-up and home care from the home", () => {
    expect(startLocation({ ...order, is_transport_booking: true })).toEqual({ address: order.pickup_address, postalCode: "L1G 2B9", isPickup: true });
    expect(startLocation({ ...order, is_transport_booking: false })).toEqual({ address: order.patient_address, postalCode: "M6M 1A1", isPickup: false });
  });

  it("never pairs an address with another address's postal code", () => {
    expect(startLocation({ ...order, patient_postal_code: null }).postalCode).toBeNull();
    expect(startLocation({ ...order, is_transport_booking: true, pickup_postal_code: null }).postalCode).toBeNull();
  });
});

describe("draftBookingKey", () => {
  const draft = (over: object = {}) =>
    ({ isAsap: false, date: "2027-01-12", startTime: "10:00", endTime: "12:00", patient: { address: "1 Main St", postalCode: "M6M 1A1" }, emailNotifications: { confirmationSentAt: Math.random() }, ...over }) as never;

  it("changes when the address or date changes, and only then", () => {
    expect(draftBookingKey(draft())).toBe(draftBookingKey(draft()));
    expect(draftBookingKey(draft({ patient: { address: "2 Main St", postalCode: "M6M 1A1" } }))).not.toBe(draftBookingKey(draft()));
    expect(draftBookingKey(draft({ date: "2027-01-13" }))).not.toBe(draftBookingKey(draft()));
  });

  it("ignores the clock for as-soon-as-possible orders", () => {
    expect(draftBookingKey(draft({ isAsap: true, startTime: "10:05" }))).toBe(draftBookingKey(draft({ isAsap: true })));
  });
});
