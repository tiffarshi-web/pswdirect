/**
 * The one coverage decision every client booking path uses (guest, returning
 * client, signed-in client and one-click rebook).
 *
 * - Transport is checked at the pickup address, home care at the home address.
 * - "Could not check" is never reported, shown or logged as "not covered".
 * - When a booking is stopped, the client's request is sent to the office and
 *   the message only promises a follow-up when that send was confirmed.
 */

import { BUSINESS_CONTACT } from "@/lib/contactConfig";
import {
  isWithinAnyPSWCoverageAsync,
  normalizeCanadianPostalCode,
  type CoverageStatus,
} from "@/lib/postalCodeUtils";
import { CANADIAN_PROVINCES } from "@/lib/provinceConfig";
import { evaluateServiceArea, provinceFromAddress, provinceFromPostalCode } from "@/lib/serviceArea";
import { logUnservedOrder } from "@/lib/unservedOrderLogger";

export type BookingCoverageStatus = CoverageStatus | "province_closed";
export type AddressField = "home" | "pickup";

export interface BookingLocation {
  address?: string;
  city?: string;
  postalCode?: string | null;
}

/** What the client already typed; kept so the office can follow up. */
export interface BookingLead {
  form: "guest" | "returning client" | "signed-in client" | "one-click rebook";
  clientName?: string;
  clientPhone?: string;
  clientEmail?: string;
  services: string[];
  serviceDate?: string;
  startTime?: string;
  isAsap?: boolean;
}

export interface BookingCoverageResult {
  status: BookingCoverageStatus;
  canContinue: boolean;
  /** The address the message is about. */
  field: AddressField;
  message: string;
  /** Whether the office received the request; null when nothing was sent. */
  leadSaved: boolean | null;
}

const PROVINCE_LOOKUP_TIMEOUT_MS = 8000;

/** Name of the province when it is not open for bookings, otherwise null. */
const closedProvinceName = async (location: BookingLocation): Promise<string | null> => {
  // Both must be open: forms default the province to Ontario, so the postal
  // code is the only honest sign of an address in another province.
  const codes = new Set(
    [provinceFromPostalCode(location.postalCode), provinceFromAddress(location.address)].filter(Boolean) as string[],
  );
  for (const code of codes) {
    let timer: ReturnType<typeof setTimeout> | undefined;
    const area = await Promise.race([
      evaluateServiceArea({ province: code }).catch(() => null),
      new Promise<null>((resolve) => { timer = setTimeout(() => resolve(null), PROVINCE_LOOKUP_TIMEOUT_MS); }),
    ]);
    clearTimeout(timer);
    if (area ? !area.bookable : code !== "ON") return CANADIAN_PROVINCES.find((p) => p.code === code)?.name ?? code;
  }
  return null;
};

const describe = (label: string, { address = "", city, postalCode }: BookingLocation) =>
  `${label}: ${[address, ...[city, postalCode].filter((part) => part && !address.includes(part))].filter(Boolean).join(", ")}.`;

const localIsoTime = (date?: string, time?: string): string | undefined => {
  if (!date || !time) return undefined;
  const at = new Date(`${date}T${time}`);
  return Number.isNaN(at.getTime()) ? undefined : at.toISOString();
};

const LEAD_REASON: Record<Exclude<BookingCoverageStatus, "covered" | "invalid_postal">, string> = {
  not_covered: "No caregiver within the saved radius of this address.",
  unverified: "Coverage check could not be completed; the area may be covered.",
  province_closed: "Address is in a province that is not open for bookings.",
};

const stoppedMessage = (
  status: keyof typeof LEAD_REASON,
  field: AddressField,
  saved: boolean,
  provinceName: string | null,
): string => {
  const call = `Please call us at ${BUSINESS_CONTACT.phone} so we can help.`;
  const place = field === "pickup" ? "pick-up address" : "address";
  if (status === "unverified") {
    const base = `We couldn't check your ${place} just now. Please try again in a moment, or call us at ${BUSINESS_CONTACT.phone}.`;
    return saved ? `${base} We've also sent your request to our office.` : base;
  }
  if (status === "province_closed") {
    const base = `We aren't taking bookings in ${provinceName} yet.`;
    return saved ? `${base} We've sent your request to our office.` : `${base} ${call}`;
  }
  return saved
    ? `We're expanding to your ${field === "pickup" ? "pick-up area" : "area"}. Our team will contact you shortly to confirm caregiver availability.`
    : `We don't have a caregiver close enough to your ${place} yet, and we couldn't send your request to our office. ${call}`;
};

/** Never throws: an unexpected failure is reported as "unverified". */
export const checkBookingCoverage = async (input: {
  home: BookingLocation;
  /** Pass only for transport bookings; the caregiver starts here. */
  pickup?: BookingLocation;
  lead: BookingLead;
}): Promise<BookingCoverageResult> => {
  const { home, pickup, lead } = input;
  const field: AddressField = pickup ? "pickup" : "home";
  const start = pickup ?? home;

  const locations: Array<[AddressField, BookingLocation]> = pickup ? [["home", home], ["pickup", pickup]] : [["home", home]];
  for (const [which, location] of locations) {
    if (normalizeCanadianPostalCode(location.postalCode ?? "").formatted) continue;
    const name = which === "pickup" ? "pick-up postal code" : "postal code";
    return {
      status: "invalid_postal",
      canContinue: false,
      field: which,
      message: location.postalCode?.trim()
        ? `Please check this ${name}. It should look like L4M 2R1, and Canadian postal codes never use the letters D, F, I, O, Q or U.`
        : `Please enter the ${name}.`,
      leadSaved: null,
    };
  }

  let status: keyof typeof LEAD_REASON = "unverified";
  let stoppedAt = field;
  let provinceName: string | null = null;
  let radiusKm: number | null = null;
  try {
    for (const [which, location] of locations) {
      provinceName = await closedProvinceName(location);
      if (provinceName) { status = "province_closed"; stoppedAt = which; break; }
    }
    if (!provinceName) {
      const check = await isWithinAnyPSWCoverageAsync(start.postalCode!);
      radiusKm = check.activeRadiusKm;
      if (check.status === "covered") {
        return { status: "covered", canContinue: true, field, message: "", leadSaved: null };
      }
      status = check.status === "not_covered" ? "not_covered" : "unverified";
    }
  } catch (error) {
    console.warn("[BookingCoverage] Check failed:", error);
  }

  const leadSaved = await logUnservedOrder({
    // Only a completed lookup may be recorded as "no caregiver in radius".
    reason: status === "not_covered" ? "NO_PSW_IN_RADIUS" : "OTHER",
    // The office log needs a severity to accept a corrected resubmission.
    severity: "medium",
    notes: [
      LEAD_REASON[status],
      `From the ${lead.form} booking form${pickup ? "; checked at the pick-up address" : ""}.`,
      pickup ? describe("Pick-up", pickup) : "",
      pickup ? describe("Home", home) : "",
      lead.isAsap ? "Wants care as soon as possible." : "",
    ].filter(Boolean).join(" "),
    postalCode: start.postalCode!,
    city: start.city || undefined,
    address: start.address || undefined,
    serviceType: lead.services.join(", ") || undefined,
    requestedStartTime: localIsoTime(lead.serviceDate, lead.startTime),
    radiusCheckedKm: radiusKm,
    pswCountFound: 0,
    clientName: lead.clientName || undefined,
    clientPhone: lead.clientPhone || undefined,
    clientEmail: lead.clientEmail || undefined,
  });

  return {
    status,
    canContinue: false,
    field: stoppedAt,
    message: stoppedMessage(status, stoppedAt, leadSaved, provinceName),
    leadSaved,
  };
};
