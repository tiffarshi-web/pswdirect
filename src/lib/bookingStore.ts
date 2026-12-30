// Booking Store - Centralized booking management with Supabase persistence

import { supabase } from "@/integrations/supabase/client";
import { sendBookingConfirmationEmail } from "@/lib/notificationService";
import { trackJobLanguage } from "@/lib/languageConfig";
import { type GenderPreference } from "@/lib/shiftStore";

export interface BookingData {
  id: string;
  bookingUuid?: string; // Real database UUID for Stripe linkage
  createdAt: string;
  paymentStatus: "invoice-pending" | "paid" | "refunded" | "awaiting_payment";
  stripePaymentIntentId?: string;
  serviceType: string[];
  date: string;
  startTime: string;
  endTime: string;
  status: "pending" | "active" | "in-progress" | "completed" | "cancelled" | "archived" | "awaiting_payment";
  hours: number;
  hourlyRate: number;
  subtotal: number;
  surgeAmount: number;
  total: number;
  isAsap: boolean;
  wasRefunded: boolean;
  orderingClient: {
    name: string;
    firstName?: string;
    lastName?: string;
    address: string;
    postalCode: string;
    phone: string;
    email: string;
    isNewAccount: boolean;
    streetNumber?: string;
    streetName?: string;
    geocodeLat?: string;
    geocodeLng?: string;
    geocodeConfidence?: string;
    geocodeSource?: string;
  };
  patient: {
    name: string;
    firstName?: string;
    lastName?: string;
    address: string;
    postalCode: string;
    relationship: string;
    preferredLanguages?: string[];
    preferredGender?: GenderPreference;
  };
  pickupAddress?: string;
  pickupPostalCode?: string;
  dropoffAddress?: string;
  dropoffPostalCode?: string;
  isTransportBooking?: boolean;
  pswAssigned: string | null;
  pswFirstName?: string;
  pswLanguages?: string[];
  pswLicensePlate?: string;
  specialNotes: string;
  careConditions?: string[];
  careConditionsOther?: string;
  doctorOfficeName?: string;
  doctorSuiteNumber?: string;
  entryPhoto?: string;
  unitNumber?: string;
  buzzerCode?: string;
  entryPoint?: string;
  emailNotifications: {
    confirmationSent: boolean;
    confirmationSentAt?: string;
    reminderSent: boolean;
    reminderSentAt?: string;
  };
  adminNotifications: {
    notified: boolean;
    notifiedAt?: string;
  };
}

// Legacy booking ID generator — kept for backward compatibility only
// New bookings use DB-generated CDT-XXXXXX codes via create-booking edge function
export const generateBookingId = (): string => {
  const timestamp = Date.now().toString(36).toUpperCase();
  const random = Math.random().toString(36).substring(2, 6).toUpperCase();
  return `PSW-${timestamp}-${random}`;
};

// Get all bookings from Supabase (async)
export const getBookingsAsync = async (): Promise<BookingData[]> => {
  const { data, error } = await supabase
    .from("bookings")
    .select("*")
    .order("scheduled_date", { ascending: false });
  
  if (error) {
    console.error("Error fetching bookings:", error);
    return [];
  }
  
  return data.map(mapDbToBooking);
};

// Get bookings — returns empty array (use getBookingsAsync for real data)
export const getBookings = (): BookingData[] => {
  console.warn("getBookings() is deprecated — use getBookingsAsync() instead");
  return [];
};

// No-op — localStorage backup removed for production safety
const saveLocalBookings = (_bookings: BookingData[]): void => {
  // Intentionally empty — all data must go through Supabase
};

// Map database row to BookingData
// bookingUuid stores the real DB UUID for Stripe linkage
const mapDbToBooking = (row: any): BookingData & { bookingUuid?: string } => ({
  id: row.booking_code || row.id,
  bookingUuid: row.id, // preserve the real UUID
  createdAt: row.created_at,
  paymentStatus: row.payment_status as BookingData["paymentStatus"],
  stripePaymentIntentId: row.stripe_payment_intent_id || undefined,
  serviceType: row.service_type || [],
  date: row.scheduled_date,
  startTime: row.start_time,
  endTime: row.end_time,
  status: row.status as BookingData["status"],
  hours: Number(row.hours),
  hourlyRate: Number(row.hourly_rate),
  subtotal: Number(row.subtotal),
  surgeAmount: Number(row.surge_amount) || 0,
  total: Number(row.total),
  isAsap: row.is_asap || false,
  wasRefunded: row.was_refunded || false,
  orderingClient: {
    name: row.client_name,
    address: row.client_address,
    postalCode: row.client_postal_code || "",
    phone: row.client_phone || "",
    email: row.client_email,
    isNewAccount: false,
  },
  patient: {
    name: row.patient_name,
    address: row.patient_address,
    postalCode: row.patient_postal_code || "",
    relationship: row.patient_relationship || "Self",
    preferredLanguages: row.preferred_languages || undefined,
    preferredGender: row.preferred_gender as GenderPreference || undefined,
  },
  pickupAddress: row.pickup_address || undefined,
  pickupPostalCode: undefined,
  dropoffAddress: row.dropoff_address || undefined,
  dropoffPostalCode: undefined,
  isTransportBooking: row.is_transport_booking || false,
  pswAssigned: row.psw_assigned || null,
  pswFirstName: row.psw_first_name || undefined,
  specialNotes: row.special_notes || "",
  careConditions: row.care_conditions || [],
  careConditionsOther: row.care_conditions_other || undefined,
  doctorOfficeName: undefined,
  doctorSuiteNumber: undefined,
  entryPhoto: undefined,
  unitNumber: row.unit_number || undefined,
  buzzerCode: row.buzzer_code || undefined,
  entryPoint: row.entry_point || undefined,
  emailNotifications: {
    confirmationSent: true,
    confirmationSentAt: row.created_at,
    reminderSent: false,
  },
  adminNotifications: {
    notified: true,
    notifiedAt: row.created_at,
  },
});

// Add a new booking via create-booking edge function (DB assigns CDT code)
export const addBooking = async (booking: Omit<BookingData, "id" | "createdAt">): Promise<BookingData> => {
  const now = new Date().toISOString();
  
  // Get current authenticated user for RLS policy compliance
  const { data: { user } } = await supabase.auth.getUser();
  
  // Call the create-booking edge function (server-side insert, trigger assigns booking_code)
  const { data: result, error: fnError } = await supabase.functions.invoke("create-booking", {
    body: {
      user_id: user?.id || null,
      client_name: booking.orderingClient.name,
      client_first_name: booking.orderingClient.firstName || null,
      client_last_name: booking.orderingClient.lastName || null,
      client_email: booking.orderingClient.email,
      client_phone: booking.orderingClient.phone || null,
      client_address: booking.orderingClient.address,
      client_postal_code: booking.orderingClient.postalCode || null,
      patient_name: booking.patient.name,
      patient_first_name: booking.patient.firstName || null,
      patient_last_name: booking.patient.lastName || null,
      patient_address: booking.patient.address,
      patient_postal_code: booking.patient.postalCode || null,
      patient_relationship: booking.patient.relationship || null,
      preferred_gender: booking.patient.preferredGender || null,
      preferred_languages: booking.patient.preferredLanguages || null,
      scheduled_date: booking.date,
      start_time: booking.startTime,
      end_time: booking.endTime,
      hours: booking.hours,
      hourly_rate: booking.hourlyRate,
      subtotal: booking.subtotal,
      surge_amount: booking.surgeAmount || 0,
      total: booking.total,
      service_type: booking.serviceType,
      payment_status: booking.paymentStatus || "invoice-pending",
      stripe_payment_intent_id: booking.stripePaymentIntentId || null,
      is_asap: booking.isAsap || false,
      is_transport_booking: booking.isTransportBooking || false,
      pickup_address: booking.pickupAddress || null,
      pickup_postal_code: booking.pickupPostalCode || null,
      dropoff_address: booking.dropoffAddress || null,
      special_notes: booking.specialNotes || null,
      care_conditions: booking.careConditions || [],
      care_conditions_other: booking.careConditionsOther || null,
      street_number: booking.orderingClient.streetNumber || null,
      street_name: booking.orderingClient.streetName || null,
      unit_number: booking.unitNumber || null,
      buzzer_code: booking.buzzerCode || null,
      entry_point: booking.entryPoint || null,
      geocode_lat: booking.orderingClient.geocodeLat || null,
      geocode_lng: booking.orderingClient.geocodeLng || null,
      geocode_confidence: booking.orderingClient.geocodeConfidence || null,
      geocode_source: booking.orderingClient.geocodeSource || null,
    },
  });

  if (fnError || result?.error) {
    const errorMsg = fnError?.message || result?.error || "Unknown error";
    console.error("❌ CRITICAL: Booking creation failed:", errorMsg);
    throw new Error(`Booking creation failed: ${errorMsg}. Please try again or contact support.`);
  }

  // Build BookingData from the edge function response
  const bookingCode = result.booking_code;
  const bookingUuid = result.booking_id;
  
  const newBooking: BookingData & { bookingUuid?: string } = {
    ...booking,
    id: bookingCode,
    createdAt: result.created_at || now,
    bookingUuid,
  };

  // Log admin notification
  console.log("🔔 ADMIN NOTIFICATION: New booking received!", {
    bookingId: bookingCode,
    bookingUuid,
    client: booking.orderingClient.name,
    email: booking.orderingClient.email,
    date: booking.date,
    time: booking.startTime,
    services: booking.serviceType,
    total: booking.total,
    paymentStatus: booking.paymentStatus,
  });
  
  // Track language preferences for smart matching
  if (booking.patient.preferredLanguages && booking.patient.preferredLanguages.length > 0) {
    trackJobLanguage(bookingCode, booking.patient.preferredLanguages);
  }
  
  // Send confirmation email only if valid email is provided
  if (booking.orderingClient.email && booking.orderingClient.email.trim() !== '' && booking.orderingClient.email.includes('@')) {
    await sendBookingConfirmationEmail(
      booking.orderingClient.email.trim(),
      booking.orderingClient.name.split(" ")[0],
      bookingCode,
      booking.date,
      `${booking.startTime} - ${booking.endTime}`,
      booking.serviceType
    );
  } else {
    console.warn("Cannot send booking confirmation - no valid email provided:", booking.orderingClient.email);
  }
  
  // Shift record is now the booking itself in the database — no separate localStorage entry needed
  
  return newBooking;
};

// ═══════════════════════════════════════════════════════════════════════════
// BOOKING-FIRST ARCHITECTURE
// Create a "draft" booking (status='awaiting_payment', payment_status='awaiting_payment')
// BEFORE charging Stripe. The booking exists in admin immediately so a successful
// payment can never become an orphan. The Stripe webhook is authoritative for
// flipping it to status='pending' + payment_status='paid'.
// ═══════════════════════════════════════════════════════════════════════════
export interface DraftBookingResult {
  bookingUuid: string;   // DB primary key (UUID) — feed into Stripe metadata.booking_id
  bookingCode: string;   // Human-readable CDT-XXXXXX code — feed into Stripe metadata.booking_code
  total: number;
  paymentStatus: string;
  status: string;
}

/**
 * Identifies what a draft order was created for. When the client goes back and
 * changes anything, the key changes and a new draft is needed: reusing the old
 * one would book the old address, date or service.
 */
export const draftBookingKey = (booking: Omit<BookingData, "id" | "createdAt">, dates: string[] = []): string => {
  const { emailNotifications: _e, adminNotifications: _a, ...order } = booking;
  // ASAP times follow the clock, so they are not a change the client made.
  return JSON.stringify(order.isAsap ? { ...order, date: "", startTime: "", endTime: "" } : { ...order, dates });
};

export const createDraftBooking = async (
  booking: Omit<BookingData, "id" | "createdAt">
): Promise<DraftBookingResult> => {
  const { data: { user } } = await supabase.auth.getUser();

  const { data: result, error: fnError } = await supabase.functions.invoke("create-booking", {
    body: {
      user_id: user?.id || null,
      client_name: booking.orderingClient.name,
      client_first_name: booking.orderingClient.firstName || null,
      client_last_name: booking.orderingClient.lastName || null,
      client_email: booking.orderingClient.email,
      client_phone: booking.orderingClient.phone || null,
      client_address: booking.orderingClient.address,
      client_postal_code: booking.orderingClient.postalCode || null,
      patient_name: booking.patient.name,
      patient_first_name: booking.patient.firstName || null,
      patient_last_name: booking.patient.lastName || null,
      patient_address: booking.patient.address,
      patient_postal_code: booking.patient.postalCode || null,
      patient_relationship: booking.patient.relationship || null,
      preferred_gender: booking.patient.preferredGender || null,
      preferred_languages: booking.patient.preferredLanguages || null,
      scheduled_date: booking.date,
      start_time: booking.startTime,
      end_time: booking.endTime,
      hours: booking.hours,
      hourly_rate: booking.hourlyRate,
      subtotal: booking.subtotal,
      surge_amount: booking.surgeAmount || 0,
      total: booking.total,
      service_type: booking.serviceType,
      // Critical: payment_status = "awaiting_payment" puts the row in draft state.
      payment_status: "awaiting_payment",
      stripe_payment_intent_id: null,
      is_asap: booking.isAsap || false,
      is_transport_booking: booking.isTransportBooking || false,
      pickup_address: booking.pickupAddress || null,
      pickup_postal_code: booking.pickupPostalCode || null,
      dropoff_address: booking.dropoffAddress || null,
      special_notes: booking.specialNotes || null,
      care_conditions: booking.careConditions || [],
      care_conditions_other: booking.careConditionsOther || null,
      street_number: booking.orderingClient.streetNumber || null,
      street_name: booking.orderingClient.streetName || null,
    },
  });

  if (fnError || result?.error) {
    const errorMsg = fnError?.message || result?.error || "Unknown error";
    console.error("❌ Draft booking creation failed:", errorMsg);
    throw new Error(`Could not reserve booking: ${errorMsg}`);
  }

  console.log("📝 Draft booking reserved:", result.booking_code, "uuid:", result.booking_id);

  return {
    bookingUuid: result.booking_id,
    bookingCode: result.booking_code,
    total: Number(result.total) || booking.total,
    paymentStatus: result.payment_status,
    status: result.status,
  };
};

export interface DraftBookingGroupResult {
  groupId: string;
  groupCode: string;
  visitCount: number;
  total: number;
  bookings: Array<{ id: string; booking_code: string; scheduled_date: string; total: number }>;
}

/**
 * MULTI-DAY BOOKING
 * Creates one booking group plus a draft booking per selected date, all in a
 * single server call. Nothing is dispatched or emailed until the group is paid
 * — the caller charges the returned group total ONCE, and the Stripe webhook
 * finalizes and dispatches each visit.
 */
export const createDraftBookingGroup = async (
  booking: Omit<BookingData, "id" | "createdAt">,
  serviceDates: string[]
): Promise<DraftBookingGroupResult> => {
  const { data: { user } } = await supabase.auth.getUser();

  const { data: result, error: fnError } = await supabase.functions.invoke("create-booking-group", {
    body: {
      serviceDates,
      user_id: user?.id || null,
      client_name: booking.orderingClient.name,
      client_first_name: booking.orderingClient.firstName || null,
      client_last_name: booking.orderingClient.lastName || null,
      client_email: booking.orderingClient.email,
      client_phone: booking.orderingClient.phone || null,
      client_address: booking.orderingClient.address,
      client_postal_code: booking.orderingClient.postalCode || null,
      patient_name: booking.patient.name,
      patient_first_name: booking.patient.firstName || null,
      patient_last_name: booking.patient.lastName || null,
      patient_address: booking.patient.address,
      patient_postal_code: booking.patient.postalCode || null,
      patient_relationship: booking.patient.relationship || null,
      preferred_gender: booking.patient.preferredGender || null,
      preferred_languages: booking.patient.preferredLanguages || null,
      start_time: booking.startTime,
      end_time: booking.endTime,
      hours: booking.hours,
      hourly_rate: booking.hourlyRate,
      subtotal: booking.subtotal,
      surge_amount: booking.surgeAmount || 0,
      total: booking.total,
      service_type: booking.serviceType,
      is_asap: booking.isAsap || false,
      is_transport_booking: booking.isTransportBooking || false,
      pickup_address: booking.pickupAddress || null,
      pickup_postal_code: booking.pickupPostalCode || null,
      dropoff_address: booking.dropoffAddress || null,
      special_notes: booking.specialNotes || null,
      care_conditions: booking.careConditions || [],
      care_conditions_other: booking.careConditionsOther || null,
      street_number: booking.orderingClient.streetNumber || null,
      street_name: booking.orderingClient.streetName || null,
      unit_number: booking.unitNumber || null,
      buzzer_code: booking.buzzerCode || null,
      entry_point: booking.entryPoint || null,
      geocode_lat: booking.orderingClient.geocodeLat || null,
      geocode_lng: booking.orderingClient.geocodeLng || null,
      geocode_confidence: booking.orderingClient.geocodeConfidence || null,
      geocode_source: booking.orderingClient.geocodeSource || null,
    },
  });

  if (fnError || result?.error) {
    const errorMsg = fnError?.message || result?.message || result?.error || "Unknown error";
    console.error("❌ Multi-day booking creation failed:", errorMsg);
    throw new Error(`Could not reserve your visits: ${errorMsg}`);
  }

  console.log("📝 Multi-day group reserved:", result.group?.group_code, `${result.bookings?.length} visits`);

  return {
    groupId: result.group.id,
    groupCode: result.group.group_code,
    visitCount: result.group.visit_count,
    total: Number(result.group.total) || 0,
    bookings: result.bookings || [],
  };
};

/**
 * Fallback finalizer (belt-and-suspenders). The Stripe webhook is the
 * authoritative path for promoting awaiting_payment → paid + pending. This
 * client-side helper just stamps the PI on the row so admins can see the
 * linkage even if the webhook is briefly delayed. Status promotion is left
 * to the webhook to avoid races.
 */
export const finalizeDraftBookingPaymentLink = async (
  bookingUuid: string,
  paymentIntentId: string,
  paymentMethodId?: string | null
): Promise<void> => {
  const updates: Record<string, any> = {
    stripe_payment_intent_id: paymentIntentId,
  };
  if (paymentMethodId) updates.stripe_payment_method_id = paymentMethodId;

  const { error } = await supabase
    .from("bookings")
    .update(updates as any)
    .eq("id", bookingUuid);

  if (error) {
    console.warn("⚠️ Could not stamp PI on draft booking (webhook will reconcile):", error.message);
  } else {
    console.log("🔗 Stamped PI on draft booking:", bookingUuid, paymentIntentId);
  }
};


// Update a booking in Supabase
export const updateBooking = async (id: string, updates: Partial<BookingData>): Promise<BookingData | null> => {
  const dbUpdates: any = {};
  
  if (updates.status) dbUpdates.status = updates.status;
  if (updates.paymentStatus) dbUpdates.payment_status = updates.paymentStatus;
  if (updates.pswAssigned !== undefined) dbUpdates.psw_assigned = updates.pswAssigned;
  if (updates.pswFirstName !== undefined) dbUpdates.psw_first_name = updates.pswFirstName;
  if (updates.wasRefunded !== undefined) dbUpdates.was_refunded = updates.wasRefunded;
  
  const { data, error } = await supabase
    .from("bookings")
    .update(dbUpdates)
    .eq("booking_code", id)
    .select()
    .single();
  
  if (error) {
    console.error("Error updating booking:", error);
    return null;
  }
  
  return mapDbToBooking(data);
};

// Get a single booking by ID
export const getBookingById = async (id: string): Promise<BookingData | null> => {
  const { data, error } = await supabase
    .from("bookings")
    .select("*")
    .eq("booking_code", id)
    .single();
  
  if (error) {
    console.error("Error fetching booking:", error);
    return null;
  }
  
  return mapDbToBooking(data);
};

// Get active bookings (for admin view)
export const getActiveBookings = async (): Promise<BookingData[]> => {
  const { data, error } = await supabase
    .from("bookings")
    .select("*")
    .in("status", ["active", "pending"])
    .order("scheduled_date", { ascending: true });
  
  if (error) {
    console.error("Error fetching active bookings:", error);
    return [];
  }
  
  return data.map(mapDbToBooking);
};

// Cancel a booking
// Cancelling never touches payment or refund fields: refunds are decided and
// recorded by the office for a specific order, not by the act of cancelling.
// Client cancels their own upcoming order (by its database id).
// The server checks the order belongs to the signed-in client and has not
// started, keeps the record, and marks it cancelled by the client. It never
// creates, requests or promises a refund — the office decides that separately.
export type CancelBookingResult =
  | { ok: true }
  | { ok: false; reason: "not_cancellable" | "not_found" | "not_authenticated" | "error" };

export const cancelBooking = async (bookingUuid: string): Promise<CancelBookingResult> => {
  const { data, error } = await supabase.rpc("client_cancel_booking", { p_booking_id: bookingUuid });
  if (error) {
    console.error("Error cancelling booking:", error);
    return { ok: false, reason: "error" };
  }
  const res = (data || {}) as { success?: boolean; error?: string };
  if (res.success) return { ok: true };
  const reason = res.error === "not_cancellable" || res.error === "not_found" || res.error === "not_authenticated"
    ? res.error
    : "error";
  return { ok: false, reason };
};

// Assign PSW to booking
export const assignPSW = async (bookingId: string, pswId: string, pswFirstName: string): Promise<BookingData | null> => {
  return updateBooking(bookingId, { 
    pswAssigned: pswId,
    pswFirstName: pswFirstName,
    status: "active"
  });
};

// Archive a booking (removes from active views but preserves record)
export const archiveBooking = async (id: string): Promise<BookingData | null> => {
  return updateBooking(id, { status: "archived" });
};

// Archive a booking to accounting (10-day archive with Stripe reference preserved)
export const archiveToAccounting = async (bookingCode: string): Promise<boolean> => {
  const { error } = await supabase
    .from("bookings")
    .update({ 
      archived_to_accounting_at: new Date().toISOString()
    })
    .eq("booking_code", bookingCode);
  
  if (error) {
    console.error("Error archiving to accounting:", error);
    return false;
  }
  return true;
};

// Auto-archive completed/refunded bookings older than 10 days to accounting
export const autoArchiveToAccounting = async (): Promise<{ archived: number; error?: string }> => {
  const tenDaysAgo = new Date();
  tenDaysAgo.setDate(tenDaysAgo.getDate() - 10);
  const cutoffDate = tenDaysAgo.toISOString();
  
  // Get bookings that are completed or refunded, older than 10 days, not yet archived to accounting
  const { data, error } = await supabase
    .from("bookings")
    .select("id, booking_code")
    .in("status", ["completed"])
    .or("was_refunded.eq.true")
    .lt("updated_at", cutoffDate)
    .is("archived_to_accounting_at", null);
  
  if (error) {
    console.error("Error fetching bookings for auto-archive:", error);
    return { archived: 0, error: error.message };
  }
  
  if (!data || data.length === 0) {
    return { archived: 0 };
  }
  
  // Update all matching bookings
  const { error: updateError } = await supabase
    .from("bookings")
    .update({ archived_to_accounting_at: new Date().toISOString() })
    .in("status", ["completed"])
    .or("was_refunded.eq.true")
    .lt("updated_at", cutoffDate)
    .is("archived_to_accounting_at", null);
  
  if (updateError) {
    console.error("Error auto-archiving to accounting:", updateError);
    return { archived: 0, error: updateError.message };
  }
  
  return { archived: data.length };
};

// Restore an archived booking back to pending
export const restoreBooking = async (id: string): Promise<BookingData | null> => {
  return updateBooking(id, { status: "pending" });
};

// Bulk archive ONLY terminal bookings (completed or cancelled) past their scheduled date.
//
// SAFETY: Previously this archived everything past scheduled_date that wasn't already
// completed/in-progress, which silently hid paid-but-unassigned orders from the Orders
// Pipeline (they should surface as "Unserved" instead). Archive is now restricted to
// terminal lifecycle states so unfulfilled paid orders remain visible.
export const archivePastDueBookings = async (): Promise<{ archived: number; error?: string }> => {
  const today = new Date().toISOString().split("T")[0];
  const TERMINAL_STATUSES = ["completed", "cancelled"];

  const { data, error } = await supabase
    .from("bookings")
    .select("id, booking_code")
    .lt("scheduled_date", today)
    .in("status", TERMINAL_STATUSES);

  if (error) {
    console.error("Error fetching past-due terminal bookings:", error);
    return { archived: 0, error: error.message };
  }

  if (!data || data.length === 0) {
    return { archived: 0 };
  }

  const { error: updateError } = await supabase
    .from("bookings")
    .update({ status: "archived" })
    .lt("scheduled_date", today)
    .in("status", TERMINAL_STATUSES);

  if (updateError) {
    console.error("Error archiving bookings:", updateError);
    return { archived: 0, error: updateError.message };
  }

  return { archived: data.length };
};

// Get archived bookings
export const getArchivedBookings = async (): Promise<BookingData[]> => {
  const { data, error } = await supabase
    .from("bookings")
    .select("*")
    .eq("status", "archived")
    .order("scheduled_date", { ascending: false });
  
  if (error) {
    console.error("Error fetching archived bookings:", error);
    return [];
  }
  
  return data.map(mapDbToBooking);
};
