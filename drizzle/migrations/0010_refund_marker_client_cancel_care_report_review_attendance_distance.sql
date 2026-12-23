-- ============================================================
-- 1. Office-only "Refund needed" marker
-- ============================================================
CREATE TABLE public.order_refund_markers (
  booking_id uuid PRIMARY KEY REFERENCES public.bookings(id) ON DELETE CASCADE,
  refund_needed boolean NOT NULL DEFAULT true,
  note text,
  marked_by text,
  marked_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.order_refund_markers TO authenticated;
GRANT ALL ON public.order_refund_markers TO service_role;
ALTER TABLE public.order_refund_markers ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins can view refund markers" ON public.order_refund_markers
  FOR SELECT TO authenticated USING (public.is_admin());
COMMENT ON TABLE public.order_refund_markers IS
  'Office-only note that a cancelled order needs a refund decision. Never issues a refund and is never shown to clients; client-facing refund wording still requires an approved refund.';

CREATE OR REPLACE FUNCTION public.admin_set_refund_needed(p_booking_id uuid, p_needed boolean, p_note text DEFAULT NULL)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  v_admin text;
  v_status text;
  v_code text;
BEGIN
  IF NOT public.is_admin() THEN
    RAISE EXCEPTION 'Unauthorized' USING ERRCODE = '42501';
  END IF;
  v_admin := COALESCE(auth.jwt() ->> 'email', 'admin');

  SELECT status, booking_code INTO v_status, v_code FROM public.bookings WHERE id = p_booking_id;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'order_not_found' USING ERRCODE = 'P0002';
  END IF;
  IF v_status IS DISTINCT FROM 'cancelled' THEN
    RAISE EXCEPTION 'order_not_cancelled' USING ERRCODE = '22023';
  END IF;

  -- Marker only: the order, its payment and its refund fields are not touched.
  INSERT INTO public.order_refund_markers (booking_id, refund_needed, note, marked_by, marked_at, updated_at)
  VALUES (p_booking_id, COALESCE(p_needed, false), NULLIF(btrim(COALESCE(p_note, '')), ''), v_admin, now(), now())
  ON CONFLICT (booking_id) DO UPDATE
    SET refund_needed = EXCLUDED.refund_needed,
        note = COALESCE(EXCLUDED.note, public.order_refund_markers.note),
        marked_by = EXCLUDED.marked_by,
        marked_at = EXCLUDED.marked_at,
        updated_at = now();

  INSERT INTO public.admin_audit_log (action, actor_email, booking_id, booking_code, reason, details)
  VALUES (
    CASE WHEN COALESCE(p_needed, false) THEN 'refund_needed_marked' ELSE 'refund_needed_cleared' END,
    v_admin, p_booking_id, v_code, NULLIF(btrim(COALESCE(p_note, '')), ''),
    jsonb_build_object('refund_issued', false, 'client_notified', false)
  );

  RETURN jsonb_build_object('success', true, 'refund_needed', COALESCE(p_needed, false));
END;
$function$;
REVOKE ALL ON FUNCTION public.admin_set_refund_needed(uuid, boolean, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_set_refund_needed(uuid, boolean, text) TO authenticated;

-- ============================================================
-- 2. Client cancels their own upcoming order
-- ============================================================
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
  UPDATE public.bookings
     SET status = 'cancelled',
         cancelled_at = now(),
         cancelled_by = 'client',
         cancellation_reason = 'Cancelled by client online',
         updated_at = now()
   WHERE id = p_booking_id;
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
REVOKE ALL ON FUNCTION public.client_cancel_booking(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.client_cancel_booking(uuid) TO authenticated;

-- ============================================================
-- 3. Care reports with no delivery record: office review queue
-- ============================================================
CREATE TABLE public.care_report_resend_reviews (
  booking_id uuid PRIMARY KEY REFERENCES public.bookings(id) ON DELETE CASCADE,
  decision text NOT NULL CHECK (decision IN ('do_not_resend')),
  note text,
  decided_by text,
  decided_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.care_report_resend_reviews TO authenticated;
GRANT ALL ON public.care_report_resend_reviews TO service_role;
ALTER TABLE public.care_report_resend_reviews ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins can view care report reviews" ON public.care_report_resend_reviews
  FOR SELECT TO authenticated USING (public.is_admin());

CREATE OR REPLACE FUNCTION public.admin_care_report_resend_queue(p_since date DEFAULT NULL)
RETURNS TABLE (
  booking_id uuid,
  booking_code text,
  scheduled_date date,
  care_sheet_submitted_at timestamptz,
  order_status text,
  client_name text,
  client_email text,
  psw_first_name text,
  care_sheet jsonb,
  delivery_status text,
  delivery_error text,
  delivery_attempts integer,
  decision text,
  decision_note text,
  decided_by text,
  decided_at timestamptz
)
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
BEGIN
  IF NOT public.is_admin() THEN
    RAISE EXCEPTION 'Unauthorized' USING ERRCODE = '42501';
  END IF;
  RETURN QUERY
  SELECT b.id, b.booking_code, b.scheduled_date, b.care_sheet_submitted_at, b.status,
         b.client_name, b.client_email, b.psw_first_name, b.care_sheet,
         b.care_sheet_delivery_status, b.care_sheet_delivery_error,
         COALESCE(b.care_sheet_delivery_attempts, 0),
         r.decision, r.note, r.decided_by, r.decided_at
    FROM public.bookings b
    LEFT JOIN public.care_report_resend_reviews r ON r.booking_id = b.id
   WHERE b.care_sheet_status = 'submitted'
     AND COALESCE(b.is_test_data, false) = false
     AND COALESCE(b.client_email, '') <> ''
     AND b.care_sheet_delivery_status IS DISTINCT FROM 'delivered'
     AND (p_since IS NULL OR b.care_sheet_submitted_at >= p_since)
     AND NOT EXISTS (
       SELECT 1 FROM public.email_history e
        WHERE e.template_key = 'care_sheet_sent'
          AND e.status = 'sent'
          AND e.subject = 'Care sheet – ' || b.booking_code
     )
   ORDER BY b.care_sheet_submitted_at DESC NULLS LAST, b.id;
END;
$function$;
REVOKE ALL ON FUNCTION public.admin_care_report_resend_queue(date) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_care_report_resend_queue(date) TO authenticated;

CREATE OR REPLACE FUNCTION public.admin_set_care_report_resend_decision(p_booking_id uuid, p_do_not_resend boolean, p_note text DEFAULT NULL)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE v_admin text;
BEGIN
  IF NOT public.is_admin() THEN
    RAISE EXCEPTION 'Unauthorized' USING ERRCODE = '42501';
  END IF;
  v_admin := COALESCE(auth.jwt() ->> 'email', 'admin');
  IF COALESCE(p_do_not_resend, false) THEN
    INSERT INTO public.care_report_resend_reviews (booking_id, decision, note, decided_by, decided_at)
    VALUES (p_booking_id, 'do_not_resend', NULLIF(btrim(COALESCE(p_note, '')), ''), v_admin, now())
    ON CONFLICT (booking_id) DO UPDATE
      SET decision = 'do_not_resend', note = EXCLUDED.note, decided_by = EXCLUDED.decided_by, decided_at = now();
  ELSE
    DELETE FROM public.care_report_resend_reviews WHERE booking_id = p_booking_id;
  END IF;
  RETURN jsonb_build_object('success', true);
END;
$function$;
REVOKE ALL ON FUNCTION public.admin_set_care_report_resend_decision(uuid, boolean, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_set_care_report_resend_decision(uuid, boolean, text) TO authenticated;

-- ============================================================
-- 4. Server-calculated check-in / sign-out distance
-- ============================================================
CREATE OR REPLACE FUNCTION public.geo_distance_m(lat1 numeric, lng1 numeric, lat2 numeric, lng2 numeric)
RETURNS numeric
LANGUAGE sql
IMMUTABLE
SET search_path TO 'public'
AS $function$
  SELECT CASE
    WHEN lat1 IS NULL OR lng1 IS NULL OR lat2 IS NULL OR lng2 IS NULL THEN NULL
    ELSE round((2 * 6371000 * asin(least(1, sqrt(
      power(sin(radians((lat2 - lat1)::float8) / 2), 2)
      + cos(radians(lat1::float8)) * cos(radians(lat2::float8))
        * power(sin(radians((lng2 - lng1)::float8) / 2), 2)
    ))))::numeric)
  END;
$function$;

CREATE OR REPLACE FUNCTION public.enforce_server_attendance_distance()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  v_radius numeric;
  v_dist numeric;
  v_has_fix boolean;
  v_has_ref boolean;
  v_key text;
BEGIN
  v_has_ref := NEW.service_latitude IS NOT NULL AND NEW.service_longitude IS NOT NULL;

  -- ---- Check-in ----
  IF NEW.checked_in_at IS NOT NULL AND OLD.checked_in_at IS NULL
     AND COALESCE(NEW.manual_check_in, false) = false
     AND NOT public.is_admin() THEN
    v_key := CASE WHEN COALESCE(NEW.is_transport_booking, false) THEN 'transport_checkin_radius_m' ELSE 'checkin_radius_m' END;
    SELECT NULLIF(regexp_replace(setting_value, '[^0-9.]', '', 'g'), '')::numeric INTO v_radius
      FROM public.app_settings WHERE setting_key = v_key LIMIT 1;
    v_radius := COALESCE(v_radius, CASE WHEN COALESCE(NEW.is_transport_booking, false) THEN 500 ELSE 1000 END);

    v_has_fix := NEW.check_in_lat IS NOT NULL AND NEW.check_in_lng IS NOT NULL
                 AND NOT (NEW.check_in_lat = 0 AND NEW.check_in_lng = 0)
                 AND abs(NEW.check_in_lat) <= 90 AND abs(NEW.check_in_lng) <= 180;

    IF v_has_fix AND v_has_ref THEN
      -- The phone's own "inside / distance" claim is replaced by this value.
      v_dist := public.geo_distance_m(NEW.check_in_lat, NEW.check_in_lng, NEW.service_latitude, NEW.service_longitude);
      NEW.check_in_distance_m := v_dist;
      IF v_dist > v_radius THEN
        NEW.check_in_outside_radius := true;
        NEW.gps_check_in_failed := true;
        NEW.gps_check_in_failure_reason := COALESCE(NEW.gps_check_in_failure_reason, 'outside_geofence');
        NEW.verification_status := 'awaiting_review';
      ELSIF NEW.check_in_accuracy_m IS NOT NULL AND NEW.check_in_accuracy_m > v_radius THEN
        NEW.gps_check_in_failed := true;
        NEW.gps_check_in_failure_reason := COALESCE(NEW.gps_check_in_failure_reason, 'accuracy_too_poor');
        NEW.verification_status := 'awaiting_review';
      END IF;
    ELSE
      -- Presence cannot be confirmed on the server: always office review.
      NEW.gps_check_in_failed := true;
      NEW.gps_check_in_failure_reason := COALESCE(
        NEW.gps_check_in_failure_reason,
        CASE WHEN v_has_fix THEN 'no_reference' ELSE 'no_location' END);
      NEW.verification_status := 'awaiting_review';
    END IF;
  END IF;

  -- ---- Sign-out ----
  IF NEW.signed_out_at IS NOT NULL AND OLD.signed_out_at IS NULL
     AND COALESCE(NEW.manual_check_out, false) = false
     AND NOT public.is_admin() THEN
    SELECT NULLIF(regexp_replace(setting_value, '[^0-9.]', '', 'g'), '')::numeric INTO v_radius
      FROM public.app_settings WHERE setting_key = 'signout_radius_m' LIMIT 1;
    v_radius := COALESCE(v_radius, 2000);

    v_has_fix := NEW.sign_out_lat IS NOT NULL AND NEW.sign_out_lng IS NOT NULL
                 AND NOT (NEW.sign_out_lat = 0 AND NEW.sign_out_lng = 0)
                 AND abs(NEW.sign_out_lat) <= 90 AND abs(NEW.sign_out_lng) <= 180;

    IF v_has_fix AND v_has_ref THEN
      v_dist := public.geo_distance_m(NEW.sign_out_lat, NEW.sign_out_lng, NEW.service_latitude, NEW.service_longitude);
      NEW.sign_out_distance_m := v_dist;
      IF v_dist > v_radius THEN
        NEW.sign_out_outside_radius := true;
        NEW.verification_status := 'awaiting_review';
      END IF;
    ELSE
      NEW.verification_status := 'awaiting_review';
    END IF;
  END IF;

  RETURN NEW;
END;
$function$;

-- Named to run after the other BEFORE triggers, so it has the final say.
CREATE TRIGGER trg_zz_server_attendance_distance
  BEFORE UPDATE OF checked_in_at, signed_out_at ON public.bookings
  FOR EACH ROW EXECUTE FUNCTION public.enforce_server_attendance_distance();