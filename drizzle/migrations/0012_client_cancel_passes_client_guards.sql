-- Let the audited client_cancel_booking() path through the two client column guards,
-- for a cancellation only and with payment/refund fields unchanged.
CREATE OR REPLACE FUNCTION public.guard_client_booking_update()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_uid uuid := auth.uid();
  v_email text := lower(btrim(coalesce(auth.jwt() ->> 'email', '')));
  v_is_client boolean;
  v_is_assigned_psw boolean;
BEGIN
  -- client_cancel_booking() is the one audited path by which a client may
  -- cancel their own order. It sets this flag for its single status change.
  IF current_setting('app.client_cancel_rpc', true) = 'on'
     AND NEW.status = 'cancelled'
     AND NEW.payment_status IS NOT DISTINCT FROM OLD.payment_status
     AND NEW.total IS NOT DISTINCT FROM OLD.total
     AND NEW.refund_amount IS NOT DISTINCT FROM OLD.refund_amount
     AND NEW.stripe_payment_intent_id IS NOT DISTINCT FROM OLD.stripe_payment_intent_id THEN
    RETURN NEW;
  END IF;

  IF v_uid IS NULL OR public.is_admin() THEN
    RETURN NEW;
  END IF;

  v_is_client := COALESCE(OLD.user_id = v_uid, false)
              OR (v_email <> '' AND lower(btrim(coalesce(OLD.client_email, ''))) = v_email);

  v_is_assigned_psw := EXISTS (
    SELECT 1 FROM public.psw_profiles p
    WHERE lower(btrim(coalesce(p.email, ''))) = v_email
      AND p.id::text = OLD.psw_assigned
  );

  IF NOT v_is_client OR v_is_assigned_psw THEN
    RETURN NEW;
  END IF;

  IF NEW.status IS DISTINCT FROM OLD.status
     OR NEW.payment_status IS DISTINCT FROM OLD.payment_status
     OR NEW.psw_assigned IS DISTINCT FROM OLD.psw_assigned
     OR NEW.psw_first_name IS DISTINCT FROM OLD.psw_first_name
     OR NEW.total IS DISTINCT FROM OLD.total
     OR NEW.subtotal IS DISTINCT FROM OLD.subtotal
     OR NEW.hst_amount IS DISTINCT FROM OLD.hst_amount
     OR NEW.hours IS DISTINCT FROM OLD.hours
     OR NEW.scheduled_date IS DISTINCT FROM OLD.scheduled_date
     OR NEW.start_time IS DISTINCT FROM OLD.start_time
     OR NEW.end_time IS DISTINCT FROM OLD.end_time
     OR NEW.refund_amount IS DISTINCT FROM OLD.refund_amount
     OR NEW.refunded_at IS DISTINCT FROM OLD.refunded_at
     OR NEW.stripe_payment_intent_id IS DISTINCT FROM OLD.stripe_payment_intent_id
     OR NEW.verification_status IS DISTINCT FROM OLD.verification_status
     OR NEW.checked_in_at IS DISTINCT FROM OLD.checked_in_at
     OR NEW.signed_out_at IS DISTINCT FROM OLD.signed_out_at
     OR NEW.psw_pay_rate IS DISTINCT FROM OLD.psw_pay_rate
     OR NEW.final_billable_hours IS DISTINCT FROM OLD.final_billable_hours
     OR NEW.adjustment_amount IS DISTINCT FROM OLD.adjustment_amount
     OR NEW.user_id IS DISTINCT FROM OLD.user_id
     OR NEW.client_email IS DISTINCT FROM OLD.client_email
     OR NEW.booking_code IS DISTINCT FROM OLD.booking_code
  THEN
    RAISE EXCEPTION 'Clients cannot modify protected booking fields'
      USING ERRCODE = 'insufficient_privilege';
  END IF;

  RETURN NEW;
END;
$function$;

CREATE OR REPLACE FUNCTION public.prevent_client_sensitive_booking_updates()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_email text := lower(btrim(coalesce(auth.jwt() ->> 'email', '')));
  v_is_client boolean;
  sensitive_changed boolean;
BEGIN
  -- client_cancel_booking() is the one audited path by which a client may
  -- cancel their own order. It sets this flag for its single status change.
  IF current_setting('app.client_cancel_rpc', true) = 'on'
     AND NEW.status = 'cancelled'
     AND NEW.payment_status IS NOT DISTINCT FROM OLD.payment_status
     AND NEW.total IS NOT DISTINCT FROM OLD.total
     AND NEW.refund_amount IS NOT DISTINCT FROM OLD.refund_amount
     AND NEW.stripe_payment_intent_id IS NOT DISTINCT FROM OLD.stripe_payment_intent_id THEN
    RETURN NEW;
  END IF;

  IF auth.uid() IS NULL OR public.is_admin() THEN
    RETURN NEW;
  END IF;

  -- Only clients are restricted here. Caregivers and staff flows are governed
  -- by their own policies and SECURITY DEFINER RPCs.
  v_is_client := COALESCE(OLD.user_id = auth.uid(), false)
              OR (v_email <> '' AND lower(btrim(coalesce(OLD.client_email, ''))) = v_email);

  IF NOT v_is_client THEN
    RETURN NEW;
  END IF;

  sensitive_changed :=
       NEW.total IS DISTINCT FROM OLD.total
    OR NEW.subtotal IS DISTINCT FROM OLD.subtotal
    OR NEW.hourly_rate IS DISTINCT FROM OLD.hourly_rate
    OR NEW.status IS DISTINCT FROM OLD.status
    OR NEW.payment_status IS DISTINCT FROM OLD.payment_status
    OR NEW.psw_assigned IS DISTINCT FROM OLD.psw_assigned
    OR NEW.psw_first_name IS DISTINCT FROM OLD.psw_first_name
    OR NEW.stripe_payment_intent_id IS DISTINCT FROM OLD.stripe_payment_intent_id
    OR NEW.stripe_customer_id IS DISTINCT FROM OLD.stripe_customer_id
    OR NEW.stripe_payment_method_id IS DISTINCT FROM OLD.stripe_payment_method_id
    OR NEW.user_id IS DISTINCT FROM OLD.user_id
    OR NEW.client_email IS DISTINCT FROM OLD.client_email
    OR NEW.care_sheet IS DISTINCT FROM OLD.care_sheet
    OR NEW.care_sheet_status IS DISTINCT FROM OLD.care_sheet_status
    OR NEW.checked_in_at IS DISTINCT FROM OLD.checked_in_at
    OR NEW.signed_out_at IS DISTINCT FROM OLD.signed_out_at
    OR NEW.care_conditions IS DISTINCT FROM OLD.care_conditions
    OR NEW.parent_schedule_id IS DISTINCT FROM OLD.parent_schedule_id
    OR NEW.recovery_source IS DISTINCT FROM OLD.recovery_source
    OR NEW.geocode_source IS DISTINCT FROM OLD.geocode_source
    OR NEW.verification_status IS DISTINCT FROM OLD.verification_status
    OR NEW.booking_code IS DISTINCT FROM OLD.booking_code
    OR NEW.psw_photo_url IS DISTINCT FROM OLD.psw_photo_url
    OR NEW.psw_vehicle_photo_url IS DISTINCT FROM OLD.psw_vehicle_photo_url
    OR NEW.psw_license_plate IS DISTINCT FROM OLD.psw_license_plate
    OR NEW.refund_amount IS DISTINCT FROM OLD.refund_amount
    OR NEW.refunded_at IS DISTINCT FROM OLD.refunded_at
    OR NEW.refund_reason IS DISTINCT FROM OLD.refund_reason
    OR NEW.was_refunded IS DISTINCT FROM OLD.was_refunded
    OR NEW.archived_to_accounting_at IS DISTINCT FROM OLD.archived_to_accounting_at
    OR NEW.manual_check_in IS DISTINCT FROM OLD.manual_check_in
    OR NEW.manual_check_out IS DISTINCT FROM OLD.manual_check_out
    OR NEW.manual_override_at IS DISTINCT FROM OLD.manual_override_at
    OR NEW.manual_override_by IS DISTINCT FROM OLD.manual_override_by
    OR NEW.manual_override_reason IS DISTINCT FROM OLD.manual_override_reason
    OR NEW.overtime_minutes IS DISTINCT FROM OLD.overtime_minutes
    OR NEW.overtime_payment_intent_id IS DISTINCT FROM OLD.overtime_payment_intent_id;

  IF sensitive_changed THEN
    RAISE EXCEPTION 'Permission denied: clients may not modify operational/financial booking fields';
  END IF;

  RETURN NEW;
END;
$function$;

CREATE OR REPLACE FUNCTION public.client_cancel_booking(p_booking_id uuid)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  v_uid uuid := auth.uid();
  v_email text := lower(COALESCE(auth.jwt() ->> 'email', ''));
  v_row public.bookings%ROWTYPE;
  v_psw_email text;
BEGIN
  IF v_uid IS NULL THEN
    RETURN jsonb_build_object('success', false, 'error', 'not_authenticated');
  END IF;

  SELECT * INTO v_row FROM public.bookings WHERE id = p_booking_id FOR UPDATE;
  IF NOT FOUND
     OR NOT (v_row.user_id = v_uid OR (v_email <> '' AND lower(COALESCE(v_row.client_email, '')) = v_email)) THEN
    RETURN jsonb_build_object('success', false, 'error', 'not_found');
  END IF;

  IF v_row.status = 'cancelled' THEN
    RETURN jsonb_build_object('success', true, 'already_cancelled', true);
  END IF;

  -- Only an order that has not started can be cancelled online.
  IF v_row.status NOT IN ('pending', 'active', 'awaiting_payment')
     OR v_row.checked_in_at IS NOT NULL THEN
    RETURN jsonb_build_object('success', false, 'error', 'not_cancellable', 'status', v_row.status);
  END IF;

  -- Records the cancellation only. Payment and refund fields are untouched;
  -- a paid order is queued for the office as "pending review" by the existing
  -- refund-decision rule. No refund is created, requested or promised.
  PERFORM set_config('app.trusted_rpc', 'on', true);
  PERFORM set_config('app.client_cancel_rpc', 'on', true);
  UPDATE public.bookings
     SET status = 'cancelled',
         cancelled_at = now(),
         cancelled_by = 'client',
         cancellation_reason = 'Cancelled by client online',
         updated_at = now()
   WHERE id = p_booking_id;
  PERFORM set_config('app.client_cancel_rpc', 'off', true);
  PERFORM set_config('app.trusted_rpc', 'off', true);

  IF v_row.psw_assigned IS NOT NULL THEN
    SELECT p.email INTO v_psw_email FROM public.psw_profiles p WHERE p.id::text = v_row.psw_assigned;
    IF v_psw_email IS NOT NULL AND v_psw_email <> '' THEN
      INSERT INTO public.notifications (user_email, title, body, type)
      VALUES (v_psw_email, 'Shift Cancelled',
              'Order ' || v_row.booking_code || ' on ' || COALESCE(v_row.scheduled_date::text, 'the scheduled date')
                || ' has been cancelled by the client.',
              'shift_cancelled');
    END IF;
  END IF;

  RETURN jsonb_build_object('success', true, 'already_cancelled', false);
END;
$function$;
