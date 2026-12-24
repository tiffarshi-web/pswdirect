import { fireEvent, render, screen } from "@testing-library/react";
import { describe, it, expect, vi } from "vitest";
import { ClientRecordsSection } from "../ClientRecordsSection";

const state = vi.hoisted(() => ({ bookings: [] as any[] }));
vi.mock("@/contexts/ProvinceFilterContext", () => ({ useProvinceFilter: () => ({ eqValue: "ON" }) }));
vi.mock("../ClientMergeDialog", () => ({ ClientMergeDialog: () => null }));
vi.mock("@/integrations/supabase/client", () => ({
  supabase: { from: (table: string) => {
    const query: any = {
      select: () => query,
      eq: () => query,
      order: async () => ({ data: [...state.bookings], error: null }),
      then: (resolve: any) => Promise.resolve({ data: table === "invoices" ? [] : [...state.bookings], error: null }).then(resolve),
    };
    return query;
  } },
}));

describe("client order refresh", () => {
  it("loads a newly saved order without losing the selected client or earlier order", async () => {
    const first = { id: "first", booking_code: "CDT-000609", client_email: "client@example.com", client_name: "Rebbeca south", scheduled_date: "2026-12-24", status: "active", total: 80, service_type: [] };
    state.bookings = [first];
    render(<ClientRecordsSection />);
    fireEvent.click(await screen.findByText("Rebbeca south"));
    expect(await screen.findByText("CDT-000609")).toBeInTheDocument();
    expect(screen.queryByText("CDT-000610")).not.toBeInTheDocument();
    state.bookings = [first, { ...first, id: "second", booking_code: "CDT-000610", scheduled_date: "2026-12-25", status: "pending" }];
    fireEvent.click(screen.getByRole("button", { name: /^Refresh$/ }));
    expect(await screen.findByText("CDT-000610")).toBeInTheDocument();
    expect(screen.getByText("CDT-000609")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Rebbeca south" })).toBeInTheDocument();
  });
});