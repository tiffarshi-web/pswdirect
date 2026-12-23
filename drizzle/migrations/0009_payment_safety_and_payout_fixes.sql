-- Payment-safety and payout fixes from the order-to-payout audit.
-- Function/trigger logic only: no rows are inserted, updated or deleted.

CREATE OR REPLACE FUNCTION public.booking_payment_cleared(p_payment_status text, p_stripe_payment_intent_id text)
 RETURNS boolean
 LANGUAGE sql
 IMMUTABLE
 SET search_path TO 'public'
AS $function$
  SELECT COALESCE(p_payment_status, '') = 'paid'
      OR (COALESCE(p_payment_status, '') = 'invoice-pending'
          AND NULLIF(btrim(COALESCE(p_stripe_payment_intent_id, '')), '') IS NULL);
$function$;

CREATE OR REPLACE FUNCTION public._eligible_booking_ids_internal(p_psw_id uuid, p_radius_km numeric DEFAULT NULL::numeric)
 RETURNS TABLE(booking_id uuid, booking_code text, distance_km numeric, radius_km numeric)
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
  WITH cfg AS (
    SELECT COALESCE(p_radius_km, public.active_service_radius_km(), 75) AS radius
  ),
  psw AS (
    SELECT p.id, p.email, p.vetting_status,
           COALESCE(p.lifecycle_status, 'active') AS lifecycle_status,
           COALESCE(p.is_test, false) AS is_test,
           p.gender, p.has_own_transport,
           COALESCE(p.languages, ARRAY[]::text[]) AS languages,
           p.police_check_date,
           COALESCE(p.province, 'ON') AS province,
           COALESCE(p.provider_type, 'PSW') AS provider_type,
           COALESCE(p.eligible_for_jobs, true) AS eligible_for_jobs,
           loc.lat AS loc_lat,
           loc.lng AS loc_lng
    FROM public.psw_profiles p
    LEFT JOIN LATERAL public._dispatch_location_internal(p.id) loc ON true
    WHERE p.id = p_psw_id
  )
  SELECT b.id,
         b.booking_code,
         ROUND((6371 * acos(LEAST(1, GREATEST(-1,
           cos(radians(psw.loc_lat)) * cos(radians(b.service_latitude)) *
           cos(radians(b.service_longitude) - radians(psw.loc_lng)) +
           sin(radians(psw.loc_lat)) * sin(radians(b.service_latitude))
         ))))::numeric, 2) AS distance_km,
         cfg.radius
  FROM public.bookings b, psw, cfg
  WHERE
    psw.vetting_status = 'approved'
    AND psw.lifecycle_status = 'active'
    AND psw.eligible_for_jobs = true
    AND COALESCE(b.service_province, 'ON') = psw.province
    AND COALESCE(b.required_provider_type, 'PSW') = psw.provider_type
    -- Phase 8: an active provincial authorization is required for the order's province
    AND EXISTS (
      SELECT 1 FROM public.provider_provincial_authorizations a
      WHERE a.psw_profile_id = psw.id
        AND a.province = COALESCE(b.service_province, 'ON')
        AND a.provider_type = COALESCE(b.required_provider_type, 'PSW')
        AND a.verification_status = 'verified'
        AND a.job_eligible = true
        AND (a.expires_at IS NULL OR a.expires_at >= CURRENT_DATE)
    )
    -- Phase 8: never dispatch for a province whose client bookings are switched off
    AND EXISTS (
      SELECT 1 FROM public.provinces pr
      WHERE pr.code = COALESCE(b.service_province, 'ON')
        AND pr.is_active = true
        AND pr.bookings_enabled = true
    )
    AND NOT public.has_pending_account_deletion(psw.email)
    AND (psw.police_check_date IS NULL OR (psw.police_check_date + INTERVAL '1 year') >= CURRENT_DATE)
    AND psw.loc_lat IS NOT NULL AND psw.loc_lng IS NOT NULL
    AND b.status = 'pending'
    AND (b.psw_assigned IS NULL OR b.psw_assigned = '')
    -- Payment safety: only paid orders, or office-created invoice orders with no card payment attached.
    AND public.booking_payment_cleared(b.payment_status, b.stripe_payment_intent_id)
    AND COALESCE(b.recovered_from_payment_intent, false) = false
    AND (
      (b.scheduled_date + COALESCE(b.start_time, TIME '00:00'))
        AT TIME ZONE 'America/Toronto'
    ) > now()
    AND b.service_latitude IS NOT NULL AND b.service_longitude IS NOT NULL
    AND b.service_latitude BETWEEN 41.5 AND 60.0
    AND b.service_longitude BETWEEN -120.5 AND -74.0
    AND COALESCE(NULLIF(btrim(b.geocode_status), ''), 'success')
        NOT IN ('failed', 'pending', 'needs_review')
    AND (
      CASE WHEN psw.is_test
        THEN COALESCE(b.is_test_data, false) = true
             AND b.test_target_psw_id IS NOT NULL
             AND b.test_target_psw_id = psw.id
        ELSE COALESCE(b.is_test_data, false) = false
      END
    )
    AND (6371 * acos(LEAST(1, GREATEST(-1,
          cos(radians(psw.loc_lat)) * cos(radians(b.service_latitude)) *
          cos(radians(b.service_longitude) - radians(psw.loc_lng)) +
          sin(radians(psw.loc_lat)) * sin(radians(b.service_latitude))
        )))) <= cfg.radius
    AND (
      NOT public.booking_requires_vehicle(b.is_transport_booking, b.service_type)
      OR psw.has_own_transport = 'yes-car'
    )
    AND (
      COALESCE(b.preferred_gender, 'no-preference') = 'no-preference'
      OR b.created_at <= now() - INTERVAL '2 hours'
      OR (psw.gender IS NOT NULL
          AND psw.gender NOT IN ('prefer-not-to-say', 'other')
          AND psw.gender = b.preferred_gender)
    )
    AND (
      COALESCE(array_length(b.preferred_languages, 1), 0) = 0
      OR b.created_at <= now() - INTERVAL '2 hours'
      OR psw.languages && b.preferred_languages
    )
    AND NOT EXISTS (
      SELECT 1 FROM public.bookings c
      WHERE c.psw_assigned = p_psw_id::text
        AND c.id <> b.id
        AND c.scheduled_date = b.scheduled_date
        AND COALESCE(c.status, '') NOT IN ('cancelled', 'completed', 'archived')
        AND c.start_time IS NOT NULL AND c.end_time IS NOT NULL
        AND b.start_time IS NOT NULL AND b.end_time IS NOT NULL
        AND c.start_time < b.end_time
        AND b.start_time < c.end_time
    );
$function$;

CREATE OR REPLACE FUNCTION public.claim_booking(p_booking_id uuid, p_psw_id uuid, p_psw_name text, p_psw_photo_url text DEFAULT NULL::text, p_psw_vehicle_photo_url text DEFAULT NULL::text, p_psw_license_plate text DEFAULT NULL::text, p_correlation_id text DEFAULT NULL::text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_booking public.bookings%ROWTYPE;
  v_psw     public.psw_profiles%ROWTYPE;
  v_first   text;
  v_caller_email text;
  v_is_admin boolean := false;
  v_booking_is_test boolean;
  v_psw_is_test boolean;
  v_conflicts int := 0;
  v_code text;
  v_already_assigned_to_psw boolean := false;
BEGIN
  v_caller_email := lower(btrim(coalesce(auth.jwt() ->> 'email', '')));
  IF auth.uid() IS NOT NULL THEN
    SELECT public.has_role(auth.uid(), 'admin'::app_role) INTO v_is_admin;
  END IF;

  IF auth.uid() IS NULL THEN
    PERFORM public.log_claim_attempt(p_booking_id, NULL, p_psw_id, NULL, 'failed', 'session_expired', p_correlation_id, NULL);
    RETURN jsonb_build_object('ok', false, 'reason', 'session_expired');
  END IF;

  SELECT * INTO v_booking FROM public.bookings WHERE id = p_booking_id FOR UPDATE;
  IF NOT FOUND THEN
    PERFORM public.log_claim_attempt(p_booking_id, NULL, p_psw_id, v_caller_email, 'failed', 'not_found', p_correlation_id, NULL);
    RETURN jsonb_build_object('ok', false, 'reason', 'not_found');
  END IF;
  v_code := v_booking.booking_code;

  IF v_booking.psw_assigned = p_psw_id::text
     AND v_booking.status IN ('active', 'claimed') THEN
    v_already_assigned_to_psw := true;
  ELSIF v_booking.status <> 'pending' OR (v_booking.psw_assigned IS NOT NULL AND v_booking.psw_assigned <> '') THEN
    PERFORM public.log_claim_attempt(p_booking_id, v_code, p_psw_id, v_caller_email, 'failed', 'already_claimed', p_correlation_id, NULL);
    RETURN jsonb_build_object('ok', false, 'reason', 'already_claimed');
  END IF;

  -- Payment safety: an order is claimable only when paid, or when the office
  -- created it as an invoice order with no card payment attached.
  IF NOT public.booking_payment_cleared(v_booking.payment_status, v_booking.stripe_payment_intent_id)
     OR COALESCE(v_booking.recovered_from_payment_intent, false) = true THEN
    PERFORM public.log_claim_attempt(p_booking_id, v_code, p_psw_id, v_caller_email, 'failed', 'unpaid', p_correlation_id, NULL);
    RETURN jsonb_build_object('ok', false, 'reason', 'unpaid');
  END IF;

  SELECT * INTO v_psw FROM public.psw_profiles WHERE id = p_psw_id;
  IF NOT FOUND THEN
    PERFORM public.log_claim_attempt(p_booking_id, v_code, p_psw_id, v_caller_email, 'failed', 'psw_not_found', p_correlation_id, NULL);
    RETURN jsonb_build_object('ok', false, 'reason', 'psw_not_found');
  END IF;

  IF NOT v_is_admin THEN
    IF v_caller_email = '' OR lower(btrim(coalesce(v_psw.email, ''))) <> v_caller_email THEN
      PERFORM public.log_claim_attempt(p_booking_id, v_code, p_psw_id, v_caller_email, 'failed', 'not_authorized', p_correlation_id, NULL);
      RETURN jsonb_build_object('ok', false, 'reason', 'not_authorized');
    END IF;
  END IF;

  IF v_already_assigned_to_psw THEN
    PERFORM public.log_claim_attempt(p_booking_id, v_code, p_psw_id, v_caller_email, 'success', 'already_assigned_to_psw', p_correlation_id, NULL);
    RETURN jsonb_build_object('ok', true, 'booking_id', p_booking_id, 'already_assigned', true);
  END IF;

  v_booking_is_test := COALESCE(v_booking.is_test_data, false);
  v_psw_is_test     := COALESCE(v_psw.is_test, false);

  IF (v_booking_is_test = true) AND (v_psw_is_test = false) THEN
    PERFORM public.log_claim_attempt(p_booking_id, v_code, p_psw_id, v_caller_email, 'failed', 'qa_booking_not_claimable', p_correlation_id, NULL);
    RETURN jsonb_build_object('ok', false, 'reason', 'qa_booking_not_claimable');
  END IF;

  IF (v_booking_is_test = false) AND (v_psw_is_test = true) THEN
    PERFORM public.log_claim_attempt(p_booking_id, v_code, p_psw_id, v_caller_email, 'failed', 'qa_account_cannot_claim_production', p_correlation_id, NULL);
    RETURN jsonb_build_object('ok', false, 'reason', 'qa_account_cannot_claim_production');
  END IF;

  IF (v_booking_is_test = true)
     AND ((v_booking.test_target_psw_id IS NULL) OR (v_booking.test_target_psw_id <> p_psw_id)) THEN
    PERFORM public.log_claim_attempt(p_booking_id, v_code, p_psw_id, v_caller_email, 'failed', 'qa_booking_wrong_target', p_correlation_id, NULL);
    RETURN jsonb_build_object('ok', false, 'reason', 'qa_booking_wrong_target');
  END IF;

  IF v_psw.vetting_status <> 'approved' OR COALESCE(v_psw.lifecycle_status, 'active') <> 'active' THEN
    PERFORM public.log_claim_attempt(p_booking_id, v_code, p_psw_id, v_caller_email, 'failed', 'psw_not_eligible', p_correlation_id, NULL);
    RETURN jsonb_build_object('ok', false, 'reason', 'psw_not_eligible');
  END IF;

  IF v_psw.police_check_date IS NOT NULL
     AND (v_psw.police_check_date + INTERVAL '1 year') < CURRENT_DATE THEN
    PERFORM public.log_claim_attempt(p_booking_id, v_code, p_psw_id, v_caller_email, 'failed', 'vsc_expired', p_correlation_id, NULL);
    RETURN jsonb_build_object('ok', false, 'reason', 'vsc_expired');
  END IF;

  IF COALESCE(v_booking.is_transport_booking, false) = true
     AND NOT v_is_admin
     AND COALESCE(v_psw.has_own_transport, '') <> 'yes-car' THEN
    PERFORM public.log_claim_attempt(p_booking_id, v_code, p_psw_id, v_caller_email, 'failed', 'vehicle_required', p_correlation_id, NULL);
    RETURN jsonb_build_object('ok', false, 'reason', 'vehicle_required');
  END IF;

  -- Re-check the same authoritative predicate used by Available Jobs while the
  -- booking row is locked. This closes the visibility-to-claim race and prevents
  -- direct RPC calls from bypassing radius, date, gender, language, coordinate,
  -- vehicle, payment, VSC, lifecycle, and QA-isolation rules.
  IF NOT v_is_admin AND NOT EXISTS (
    SELECT 1
    FROM public.psw_eligible_booking_ids(p_psw_id) eligible
    WHERE eligible.booking_id = p_booking_id
  ) THEN
    PERFORM public.log_claim_attempt(p_booking_id, v_code, p_psw_id, v_caller_email, 'failed', 'outside_eligibility', p_correlation_id, NULL);
    RETURN jsonb_build_object('ok', false, 'reason', 'outside_eligibility');
  END IF;

  IF NOT v_is_admin THEN
    SELECT count(*) INTO v_conflicts
    FROM public.bookings b
    WHERE b.psw_assigned = p_psw_id::text
      AND b.id <> p_booking_id
      AND b.scheduled_date = v_booking.scheduled_date
      AND COALESCE(b.status, '') NOT IN ('cancelled', 'completed', 'archived')
      AND b.start_time IS NOT NULL AND b.end_time IS NOT NULL
      AND v_booking.start_time IS NOT NULL AND v_booking.end_time IS NOT NULL
      AND b.start_time < v_booking.end_time
      AND v_booking.start_time < b.end_time;

    IF v_conflicts > 0 THEN
      PERFORM public.log_claim_attempt(p_booking_id, v_code, p_psw_id, v_caller_email, 'failed', 'schedule_conflict', p_correlation_id, NULL);
      RETURN jsonb_build_object('ok', false, 'reason', 'schedule_conflict');
    END IF;
  END IF;

  v_first := COALESCE(NULLIF(split_part(COALESCE(p_psw_name, ''), ' ', 1), ''), v_psw.first_name);

  UPDATE public.bookings
  SET psw_assigned          = p_psw_id::text,
      psw_first_name        = v_first,
      psw_photo_url         = COALESCE(p_psw_photo_url, v_psw.profile_photo_url),
      psw_vehicle_photo_url = COALESCE(p_psw_vehicle_photo_url, psw_vehicle_photo_url),
      psw_license_plate     = COALESCE(p_psw_license_plate, psw_license_plate),
      claimed_at            = now(),
      status                = 'active',
      updated_at            = now()
  WHERE id = p_booking_id;

  PERFORM public.log_claim_attempt(p_booking_id, v_code, p_psw_id, v_caller_email, 'success', NULL, p_correlation_id, NULL);

  RETURN jsonb_build_object('ok', true, 'booking_id', p_booking_id);
END;
$function$;

CREATE OR REPLACE FUNCTION public.admin_finalize_paid_booking_from_stripe(p_booking_id uuid, p_payment_intent_id text, p_stripe_charge_id text DEFAULT NULL::text, p_stripe_customer_id text DEFAULT NULL::text, p_stripe_payment_method_id text DEFAULT NULL::text, p_amount_paid numeric DEFAULT NULL::numeric, p_currency text DEFAULT 'cad'::text, p_stripe_event_id text DEFAULT NULL::text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_booking record;
  v_invoice_id uuid;
  v_invoice_number text;
  v_existing_invoice_id uuid;
  v_hst_amount numeric := 0;
  v_subtotal numeric;
  v_surge numeric;
  v_total numeric;
  v_service_label text;
  v_total_minutes int := 0;
  v_taxable_minutes int := 0;
  v_taxable_fraction numeric := 0;
  v_pricing_snapshot jsonb;
  v_already_finalized boolean := false;
BEGIN
  -- 1) Lock the booking row to serialize concurrent webhook deliveries
  SELECT * INTO v_booking
    FROM public.bookings
   WHERE id = p_booking_id
   FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'booking_not_found' USING ERRCODE = 'P0002';
  END IF;

  -- 2) Idempotency: already paid with the same PI → return success, do nothing
  IF v_booking.payment_status = 'paid'
     AND v_booking.stripe_payment_intent_id IS NOT NULL
     AND v_booking.stripe_payment_intent_id = p_payment_intent_id THEN
    v_already_finalized := true;

    SELECT id, invoice_number INTO v_existing_invoice_id, v_invoice_number
      FROM public.invoices
     WHERE booking_id = v_booking.id AND invoice_type = 'client_invoice'
     LIMIT 1;

    -- Still mark the webhook event processed so admins see it green
    IF p_stripe_event_id IS NOT NULL THEN
      UPDATE public.stripe_webhook_events
         SET status = 'processed', processed_at = now()
       WHERE event_id = p_stripe_event_id;
    END IF;

    RETURN jsonb_build_object(
      'success', true,
      'already_finalized', true,
      'booking_id', v_booking.id,
      'booking_code', v_booking.booking_code,
      'invoice_id', v_existing_invoice_id,
      'invoice_number', v_invoice_number,
      'status', v_booking.status
    );
  END IF;

  -- 3) Defensive: refuse to overwrite a different PI on an already-paid booking
  IF v_booking.payment_status = 'paid'
     AND v_booking.stripe_payment_intent_id IS NOT NULL
     AND v_booking.stripe_payment_intent_id <> p_payment_intent_id THEN
    RAISE EXCEPTION 'booking_already_paid_with_different_payment_intent: existing=% incoming=%',
      v_booking.stripe_payment_intent_id, p_payment_intent_id
      USING ERRCODE = 'P0001';
  END IF;

  -- 3b) Payment safety: the amount Stripe captured must equal the order total
  --     stored on the server (within one cent) BEFORE the order is marked paid.
  --     A mismatch leaves the order untouched for office review.
  IF p_amount_paid IS NULL
     OR COALESCE(v_booking.total, 0) <= 0
     OR abs(round(p_amount_paid * 100) - round(v_booking.total * 100)) > 1 THEN
    RAISE EXCEPTION 'amount_mismatch: expected_cents=% received_cents=%',
      round(COALESCE(v_booking.total, 0) * 100)::bigint,
      COALESCE(round(p_amount_paid * 100)::bigint::text, 'unknown')
      USING ERRCODE = 'P0001';
  END IF;

  v_subtotal := COALESCE(v_booking.subtotal, 0);
  v_surge := COALESCE(v_booking.surge_amount, 0);
  v_total := COALESCE(v_booking.total, 0);
  v_service_label := COALESCE(array_to_string(v_booking.service_type, ', '), 'Home Care');

  -- 4) Compute HST from service_tasks (same rule as webhook). Pricing/tax
  --    calculation is preserved verbatim — do NOT change rates or rules.
  IF v_booking.service_type IS NOT NULL AND array_length(v_booking.service_type, 1) > 0 THEN
    SELECT COALESCE(SUM(COALESCE(included_minutes, 30)), 0),
           COALESCE(SUM(CASE WHEN apply_hst THEN COALESCE(included_minutes, 30) ELSE 0 END), 0)
      INTO v_total_minutes, v_taxable_minutes
      FROM public.service_tasks
     WHERE task_name = ANY (v_booking.service_type);

    IF v_total_minutes > 0 THEN
      v_taxable_fraction := v_taxable_minutes::numeric / v_total_minutes::numeric;
      v_hst_amount := round(v_subtotal * v_taxable_fraction * 0.13 * 100) / 100;
    ELSIF COALESCE(v_booking.is_transport_booking, false)
       OR EXISTS (
            SELECT 1 FROM unnest(v_booking.service_type) s
             WHERE s ~* '(doctor|escort|hospital|discharge)'
          ) THEN
      v_hst_amount := round(v_subtotal * 0.13 * 100) / 100;
    END IF;
  END IF;

  -- 5) Update booking → paid, save Stripe identifiers, promote to pending
  UPDATE public.bookings
     SET payment_status = 'paid',
         stripe_payment_intent_id = p_payment_intent_id,
         stripe_customer_id = COALESCE(p_stripe_customer_id, stripe_customer_id),
         stripe_payment_method_id = COALESCE(p_stripe_payment_method_id, stripe_payment_method_id),
         status = CASE WHEN status = 'awaiting_payment' THEN 'pending' ELSE status END,
         updated_at = now()
   WHERE id = v_booking.id
   RETURNING * INTO v_booking;

  -- 6) Generate / reuse invoice number
  SELECT id, invoice_number INTO v_existing_invoice_id, v_invoice_number
    FROM public.invoices
   WHERE booking_id = v_booking.id AND invoice_type = 'client_invoice'
   LIMIT 1;

  IF v_invoice_number IS NULL THEN
    BEGIN
      v_invoice_number := public.generate_invoice_number();
    EXCEPTION WHEN OTHERS THEN
      v_invoice_number := v_booking.booking_code;
    END;
  END IF;

  v_pricing_snapshot := jsonb_build_object(
    'subtotal', v_subtotal,
    'surgeAmount', v_surge,
    'hstAmount', v_hst_amount,
    'total', v_total,
    'hours', v_booking.hours,
    'serviceType', v_service_label,
    'isTransport', COALESCE(v_booking.is_transport_booking, false),
    'isAsap', COALESCE(v_booking.is_asap, false),
    'scheduledDate', v_booking.scheduled_date,
    'startTime', v_booking.start_time,
    'endTime', v_booking.end_time,
    'capturedAt', to_jsonb(now()),
    'stripePaymentIntentId', p_payment_intent_id,
    'stripeChargeId', p_stripe_charge_id,
    'amountPaid', p_amount_paid,
    'currency', p_currency
  );

  -- 7) Upsert invoice (idempotent on UNIQUE(booking_id, invoice_type))
  INSERT INTO public.invoices (
    booking_id, invoice_number, booking_code, client_email, client_name,
    invoice_type, subtotal, tax, surge_amount, rush_amount, total, currency,
    status, document_status, service_type, duration_hours, pricing_snapshot,
    stripe_payment_intent_id, client_phone, client_address, client_postal_code, client_province,
    payment_reference, paid_at
  ) VALUES (
    v_booking.id, v_invoice_number, v_booking.booking_code, v_booking.client_email, v_booking.client_name,
    'client_invoice', v_subtotal, v_hst_amount, v_surge, 0, v_total, COALESCE(p_currency, 'CAD'),
    'generated', 'paid', v_service_label, v_booking.hours, v_pricing_snapshot,
    p_payment_intent_id, v_booking.client_phone,
    COALESCE(v_booking.patient_address, v_booking.client_address),
    COALESCE(v_booking.patient_postal_code, v_booking.client_postal_code),
    'ON',
    COALESCE(p_stripe_charge_id, p_payment_intent_id), now()
  )
  ON CONFLICT (booking_id, invoice_type) DO UPDATE
     SET stripe_payment_intent_id = EXCLUDED.stripe_payment_intent_id,
         document_status = 'paid',
         paid_at = COALESCE(public.invoices.paid_at, now()),
         payment_reference = COALESCE(public.invoices.payment_reference, EXCLUDED.payment_reference),
         pricing_snapshot = EXCLUDED.pricing_snapshot,
         updated_at = now()
  RETURNING id, invoice_number INTO v_invoice_id, v_invoice_number;

  -- 8) Mark webhook event processed (best-effort; missing row not fatal)
  IF p_stripe_event_id IS NOT NULL THEN
    UPDATE public.stripe_webhook_events
       SET status = 'processed', processed_at = now()
     WHERE event_id = p_stripe_event_id;
  END IF;

  RETURN jsonb_build_object(
    'success', true,
    'already_finalized', false,
    'booking_id', v_booking.id,
    'booking_code', v_booking.booking_code,
    'invoice_id', v_invoice_id,
    'invoice_number', v_invoice_number,
    'status', v_booking.status,
    'payment_status', v_booking.payment_status
  );
END;
$function$;

CREATE OR REPLACE FUNCTION public.guard_payout_entry_link()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_status provider_earning_status;
  v_psw text;
  v_payout_psw uuid;
BEGIN
  SELECT earning_status, psw_id INTO v_status, v_psw
  FROM public.payroll_entries WHERE id = NEW.payroll_entry_id;
  IF v_status IS NULL THEN RAISE EXCEPTION 'Earning not found'; END IF;

  IF v_status IN ('voided','disputed') THEN
    RAISE EXCEPTION 'A % earning cannot be included in a manual payment', v_status;
  END IF;

  IF TG_OP = 'INSERT' AND v_status IS DISTINCT FROM 'approved_for_manual_payment'::provider_earning_status THEN
    RAISE EXCEPTION 'Only an earning approved for manual payment can be included in a manual payment (current status: %)', v_status;
  END IF;

  IF NEW.amount_applied IS NULL OR NEW.amount_applied <= 0 THEN
    RAISE EXCEPTION 'A payment allocation must be greater than zero';
  END IF;

  IF EXISTS (
    SELECT 1 FROM public.payout_entry_links l
    WHERE l.payout_id = NEW.payout_id
      AND l.payroll_entry_id = NEW.payroll_entry_id
      AND l.id IS DISTINCT FROM NEW.id
  ) THEN
    RAISE EXCEPTION 'This earning is already linked to that payment';
  END IF;

  SELECT psw_id INTO v_payout_psw FROM public.payouts WHERE id = NEW.payout_id;
  IF v_payout_psw IS NOT NULL AND v_psw IS DISTINCT FROM v_payout_psw::text THEN
    RAISE EXCEPTION 'A payment may only include earnings from one provider';
  END IF;

  RETURN NEW;
END;
$function$;

CREATE OR REPLACE FUNCTION public.admin_record_manual_payout(p_psw_id uuid, p_amount numeric, p_paid_at timestamp with time zone, p_method payout_method, p_entry_ids uuid[], p_entry_amounts numeric[] DEFAULT NULL::numeric[], p_reference text DEFAULT NULL::text, p_note text DEFAULT NULL::text, p_allow_surplus boolean DEFAULT true)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_admin text;
  v_payout_id uuid;
  v_entry_id uuid;
  v_apply_amount numeric;
  v_total_owed numeric;
  v_already_paid numeric;
  v_remaining numeric;
  v_alloc_total numeric := 0;
  v_idx int;
  v_count int;
  v_entry record;
BEGIN
  IF NOT public.is_admin() THEN
    RAISE EXCEPTION 'Unauthorized';
  END IF;
  v_admin := COALESCE(auth.jwt() ->> 'email', 'admin');

  IF p_amount IS NULL OR p_amount <= 0 THEN
    RAISE EXCEPTION 'Amount must be greater than zero';
  END IF;

  v_count := COALESCE(array_length(p_entry_ids, 1), 0);

  IF v_count > 0 AND p_entry_amounts IS NOT NULL
     AND array_length(p_entry_amounts, 1) <> v_count THEN
    RAISE EXCEPTION 'Per-entry amounts array must match entry count';
  END IF;

  IF v_count > 0 THEN
    FOR v_idx IN 1..v_count LOOP
      v_entry_id := p_entry_ids[v_idx];

      SELECT pe.total_owed, pe.psw_id, pe.requires_admin_review, pe.status, pe.earning_status
        INTO v_entry
      FROM public.payroll_entries pe
      WHERE pe.id = v_entry_id;

      IF v_entry IS NULL THEN
        RAISE EXCEPTION 'Entry % not found', v_entry_id;
      END IF;
      IF v_entry.psw_id <> p_psw_id::text THEN
        RAISE EXCEPTION 'Entry % does not belong to this caregiver', v_entry_id;
      END IF;
      IF v_entry.requires_admin_review THEN
        RAISE EXCEPTION 'Entry % requires admin review before payout', v_entry_id;
      END IF;
      IF v_entry.earning_status IS DISTINCT FROM 'approved_for_manual_payment'::provider_earning_status THEN
        RAISE EXCEPTION 'Entry % has not been approved for manual payment (current status: %). Approve the earning first.',
          v_entry_id, COALESCE(v_entry.earning_status::text, 'none');
      END IF;

      v_total_owed := v_entry.total_owed;

      SELECT COALESCE(SUM(pel.amount_applied), 0)
        INTO v_already_paid
      FROM public.payout_entry_links pel
      JOIN public.payouts po ON po.id = pel.payout_id
      WHERE pel.payroll_entry_id = v_entry_id
        AND po.voided_at IS NULL;

      v_remaining := v_total_owed - v_already_paid;

      IF v_remaining <= 0 THEN
        RAISE EXCEPTION 'Entry % is already fully paid (no remaining balance)', v_entry_id;
      END IF;

      IF p_entry_amounts IS NOT NULL THEN
        v_apply_amount := p_entry_amounts[v_idx];
        IF v_apply_amount IS NULL OR v_apply_amount <= 0 THEN
          RAISE EXCEPTION 'Per-entry amount must be greater than zero (entry %)', v_entry_id;
        END IF;
      ELSE
        v_apply_amount := v_remaining;
      END IF;

      IF v_apply_amount > v_remaining + 0.005 THEN
        RAISE EXCEPTION 'Per-entry allocation $% exceeds remaining $% for entry %',
          v_apply_amount, v_remaining, v_entry_id;
      END IF;

      v_alloc_total := v_alloc_total + v_apply_amount;
    END LOOP;
  END IF;

  IF p_amount + 0.005 < v_alloc_total THEN
    RAISE EXCEPTION 'Payout amount $% is less than the sum of per-entry allocations $%',
      p_amount, v_alloc_total;
  END IF;

  INSERT INTO public.payouts (
    psw_id, amount_paid, paid_at, payment_method, reference_number, note, created_by_admin
  ) VALUES (
    p_psw_id, p_amount, COALESCE(p_paid_at, now()), p_method, p_reference, p_note, v_admin
  ) RETURNING id INTO v_payout_id;

  IF v_count > 0 THEN
    FOR v_idx IN 1..v_count LOOP
      v_entry_id := p_entry_ids[v_idx];

      IF p_entry_amounts IS NOT NULL THEN
        v_apply_amount := p_entry_amounts[v_idx];
      ELSE
        SELECT pe.total_owed - COALESCE((
          SELECT SUM(pel.amount_applied)
          FROM public.payout_entry_links pel
          JOIN public.payouts po ON po.id = pel.payout_id
          WHERE pel.payroll_entry_id = pe.id AND po.voided_at IS NULL
        ), 0)
        INTO v_apply_amount
        FROM public.payroll_entries pe
        WHERE pe.id = v_entry_id;
      END IF;

      INSERT INTO public.payout_entry_links (payout_id, payroll_entry_id, amount_applied)
      VALUES (v_payout_id, v_entry_id, v_apply_amount);

      SELECT pe.total_owed,
             COALESCE((
               SELECT SUM(pel.amount_applied)
               FROM public.payout_entry_links pel
               JOIN public.payouts po ON po.id = pel.payout_id
               WHERE pel.payroll_entry_id = pe.id AND po.voided_at IS NULL
             ), 0)
        INTO v_total_owed, v_already_paid
      FROM public.payroll_entries pe
      WHERE pe.id = v_entry_id;

      IF v_already_paid + 0.005 >= v_total_owed THEN
        UPDATE public.payroll_entries
        SET status = 'cleared',
            earning_status = 'paid_manually',
            cleared_at = COALESCE(p_paid_at, now()),
            manual_payout_id = v_payout_id,
            manually_paid_at = COALESCE(p_paid_at, now()),
            updated_at = now()
        WHERE id = v_entry_id;
      ELSE
        UPDATE public.payroll_entries
        SET manual_payout_id = v_payout_id,
            manually_paid_at = COALESCE(p_paid_at, now()),
            updated_at = now()
        WHERE id = v_entry_id;
      END IF;
    END LOOP;
  END IF;

  RETURN jsonb_build_object(
    'success', true,
    'payout_id', v_payout_id,
    'amount_paid', p_amount,
    'allocated_to_entries', v_alloc_total,
    'credit_advance', GREATEST(p_amount - v_alloc_total, 0),
    'entry_count', v_count
  );
END;
$function$;

CREATE OR REPLACE FUNCTION public.admin_void_manual_payout(p_payout_id uuid, p_reason text)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_admin text;
  v_entry record;
  v_paid numeric;
BEGIN
  IF NOT public.is_admin() THEN RAISE EXCEPTION 'Unauthorized'; END IF;
  v_admin := COALESCE(auth.jwt() ->> 'email', 'admin');

  -- Mark payout voided FIRST so SUM excludes it
  UPDATE public.payouts
  SET voided_at = now(),
      voided_by = v_admin,
      void_reason = p_reason,
      updated_at = now()
  WHERE id = p_payout_id;

  -- For each linked entry, recompute paid total and reset status if no longer fully paid
  FOR v_entry IN
    SELECT DISTINCT pe.id, pe.total_owed
    FROM public.payroll_entries pe
    JOIN public.payout_entry_links pel ON pel.payroll_entry_id = pe.id
    WHERE pel.payout_id = p_payout_id
  LOOP
    SELECT COALESCE(SUM(pel.amount_applied), 0)
      INTO v_paid
    FROM public.payout_entry_links pel
    JOIN public.payouts po ON po.id = pel.payout_id
    WHERE pel.payroll_entry_id = v_entry.id
      AND po.voided_at IS NULL;

    IF v_paid + 0.005 >= v_entry.total_owed THEN
      -- Still fully covered by other payouts — keep cleared
      UPDATE public.payroll_entries
      SET updated_at = now()
      WHERE id = v_entry.id;
    ELSE
      -- No longer fully paid — reopen
      UPDATE public.payroll_entries
      SET status = 'pending',
          earning_status = CASE WHEN earning_status = 'paid_manually'
                                THEN 'pending_office_review'::provider_earning_status
                                ELSE earning_status END,
          cleared_at = NULL,
          manual_payout_id = NULL,
          manually_paid_at = NULL,
          updated_at = now()
      WHERE id = v_entry.id;
    END IF;
  END LOOP;
END;
$function$;

CREATE OR REPLACE FUNCTION public.notify_client_on_care_sheet_submitted()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
BEGIN
  IF NEW.care_sheet_status IS DISTINCT FROM 'submitted' THEN
    RETURN NEW;
  END IF;
  IF OLD.care_sheet_status = 'submitted' THEN
    RETURN NEW;
  END IF;
  IF NEW.care_sheet_sent_at IS NOT NULL THEN
    RETURN NEW;
  END IF;
  IF NEW.client_email IS NULL OR NEW.client_email = '' THEN
    RETURN NEW;
  END IF;

  PERFORM public._invoke_edge_function(
    'send-care-sheet-email',
    jsonb_build_object('booking_id', NEW.id)
  );

  -- care_sheet_sent_at is stamped by send-care-sheet-email only after the
  -- email provider accepts the message. Stamping it here made the function
  -- skip every report as "already delivered".
  RETURN NEW;
END;
$function$;

CREATE OR REPLACE FUNCTION public.psw_unclaim_shift(_booking_id uuid, _reason text DEFAULT NULL::text)
 RETURNS boolean
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  -- bookings.psw_assigned is text and current_psw_profile_id() returns text;
  -- a uuid variable here made the comparison fail on every call.
  _psw text := public.current_psw_profile_id();
  _updated int;
BEGIN
  IF _psw IS NULL THEN
    RAISE EXCEPTION 'Not a caregiver account';
  END IF;

  UPDATE public.bookings
     SET psw_assigned = NULL,
         psw_first_name = NULL,
         psw_photo_url = NULL,
         psw_vehicle_photo_url = NULL,
         psw_license_plate = NULL,
         claimed_at = NULL,
         status = 'pending',
         psw_cancel_reason = _reason,
         psw_cancelled_at = now()
   WHERE id = _booking_id
     AND psw_assigned = _psw
     AND checked_in_at IS NULL;

  GET DIAGNOSTICS _updated = ROW_COUNT;
  IF _updated = 0 THEN
    RAISE EXCEPTION 'Shift not found, not assigned to you, or already started';
  END IF;

  RETURN true;
END;
$function$;
