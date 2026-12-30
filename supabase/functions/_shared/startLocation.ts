/**
 * Where the caregiver starts: the pick-up address for transport, otherwise the
 * home address. Every distance (coverage, matching, alerts, check-in) must be
 * measured from here, never from the destination of a transport booking.
 */
export interface OrderAddresses {
  is_transport_booking?: boolean | null;
  pickup_address?: string | null;
  pickup_postal_code?: string | null;
  patient_address?: string | null;
  patient_postal_code?: string | null;
  client_address?: string | null;
  client_postal_code?: string | null;
}

export const startLocation = (order: OrderAddresses): { address: string; postalCode: string | null; isPickup: boolean } => {
  if (order.is_transport_booking && (order.pickup_address?.trim() || order.pickup_postal_code?.trim())) {
    return { address: order.pickup_address?.trim() || "", postalCode: order.pickup_postal_code?.trim() || null, isPickup: true };
  }
  // The postal code must belong to the same address: a billing postal code in
  // another city would reject a valid match.
  return order.patient_address
    ? { address: order.patient_address, postalCode: order.patient_postal_code || null, isPickup: false }
    : { address: order.client_address || "", postalCode: order.client_postal_code || null, isPickup: false };
};
