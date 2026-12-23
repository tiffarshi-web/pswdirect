export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.1"
  }
  public: {
    Tables: {
      account_deletion_requests: {
        Row: {
          created_at: string
          email: string
          id: string
          psw_profile_id: string | null
          requested_at: string
          resolution_reason: string | null
          resolved_at: string | null
          resolved_by: string | null
          source: string
          status: string
          updated_at: string
          user_id: string | null
          verification_token_hash: string | null
          verified_at: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          id?: string
          psw_profile_id?: string | null
          requested_at?: string
          resolution_reason?: string | null
          resolved_at?: string | null
          resolved_by?: string | null
          source?: string
          status?: string
          updated_at?: string
          user_id?: string | null
          verification_token_hash?: string | null
          verified_at?: string | null
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          psw_profile_id?: string | null
          requested_at?: string
          resolution_reason?: string | null
          resolved_at?: string | null
          resolved_by?: string | null
          source?: string
          status?: string
          updated_at?: string
          user_id?: string | null
          verification_token_hash?: string | null
          verified_at?: string | null
        }
        Relationships: []
      }
      admin_audit_log: {
        Row: {
          action: string
          actor_email: string | null
          amount: number | null
          booking_code: string | null
          booking_id: string | null
          created_at: string
          details: NonNullable<Json>
          hours: number | null
          id: string
          psw_id: string | null
          reason: string | null
        }
        ComputedFields: never
        Insert: {
          action: string
          actor_email?: string | null
          amount?: number | null
          booking_code?: string | null
          booking_id?: string | null
          created_at?: string
          details?: NonNullable<Json>
          hours?: number | null
          id?: string
          psw_id?: string | null
          reason?: string | null
        }
        Update: {
          action?: string
          actor_email?: string | null
          amount?: number | null
          booking_code?: string | null
          booking_id?: string | null
          created_at?: string
          details?: NonNullable<Json>
          hours?: number | null
          id?: string
          psw_id?: string | null
          reason?: string | null
        }
        Relationships: []
      }
      admin_invitations: {
        Row: {
          accepted_at: string | null
          created_at: string | null
          email: string
          expires_at: string
          id: string
          invite_token: string
          invited_by: string
          status: string
        }
        ComputedFields: never
        Insert: {
          accepted_at?: string | null
          created_at?: string | null
          email: string
          expires_at?: string
          id?: string
          invite_token: string
          invited_by: string
          status?: string
        }
        Update: {
          accepted_at?: string | null
          created_at?: string | null
          email?: string
          expires_at?: string
          id?: string
          invite_token?: string
          invited_by?: string
          status?: string
        }
        Relationships: []
      }
      admin_override_requests: {
        Row: {
          accuracy_m: number | null
          admin_notes: string | null
          booking_id: string | null
          created_at: string
          distance_m: number | null
          failure_code: string | null
          id: string
          psw_id: string | null
          psw_lat: number | null
          psw_lng: number | null
          reason: string | null
          request_type: string
          reviewed_at: string | null
          reviewed_by: string | null
          status: string
          threshold_m: number | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          accuracy_m?: number | null
          admin_notes?: string | null
          booking_id?: string | null
          created_at?: string
          distance_m?: number | null
          failure_code?: string | null
          id?: string
          psw_id?: string | null
          psw_lat?: number | null
          psw_lng?: number | null
          reason?: string | null
          request_type: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
          threshold_m?: number | null
          updated_at?: string
        }
        Update: {
          accuracy_m?: number | null
          admin_notes?: string | null
          booking_id?: string | null
          created_at?: string
          distance_m?: number | null
          failure_code?: string | null
          id?: string
          psw_id?: string | null
          psw_lat?: number | null
          psw_lng?: number | null
          reason?: string | null
          request_type?: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
          threshold_m?: number | null
          updated_at?: string
        }
        Relationships: []
      }
      app_settings: {
        Row: {
          created_at: string
          id: string
          setting_key: string
          setting_value: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          setting_key: string
          setting_value: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          setting_key?: string
          setting_value?: string
          updated_at?: string
        }
        Relationships: []
      }
      booking_groups: {
        Row: {
          client_email: string | null
          client_name: string | null
          client_phone: string | null
          created_at: string
          currency: string
          group_code: string | null
          hst_amount: number
          id: string
          invoice_id: string | null
          notes: string | null
          parking_fee: number
          payment_status: string
          service_province: string | null
          status: string
          stripe_customer_id: string | null
          stripe_payment_intent_id: string | null
          stripe_payment_method_id: string | null
          subtotal: number
          total: number
          updated_at: string
          user_id: string | null
          visit_count: number
        }
        ComputedFields: never
        Insert: {
          client_email?: string | null
          client_name?: string | null
          client_phone?: string | null
          created_at?: string
          currency?: string
          group_code?: string | null
          hst_amount?: number
          id?: string
          invoice_id?: string | null
          notes?: string | null
          parking_fee?: number
          payment_status?: string
          service_province?: string | null
          status?: string
          stripe_customer_id?: string | null
          stripe_payment_intent_id?: string | null
          stripe_payment_method_id?: string | null
          subtotal?: number
          total?: number
          updated_at?: string
          user_id?: string | null
          visit_count?: number
        }
        Update: {
          client_email?: string | null
          client_name?: string | null
          client_phone?: string | null
          created_at?: string
          currency?: string
          group_code?: string | null
          hst_amount?: number
          id?: string
          invoice_id?: string | null
          notes?: string | null
          parking_fee?: number
          payment_status?: string
          service_province?: string | null
          status?: string
          stripe_customer_id?: string | null
          stripe_payment_intent_id?: string | null
          stripe_payment_method_id?: string | null
          subtotal?: number
          total?: number
          updated_at?: string
          user_id?: string | null
          visit_count?: number
        }
        Relationships: []
      }
      bookings: {
        Row: {
          adjustment_amount: number | null
          adjustment_charged_at: string | null
          adjustment_charged_by: string | null
          adjustment_failure_reason: string | null
          adjustment_invoice_id: string | null
          adjustment_status: string | null
          admin_new_order_email_sent_at: string | null
          appointment_time: string | null
          archived_to_accounting_at: string | null
          arrived_notified_at: string | null
          billing_adjustment_handled_at: string | null
          billing_adjustment_handled_by: string | null
          billing_adjustment_required: boolean
          billing_note: string | null
          booking_code: string
          booking_confirmation_sent_at: string | null
          booking_group_id: string | null
          buzzer_code: string | null
          cancellation_email_sent_at: string | null
          cancellation_note: string | null
          cancellation_reason: string | null
          cancellation_refund_decision:
            | Database["public"]["Enums"]["cancellation_refund_decision_enum"]
            | null
          cancellation_refund_decision_at: string | null
          cancellation_refund_decision_by: string | null
          cancellation_refund_decision_note: string | null
          cancelled_at: string | null
          cancelled_by: string | null
          care_conditions: string[] | null
          care_conditions_other: string | null
          care_sheet: Json | null
          care_sheet_delivery_attempts: number
          care_sheet_delivery_error: string | null
          care_sheet_delivery_status: string | null
          care_sheet_flag_reason: string[] | null
          care_sheet_flagged: boolean
          care_sheet_last_saved_at: string | null
          care_sheet_psw_name: string | null
          care_sheet_sent_at: string | null
          care_sheet_status: string
          care_sheet_submitted_at: string | null
          cc_email: string | null
          check_in_accuracy_m: number | null
          check_in_distance_m: number | null
          check_in_lat: number | null
          check_in_lng: number | null
          check_in_outside_radius: boolean
          checked_in_at: string | null
          claimed_at: string | null
          client_address: string
          client_date_of_birth: string | null
          client_email: string
          client_first_name: string | null
          client_last_name: string | null
          client_name: string
          client_phone: string
          client_postal_code: string | null
          completion_email_sent_at: string | null
          contact_updated_at: string | null
          contact_updated_before_payment: boolean
          created_at: string
          dropoff_address: string | null
          dropoff_postal_code: string | null
          due_date: string | null
          end_time: string
          entry_point: string | null
          facility_name: string | null
          facility_unit: string | null
          final_billable_hours: number | null
          flagged_for_overtime: boolean | null
          geocode_attempts: number
          geocode_confidence: number | null
          geocode_error_code: string | null
          geocode_error_message: string | null
          geocode_last_attempt_at: string | null
          geocode_raw_address: string | null
          geocode_source: string | null
          geocode_status: string | null
          geocode_updated_at: string | null
          gps_check_in_failed: boolean
          gps_check_in_failure_reason: string | null
          group_allocated_total: number | null
          hourly_rate: number
          hours: number
          hst_amount: number | null
          id: string
          incident_reported: boolean
          incident_reported_at: string | null
          incident_summary: string | null
          insurance_claim_notes: string | null
          insurance_claim_number: string | null
          insurance_contact_email: string | null
          insurance_contact_name: string | null
          insurance_contact_phone: string | null
          insurance_group_number: string | null
          insurance_member_id: string | null
          invoice_sent_at: string | null
          is_asap: boolean | null
          is_recurring: boolean | null
          is_round_trip: boolean | null
          is_taxable: boolean | null
          is_test_data: boolean
          is_transport_booking: boolean | null
          manual_check_in: boolean | null
          manual_check_out: boolean | null
          manual_override_at: string | null
          manual_override_by: string | null
          manual_override_reason: string | null
          order_cancelled_email_sent_at: string | null
          order_update_email_sent_signature: string | null
          order_updated_email_sent_at: string | null
          original_checked_in_at: string | null
          original_signed_out_at: string | null
          overtime_minutes: number | null
          overtime_payment_intent_id: string | null
          parent_schedule_id: string | null
          parking_fee: number
          patient_address: string
          patient_first_name: string | null
          patient_last_name: string | null
          patient_name: string
          patient_postal_code: string | null
          patient_relationship: string | null
          payer_name: string | null
          payer_type: string | null
          payment_link_send_count: number
          payment_link_sent_at: string | null
          payment_link_sent_by: string | null
          payment_recovery_alerted_at: string | null
          payment_status: string
          payment_success_email_sent_at: string | null
          payment_terms_days: number | null
          pickup_address: string | null
          pickup_instructions: string | null
          pickup_postal_code: string | null
          preferred_gender: string | null
          preferred_languages: string[] | null
          pricing_region: string | null
          pricing_snapshot: Json | null
          pricing_tier: string | null
          provincial_agreement_version: string | null
          provincial_policy_version: string | null
          psw_assigned: string | null
          psw_assigned_email_sent_at: string | null
          psw_assigned_email_sent_for: string | null
          psw_assignment_version: number
          psw_cancel_reason: string | null
          psw_cancelled_at: string | null
          psw_en_route_at: string | null
          psw_first_name: string | null
          psw_license_plate: string | null
          psw_pay_rate: number | null
          psw_photo_url: string | null
          psw_reassigned_email_sent_at: string | null
          psw_vehicle_photo_url: string | null
          rebook_nudge_sent_at: string | null
          recovered_from_payment_intent: boolean
          recovery_source: string | null
          refund_amount: number | null
          refund_email_sent_at: string | null
          refund_reason: string | null
          refunded_at: string | null
          required_provider_type: string
          review_request_email_sent_at: string | null
          review_request_sent: boolean
          review_request_sent_at: string | null
          rush_fee: number
          scheduled_date: string
          service_city: string | null
          service_latitude: number | null
          service_longitude: number | null
          service_province: string
          service_type: string[]
          sign_out_accuracy_m: number | null
          sign_out_distance_m: number | null
          sign_out_gps_failure_reason: string | null
          sign_out_lat: number | null
          sign_out_lng: number | null
          sign_out_outside_radius: boolean
          signed_out_at: string | null
          special_notes: string | null
          stale_webhook_alerted_at: string | null
          start_time: string
          status: string
          street_name: string | null
          street_number: string | null
          stripe_adjustment_payment_intent_id: string | null
          stripe_adjustment_status: string | null
          stripe_checkout_session_id: string | null
          stripe_checkout_url: string | null
          stripe_customer_id: string | null
          stripe_payment_intent_id: string | null
          stripe_payment_method_id: string | null
          subtotal: number
          suggested_billable_hours: number | null
          surge_amount: number | null
          test_target_psw_id: string | null
          third_party_payer_mode: string | null
          total: number
          unit_number: string | null
          updated_at: string
          user_id: string | null
          vac_authorization_number: string | null
          vac_benefit_code: string | null
          vac_program_of_choice: string | null
          vac_provider_number: string | null
          vac_service_type: string | null
          vac_status: string | null
          verification_status: string | null
          veteran_k_number: string | null
          visit_index: number | null
          was_refunded: boolean | null
          wrong_day_corrected_at: string | null
          wrong_day_review_required: boolean
        }
        ComputedFields: never
        Insert: {
          adjustment_amount?: number | null
          adjustment_charged_at?: string | null
          adjustment_charged_by?: string | null
          adjustment_failure_reason?: string | null
          adjustment_invoice_id?: string | null
          adjustment_status?: string | null
          admin_new_order_email_sent_at?: string | null
          appointment_time?: string | null
          archived_to_accounting_at?: string | null
          arrived_notified_at?: string | null
          billing_adjustment_handled_at?: string | null
          billing_adjustment_handled_by?: string | null
          billing_adjustment_required?: boolean
          billing_note?: string | null
          booking_code: string
          booking_confirmation_sent_at?: string | null
          booking_group_id?: string | null
          buzzer_code?: string | null
          cancellation_email_sent_at?: string | null
          cancellation_note?: string | null
          cancellation_reason?: string | null
          cancellation_refund_decision?:
            | Database["public"]["Enums"]["cancellation_refund_decision_enum"]
            | null
          cancellation_refund_decision_at?: string | null
          cancellation_refund_decision_by?: string | null
          cancellation_refund_decision_note?: string | null
          cancelled_at?: string | null
          cancelled_by?: string | null
          care_conditions?: string[] | null
          care_conditions_other?: string | null
          care_sheet?: Json | null
          care_sheet_delivery_attempts?: number
          care_sheet_delivery_error?: string | null
          care_sheet_delivery_status?: string | null
          care_sheet_flag_reason?: string[] | null
          care_sheet_flagged?: boolean
          care_sheet_last_saved_at?: string | null
          care_sheet_psw_name?: string | null
          care_sheet_sent_at?: string | null
          care_sheet_status?: string
          care_sheet_submitted_at?: string | null
          cc_email?: string | null
          check_in_accuracy_m?: number | null
          check_in_distance_m?: number | null
          check_in_lat?: number | null
          check_in_lng?: number | null
          check_in_outside_radius?: boolean
          checked_in_at?: string | null
          claimed_at?: string | null
          client_address: string
          client_date_of_birth?: string | null
          client_email: string
          client_first_name?: string | null
          client_last_name?: string | null
          client_name: string
          client_phone: string
          client_postal_code?: string | null
          completion_email_sent_at?: string | null
          contact_updated_at?: string | null
          contact_updated_before_payment?: boolean
          created_at?: string
          dropoff_address?: string | null
          dropoff_postal_code?: string | null
          due_date?: string | null
          end_time: string
          entry_point?: string | null
          facility_name?: string | null
          facility_unit?: string | null
          final_billable_hours?: number | null
          flagged_for_overtime?: boolean | null
          geocode_attempts?: number
          geocode_confidence?: number | null
          geocode_error_code?: string | null
          geocode_error_message?: string | null
          geocode_last_attempt_at?: string | null
          geocode_raw_address?: string | null
          geocode_source?: string | null
          geocode_status?: string | null
          geocode_updated_at?: string | null
          gps_check_in_failed?: boolean
          gps_check_in_failure_reason?: string | null
          group_allocated_total?: number | null
          hourly_rate: number
          hours: number
          hst_amount?: number | null
          id?: string
          incident_reported?: boolean
          incident_reported_at?: string | null
          incident_summary?: string | null
          insurance_claim_notes?: string | null
          insurance_claim_number?: string | null
          insurance_contact_email?: string | null
          insurance_contact_name?: string | null
          insurance_contact_phone?: string | null
          insurance_group_number?: string | null
          insurance_member_id?: string | null
          invoice_sent_at?: string | null
          is_asap?: boolean | null
          is_recurring?: boolean | null
          is_round_trip?: boolean | null
          is_taxable?: boolean | null
          is_test_data?: boolean
          is_transport_booking?: boolean | null
          manual_check_in?: boolean | null
          manual_check_out?: boolean | null
          manual_override_at?: string | null
          manual_override_by?: string | null
          manual_override_reason?: string | null
          order_cancelled_email_sent_at?: string | null
          order_update_email_sent_signature?: string | null
          order_updated_email_sent_at?: string | null
          original_checked_in_at?: string | null
          original_signed_out_at?: string | null
          overtime_minutes?: number | null
          overtime_payment_intent_id?: string | null
          parent_schedule_id?: string | null
          parking_fee?: number
          patient_address: string
          patient_first_name?: string | null
          patient_last_name?: string | null
          patient_name: string
          patient_postal_code?: string | null
          patient_relationship?: string | null
          payer_name?: string | null
          payer_type?: string | null
          payment_link_send_count?: number
          payment_link_sent_at?: string | null
          payment_link_sent_by?: string | null
          payment_recovery_alerted_at?: string | null
          payment_status?: string
          payment_success_email_sent_at?: string | null
          payment_terms_days?: number | null
          pickup_address?: string | null
          pickup_instructions?: string | null
          pickup_postal_code?: string | null
          preferred_gender?: string | null
          preferred_languages?: string[] | null
          pricing_region?: string | null
          pricing_snapshot?: Json | null
          pricing_tier?: string | null
          provincial_agreement_version?: string | null
          provincial_policy_version?: string | null
          psw_assigned?: string | null
          psw_assigned_email_sent_at?: string | null
          psw_assigned_email_sent_for?: string | null
          psw_assignment_version?: number
          psw_cancel_reason?: string | null
          psw_cancelled_at?: string | null
          psw_en_route_at?: string | null
          psw_first_name?: string | null
          psw_license_plate?: string | null
          psw_pay_rate?: number | null
          psw_photo_url?: string | null
          psw_reassigned_email_sent_at?: string | null
          psw_vehicle_photo_url?: string | null
          rebook_nudge_sent_at?: string | null
          recovered_from_payment_intent?: boolean
          recovery_source?: string | null
          refund_amount?: number | null
          refund_email_sent_at?: string | null
          refund_reason?: string | null
          refunded_at?: string | null
          required_provider_type?: string
          review_request_email_sent_at?: string | null
          review_request_sent?: boolean
          review_request_sent_at?: string | null
          rush_fee?: number
          scheduled_date: string
          service_city?: string | null
          service_latitude?: number | null
          service_longitude?: number | null
          service_province?: string
          service_type: string[]
          sign_out_accuracy_m?: number | null
          sign_out_distance_m?: number | null
          sign_out_gps_failure_reason?: string | null
          sign_out_lat?: number | null
          sign_out_lng?: number | null
          sign_out_outside_radius?: boolean
          signed_out_at?: string | null
          special_notes?: string | null
          stale_webhook_alerted_at?: string | null
          start_time: string
          status?: string
          street_name?: string | null
          street_number?: string | null
          stripe_adjustment_payment_intent_id?: string | null
          stripe_adjustment_status?: string | null
          stripe_checkout_session_id?: string | null
          stripe_checkout_url?: string | null
          stripe_customer_id?: string | null
          stripe_payment_intent_id?: string | null
          stripe_payment_method_id?: string | null
          subtotal: number
          suggested_billable_hours?: number | null
          surge_amount?: number | null
          test_target_psw_id?: string | null
          third_party_payer_mode?: string | null
          total: number
          unit_number?: string | null
          updated_at?: string
          user_id?: string | null
          vac_authorization_number?: string | null
          vac_benefit_code?: string | null
          vac_program_of_choice?: string | null
          vac_provider_number?: string | null
          vac_service_type?: string | null
          vac_status?: string | null
          verification_status?: string | null
          veteran_k_number?: string | null
          visit_index?: number | null
          was_refunded?: boolean | null
          wrong_day_corrected_at?: string | null
          wrong_day_review_required?: boolean
        }
        Update: {
          adjustment_amount?: number | null
          adjustment_charged_at?: string | null
          adjustment_charged_by?: string | null
          adjustment_failure_reason?: string | null
          adjustment_invoice_id?: string | null
          adjustment_status?: string | null
          admin_new_order_email_sent_at?: string | null
          appointment_time?: string | null
          archived_to_accounting_at?: string | null
          arrived_notified_at?: string | null
          billing_adjustment_handled_at?: string | null
          billing_adjustment_handled_by?: string | null
          billing_adjustment_required?: boolean
          billing_note?: string | null
          booking_code?: string
          booking_confirmation_sent_at?: string | null
          booking_group_id?: string | null
          buzzer_code?: string | null
          cancellation_email_sent_at?: string | null
          cancellation_note?: string | null
          cancellation_reason?: string | null
          cancellation_refund_decision?:
            | Database["public"]["Enums"]["cancellation_refund_decision_enum"]
            | null
          cancellation_refund_decision_at?: string | null
          cancellation_refund_decision_by?: string | null
          cancellation_refund_decision_note?: string | null
          cancelled_at?: string | null
          cancelled_by?: string | null
          care_conditions?: string[] | null
          care_conditions_other?: string | null
          care_sheet?: Json | null
          care_sheet_delivery_attempts?: number
          care_sheet_delivery_error?: string | null
          care_sheet_delivery_status?: string | null
          care_sheet_flag_reason?: string[] | null
          care_sheet_flagged?: boolean
          care_sheet_last_saved_at?: string | null
          care_sheet_psw_name?: string | null
          care_sheet_sent_at?: string | null
          care_sheet_status?: string
          care_sheet_submitted_at?: string | null
          cc_email?: string | null
          check_in_accuracy_m?: number | null
          check_in_distance_m?: number | null
          check_in_lat?: number | null
          check_in_lng?: number | null
          check_in_outside_radius?: boolean
          checked_in_at?: string | null
          claimed_at?: string | null
          client_address?: string
          client_date_of_birth?: string | null
          client_email?: string
          client_first_name?: string | null
          client_last_name?: string | null
          client_name?: string
          client_phone?: string
          client_postal_code?: string | null
          completion_email_sent_at?: string | null
          contact_updated_at?: string | null
          contact_updated_before_payment?: boolean
          created_at?: string
          dropoff_address?: string | null
          dropoff_postal_code?: string | null
          due_date?: string | null
          end_time?: string
          entry_point?: string | null
          facility_name?: string | null
          facility_unit?: string | null
          final_billable_hours?: number | null
          flagged_for_overtime?: boolean | null
          geocode_attempts?: number
          geocode_confidence?: number | null
          geocode_error_code?: string | null
          geocode_error_message?: string | null
          geocode_last_attempt_at?: string | null
          geocode_raw_address?: string | null
          geocode_source?: string | null
          geocode_status?: string | null
          geocode_updated_at?: string | null
          gps_check_in_failed?: boolean
          gps_check_in_failure_reason?: string | null
          group_allocated_total?: number | null
          hourly_rate?: number
          hours?: number
          hst_amount?: number | null
          id?: string
          incident_reported?: boolean
          incident_reported_at?: string | null
          incident_summary?: string | null
          insurance_claim_notes?: string | null
          insurance_claim_number?: string | null
          insurance_contact_email?: string | null
          insurance_contact_name?: string | null
          insurance_contact_phone?: string | null
          insurance_group_number?: string | null
          insurance_member_id?: string | null
          invoice_sent_at?: string | null
          is_asap?: boolean | null
          is_recurring?: boolean | null
          is_round_trip?: boolean | null
          is_taxable?: boolean | null
          is_test_data?: boolean
          is_transport_booking?: boolean | null
          manual_check_in?: boolean | null
          manual_check_out?: boolean | null
          manual_override_at?: string | null
          manual_override_by?: string | null
          manual_override_reason?: string | null
          order_cancelled_email_sent_at?: string | null
          order_update_email_sent_signature?: string | null
          order_updated_email_sent_at?: string | null
          original_checked_in_at?: string | null
          original_signed_out_at?: string | null
          overtime_minutes?: number | null
          overtime_payment_intent_id?: string | null
          parent_schedule_id?: string | null
          parking_fee?: number
          patient_address?: string
          patient_first_name?: string | null
          patient_last_name?: string | null
          patient_name?: string
          patient_postal_code?: string | null
          patient_relationship?: string | null
          payer_name?: string | null
          payer_type?: string | null
          payment_link_send_count?: number
          payment_link_sent_at?: string | null
          payment_link_sent_by?: string | null
          payment_recovery_alerted_at?: string | null
          payment_status?: string
          payment_success_email_sent_at?: string | null
          payment_terms_days?: number | null
          pickup_address?: string | null
          pickup_instructions?: string | null
          pickup_postal_code?: string | null
          preferred_gender?: string | null
          preferred_languages?: string[] | null
          pricing_region?: string | null
          pricing_snapshot?: Json | null
          pricing_tier?: string | null
          provincial_agreement_version?: string | null
          provincial_policy_version?: string | null
          psw_assigned?: string | null
          psw_assigned_email_sent_at?: string | null
          psw_assigned_email_sent_for?: string | null
          psw_assignment_version?: number
          psw_cancel_reason?: string | null
          psw_cancelled_at?: string | null
          psw_en_route_at?: string | null
          psw_first_name?: string | null
          psw_license_plate?: string | null
          psw_pay_rate?: number | null
          psw_photo_url?: string | null
          psw_reassigned_email_sent_at?: string | null
          psw_vehicle_photo_url?: string | null
          rebook_nudge_sent_at?: string | null
          recovered_from_payment_intent?: boolean
          recovery_source?: string | null
          refund_amount?: number | null
          refund_email_sent_at?: string | null
          refund_reason?: string | null
          refunded_at?: string | null
          required_provider_type?: string
          review_request_email_sent_at?: string | null
          review_request_sent?: boolean
          review_request_sent_at?: string | null
          rush_fee?: number
          scheduled_date?: string
          service_city?: string | null
          service_latitude?: number | null
          service_longitude?: number | null
          service_province?: string
          service_type?: string[]
          sign_out_accuracy_m?: number | null
          sign_out_distance_m?: number | null
          sign_out_gps_failure_reason?: string | null
          sign_out_lat?: number | null
          sign_out_lng?: number | null
          sign_out_outside_radius?: boolean
          signed_out_at?: string | null
          special_notes?: string | null
          stale_webhook_alerted_at?: string | null
          start_time?: string
          status?: string
          street_name?: string | null
          street_number?: string | null
          stripe_adjustment_payment_intent_id?: string | null
          stripe_adjustment_status?: string | null
          stripe_checkout_session_id?: string | null
          stripe_checkout_url?: string | null
          stripe_customer_id?: string | null
          stripe_payment_intent_id?: string | null
          stripe_payment_method_id?: string | null
          subtotal?: number
          suggested_billable_hours?: number | null
          surge_amount?: number | null
          test_target_psw_id?: string | null
          third_party_payer_mode?: string | null
          total?: number
          unit_number?: string | null
          updated_at?: string
          user_id?: string | null
          vac_authorization_number?: string | null
          vac_benefit_code?: string | null
          vac_program_of_choice?: string | null
          vac_provider_number?: string | null
          vac_service_type?: string | null
          vac_status?: string | null
          verification_status?: string | null
          veteran_k_number?: string | null
          visit_index?: number | null
          was_refunded?: boolean | null
          wrong_day_corrected_at?: string | null
          wrong_day_review_required?: boolean
        }
        Relationships: [
          {
            foreignKeyName: "bookings_booking_group_id_fkey"
            columns: ["booking_group_id"]
            isOneToOne: false
            referencedRelation: "booking_groups"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bookings_parent_schedule_id_fkey"
            columns: ["parent_schedule_id"]
            isOneToOne: false
            referencedRelation: "recurring_schedules"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bookings_test_target_psw_id_fkey"
            columns: ["test_target_psw_id"]
            isOneToOne: false
            referencedRelation: "psw_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bookings_test_target_psw_id_fkey"
            columns: ["test_target_psw_id"]
            isOneToOne: false
            referencedRelation: "v_psw_coverage_map"
            referencedColumns: ["id"]
          },
        ]
      }
      care_recipients: {
        Row: {
          buzzer_code: string | null
          care_notes: string | null
          city: string | null
          created_at: string
          default_address: string | null
          entry_instructions: string | null
          first_name: string | null
          full_name: string
          id: string
          is_self: boolean | null
          last_name: string | null
          mobility_notes: string | null
          postal_code: string | null
          preferred_gender: string | null
          preferred_languages: string[] | null
          province: string | null
          relationship: string | null
          special_instructions: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          buzzer_code?: string | null
          care_notes?: string | null
          city?: string | null
          created_at?: string
          default_address?: string | null
          entry_instructions?: string | null
          first_name?: string | null
          full_name: string
          id?: string
          is_self?: boolean | null
          last_name?: string | null
          mobility_notes?: string | null
          postal_code?: string | null
          preferred_gender?: string | null
          preferred_languages?: string[] | null
          province?: string | null
          relationship?: string | null
          special_instructions?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          buzzer_code?: string | null
          care_notes?: string | null
          city?: string | null
          created_at?: string
          default_address?: string | null
          entry_instructions?: string | null
          first_name?: string | null
          full_name?: string
          id?: string
          is_self?: boolean | null
          last_name?: string | null
          mobility_notes?: string | null
          postal_code?: string | null
          preferred_gender?: string | null
          preferred_languages?: string[] | null
          province?: string | null
          relationship?: string | null
          special_instructions?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      care_report_resend_reviews: {
        Row: {
          booking_id: string
          decided_at: string
          decided_by: string | null
          decision: string
          note: string | null
        }
        ComputedFields: never
        Insert: {
          booking_id: string
          decided_at?: string
          decided_by?: string | null
          decision: string
          note?: string | null
        }
        Update: {
          booking_id?: string
          decided_at?: string
          decided_by?: string | null
          decision?: string
          note?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "care_report_resend_reviews_booking_id_fkey"
            columns: ["booking_id"]
            isOneToOne: true
            referencedRelation: "bookings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "care_report_resend_reviews_booking_id_fkey"
            columns: ["booking_id"]
            isOneToOne: true
            referencedRelation: "psw_safe_booking_view"
            referencedColumns: ["id"]
          },
        ]
      }
      care_sheet_audit_log: {
        Row: {
          booking_id: string
          created_at: string
          detected_patterns: string[]
          id: string
          psw_id: string
          raw_text_snippet: string | null
        }
        ComputedFields: never
        Insert: {
          booking_id: string
          created_at?: string
          detected_patterns?: string[]
          id?: string
          psw_id: string
          raw_text_snippet?: string | null
        }
        Update: {
          booking_id?: string
          created_at?: string
          detected_patterns?: string[]
          id?: string
          psw_id?: string
          raw_text_snippet?: string | null
        }
        Relationships: []
      }
      check_in_attempts: {
        Row: {
          accuracy_m: number | null
          booking_code: string | null
          booking_id: string | null
          created_at: string
          distance_m: number | null
          failure_reason: string | null
          id: string
          latitude: number | null
          longitude: number | null
          network_online: boolean | null
          outside_radius: boolean
          psw_id: string | null
          psw_name: string | null
          success: boolean
          user_agent: string | null
        }
        ComputedFields: never
        Insert: {
          accuracy_m?: number | null
          booking_code?: string | null
          booking_id?: string | null
          created_at?: string
          distance_m?: number | null
          failure_reason?: string | null
          id?: string
          latitude?: number | null
          longitude?: number | null
          network_online?: boolean | null
          outside_radius?: boolean
          psw_id?: string | null
          psw_name?: string | null
          success: boolean
          user_agent?: string | null
        }
        Update: {
          accuracy_m?: number | null
          booking_code?: string | null
          booking_id?: string | null
          created_at?: string
          distance_m?: number | null
          failure_reason?: string | null
          id?: string
          latitude?: number | null
          longitude?: number | null
          network_online?: boolean | null
          outside_radius?: boolean
          psw_id?: string | null
          psw_name?: string | null
          success?: boolean
          user_agent?: string | null
        }
        Relationships: []
      }
      claim_attempts: {
        Row: {
          booking_code: string | null
          booking_id: string | null
          client_info: Json | null
          correlation_id: string | null
          created_at: string
          id: string
          outcome: string
          psw_email: string | null
          psw_id: string | null
          reason: string | null
        }
        ComputedFields: never
        Insert: {
          booking_code?: string | null
          booking_id?: string | null
          client_info?: Json | null
          correlation_id?: string | null
          created_at?: string
          id?: string
          outcome: string
          psw_email?: string | null
          psw_id?: string | null
          reason?: string | null
        }
        Update: {
          booking_code?: string | null
          booking_id?: string | null
          client_info?: Json | null
          correlation_id?: string | null
          created_at?: string
          id?: string
          outcome?: string
          psw_email?: string | null
          psw_id?: string | null
          reason?: string | null
        }
        Relationships: []
      }
      client_merge_audit: {
        Row: {
          action: string
          affected_bookings: number | null
          affected_invoices: number | null
          affected_other: number | null
          alias_email: string | null
          alias_phone: string | null
          canonical_email: string | null
          canonical_phone: string | null
          created_at: string
          details: Json | null
          id: string
          note: string | null
          performed_by: string | null
        }
        ComputedFields: never
        Insert: {
          action: string
          affected_bookings?: number | null
          affected_invoices?: number | null
          affected_other?: number | null
          alias_email?: string | null
          alias_phone?: string | null
          canonical_email?: string | null
          canonical_phone?: string | null
          created_at?: string
          details?: Json | null
          id?: string
          note?: string | null
          performed_by?: string | null
        }
        Update: {
          action?: string
          affected_bookings?: number | null
          affected_invoices?: number | null
          affected_other?: number | null
          alias_email?: string | null
          alias_phone?: string | null
          canonical_email?: string | null
          canonical_phone?: string | null
          created_at?: string
          details?: Json | null
          id?: string
          note?: string | null
          performed_by?: string | null
        }
        Relationships: []
      }
      client_pricing_tiers: {
        Row: {
          assigned_by: string | null
          created_at: string
          email_normalized: string
          id: string
          note: string | null
          source: string
          tier: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          assigned_by?: string | null
          created_at?: string
          email_normalized: string
          id?: string
          note?: string | null
          source?: string
          tier: string
          updated_at?: string
        }
        Update: {
          assigned_by?: string | null
          created_at?: string
          email_normalized?: string
          id?: string
          note?: string | null
          source?: string
          tier?: string
          updated_at?: string
        }
        Relationships: []
      }
      client_profiles: {
        Row: {
          created_at: string
          default_address: string | null
          default_postal_code: string | null
          email: string
          first_name: string | null
          full_name: string | null
          id: string
          is_test_data: boolean
          phone: string | null
          province: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          default_address?: string | null
          default_postal_code?: string | null
          email: string
          first_name?: string | null
          full_name?: string | null
          id?: string
          is_test_data?: boolean
          phone?: string | null
          province?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          default_address?: string | null
          default_postal_code?: string | null
          email?: string
          first_name?: string | null
          full_name?: string | null
          id?: string
          is_test_data?: boolean
          phone?: string | null
          province?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      client_push_tokens: {
        Row: {
          app_version: string | null
          created_at: string
          id: string
          is_active: boolean
          last_seen_at: string
          platform: string
          revoked_at: string | null
          revoked_reason: string | null
          token: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          app_version?: string | null
          created_at?: string
          id?: string
          is_active?: boolean
          last_seen_at?: string
          platform: string
          revoked_at?: string | null
          revoked_reason?: string | null
          token: string
          updated_at?: string
          user_id: string
        }
        Update: {
          app_version?: string | null
          created_at?: string
          id?: string
          is_active?: boolean
          last_seen_at?: string
          platform?: string
          revoked_at?: string | null
          revoked_reason?: string | null
          token?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      client_stage_events: {
        Row: {
          attempts: number
          booking_id: string
          created_at: string
          id: string
          sent_at: string | null
          stage: string
          status: string
        }
        ComputedFields: never
        Insert: {
          attempts?: number
          booking_id: string
          created_at?: string
          id?: string
          sent_at?: string | null
          stage: string
          status?: string
        }
        Update: {
          attempts?: number
          booking_id?: string
          created_at?: string
          id?: string
          sent_at?: string | null
          stage?: string
          status?: string
        }
        Relationships: []
      }
      communication_sessions: {
        Row: {
          booking_id: string
          client_email: string
          created_at: string
          expires_at: string | null
          id: string
          psw_id: string
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          booking_id: string
          client_email: string
          created_at?: string
          expires_at?: string | null
          id?: string
          psw_id: string
          status?: string
          updated_at?: string
        }
        Update: {
          booking_id?: string
          client_email?: string
          created_at?: string
          expires_at?: string | null
          id?: string
          psw_id?: string
          status?: string
          updated_at?: string
        }
        Relationships: []
      }
      dispatch_logs: {
        Row: {
          admin_assigned: boolean | null
          admin_assigned_at: string | null
          admin_unserved_email_sent_at: string | null
          booking_code: string
          booking_id: string | null
          channels_sent: string[] | null
          claimed_at: string | null
          claimed_by_psw_id: string | null
          created_at: string
          id: string
          marked_unserved_at: string | null
          matched_psw_emails: string[] | null
          matched_psw_ids: string[] | null
          notes: string | null
        }
        ComputedFields: never
        Insert: {
          admin_assigned?: boolean | null
          admin_assigned_at?: string | null
          admin_unserved_email_sent_at?: string | null
          booking_code: string
          booking_id?: string | null
          channels_sent?: string[] | null
          claimed_at?: string | null
          claimed_by_psw_id?: string | null
          created_at?: string
          id?: string
          marked_unserved_at?: string | null
          matched_psw_emails?: string[] | null
          matched_psw_ids?: string[] | null
          notes?: string | null
        }
        Update: {
          admin_assigned?: boolean | null
          admin_assigned_at?: string | null
          admin_unserved_email_sent_at?: string | null
          booking_code?: string
          booking_id?: string | null
          channels_sent?: string[] | null
          claimed_at?: string | null
          claimed_by_psw_id?: string | null
          created_at?: string
          id?: string
          marked_unserved_at?: string | null
          matched_psw_emails?: string[] | null
          matched_psw_ids?: string[] | null
          notes?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "dispatch_logs_booking_id_fkey"
            columns: ["booking_id"]
            isOneToOne: false
            referencedRelation: "bookings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "dispatch_logs_booking_id_fkey"
            columns: ["booking_id"]
            isOneToOne: false
            referencedRelation: "psw_safe_booking_view"
            referencedColumns: ["id"]
          },
        ]
      }
      earning_internal_notes: {
        Row: {
          created_at: string
          created_by: string | null
          id: string
          note: string
          payroll_entry_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          id?: string
          note: string
          payroll_entry_id: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          id?: string
          note?: string
          payroll_entry_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "earning_internal_notes_payroll_entry_id_fkey"
            columns: ["payroll_entry_id"]
            isOneToOne: false
            referencedRelation: "payroll_entries"
            referencedColumns: ["id"]
          },
        ]
      }
      email_history: {
        Row: {
          created_at: string
          error: string | null
          html: string
          id: string
          resend_response: Json | null
          status: string
          subject: string
          template_key: string
          to_email: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          error?: string | null
          html?: string
          id?: string
          resend_response?: Json | null
          status?: string
          subject?: string
          template_key: string
          to_email: string
        }
        Update: {
          created_at?: string
          error?: string | null
          html?: string
          id?: string
          resend_response?: Json | null
          status?: string
          subject?: string
          template_key?: string
          to_email?: string
        }
        Relationships: []
      }
      email_logs: {
        Row: {
          body: string | null
          created_at: string | null
          error_message: string | null
          id: string
          is_recalled: boolean | null
          metadata: Json | null
          recall_reason: string | null
          recalled_at: string | null
          recipient_email: string
          status: string | null
          subject: string
          template_id: string | null
          template_name: string | null
        }
        ComputedFields: never
        Insert: {
          body?: string | null
          created_at?: string | null
          error_message?: string | null
          id?: string
          is_recalled?: boolean | null
          metadata?: Json | null
          recall_reason?: string | null
          recalled_at?: string | null
          recipient_email: string
          status?: string | null
          subject: string
          template_id?: string | null
          template_name?: string | null
        }
        Update: {
          body?: string | null
          created_at?: string | null
          error_message?: string | null
          id?: string
          is_recalled?: boolean | null
          metadata?: Json | null
          recall_reason?: string | null
          recalled_at?: string | null
          recipient_email?: string
          status?: string | null
          subject?: string
          template_id?: string | null
          template_name?: string | null
        }
        Relationships: []
      }
      in_app_messages: {
        Row: {
          blocked_reason: string | null
          booking_id: string
          created_at: string
          id: string
          message_body: string
          sender_display_name: string | null
          sender_role: string
          sender_user_id: string | null
        }
        ComputedFields: never
        Insert: {
          blocked_reason?: string | null
          booking_id: string
          created_at?: string
          id?: string
          message_body: string
          sender_display_name?: string | null
          sender_role: string
          sender_user_id?: string | null
        }
        Update: {
          blocked_reason?: string | null
          booking_id?: string
          created_at?: string
          id?: string
          message_body?: string
          sender_display_name?: string | null
          sender_role?: string
          sender_user_id?: string | null
        }
        Relationships: []
      }
      internal_invoke_tokens: {
        Row: {
          created_at: string
          function_name: string
          token: string
          used_at: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          function_name: string
          token?: string
          used_at?: string | null
        }
        Update: {
          created_at?: string
          function_name?: string
          token?: string
          used_at?: string | null
        }
        Relationships: []
      }
      invoices: {
        Row: {
          booking_code: string
          booking_group_id: string | null
          booking_id: string
          client_address: string | null
          client_city: string | null
          client_date_of_birth: string | null
          client_email: string
          client_name: string | null
          client_phone: string | null
          client_postal_code: string | null
          client_province: string | null
          created_at: string
          currency: string
          document_status: string
          due_date: string | null
          duration_hours: number | null
          html_snapshot: string | null
          id: string
          insurance_claim_number: string | null
          insurance_group_number: string | null
          insurance_member_id: string | null
          invoice_number: string
          invoice_type: string
          manually_marked_paid_by: string | null
          paid_at: string | null
          payer_name: string | null
          payer_type: string | null
          payment_method: string | null
          payment_note: string | null
          payment_reference: string | null
          payment_terms_days: number | null
          pricing_snapshot: Json | null
          refund_amount: number
          refund_status: string | null
          rush_amount: number
          service_type: string | null
          status: string
          stripe_payment_intent_id: string | null
          subtotal: number
          surge_amount: number
          tax: number
          third_party_payer_mode: string | null
          total: number
          updated_at: string
          vac_authorization_number: string | null
          vac_benefit_code: string | null
          vac_program_of_choice: string | null
          vac_provider_number: string | null
          vac_service_type: string | null
          vac_status: string | null
          veteran_k_number: string | null
        }
        ComputedFields: never
        Insert: {
          booking_code: string
          booking_group_id?: string | null
          booking_id: string
          client_address?: string | null
          client_city?: string | null
          client_date_of_birth?: string | null
          client_email: string
          client_name?: string | null
          client_phone?: string | null
          client_postal_code?: string | null
          client_province?: string | null
          created_at?: string
          currency?: string
          document_status?: string
          due_date?: string | null
          duration_hours?: number | null
          html_snapshot?: string | null
          id?: string
          insurance_claim_number?: string | null
          insurance_group_number?: string | null
          insurance_member_id?: string | null
          invoice_number: string
          invoice_type?: string
          manually_marked_paid_by?: string | null
          paid_at?: string | null
          payer_name?: string | null
          payer_type?: string | null
          payment_method?: string | null
          payment_note?: string | null
          payment_reference?: string | null
          payment_terms_days?: number | null
          pricing_snapshot?: Json | null
          refund_amount?: number
          refund_status?: string | null
          rush_amount?: number
          service_type?: string | null
          status?: string
          stripe_payment_intent_id?: string | null
          subtotal?: number
          surge_amount?: number
          tax?: number
          third_party_payer_mode?: string | null
          total?: number
          updated_at?: string
          vac_authorization_number?: string | null
          vac_benefit_code?: string | null
          vac_program_of_choice?: string | null
          vac_provider_number?: string | null
          vac_service_type?: string | null
          vac_status?: string | null
          veteran_k_number?: string | null
        }
        Update: {
          booking_code?: string
          booking_group_id?: string | null
          booking_id?: string
          client_address?: string | null
          client_city?: string | null
          client_date_of_birth?: string | null
          client_email?: string
          client_name?: string | null
          client_phone?: string | null
          client_postal_code?: string | null
          client_province?: string | null
          created_at?: string
          currency?: string
          document_status?: string
          due_date?: string | null
          duration_hours?: number | null
          html_snapshot?: string | null
          id?: string
          insurance_claim_number?: string | null
          insurance_group_number?: string | null
          insurance_member_id?: string | null
          invoice_number?: string
          invoice_type?: string
          manually_marked_paid_by?: string | null
          paid_at?: string | null
          payer_name?: string | null
          payer_type?: string | null
          payment_method?: string | null
          payment_note?: string | null
          payment_reference?: string | null
          payment_terms_days?: number | null
          pricing_snapshot?: Json | null
          refund_amount?: number
          refund_status?: string | null
          rush_amount?: number
          service_type?: string | null
          status?: string
          stripe_payment_intent_id?: string | null
          subtotal?: number
          surge_amount?: number
          tax?: number
          third_party_payer_mode?: string | null
          total?: number
          updated_at?: string
          vac_authorization_number?: string | null
          vac_benefit_code?: string | null
          vac_program_of_choice?: string | null
          vac_provider_number?: string | null
          vac_service_type?: string | null
          vac_status?: string | null
          veteran_k_number?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "invoices_booking_group_id_fkey"
            columns: ["booking_group_id"]
            isOneToOne: false
            referencedRelation: "booking_groups"
            referencedColumns: ["id"]
          },
        ]
      }
      location_logs: {
        Row: {
          booking_id: string
          created_at: string
          id: string
          latitude: number
          longitude: number
          psw_id: string
        }
        ComputedFields: never
        Insert: {
          booking_id: string
          created_at?: string
          id?: string
          latitude: number
          longitude: number
          psw_id: string
        }
        Update: {
          booking_id?: string
          created_at?: string
          id?: string
          latitude?: number
          longitude?: number
          psw_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "location_logs_booking_id_fkey"
            columns: ["booking_id"]
            isOneToOne: false
            referencedRelation: "bookings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "location_logs_booking_id_fkey"
            columns: ["booking_id"]
            isOneToOne: false
            referencedRelation: "psw_safe_booking_view"
            referencedColumns: ["id"]
          },
        ]
      }
      message_flags: {
        Row: {
          booking_id: string
          created_at: string
          detected_patterns: string[]
          id: string
          message_id: string | null
          original_snippet: string | null
          sender_email: string | null
          sender_role: string | null
          sender_user_id: string | null
        }
        ComputedFields: never
        Insert: {
          booking_id: string
          created_at?: string
          detected_patterns?: string[]
          id?: string
          message_id?: string | null
          original_snippet?: string | null
          sender_email?: string | null
          sender_role?: string | null
          sender_user_id?: string | null
        }
        Update: {
          booking_id?: string
          created_at?: string
          detected_patterns?: string[]
          id?: string
          message_id?: string | null
          original_snippet?: string | null
          sender_email?: string | null
          sender_role?: string | null
          sender_user_id?: string | null
        }
        Relationships: []
      }
      message_read_receipts: {
        Row: {
          booking_id: string
          id: string
          last_read_at: string
          user_email: string
        }
        ComputedFields: never
        Insert: {
          booking_id: string
          id?: string
          last_read_at?: string
          user_email: string
        }
        Update: {
          booking_id?: string
          id?: string
          last_read_at?: string
          user_email?: string
        }
        Relationships: []
      }
      message_templates: {
        Row: {
          channel: string
          created_at: string
          description: string | null
          enabled: boolean
          html: string
          id: string
          is_custom: boolean
          name: string
          subject: string
          template_key: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          channel?: string
          created_at?: string
          description?: string | null
          enabled?: boolean
          html?: string
          id?: string
          is_custom?: boolean
          name: string
          subject?: string
          template_key: string
          updated_at?: string
        }
        Update: {
          channel?: string
          created_at?: string
          description?: string | null
          enabled?: boolean
          html?: string
          id?: string
          is_custom?: boolean
          name?: string
          subject?: string
          template_key?: string
          updated_at?: string
        }
        Relationships: []
      }
      notification_queue: {
        Row: {
          attempts: number
          channel: string
          created_at: string
          dedupe_key: string | null
          error: string | null
          id: string
          last_attempt_at: string | null
          payload: NonNullable<Json>
          processed_at: string | null
          status: string
          template_key: string
          to_email: string
        }
        ComputedFields: never
        Insert: {
          attempts?: number
          channel?: string
          created_at?: string
          dedupe_key?: string | null
          error?: string | null
          id?: string
          last_attempt_at?: string | null
          payload?: NonNullable<Json>
          processed_at?: string | null
          status?: string
          template_key: string
          to_email: string
        }
        Update: {
          attempts?: number
          channel?: string
          created_at?: string
          dedupe_key?: string | null
          error?: string | null
          id?: string
          last_attempt_at?: string | null
          payload?: NonNullable<Json>
          processed_at?: string | null
          status?: string
          template_key?: string
          to_email?: string
        }
        Relationships: []
      }
      notifications: {
        Row: {
          body: string
          created_at: string
          id: string
          read_at: string | null
          title: string
          type: string
          user_email: string
        }
        ComputedFields: never
        Insert: {
          body: string
          created_at?: string
          id?: string
          read_at?: string | null
          title: string
          type?: string
          user_email: string
        }
        Update: {
          body?: string
          created_at?: string
          id?: string
          read_at?: string | null
          title?: string
          type?: string
          user_email?: string
        }
        Relationships: []
      }
      order_refund_markers: {
        Row: {
          booking_id: string
          marked_at: string
          marked_by: string | null
          note: string | null
          refund_needed: boolean
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          booking_id: string
          marked_at?: string
          marked_by?: string | null
          note?: string | null
          refund_needed?: boolean
          updated_at?: string
        }
        Update: {
          booking_id?: string
          marked_at?: string
          marked_by?: string | null
          note?: string | null
          refund_needed?: boolean
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "order_refund_markers_booking_id_fkey"
            columns: ["booking_id"]
            isOneToOne: true
            referencedRelation: "bookings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "order_refund_markers_booking_id_fkey"
            columns: ["booking_id"]
            isOneToOne: true
            referencedRelation: "psw_safe_booking_view"
            referencedColumns: ["id"]
          },
        ]
      }
      overtime_charges: {
        Row: {
          actual_sign_out: string
          admin_approved_by: string | null
          approved_at: string | null
          billable_minutes: number
          booking_code: string
          booking_id: string
          charged_at: string | null
          client_email: string
          client_name: string
          created_at: string
          failure_reason: string | null
          hourly_rate: number
          id: string
          overtime_amount: number
          overtime_minutes: number
          psw_id: string
          psw_name: string
          scheduled_end: string
          scheduled_start: string
          status: string
          stripe_customer_id: string | null
          stripe_payment_intent_id: string | null
          stripe_payment_method_id: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          actual_sign_out: string
          admin_approved_by?: string | null
          approved_at?: string | null
          billable_minutes: number
          booking_code: string
          booking_id: string
          charged_at?: string | null
          client_email: string
          client_name: string
          created_at?: string
          failure_reason?: string | null
          hourly_rate: number
          id?: string
          overtime_amount: number
          overtime_minutes: number
          psw_id: string
          psw_name: string
          scheduled_end: string
          scheduled_start: string
          status?: string
          stripe_customer_id?: string | null
          stripe_payment_intent_id?: string | null
          stripe_payment_method_id?: string | null
          updated_at?: string
        }
        Update: {
          actual_sign_out?: string
          admin_approved_by?: string | null
          approved_at?: string | null
          billable_minutes?: number
          booking_code?: string
          booking_id?: string
          charged_at?: string | null
          client_email?: string
          client_name?: string
          created_at?: string
          failure_reason?: string | null
          hourly_rate?: number
          id?: string
          overtime_amount?: number
          overtime_minutes?: number
          psw_id?: string
          psw_name?: string
          scheduled_end?: string
          scheduled_start?: string
          status?: string
          stripe_customer_id?: string | null
          stripe_payment_intent_id?: string | null
          stripe_payment_method_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "overtime_charges_booking_id_fkey"
            columns: ["booking_id"]
            isOneToOne: false
            referencedRelation: "bookings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "overtime_charges_booking_id_fkey"
            columns: ["booking_id"]
            isOneToOne: false
            referencedRelation: "psw_safe_booking_view"
            referencedColumns: ["id"]
          },
        ]
      }
      payment_failure_logs: {
        Row: {
          amount: number | null
          booking_code: string | null
          booking_id: string | null
          charge_id: string | null
          client_email: string | null
          client_name: string | null
          client_phone: string | null
          created_at: string
          currency: string
          decline_code: string | null
          error_message: string | null
          failure_code: string | null
          id: string
          payment_intent_id: string | null
          raw_metadata: NonNullable<Json>
          service_type: string | null
          source_event_type: string | null
          stripe_event_id: string | null
        }
        ComputedFields: never
        Insert: {
          amount?: number | null
          booking_code?: string | null
          booking_id?: string | null
          charge_id?: string | null
          client_email?: string | null
          client_name?: string | null
          client_phone?: string | null
          created_at?: string
          currency?: string
          decline_code?: string | null
          error_message?: string | null
          failure_code?: string | null
          id?: string
          payment_intent_id?: string | null
          raw_metadata?: NonNullable<Json>
          service_type?: string | null
          source_event_type?: string | null
          stripe_event_id?: string | null
        }
        Update: {
          amount?: number | null
          booking_code?: string | null
          booking_id?: string | null
          charge_id?: string | null
          client_email?: string | null
          client_name?: string | null
          client_phone?: string | null
          created_at?: string
          currency?: string
          decline_code?: string | null
          error_message?: string | null
          failure_code?: string | null
          id?: string
          payment_intent_id?: string | null
          raw_metadata?: NonNullable<Json>
          service_type?: string | null
          source_event_type?: string | null
          stripe_event_id?: string | null
        }
        Relationships: []
      }
      payout_corrections: {
        Row: {
          corrected_amount: number
          correction_type: string
          created_at: string
          created_by: string | null
          delta_amount: number
          external_action_required: boolean
          id: string
          original_amount: number
          original_payout_id: string
          reason: string
        }
        ComputedFields: never
        Insert: {
          corrected_amount: number
          correction_type: string
          created_at?: string
          created_by?: string | null
          delta_amount: number
          external_action_required?: boolean
          id?: string
          original_amount: number
          original_payout_id: string
          reason: string
        }
        Update: {
          corrected_amount?: number
          correction_type?: string
          created_at?: string
          created_by?: string | null
          delta_amount?: number
          external_action_required?: boolean
          id?: string
          original_amount?: number
          original_payout_id?: string
          reason?: string
        }
        Relationships: [
          {
            foreignKeyName: "payout_corrections_original_payout_id_fkey"
            columns: ["original_payout_id"]
            isOneToOne: false
            referencedRelation: "payouts"
            referencedColumns: ["id"]
          },
        ]
      }
      payout_entry_links: {
        Row: {
          amount_applied: number
          created_at: string
          id: string
          payout_id: string
          payroll_entry_id: string
        }
        ComputedFields: never
        Insert: {
          amount_applied: number
          created_at?: string
          id?: string
          payout_id: string
          payroll_entry_id: string
        }
        Update: {
          amount_applied?: number
          created_at?: string
          id?: string
          payout_id?: string
          payroll_entry_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "payout_entry_links_payout_id_fkey"
            columns: ["payout_id"]
            isOneToOne: false
            referencedRelation: "payouts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payout_entry_links_payroll_entry_id_fkey"
            columns: ["payroll_entry_id"]
            isOneToOne: false
            referencedRelation: "payroll_entries"
            referencedColumns: ["id"]
          },
        ]
      }
      payout_requests: {
        Row: {
          admin_notes: string | null
          approved_at: string | null
          cleared_at: string | null
          entry_count: number
          id: string
          payout_ready_at: string | null
          period_end: string
          period_start: string
          psw_id: string
          rejected_at: string | null
          requested_at: string
          status: string
          total_amount: number
        }
        ComputedFields: never
        Insert: {
          admin_notes?: string | null
          approved_at?: string | null
          cleared_at?: string | null
          entry_count?: number
          id?: string
          payout_ready_at?: string | null
          period_end: string
          period_start: string
          psw_id: string
          rejected_at?: string | null
          requested_at?: string
          status?: string
          total_amount?: number
        }
        Update: {
          admin_notes?: string | null
          approved_at?: string | null
          cleared_at?: string | null
          entry_count?: number
          id?: string
          payout_ready_at?: string | null
          period_end?: string
          period_start?: string
          psw_id?: string
          rejected_at?: string | null
          requested_at?: string
          status?: string
          total_amount?: number
        }
        Relationships: [
          {
            foreignKeyName: "payout_requests_psw_id_fkey"
            columns: ["psw_id"]
            isOneToOne: false
            referencedRelation: "psw_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payout_requests_psw_id_fkey"
            columns: ["psw_id"]
            isOneToOne: false
            referencedRelation: "v_psw_coverage_map"
            referencedColumns: ["id"]
          },
        ]
      }
      payouts: {
        Row: {
          amount_paid: number
          created_at: string
          created_by_admin: string
          external_payee_name: string | null
          id: string
          note: string | null
          paid_at: string
          payment_method: Database["public"]["Enums"]["payout_method"]
          province: string | null
          psw_id: string | null
          reference_number: string | null
          updated_at: string
          void_reason: string | null
          voided_at: string | null
          voided_by: string | null
        }
        ComputedFields: never
        Insert: {
          amount_paid: number
          created_at?: string
          created_by_admin: string
          external_payee_name?: string | null
          id?: string
          note?: string | null
          paid_at?: string
          payment_method?: Database["public"]["Enums"]["payout_method"]
          province?: string | null
          psw_id?: string | null
          reference_number?: string | null
          updated_at?: string
          void_reason?: string | null
          voided_at?: string | null
          voided_by?: string | null
        }
        Update: {
          amount_paid?: number
          created_at?: string
          created_by_admin?: string
          external_payee_name?: string | null
          id?: string
          note?: string | null
          paid_at?: string
          payment_method?: Database["public"]["Enums"]["payout_method"]
          province?: string | null
          psw_id?: string | null
          reference_number?: string | null
          updated_at?: string
          void_reason?: string | null
          voided_at?: string | null
          voided_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "payouts_psw_id_fkey"
            columns: ["psw_id"]
            isOneToOne: false
            referencedRelation: "psw_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payouts_psw_id_fkey"
            columns: ["psw_id"]
            isOneToOne: false
            referencedRelation: "v_psw_coverage_map"
            referencedColumns: ["id"]
          },
        ]
      }
      payroll_entries: {
        Row: {
          adjustment_reason: string | null
          adjustments_cents: number
          billing_adjustment_handled_at: string | null
          billing_adjustment_handled_by: string | null
          billing_adjustment_required: boolean
          billing_variance_hours: number | null
          booked_hours: number | null
          booking_id: string | null
          cleared_at: string | null
          clocked_hours: number | null
          compensation_snapshot: Json | null
          completed_at: string | null
          created_at: string
          currency: string
          decided_at: string | null
          decided_by: string | null
          decision_reason: string | null
          dispute_reason: string | null
          earned_date: string | null
          earning_review_reason: string | null
          earning_rule_version: string | null
          earning_status: Database["public"]["Enums"]["provider_earning_status"]
          expected_gross_cents: number | null
          gross_cents: number | null
          hourly_rate: number
          hours_worked: number
          id: string
          manual_payout_id: string | null
          manually_paid_at: string | null
          payable_hours_override: number | null
          payable_minutes: number | null
          payment_discrepancy_cents: number | null
          payout_request_id: string | null
          payroll_review_note: string | null
          provider_type: string | null
          province: string | null
          psw_id: string
          psw_name: string
          rate_cents: number | null
          rate_source: string | null
          requires_admin_review: boolean
          reviewed_at: string | null
          reviewed_by_admin: string | null
          scheduled_date: string
          scheduled_minutes: number | null
          shift_id: string
          status: string
          submitted_for_review_at: string | null
          surcharge_applied: number | null
          task_name: string
          total_owed: number
          updated_at: string
          variance_hours: number | null
          payroll_entry_is_paid: boolean | null
        }
        ComputedFields: "payroll_entry_is_paid"
        Insert: {
          adjustment_reason?: string | null
          adjustments_cents?: number
          billing_adjustment_handled_at?: string | null
          billing_adjustment_handled_by?: string | null
          billing_adjustment_required?: boolean
          billing_variance_hours?: never
          booked_hours?: number | null
          booking_id?: string | null
          cleared_at?: string | null
          clocked_hours?: number | null
          compensation_snapshot?: Json | null
          completed_at?: string | null
          created_at?: string
          currency?: string
          decided_at?: string | null
          decided_by?: string | null
          decision_reason?: string | null
          dispute_reason?: string | null
          earned_date?: string | null
          earning_review_reason?: string | null
          earning_rule_version?: string | null
          earning_status?: Database["public"]["Enums"]["provider_earning_status"]
          expected_gross_cents?: number | null
          gross_cents?: number | null
          hourly_rate: number
          hours_worked?: number
          id?: string
          manual_payout_id?: string | null
          manually_paid_at?: string | null
          payable_hours_override?: number | null
          payable_minutes?: number | null
          payment_discrepancy_cents?: number | null
          payout_request_id?: string | null
          payroll_review_note?: string | null
          provider_type?: string | null
          province?: string | null
          psw_id: string
          psw_name: string
          rate_cents?: number | null
          rate_source?: string | null
          requires_admin_review?: boolean
          reviewed_at?: string | null
          reviewed_by_admin?: string | null
          scheduled_date: string
          scheduled_minutes?: number | null
          shift_id: string
          status?: string
          submitted_for_review_at?: string | null
          surcharge_applied?: number | null
          task_name: string
          total_owed: number
          updated_at?: string
          variance_hours?: number | null
        }
        Update: {
          adjustment_reason?: string | null
          adjustments_cents?: number
          billing_adjustment_handled_at?: string | null
          billing_adjustment_handled_by?: string | null
          billing_adjustment_required?: boolean
          billing_variance_hours?: never
          booked_hours?: number | null
          booking_id?: string | null
          cleared_at?: string | null
          clocked_hours?: number | null
          compensation_snapshot?: Json | null
          completed_at?: string | null
          created_at?: string
          currency?: string
          decided_at?: string | null
          decided_by?: string | null
          decision_reason?: string | null
          dispute_reason?: string | null
          earned_date?: string | null
          earning_review_reason?: string | null
          earning_rule_version?: string | null
          earning_status?: Database["public"]["Enums"]["provider_earning_status"]
          expected_gross_cents?: number | null
          gross_cents?: number | null
          hourly_rate?: number
          hours_worked?: number
          id?: string
          manual_payout_id?: string | null
          manually_paid_at?: string | null
          payable_hours_override?: number | null
          payable_minutes?: number | null
          payment_discrepancy_cents?: number | null
          payout_request_id?: string | null
          payroll_review_note?: string | null
          provider_type?: string | null
          province?: string | null
          psw_id?: string
          psw_name?: string
          rate_cents?: number | null
          rate_source?: string | null
          requires_admin_review?: boolean
          reviewed_at?: string | null
          reviewed_by_admin?: string | null
          scheduled_date?: string
          scheduled_minutes?: number | null
          shift_id?: string
          status?: string
          submitted_for_review_at?: string | null
          surcharge_applied?: number | null
          task_name?: string
          total_owed?: number
          updated_at?: string
          variance_hours?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "payroll_entries_manual_payout_id_fkey"
            columns: ["manual_payout_id"]
            isOneToOne: false
            referencedRelation: "payouts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payroll_entries_payout_request_id_fkey"
            columns: ["payout_request_id"]
            isOneToOne: false
            referencedRelation: "payout_requests"
            referencedColumns: ["id"]
          },
        ]
      }
      pricing_configs: {
        Row: {
          base_hourly_rate: number
          created_at: string
          doctor_visit_fee: number
          hospital_discharge_fee: number
          id: string
          minimum_booking_fee: number
          overtime_block_minutes: number
          psw_urban_bonus: number
          toronto_surge_rate: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          base_hourly_rate?: number
          created_at?: string
          doctor_visit_fee?: number
          hospital_discharge_fee?: number
          id?: string
          minimum_booking_fee?: number
          overtime_block_minutes?: number
          psw_urban_bonus?: number
          toronto_surge_rate?: number
          updated_at?: string
        }
        Update: {
          base_hourly_rate?: number
          created_at?: string
          doctor_visit_fee?: number
          hospital_discharge_fee?: number
          id?: string
          minimum_booking_fee?: number
          overtime_block_minutes?: number
          psw_urban_bonus?: number
          toronto_surge_rate?: number
          updated_at?: string
        }
        Relationships: []
      }
      pricing_settings: {
        Row: {
          client_hourly_rate: number
          created_at: string
          id: string
          is_active: boolean
          psw_hourly_rate: number
          surcharge_flat: number | null
          task_name: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          client_hourly_rate?: number
          created_at?: string
          id?: string
          is_active?: boolean
          psw_hourly_rate?: number
          surcharge_flat?: number | null
          task_name: string
          updated_at?: string
        }
        Update: {
          client_hourly_rate?: number
          created_at?: string
          id?: string
          is_active?: boolean
          psw_hourly_rate?: number
          surcharge_flat?: number | null
          task_name?: string
          updated_at?: string
        }
        Relationships: []
      }
      provider_earning_rates: {
        Row: {
          created_at: string
          currency: string
          id: string
          is_active: boolean
          notes: string | null
          provider_type: string
          province: string
          rate_cents: number | null
          rule_version: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          currency?: string
          id?: string
          is_active?: boolean
          notes?: string | null
          provider_type: string
          province: string
          rate_cents?: number | null
          rule_version?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          currency?: string
          id?: string
          is_active?: boolean
          notes?: string | null
          provider_type?: string
          province?: string
          rate_cents?: number | null
          rule_version?: string
          updated_at?: string
        }
        Relationships: []
      }
      provider_earning_snapshots: {
        Row: {
          booking_id: string
          created_at: string
          created_by: string | null
          currency: string
          gross_cents: number | null
          id: string
          payroll_entry_id: string | null
          provider_id: string | null
          provider_type: string
          province: string
          rate_cents: number | null
          reason: string | null
          requested_end: string | null
          requested_minutes: number | null
          requested_start: string | null
          rule_version: string
          superseded_at: string | null
        }
        ComputedFields: never
        Insert: {
          booking_id: string
          created_at?: string
          created_by?: string | null
          currency?: string
          gross_cents?: number | null
          id?: string
          payroll_entry_id?: string | null
          provider_id?: string | null
          provider_type?: string
          province?: string
          rate_cents?: number | null
          reason?: string | null
          requested_end?: string | null
          requested_minutes?: number | null
          requested_start?: string | null
          rule_version?: string
          superseded_at?: string | null
        }
        Update: {
          booking_id?: string
          created_at?: string
          created_by?: string | null
          currency?: string
          gross_cents?: number | null
          id?: string
          payroll_entry_id?: string | null
          provider_id?: string | null
          provider_type?: string
          province?: string
          rate_cents?: number | null
          reason?: string | null
          requested_end?: string | null
          requested_minutes?: number | null
          requested_start?: string | null
          rule_version?: string
          superseded_at?: string | null
        }
        Relationships: []
      }
      provider_earning_status_audit: {
        Row: {
          amount: number | null
          changed_by: string | null
          changed_by_uid: string | null
          created_at: string
          id: string
          new_legacy_status: string | null
          new_status: Database["public"]["Enums"]["provider_earning_status"]
          note: string | null
          old_legacy_status: string | null
          old_status:
            | Database["public"]["Enums"]["provider_earning_status"]
            | null
          payroll_entry_id: string
          psw_id: string | null
        }
        ComputedFields: never
        Insert: {
          amount?: number | null
          changed_by?: string | null
          changed_by_uid?: string | null
          created_at?: string
          id?: string
          new_legacy_status?: string | null
          new_status: Database["public"]["Enums"]["provider_earning_status"]
          note?: string | null
          old_legacy_status?: string | null
          old_status?:
            | Database["public"]["Enums"]["provider_earning_status"]
            | null
          payroll_entry_id: string
          psw_id?: string | null
        }
        Update: {
          amount?: number | null
          changed_by?: string | null
          changed_by_uid?: string | null
          created_at?: string
          id?: string
          new_legacy_status?: string | null
          new_status?: Database["public"]["Enums"]["provider_earning_status"]
          note?: string | null
          old_legacy_status?: string | null
          old_status?:
            | Database["public"]["Enums"]["provider_earning_status"]
            | null
          payroll_entry_id?: string
          psw_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "provider_earning_status_audit_payroll_entry_id_fkey"
            columns: ["payroll_entry_id"]
            isOneToOne: false
            referencedRelation: "payroll_entries"
            referencedColumns: ["id"]
          },
        ]
      }
      provider_provincial_authorizations: {
        Row: {
          created_at: string
          evidence_checked_at: string | null
          evidence_checked_by: string | null
          evidence_reference: string | null
          expires_at: string | null
          id: string
          job_eligible: boolean
          notes: string | null
          permit_number: string | null
          provider_type: string
          province: string
          psw_profile_id: string
          registration_body: string | null
          registration_number: string | null
          restrictions: string | null
          updated_at: string
          verification_status: string
          verified_at: string | null
          verified_by: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          evidence_checked_at?: string | null
          evidence_checked_by?: string | null
          evidence_reference?: string | null
          expires_at?: string | null
          id?: string
          job_eligible?: boolean
          notes?: string | null
          permit_number?: string | null
          provider_type: string
          province: string
          psw_profile_id: string
          registration_body?: string | null
          registration_number?: string | null
          restrictions?: string | null
          updated_at?: string
          verification_status?: string
          verified_at?: string | null
          verified_by?: string | null
        }
        Update: {
          created_at?: string
          evidence_checked_at?: string | null
          evidence_checked_by?: string | null
          evidence_reference?: string | null
          expires_at?: string | null
          id?: string
          job_eligible?: boolean
          notes?: string | null
          permit_number?: string | null
          provider_type?: string
          province?: string
          psw_profile_id?: string
          registration_body?: string | null
          registration_number?: string | null
          restrictions?: string | null
          updated_at?: string
          verification_status?: string
          verified_at?: string | null
          verified_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "provider_provincial_authorizations_province_fkey"
            columns: ["province"]
            isOneToOne: false
            referencedRelation: "provinces"
            referencedColumns: ["code"]
          },
        ]
      }
      province_activation_checklist: {
        Row: {
          approval_notice: string
          auto_verified: boolean
          completed_at: string | null
          completed_by: string | null
          created_at: string
          evidence: string | null
          id: string
          is_complete: boolean
          is_required: boolean
          item_key: string
          item_label: string
          notes: string | null
          province_code: string
          sort_order: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          approval_notice?: string
          auto_verified?: boolean
          completed_at?: string | null
          completed_by?: string | null
          created_at?: string
          evidence?: string | null
          id?: string
          is_complete?: boolean
          is_required?: boolean
          item_key: string
          item_label: string
          notes?: string | null
          province_code: string
          sort_order?: number
          updated_at?: string
        }
        Update: {
          approval_notice?: string
          auto_verified?: boolean
          completed_at?: string | null
          completed_by?: string | null
          created_at?: string
          evidence?: string | null
          id?: string
          is_complete?: boolean
          is_required?: boolean
          item_key?: string
          item_label?: string
          notes?: string | null
          province_code?: string
          sort_order?: number
          updated_at?: string
        }
        Relationships: []
      }
      province_audit_log: {
        Row: {
          after_value: Json | null
          before_value: Json | null
          change_type: string
          created_at: string
          id: string
          performed_by: string | null
          performed_by_email: string | null
          province: string | null
          reason: string | null
          target_id: string | null
          target_table: string | null
        }
        ComputedFields: never
        Insert: {
          after_value?: Json | null
          before_value?: Json | null
          change_type: string
          created_at?: string
          id?: string
          performed_by?: string | null
          performed_by_email?: string | null
          province?: string | null
          reason?: string | null
          target_id?: string | null
          target_table?: string | null
        }
        Update: {
          after_value?: Json | null
          before_value?: Json | null
          change_type?: string
          created_at?: string
          id?: string
          performed_by?: string | null
          performed_by_email?: string | null
          province?: string | null
          reason?: string | null
          target_id?: string | null
          target_table?: string | null
        }
        Relationships: []
      }
      province_policy_documents: {
        Row: {
          active: boolean
          body: string | null
          created_at: string
          created_by: string | null
          document_type: string
          effective_from: string | null
          id: string
          is_placeholder: boolean
          province: string
          title: string
          updated_at: string
          version: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          body?: string | null
          created_at?: string
          created_by?: string | null
          document_type: string
          effective_from?: string | null
          id?: string
          is_placeholder?: boolean
          province: string
          title: string
          updated_at?: string
          version: string
        }
        Update: {
          active?: boolean
          body?: string | null
          created_at?: string
          created_by?: string | null
          document_type?: string
          effective_from?: string | null
          id?: string
          is_placeholder?: boolean
          province?: string
          title?: string
          updated_at?: string
          version?: string
        }
        Relationships: [
          {
            foreignKeyName: "province_policy_documents_province_fkey"
            columns: ["province"]
            isOneToOne: false
            referencedRelation: "provinces"
            referencedColumns: ["code"]
          },
        ]
      }
      province_review_queue: {
        Row: {
          created_at: string
          detected_province: string | null
          id: string
          notes: string | null
          reason: string
          record_id: string
          record_label: string | null
          record_table: string
          resolved_at: string | null
          resolved_by: string | null
          resolved_province: string | null
          status: string
          suggested_province: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          detected_province?: string | null
          id?: string
          notes?: string | null
          reason: string
          record_id: string
          record_label?: string | null
          record_table: string
          resolved_at?: string | null
          resolved_by?: string | null
          resolved_province?: string | null
          status?: string
          suggested_province?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          detected_province?: string | null
          id?: string
          notes?: string | null
          reason?: string
          record_id?: string
          record_label?: string | null
          record_table?: string
          resolved_at?: string | null
          resolved_by?: string | null
          resolved_province?: string | null
          status?: string
          suggested_province?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      province_waitlist: {
        Row: {
          city: string | null
          created_at: string
          email: string
          full_name: string
          id: string
          notes: string | null
          phone: string | null
          postal_code: string | null
          province: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          city?: string | null
          created_at?: string
          email: string
          full_name: string
          id?: string
          notes?: string | null
          phone?: string | null
          postal_code?: string | null
          province?: string | null
          updated_at?: string
        }
        Update: {
          city?: string | null
          created_at?: string
          email?: string
          full_name?: string
          id?: string
          notes?: string | null
          phone?: string | null
          postal_code?: string | null
          province?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      provinces: {
        Row: {
          agreement_version: string
          bookings_enabled: boolean
          cities: string[]
          code: string
          created_at: string
          currency: string
          is_active: boolean
          launch_status: string
          name: string
          payments_enabled: boolean
          policy_version: string
          pricing_regions: string[]
          privacy_policy_version: string
          provider_term_long: string
          provider_term_short: string
          provider_type: string
          provider_types: string[]
          recruitment_enabled: boolean
          registration_label: string | null
          registration_required: boolean
          required_documents: string[]
          support_email: string | null
          support_phone: string | null
          tax_config: NonNullable<Json>
          timezone: string
          travel_zones: NonNullable<Json>
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          agreement_version?: string
          bookings_enabled?: boolean
          cities?: string[]
          code: string
          created_at?: string
          currency?: string
          is_active?: boolean
          launch_status?: string
          name: string
          payments_enabled?: boolean
          policy_version?: string
          pricing_regions?: string[]
          privacy_policy_version?: string
          provider_term_long?: string
          provider_term_short?: string
          provider_type?: string
          provider_types?: string[]
          recruitment_enabled?: boolean
          registration_label?: string | null
          registration_required?: boolean
          required_documents?: string[]
          support_email?: string | null
          support_phone?: string | null
          tax_config?: NonNullable<Json>
          timezone?: string
          travel_zones?: NonNullable<Json>
          updated_at?: string
        }
        Update: {
          agreement_version?: string
          bookings_enabled?: boolean
          cities?: string[]
          code?: string
          created_at?: string
          currency?: string
          is_active?: boolean
          launch_status?: string
          name?: string
          payments_enabled?: boolean
          policy_version?: string
          pricing_regions?: string[]
          privacy_policy_version?: string
          provider_term_long?: string
          provider_term_short?: string
          provider_type?: string
          provider_types?: string[]
          recruitment_enabled?: boolean
          registration_label?: string | null
          registration_required?: boolean
          required_documents?: string[]
          support_email?: string | null
          support_phone?: string | null
          tax_config?: NonNullable<Json>
          timezone?: string
          travel_zones?: NonNullable<Json>
          updated_at?: string
        }
        Relationships: []
      }
      provincial_pricing: {
        Row: {
          active: boolean
          city_or_zone: string
          client_hourly_price: number
          created_at: string
          holiday_premium: number
          id: string
          minimum_booking_hours: number
          pricing_tier: string
          provider_hourly_payout: number
          province: string
          service_id: string
          travel_charge: number
          updated_at: string
          weekend_premium: number
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          city_or_zone?: string
          client_hourly_price: number
          created_at?: string
          holiday_premium?: number
          id?: string
          minimum_booking_hours?: number
          pricing_tier?: string
          provider_hourly_payout: number
          province: string
          service_id: string
          travel_charge?: number
          updated_at?: string
          weekend_premium?: number
        }
        Update: {
          active?: boolean
          city_or_zone?: string
          client_hourly_price?: number
          created_at?: string
          holiday_premium?: number
          id?: string
          minimum_booking_hours?: number
          pricing_tier?: string
          provider_hourly_payout?: number
          province?: string
          service_id?: string
          travel_charge?: number
          updated_at?: string
          weekend_premium?: number
        }
        Relationships: [
          {
            foreignKeyName: "provincial_pricing_province_fkey"
            columns: ["province"]
            isOneToOne: false
            referencedRelation: "provinces"
            referencedColumns: ["code"]
          },
        ]
      }
      psw_assignment_email_log: {
        Row: {
          assignment_version: number
          attempts: number
          booking_code: string | null
          booking_id: string
          created_at: string
          error_message: string | null
          id: string
          provider_message_id: string | null
          psw_display_name: string | null
          psw_id: string
          recipient_email: string
          status: string
          template_key: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          assignment_version?: number
          attempts?: number
          booking_code?: string | null
          booking_id: string
          created_at?: string
          error_message?: string | null
          id?: string
          provider_message_id?: string | null
          psw_display_name?: string | null
          psw_id: string
          recipient_email: string
          status?: string
          template_key: string
          updated_at?: string
        }
        Update: {
          assignment_version?: number
          attempts?: number
          booking_code?: string | null
          booking_id?: string
          created_at?: string
          error_message?: string | null
          id?: string
          provider_message_id?: string | null
          psw_display_name?: string | null
          psw_id?: string
          recipient_email?: string
          status?: string
          template_key?: string
          updated_at?: string
        }
        Relationships: []
      }
      psw_banking: {
        Row: {
          account_holder_name: string | null
          account_number: string
          banking_note: string | null
          created_at: string
          id: string
          institution_number: string
          last4: string | null
          psw_id: string
          transit_number: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          account_holder_name?: string | null
          account_number: string
          banking_note?: string | null
          created_at?: string
          id?: string
          institution_number: string
          last4?: string | null
          psw_id: string
          transit_number: string
          updated_at?: string
        }
        Update: {
          account_holder_name?: string | null
          account_number?: string
          banking_note?: string | null
          created_at?: string
          id?: string
          institution_number?: string
          last4?: string | null
          psw_id?: string
          transit_number?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "psw_banking_psw_id_fkey"
            columns: ["psw_id"]
            isOneToOne: true
            referencedRelation: "psw_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "psw_banking_psw_id_fkey"
            columns: ["psw_id"]
            isOneToOne: true
            referencedRelation: "v_psw_coverage_map"
            referencedColumns: ["id"]
          },
        ]
      }
      psw_documents: {
        Row: {
          admin_notes: string | null
          document_type: string
          file_name: string | null
          file_url: string
          id: string
          psw_id: string
          status: string
          uploaded_at: string
          verified_at: string | null
          verified_by_admin: string | null
          version_number: number
        }
        ComputedFields: never
        Insert: {
          admin_notes?: string | null
          document_type: string
          file_name?: string | null
          file_url: string
          id?: string
          psw_id: string
          status?: string
          uploaded_at?: string
          verified_at?: string | null
          verified_by_admin?: string | null
          version_number?: number
        }
        Update: {
          admin_notes?: string | null
          document_type?: string
          file_name?: string | null
          file_url?: string
          id?: string
          psw_id?: string
          status?: string
          uploaded_at?: string
          verified_at?: string | null
          verified_by_admin?: string | null
          version_number?: number
        }
        Relationships: []
      }
      psw_location_audit: {
        Row: {
          accepted: boolean
          accuracy_m: number | null
          approx_latitude: number | null
          approx_longitude: number | null
          created_at: string
          distance_from_previous_km: number | null
          flag_reason: string | null
          flagged: boolean
          id: string
          implied_speed_kmh: number | null
          psw_id: string
          recorded_at: string
          seconds_since_previous: number | null
          source: string | null
        }
        ComputedFields: never
        Insert: {
          accepted?: boolean
          accuracy_m?: number | null
          approx_latitude?: number | null
          approx_longitude?: number | null
          created_at?: string
          distance_from_previous_km?: number | null
          flag_reason?: string | null
          flagged?: boolean
          id?: string
          implied_speed_kmh?: number | null
          psw_id: string
          recorded_at?: string
          seconds_since_previous?: number | null
          source?: string | null
        }
        Update: {
          accepted?: boolean
          accuracy_m?: number | null
          approx_latitude?: number | null
          approx_longitude?: number | null
          created_at?: string
          distance_from_previous_km?: number | null
          flag_reason?: string | null
          flagged?: boolean
          id?: string
          implied_speed_kmh?: number | null
          psw_id?: string
          recorded_at?: string
          seconds_since_previous?: number | null
          source?: string | null
        }
        Relationships: []
      }
      psw_pending_updates: {
        Row: {
          created_at: string
          field_name: string
          id: string
          new_value: NonNullable<Json>
          old_value: Json | null
          psw_id: string
          review_note: string | null
          reviewed_at: string | null
          reviewed_by: string | null
          status: string
          submitted_at: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          field_name: string
          id?: string
          new_value: NonNullable<Json>
          old_value?: Json | null
          psw_id: string
          review_note?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
          submitted_at?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          field_name?: string
          id?: string
          new_value?: NonNullable<Json>
          old_value?: Json | null
          psw_id?: string
          review_note?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
          submitted_at?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "psw_pending_updates_psw_id_fkey"
            columns: ["psw_id"]
            isOneToOne: false
            referencedRelation: "psw_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "psw_pending_updates_psw_id_fkey"
            columns: ["psw_id"]
            isOneToOne: false
            referencedRelation: "v_psw_coverage_map"
            referencedColumns: ["id"]
          },
        ]
      }
      psw_profile_audit: {
        Row: {
          change_type: string
          created_at: string
          field_name: string
          id: string
          new_value: Json | null
          note: string | null
          old_value: Json | null
          performed_by: string
          psw_email: string | null
          psw_id: string
        }
        ComputedFields: never
        Insert: {
          change_type: string
          created_at?: string
          field_name: string
          id?: string
          new_value?: Json | null
          note?: string | null
          old_value?: Json | null
          performed_by: string
          psw_email?: string | null
          psw_id: string
        }
        Update: {
          change_type?: string
          created_at?: string
          field_name?: string
          id?: string
          new_value?: Json | null
          note?: string | null
          old_value?: Json | null
          performed_by?: string
          psw_email?: string | null
          psw_id?: string
        }
        Relationships: []
      }
      psw_profiles: {
        Row: {
          application_version: number
          applied_at: string | null
          approved_at: string | null
          archive_reason: string | null
          archived_at: string | null
          archived_by: string | null
          availability: string | null
          available_shifts: string | null
          banned_at: string | null
          bio: string | null
          cancel_count: number
          certifications: string | null
          certifications_list: string[] | null
          coverage_radius_km: number | null
          created_at: string | null
          eligible_for_jobs: boolean
          email: string
          experience_conditions: string[] | null
          expired_due_to_police_check: boolean | null
          first_job_completed_at: string | null
          first_name: string
          flag_count: number
          flagged_at: string | null
          gender: string | null
          gov_id_notes: string | null
          gov_id_reviewed_at: string | null
          gov_id_reviewed_by: string | null
          gov_id_status: string
          gov_id_type: string
          gov_id_url: string | null
          has_own_transport: string | null
          home_city: string | null
          home_lat: number | null
          home_lng: number | null
          home_postal_code: string | null
          home_province: string | null
          home_street_address: string | null
          home_unit: string | null
          hscpoa_number: string | null
          id: string
          is_test: boolean | null
          languages: string[] | null
          last_name: string
          last_status_change_at: string | null
          license_plate: string | null
          lifecycle_status: string
          phone: string | null
          police_check_date: string | null
          police_check_name: string | null
          police_check_url: string | null
          profile_photo_name: string | null
          profile_photo_url: string | null
          provider_type: string
          province: string
          provincial_registration_number: string | null
          psw_cert_name: string | null
          psw_cert_notes: string | null
          psw_cert_reviewed_at: string | null
          psw_cert_reviewed_by: string | null
          psw_cert_status: string
          psw_cert_url: string | null
          psw_number: number | null
          public_display_consent: boolean
          public_display_consent_at: string | null
          public_display_consent_version: string | null
          public_display_revoked_at: string | null
          public_photo_consent: boolean
          public_summary: string | null
          public_summary_approved_at: string | null
          registration_expiry: string | null
          registration_status: string
          registration_verified_at: string | null
          registration_verified_by: string | null
          rejected_at: string | null
          rejection_notes: string | null
          rejection_reasons: string[] | null
          resubmitted_at: string | null
          updated_at: string | null
          vehicle_disclaimer: Json | null
          vehicle_photo_name: string | null
          vehicle_photo_url: string | null
          vetting_notes: string | null
          vetting_status: string | null
          vetting_updated_at: string | null
          years_experience: string | null
          psw_coverage_eligible_row: boolean | null
        }
        ComputedFields: "psw_coverage_eligible_row"
        Insert: {
          application_version?: number
          applied_at?: string | null
          approved_at?: string | null
          archive_reason?: string | null
          archived_at?: string | null
          archived_by?: string | null
          availability?: string | null
          available_shifts?: string | null
          banned_at?: string | null
          bio?: string | null
          cancel_count?: number
          certifications?: string | null
          certifications_list?: string[] | null
          coverage_radius_km?: number | null
          created_at?: string | null
          eligible_for_jobs?: boolean
          email: string
          experience_conditions?: string[] | null
          expired_due_to_police_check?: boolean | null
          first_job_completed_at?: string | null
          first_name: string
          flag_count?: number
          flagged_at?: string | null
          gender?: string | null
          gov_id_notes?: string | null
          gov_id_reviewed_at?: string | null
          gov_id_reviewed_by?: string | null
          gov_id_status?: string
          gov_id_type?: string
          gov_id_url?: string | null
          has_own_transport?: string | null
          home_city?: string | null
          home_lat?: number | null
          home_lng?: number | null
          home_postal_code?: string | null
          home_province?: string | null
          home_street_address?: string | null
          home_unit?: string | null
          hscpoa_number?: string | null
          id?: string
          is_test?: boolean | null
          languages?: string[] | null
          last_name: string
          last_status_change_at?: string | null
          license_plate?: string | null
          lifecycle_status?: string
          phone?: string | null
          police_check_date?: string | null
          police_check_name?: string | null
          police_check_url?: string | null
          profile_photo_name?: string | null
          profile_photo_url?: string | null
          provider_type?: string
          province?: string
          provincial_registration_number?: string | null
          psw_cert_name?: string | null
          psw_cert_notes?: string | null
          psw_cert_reviewed_at?: string | null
          psw_cert_reviewed_by?: string | null
          psw_cert_status?: string
          psw_cert_url?: string | null
          psw_number?: number | null
          public_display_consent?: boolean
          public_display_consent_at?: string | null
          public_display_consent_version?: string | null
          public_display_revoked_at?: string | null
          public_photo_consent?: boolean
          public_summary?: string | null
          public_summary_approved_at?: string | null
          registration_expiry?: string | null
          registration_status?: string
          registration_verified_at?: string | null
          registration_verified_by?: string | null
          rejected_at?: string | null
          rejection_notes?: string | null
          rejection_reasons?: string[] | null
          resubmitted_at?: string | null
          updated_at?: string | null
          vehicle_disclaimer?: Json | null
          vehicle_photo_name?: string | null
          vehicle_photo_url?: string | null
          vetting_notes?: string | null
          vetting_status?: string | null
          vetting_updated_at?: string | null
          years_experience?: string | null
        }
        Update: {
          application_version?: number
          applied_at?: string | null
          approved_at?: string | null
          archive_reason?: string | null
          archived_at?: string | null
          archived_by?: string | null
          availability?: string | null
          available_shifts?: string | null
          banned_at?: string | null
          bio?: string | null
          cancel_count?: number
          certifications?: string | null
          certifications_list?: string[] | null
          coverage_radius_km?: number | null
          created_at?: string | null
          eligible_for_jobs?: boolean
          email?: string
          experience_conditions?: string[] | null
          expired_due_to_police_check?: boolean | null
          first_job_completed_at?: string | null
          first_name?: string
          flag_count?: number
          flagged_at?: string | null
          gender?: string | null
          gov_id_notes?: string | null
          gov_id_reviewed_at?: string | null
          gov_id_reviewed_by?: string | null
          gov_id_status?: string
          gov_id_type?: string
          gov_id_url?: string | null
          has_own_transport?: string | null
          home_city?: string | null
          home_lat?: number | null
          home_lng?: number | null
          home_postal_code?: string | null
          home_province?: string | null
          home_street_address?: string | null
          home_unit?: string | null
          hscpoa_number?: string | null
          id?: string
          is_test?: boolean | null
          languages?: string[] | null
          last_name?: string
          last_status_change_at?: string | null
          license_plate?: string | null
          lifecycle_status?: string
          phone?: string | null
          police_check_date?: string | null
          police_check_name?: string | null
          police_check_url?: string | null
          profile_photo_name?: string | null
          profile_photo_url?: string | null
          provider_type?: string
          province?: string
          provincial_registration_number?: string | null
          psw_cert_name?: string | null
          psw_cert_notes?: string | null
          psw_cert_reviewed_at?: string | null
          psw_cert_reviewed_by?: string | null
          psw_cert_status?: string
          psw_cert_url?: string | null
          psw_number?: number | null
          public_display_consent?: boolean
          public_display_consent_at?: string | null
          public_display_consent_version?: string | null
          public_display_revoked_at?: string | null
          public_photo_consent?: boolean
          public_summary?: string | null
          public_summary_approved_at?: string | null
          registration_expiry?: string | null
          registration_status?: string
          registration_verified_at?: string | null
          registration_verified_by?: string | null
          rejected_at?: string | null
          rejection_notes?: string | null
          rejection_reasons?: string[] | null
          resubmitted_at?: string | null
          updated_at?: string | null
          vehicle_disclaimer?: Json | null
          vehicle_photo_name?: string | null
          vehicle_photo_url?: string | null
          vetting_notes?: string | null
          vetting_status?: string | null
          vetting_updated_at?: string | null
          years_experience?: string | null
        }
        Relationships: []
      }
      psw_public_consent_audit: {
        Row: {
          action: string
          actor_role: string
          actor_user_id: string | null
          consent_version: string | null
          created_at: string
          display_consent: boolean | null
          id: string
          photo_consent: boolean | null
          psw_id: string
          reason: string | null
        }
        ComputedFields: never
        Insert: {
          action: string
          actor_role: string
          actor_user_id?: string | null
          consent_version?: string | null
          created_at?: string
          display_consent?: boolean | null
          id?: string
          photo_consent?: boolean | null
          psw_id: string
          reason?: string | null
        }
        Update: {
          action?: string
          actor_role?: string
          actor_user_id?: string | null
          consent_version?: string | null
          created_at?: string
          display_consent?: boolean | null
          id?: string
          photo_consent?: boolean | null
          psw_id?: string
          reason?: string | null
        }
        Relationships: []
      }
      psw_status_audit: {
        Row: {
          action: string
          created_at: string
          id: string
          performed_by: string
          psw_email: string
          psw_id: string
          psw_name: string
          reason: string | null
        }
        ComputedFields: never
        Insert: {
          action: string
          created_at?: string
          id?: string
          performed_by?: string
          psw_email: string
          psw_id: string
          psw_name: string
          reason?: string | null
        }
        Update: {
          action?: string
          created_at?: string
          id?: string
          performed_by?: string
          psw_email?: string
          psw_id?: string
          psw_name?: string
          reason?: string | null
        }
        Relationships: []
      }
      psw_verified_locations: {
        Row: {
          accuracy_m: number | null
          created_at: string
          latitude: number
          longitude: number
          psw_id: string
          recorded_at: string
          source: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          accuracy_m?: number | null
          created_at?: string
          latitude: number
          longitude: number
          psw_id: string
          recorded_at?: string
          source?: string
          updated_at?: string
        }
        Update: {
          accuracy_m?: number | null
          created_at?: string
          latitude?: number
          longitude?: number
          psw_id?: string
          recorded_at?: string
          source?: string
          updated_at?: string
        }
        Relationships: []
      }
      push_delivery_logs: {
        Row: {
          app_version: string | null
          attempts: number
          booking_code: string | null
          booking_id: string | null
          channel: string | null
          created_at: string
          error_message: string | null
          failure_category: string | null
          http_status: number | null
          id: string
          idempotency_key: string | null
          opened_at: string | null
          platform: string | null
          recipient_email: string
          response_body: string | null
          source: string | null
          status: string | null
          success: boolean
          title: string | null
          token_suffix: string | null
          url: string | null
        }
        ComputedFields: never
        Insert: {
          app_version?: string | null
          attempts?: number
          booking_code?: string | null
          booking_id?: string | null
          channel?: string | null
          created_at?: string
          error_message?: string | null
          failure_category?: string | null
          http_status?: number | null
          id?: string
          idempotency_key?: string | null
          opened_at?: string | null
          platform?: string | null
          recipient_email: string
          response_body?: string | null
          source?: string | null
          status?: string | null
          success?: boolean
          title?: string | null
          token_suffix?: string | null
          url?: string | null
        }
        Update: {
          app_version?: string | null
          attempts?: number
          booking_code?: string | null
          booking_id?: string | null
          channel?: string | null
          created_at?: string
          error_message?: string | null
          failure_category?: string | null
          http_status?: number | null
          id?: string
          idempotency_key?: string | null
          opened_at?: string | null
          platform?: string | null
          recipient_email?: string
          response_body?: string | null
          source?: string | null
          status?: string | null
          success?: boolean
          title?: string | null
          token_suffix?: string | null
          url?: string | null
        }
        Relationships: []
      }
      rate_limit_counters: {
        Row: {
          bucket: string
          count: number
          subject: string
          updated_at: string
          window_start: string
        }
        ComputedFields: never
        Insert: {
          bucket: string
          count?: number
          subject: string
          updated_at?: string
          window_start: string
        }
        Update: {
          bucket?: string
          count?: number
          subject?: string
          updated_at?: string
          window_start?: string
        }
        Relationships: []
      }
      recurring_schedules: {
        Row: {
          created_at: string
          end_date: string | null
          end_type: string
          frequency: string
          id: string
          max_occurrences: number | null
          occurrences_created: number
          parent_booking_id: string
          payer_snapshot: Json | null
          same_day_time: boolean
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          end_date?: string | null
          end_type?: string
          frequency?: string
          id?: string
          max_occurrences?: number | null
          occurrences_created?: number
          parent_booking_id: string
          payer_snapshot?: Json | null
          same_day_time?: boolean
          status?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          end_date?: string | null
          end_type?: string
          frequency?: string
          id?: string
          max_occurrences?: number | null
          occurrences_created?: number
          parent_booking_id?: string
          payer_snapshot?: Json | null
          same_day_time?: boolean
          status?: string
          updated_at?: string
        }
        Relationships: []
      }
      refund_logs: {
        Row: {
          amount: number
          booking_code: string | null
          booking_id: string
          client_email: string
          client_name: string
          created_at: string | null
          id: string
          is_dry_run: boolean | null
          processed_at: string | null
          processed_by: string | null
          reason: string | null
          status: string
          stripe_refund_id: string | null
        }
        ComputedFields: never
        Insert: {
          amount: number
          booking_code?: string | null
          booking_id: string
          client_email: string
          client_name: string
          created_at?: string | null
          id?: string
          is_dry_run?: boolean | null
          processed_at?: string | null
          processed_by?: string | null
          reason?: string | null
          status?: string
          stripe_refund_id?: string | null
        }
        Update: {
          amount?: number
          booking_code?: string | null
          booking_id?: string
          client_email?: string
          client_name?: string
          created_at?: string | null
          id?: string
          is_dry_run?: boolean | null
          processed_at?: string | null
          processed_by?: string | null
          reason?: string | null
          status?: string
          stripe_refund_id?: string | null
        }
        Relationships: []
      }
      service_tasks: {
        Row: {
          apply_hst: boolean
          base_cost: number
          created_at: string
          id: string
          included_minutes: number
          is_active: boolean
          is_hospital_doctor: boolean
          legacy_extra_charge: number
          requires_discharge_upload: boolean
          service_category: string
          task_name: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          apply_hst?: boolean
          base_cost?: number
          created_at?: string
          id?: string
          included_minutes?: number
          is_active?: boolean
          is_hospital_doctor?: boolean
          legacy_extra_charge?: number
          requires_discharge_upload?: boolean
          service_category?: string
          task_name: string
          updated_at?: string
        }
        Update: {
          apply_hst?: boolean
          base_cost?: number
          created_at?: string
          id?: string
          included_minutes?: number
          is_active?: boolean
          is_hospital_doctor?: boolean
          legacy_extra_charge?: number
          requires_discharge_upload?: boolean
          service_category?: string
          task_name?: string
          updated_at?: string
        }
        Relationships: []
      }
      shift_admin_adjustments: {
        Row: {
          admin_email: string
          booking_code: string | null
          booking_id: string
          created_at: string
          field_name: string
          id: string
          new_value: string | null
          original_value: string | null
          reason: string | null
        }
        ComputedFields: never
        Insert: {
          admin_email: string
          booking_code?: string | null
          booking_id: string
          created_at?: string
          field_name: string
          id?: string
          new_value?: string | null
          original_value?: string | null
          reason?: string | null
        }
        Update: {
          admin_email?: string
          booking_code?: string | null
          booking_id?: string
          created_at?: string
          field_name?: string
          id?: string
          new_value?: string | null
          original_value?: string | null
          reason?: string | null
        }
        Relationships: []
      }
      shift_time_adjustments: {
        Row: {
          adjusted_at: string
          adjusted_by: string
          adjusted_clock_in: string
          adjusted_clock_out: string
          adjustment_reason: string
          booking_id: string
          created_at: string
          id: string
          original_clock_in: string | null
          original_clock_out: string | null
        }
        ComputedFields: never
        Insert: {
          adjusted_at?: string
          adjusted_by: string
          adjusted_clock_in: string
          adjusted_clock_out: string
          adjustment_reason: string
          booking_id: string
          created_at?: string
          id?: string
          original_clock_in?: string | null
          original_clock_out?: string | null
        }
        Update: {
          adjusted_at?: string
          adjusted_by?: string
          adjusted_clock_in?: string
          adjusted_clock_out?: string
          adjustment_reason?: string
          booking_id?: string
          created_at?: string
          id?: string
          original_clock_in?: string | null
          original_clock_out?: string | null
        }
        Relationships: []
      }
      sign_out_attempts: {
        Row: {
          accuracy_m: number | null
          attempted_at: string
          booking_code: string | null
          booking_id: string | null
          created_at: string
          distance_m: number | null
          error_code: string | null
          error_message: string | null
          id: string
          latitude: number | null
          longitude: number | null
          network_online: boolean | null
          outside_radius: boolean
          psw_id: string | null
          psw_name: string | null
          success: boolean
          user_agent: string | null
        }
        ComputedFields: never
        Insert: {
          accuracy_m?: number | null
          attempted_at?: string
          booking_code?: string | null
          booking_id?: string | null
          created_at?: string
          distance_m?: number | null
          error_code?: string | null
          error_message?: string | null
          id?: string
          latitude?: number | null
          longitude?: number | null
          network_online?: boolean | null
          outside_radius?: boolean
          psw_id?: string | null
          psw_name?: string | null
          success?: boolean
          user_agent?: string | null
        }
        Update: {
          accuracy_m?: number | null
          attempted_at?: string
          booking_code?: string | null
          booking_id?: string | null
          created_at?: string
          distance_m?: number | null
          error_code?: string | null
          error_message?: string | null
          id?: string
          latitude?: number | null
          longitude?: number | null
          network_online?: boolean | null
          outside_radius?: boolean
          psw_id?: string | null
          psw_name?: string | null
          success?: boolean
          user_agent?: string | null
        }
        Relationships: []
      }
      stripe_webhook_events: {
        Row: {
          error_message: string | null
          event_id: string
          event_type: string
          payload: Json | null
          processed_at: string | null
          received_at: string
          status: string
        }
        ComputedFields: never
        Insert: {
          error_message?: string | null
          event_id: string
          event_type: string
          payload?: Json | null
          processed_at?: string | null
          received_at?: string
          status?: string
        }
        Update: {
          error_message?: string | null
          event_id?: string
          event_type?: string
          payload?: Json | null
          processed_at?: string | null
          received_at?: string
          status?: string
        }
        Relationships: []
      }
      suppressed_emails: {
        Row: {
          created_at: string
          email: string
          reason: string | null
          source: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          reason?: string | null
          source?: string | null
        }
        Update: {
          created_at?: string
          email?: string
          reason?: string | null
          source?: string | null
        }
        Relationships: []
      }
      transactional_email_log: {
        Row: {
          entity_id: string | null
          error_message: string | null
          id: string
          recipient_email: string
          recipient_type: string
          sent_at: string
          status: string
          template_key: string
        }
        ComputedFields: never
        Insert: {
          entity_id?: string | null
          error_message?: string | null
          id?: string
          recipient_email: string
          recipient_type: string
          sent_at?: string
          status?: string
          template_key: string
        }
        Update: {
          entity_id?: string | null
          error_message?: string | null
          id?: string
          recipient_email?: string
          recipient_type?: string
          sent_at?: string
          status?: string
          template_key?: string
        }
        Relationships: []
      }
      unreconciled_payments: {
        Row: {
          amount: number
          created_at: string
          currency: string
          customer_email: string | null
          customer_name: string | null
          id: string
          raw_metadata: NonNullable<Json>
          reason: string
          resolution_note: string | null
          resolved_at: string | null
          resolved_booking_id: string | null
          resolved_by: string | null
          status: string
          stripe_customer_id: string | null
          stripe_event_id: string | null
          stripe_payment_intent_id: string
          stripe_payment_method_id: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          amount: number
          created_at?: string
          currency?: string
          customer_email?: string | null
          customer_name?: string | null
          id?: string
          raw_metadata?: NonNullable<Json>
          reason?: string
          resolution_note?: string | null
          resolved_at?: string | null
          resolved_booking_id?: string | null
          resolved_by?: string | null
          status?: string
          stripe_customer_id?: string | null
          stripe_event_id?: string | null
          stripe_payment_intent_id: string
          stripe_payment_method_id?: string | null
          updated_at?: string
        }
        Update: {
          amount?: number
          created_at?: string
          currency?: string
          customer_email?: string | null
          customer_name?: string | null
          id?: string
          raw_metadata?: NonNullable<Json>
          reason?: string
          resolution_note?: string | null
          resolved_at?: string | null
          resolved_booking_id?: string | null
          resolved_by?: string | null
          status?: string
          stripe_customer_id?: string | null
          stripe_event_id?: string | null
          stripe_payment_intent_id?: string
          stripe_payment_method_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "unreconciled_payments_resolved_booking_id_fkey"
            columns: ["resolved_booking_id"]
            isOneToOne: false
            referencedRelation: "bookings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "unreconciled_payments_resolved_booking_id_fkey"
            columns: ["resolved_booking_id"]
            isOneToOne: false
            referencedRelation: "psw_safe_booking_view"
            referencedColumns: ["id"]
          },
        ]
      }
      unserved_orders: {
        Row: {
          address: string | null
          admin_notes: string | null
          assigned_psw_id: string | null
          audit_log: NonNullable<Json>
          booking_code: string | null
          booking_id: string | null
          city: string | null
          client_email: string | null
          client_name: string | null
          client_phone: string | null
          created_at: string
          decline_reason: string | null
          distance_km: number | null
          full_client_payload: Json | null
          id: string
          lat: number | null
          lng: number | null
          notes: string | null
          payment_intent_id: string | null
          payment_link_token: string | null
          payment_status: string | null
          pending_expires_at: string | null
          postal_code_raw: string | null
          postal_fsa: string | null
          psw_count_found: number
          radius_checked_km: number | null
          reason: string
          requested_start_time: string | null
          resolved_action: string | null
          resolved_at: string | null
          resolved_by: string | null
          service_province: string | null
          service_type: string | null
          severity: string
          source_event_id: string | null
          source_table: string | null
          status: string
          tasks: string[] | null
        }
        ComputedFields: never
        Insert: {
          address?: string | null
          admin_notes?: string | null
          assigned_psw_id?: string | null
          audit_log?: NonNullable<Json>
          booking_code?: string | null
          booking_id?: string | null
          city?: string | null
          client_email?: string | null
          client_name?: string | null
          client_phone?: string | null
          created_at?: string
          decline_reason?: string | null
          distance_km?: number | null
          full_client_payload?: Json | null
          id?: string
          lat?: number | null
          lng?: number | null
          notes?: string | null
          payment_intent_id?: string | null
          payment_link_token?: string | null
          payment_status?: string | null
          pending_expires_at?: string | null
          postal_code_raw?: string | null
          postal_fsa?: string | null
          psw_count_found?: number
          radius_checked_km?: number | null
          reason?: string
          requested_start_time?: string | null
          resolved_action?: string | null
          resolved_at?: string | null
          resolved_by?: string | null
          service_province?: string | null
          service_type?: string | null
          severity?: string
          source_event_id?: string | null
          source_table?: string | null
          status?: string
          tasks?: string[] | null
        }
        Update: {
          address?: string | null
          admin_notes?: string | null
          assigned_psw_id?: string | null
          audit_log?: NonNullable<Json>
          booking_code?: string | null
          booking_id?: string | null
          city?: string | null
          client_email?: string | null
          client_name?: string | null
          client_phone?: string | null
          created_at?: string
          decline_reason?: string | null
          distance_km?: number | null
          full_client_payload?: Json | null
          id?: string
          lat?: number | null
          lng?: number | null
          notes?: string | null
          payment_intent_id?: string | null
          payment_link_token?: string | null
          payment_status?: string | null
          pending_expires_at?: string | null
          postal_code_raw?: string | null
          postal_fsa?: string | null
          psw_count_found?: number
          radius_checked_km?: number | null
          reason?: string
          requested_start_time?: string | null
          resolved_action?: string | null
          resolved_at?: string | null
          resolved_by?: string | null
          service_province?: string | null
          service_type?: string | null
          severity?: string
          source_event_id?: string | null
          source_table?: string | null
          status?: string
          tasks?: string[] | null
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          created_at: string | null
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string | null
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
      worker_push_tokens: {
        Row: {
          app_version: string | null
          created_at: string
          device_model: string | null
          id: string
          is_active: boolean
          last_refreshed_at: string
          last_seen_at: string
          platform: string
          revoked_at: string | null
          revoked_reason: string | null
          token: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          app_version?: string | null
          created_at?: string
          device_model?: string | null
          id?: string
          is_active?: boolean
          last_refreshed_at?: string
          last_seen_at?: string
          platform: string
          revoked_at?: string | null
          revoked_reason?: string | null
          token: string
          updated_at?: string
          user_id: string
        }
        Update: {
          app_version?: string | null
          created_at?: string
          device_model?: string | null
          id?: string
          is_active?: boolean
          last_refreshed_at?: string
          last_seen_at?: string
          platform?: string
          revoked_at?: string | null
          revoked_reason?: string | null
          token?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      wrong_day_corrections: {
        Row: {
          admin_notes: string | null
          attendance_snapshot: NonNullable<Json>
          booking_code: string | null
          booking_id: string
          care_delivered: boolean
          care_sheet_action: string | null
          care_sheet_snapshot: Json | null
          client_informed: boolean
          corrected_end_time: string | null
          corrected_scheduled_date: string | null
          corrected_start_time: string | null
          correction_case: string
          created_at: string
          earnings_affected: NonNullable<Json>
          id: string
          idempotency_key: string
          new_psw_id: string | null
          new_status: string | null
          notification_status: NonNullable<Json>
          original_end_time: string | null
          original_psw_id: string | null
          original_scheduled_date: string | null
          original_start_time: string | null
          original_status: string | null
          performed_by: string | null
          performed_by_uid: string | null
          reason: string
        }
        ComputedFields: never
        Insert: {
          admin_notes?: string | null
          attendance_snapshot?: NonNullable<Json>
          booking_code?: string | null
          booking_id: string
          care_delivered?: boolean
          care_sheet_action?: string | null
          care_sheet_snapshot?: Json | null
          client_informed?: boolean
          corrected_end_time?: string | null
          corrected_scheduled_date?: string | null
          corrected_start_time?: string | null
          correction_case: string
          created_at?: string
          earnings_affected?: NonNullable<Json>
          id?: string
          idempotency_key: string
          new_psw_id?: string | null
          new_status?: string | null
          notification_status?: NonNullable<Json>
          original_end_time?: string | null
          original_psw_id?: string | null
          original_scheduled_date?: string | null
          original_start_time?: string | null
          original_status?: string | null
          performed_by?: string | null
          performed_by_uid?: string | null
          reason: string
        }
        Update: {
          admin_notes?: string | null
          attendance_snapshot?: NonNullable<Json>
          booking_code?: string | null
          booking_id?: string
          care_delivered?: boolean
          care_sheet_action?: string | null
          care_sheet_snapshot?: Json | null
          client_informed?: boolean
          corrected_end_time?: string | null
          corrected_scheduled_date?: string | null
          corrected_start_time?: string | null
          correction_case?: string
          created_at?: string
          earnings_affected?: NonNullable<Json>
          id?: string
          idempotency_key?: string
          new_psw_id?: string | null
          new_status?: string | null
          notification_status?: NonNullable<Json>
          original_end_time?: string | null
          original_psw_id?: string | null
          original_scheduled_date?: string | null
          original_start_time?: string | null
          original_status?: string | null
          performed_by?: string | null
          performed_by_uid?: string | null
          reason?: string
        }
        Relationships: [
          {
            foreignKeyName: "wrong_day_corrections_booking_id_fkey"
            columns: ["booking_id"]
            isOneToOne: false
            referencedRelation: "bookings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "wrong_day_corrections_booking_id_fkey"
            columns: ["booking_id"]
            isOneToOne: false
            referencedRelation: "psw_safe_booking_view"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      pricing_settings_public: {
        Row: {
          client_hourly_rate: number | null
          created_at: string | null
          id: string | null
          is_active: boolean | null
          surcharge_flat: number | null
          task_name: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          client_hourly_rate?: number | null
          created_at?: string | null
          id?: string | null
          is_active?: boolean | null
          surcharge_flat?: number | null
          task_name?: string | null
          updated_at?: string | null
        }
        Update: {
          client_hourly_rate?: number | null
          created_at?: string | null
          id?: string | null
          is_active?: boolean | null
          surcharge_flat?: number | null
          task_name?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      profiles: {
        Row: {
          created_at: string | null
          default_address: string | null
          default_postal_code: string | null
          email: string | null
          first_name: string | null
          full_name: string | null
          id: string | null
          phone: string | null
          updated_at: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          default_address?: string | null
          default_postal_code?: string | null
          email?: string | null
          first_name?: string | null
          full_name?: string | null
          id?: string | null
          phone?: string | null
          updated_at?: string | null
          user_id?: string | null
        }
        Update: {
          created_at?: string | null
          default_address?: string | null
          default_postal_code?: string | null
          email?: string | null
          first_name?: string | null
          full_name?: string | null
          id?: string | null
          phone?: string | null
          updated_at?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      psw_public_directory: {
        Row: {
          certifications: string | null
          first_name: string | null
          gender: string | null
          gov_id_status: string | null
          home_city: string | null
          hscpoa_number: string | null
          id: string | null
          languages: string[] | null
          last_name: string | null
          profile_photo_url: string | null
          psw_cert_status: string | null
          vetting_status: string | null
          years_experience: string | null
        }
        ComputedFields: never
        Insert: {
          certifications?: never
          first_name?: string | null
          gender?: never
          gov_id_status?: never
          home_city?: string | null
          hscpoa_number?: never
          id?: never
          languages?: string[] | null
          last_name?: never
          profile_photo_url?: never
          psw_cert_status?: never
          vetting_status?: never
          years_experience?: never
        }
        Update: {
          certifications?: never
          first_name?: string | null
          gender?: never
          gov_id_status?: never
          home_city?: string | null
          hscpoa_number?: never
          id?: never
          languages?: string[] | null
          last_name?: never
          profile_photo_url?: never
          psw_cert_status?: never
          vetting_status?: never
          years_experience?: never
        }
        Relationships: []
      }
      psw_safe_booking_view: {
        Row: {
          appointment_time: string | null
          booking_code: string | null
          buzzer_code: string | null
          cancellation_reason: string | null
          cancelled_at: string | null
          care_conditions: string[] | null
          care_conditions_other: string | null
          care_sheet: Json | null
          care_sheet_flag_reason: string[] | null
          care_sheet_flagged: boolean | null
          care_sheet_last_saved_at: string | null
          care_sheet_psw_name: string | null
          care_sheet_status: string | null
          care_sheet_submitted_at: string | null
          check_in_lat: number | null
          check_in_lng: number | null
          checked_in_at: string | null
          claimed_at: string | null
          client_address: string | null
          client_first_name: string | null
          client_name: string | null
          client_postal_code: string | null
          created_at: string | null
          dropoff_address: string | null
          dropoff_postal_code: string | null
          end_time: string | null
          entry_point: string | null
          facility_name: string | null
          facility_unit: string | null
          final_billable_hours: number | null
          flagged_for_overtime: boolean | null
          geocode_source: string | null
          hours: number | null
          id: string | null
          is_asap: boolean | null
          is_recurring: boolean | null
          is_round_trip: boolean | null
          is_test_data: boolean | null
          is_transport_booking: boolean | null
          manual_check_in: boolean | null
          manual_check_out: boolean | null
          manual_override_reason: string | null
          overtime_minutes: number | null
          parent_schedule_id: string | null
          patient_address: string | null
          patient_first_name: string | null
          patient_last_name: string | null
          patient_name: string | null
          patient_postal_code: string | null
          patient_relationship: string | null
          payment_status: string | null
          pickup_address: string | null
          pickup_instructions: string | null
          pickup_postal_code: string | null
          preferred_gender: string | null
          preferred_languages: string[] | null
          psw_assigned: string | null
          psw_cancel_reason: string | null
          psw_cancelled_at: string | null
          psw_first_name: string | null
          psw_license_plate: string | null
          psw_pay_rate: number | null
          psw_photo_url: string | null
          psw_vehicle_photo_url: string | null
          scheduled_date: string | null
          service_latitude: number | null
          service_longitude: number | null
          service_type: string[] | null
          signed_out_at: string | null
          special_notes: string | null
          start_time: string | null
          status: string | null
          stripe_payment_intent_id: string | null
          suggested_billable_hours: number | null
          test_target_psw_id: string | null
          unit_number: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Relationships: [
          {
            foreignKeyName: "bookings_parent_schedule_id_fkey"
            columns: ["parent_schedule_id"]
            isOneToOne: false
            referencedRelation: "recurring_schedules"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bookings_test_target_psw_id_fkey"
            columns: ["test_target_psw_id"]
            isOneToOne: false
            referencedRelation: "psw_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bookings_test_target_psw_id_fkey"
            columns: ["test_target_psw_id"]
            isOneToOne: false
            referencedRelation: "v_psw_coverage_map"
            referencedColumns: ["id"]
          },
        ]
      }
      v_psw_coverage_map: {
        Row: {
          coverage_radius_km: number | null
          first_name: string | null
          home_city: string | null
          home_postal_code: string | null
          id: string | null
          last_name: string | null
        }
        ComputedFields: never
        Insert: {
          coverage_radius_km?: number | null
          first_name?: string | null
          home_city?: string | null
          home_postal_code?: string | null
          id?: string | null
          last_name?: string | null
        }
        Update: {
          coverage_radius_km?: number | null
          first_name?: string | null
          home_city?: string | null
          home_postal_code?: string | null
          id?: string | null
          last_name?: string | null
        }
        Relationships: []
      }
    }
    Functions: {
      _dispatch_location_internal: {
        Args: { p_psw_id: string }
        Returns: {
          age_hours: number
          is_fresh: boolean
          lat: number
          lng: number
          source: string
        }[]
      }
      _eligible_booking_ids_internal: {
        Args: { p_psw_id: string; p_radius_km?: number }
        Returns: {
          booking_code: string
          booking_id: string
          distance_km: number
          radius_km: number
        }[]
      }
      _invoke_edge_function: {
        Args: { p_body: Json; p_function_name: string }
        Returns: undefined
      }
      active_service_radius_km: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
      admin_add_earning_adjustment: {
        Args: { p_amount_cents: number; p_entry_id: string; p_reason: string }
        Returns: Json
      }
      admin_apply_shift_correction: {
        Args: {
          p_adjusted_in: string
          p_adjusted_out: string
          p_billable_hours?: number
          p_booking_id: string
          p_confirm_followup?: boolean
          p_reason: string
        }
        Returns: Json
      }
      admin_approve_booked_hours: {
        Args: { p_entry_id: string; p_note?: string }
        Returns: undefined
      }
      admin_approve_payout: {
        Args: { p_request_id: string }
        Returns: undefined
      }
      admin_approve_psw_update: {
        Args: { p_note?: string; p_update_id: string }
        Returns: undefined
      }
      admin_archive_psw: {
        Args: { p_psw_id: string; p_reason?: string }
        Returns: undefined
      }
      admin_assignable_workers: {
        Args: { p_booking_id: string }
        Returns: {
          email: string
          first_name: string
          home_city: string
          home_lat: number
          home_lng: number
          last_name: string
          phone: string
          provider_type: string
          province: string
          psw_id: string
        }[]
      }
      admin_ban_psw: {
        Args: { p_psw_id: string; p_reason?: string }
        Returns: undefined
      }
      admin_broadcast_health: {
        Args: { p_limit?: number }
        Returns: {
          booking_code: string
          channels: string[]
          dispatched_at: string
          push_attempted: number
          push_failed: number
          push_succeeded: number
          targeted_count: number
        }[]
      }
      admin_care_report_resend_queue: {
        Args: { p_since?: string }
        Returns: {
          booking_code: string
          booking_id: string
          care_sheet: Json
          care_sheet_submitted_at: string
          client_email: string
          client_name: string
          decided_at: string
          decided_by: string
          decision: string
          decision_note: string
          delivery_attempts: number
          delivery_error: string
          delivery_status: string
          order_status: string
          psw_first_name: string
          scheduled_date: string
        }[]
      }
      admin_clear_payout: { Args: { p_request_id: string }; Returns: undefined }
      admin_correct_manual_payout: {
        Args: {
          p_corrected_amount: number
          p_correction_type: string
          p_external_action_required?: boolean
          p_payout_id: string
          p_reason: string
        }
        Returns: Json
      }
      admin_correct_wrong_day_attendance: {
        Args: {
          p_admin_notes?: string
          p_assignment?: string
          p_booking_id: string
          p_care_delivered?: boolean
          p_case: string
          p_client_informed?: boolean
          p_idempotency_key: string
          p_new_date?: string
          p_new_end?: string
          p_new_psw_id?: string
          p_new_start?: string
          p_reason: string
        }
        Returns: Json
      }
      admin_dismiss_unreconciled_payment: {
        Args: { p_note?: string; p_status: string; p_unreconciled_id: string }
        Returns: undefined
      }
      admin_dispatch_candidates: {
        Args: { p_booking_id: string }
        Returns: {
          distance_km: number
          exclusion_reason: string
          first_name: string
          is_eligible: boolean
          last_name: string
          latitude: number
          location_age_hours: number
          location_is_fresh: boolean
          location_source: string
          longitude: number
          psw_id: string
          psw_number: string
          radius_km: number
        }[]
      }
      admin_earning_review_queue: {
        Args: Record<PropertyKey, never>
        Returns: {
          adjustments_cents: number
          age_days: number
          booking_code: string
          booking_id: string
          care_sheet_status: string
          earning_status: string
          entry_id: string
          final_cents: number
          gross_cents: number
          incident: boolean
          legacy_status: string
          location_verified: string
          paid_cents: number
          provider_name: string
          provider_type: string
          province: string
          psw_id: string
          rate_cents: number
          recorded_minutes: number
          scheduled_minutes: number
          service: string
          service_date: string
          submitted_at: string
          wrong_day_review: boolean
        }[]
      }
      admin_finalize_paid_booking_from_stripe: {
        Args: {
          p_amount_paid?: number
          p_booking_id: string
          p_currency?: string
          p_payment_intent_id: string
          p_stripe_charge_id?: string
          p_stripe_customer_id?: string
          p_stripe_event_id?: string
          p_stripe_payment_method_id?: string
        }
        Returns: Json
      }
      admin_geocode_review_queue: {
        Args: Record<PropertyKey, never>
        Returns: {
          booking_code: string
          booking_id: string
          geocode_source: string
          geocode_status: string
          patient_address: string
          patient_postal_code: string
          reason: string
          scheduled_date: string
          service_latitude: number
          service_longitude: number
          start_time: string
        }[]
      }
      admin_list_booking_groups: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      admin_log_unserved_action: {
        Args: {
          p_action: string
          p_id: string
          p_new_status?: string
          p_note?: string
          p_resolve?: boolean
        }
        Returns: undefined
      }
      admin_manual_payout_reconciliation: {
        Args: Record<PropertyKey, never>
        Returns: {
          amount: number
          detail: string
          issue_type: string
          reference: string
          severity: string
        }[]
      }
      admin_mark_billing_handled: {
        Args: { p_entry_id: string }
        Returns: undefined
      }
      admin_mark_billing_handled_v2: {
        Args: { p_booking_id: string; p_note?: string }
        Returns: undefined
      }
      admin_mark_billing_no_charge: {
        Args: { p_booking_id: string; p_note?: string }
        Returns: undefined
      }
      admin_merge_clients: {
        Args: {
          p_alias_email: string
          p_canonical_email: string
          p_canonical_name?: string
          p_canonical_phone?: string
          p_note?: string
        }
        Returns: Json
      }
      admin_notification_channel_gaps: {
        Args: Record<PropertyKey, never>
        Returns: {
          active_devices: number
          first_name: string
          last_seen_at: string
          psw_number: string
          recipient_masked: string
        }[]
      }
      admin_notification_dashboard: {
        Args: { p_limit?: number }
        Returns: {
          app_version: string
          booking_code: string
          channel: string
          created_at: string
          delivery_status: string
          event_type: string
          failure_category: string
          opened_at: string
          platform: string
          recipient_masked: string
          retry_count: number
          sent_at: string
          still_actionable: boolean
        }[]
      }
      admin_override_shift_times: {
        Args: {
          p_booking_id: string
          p_new_checked_in_at?: string
          p_new_signed_out_at?: string
          p_reason?: string
        }
        Returns: undefined
      }
      admin_payment_reconciliation: {
        Args: { p_days?: number; p_limit?: number; p_only_mismatches?: boolean }
        Returns: {
          booking_code: string
          booking_id: string
          booking_status: string
          booking_total: number
          client_name: string
          internal_payment_status: string
          invoice_total: number
          mismatch_reason: string
          payment_intent_id: string
          receipt_status: string
          reconciliation_result: string
          refund_status: string
          refunded_amount: number
          scheduled_date: string
          service_type: string
          snapshot_total: number
          tax_amount: number
          webhook_event_count: number
        }[]
      }
      admin_payout_ready: { Args: { p_request_id: string }; Returns: undefined }
      admin_province_review_queue: {
        Args: Record<PropertyKey, never>
        Returns: {
          created_at: string
          detected_province: string | null
          id: string
          notes: string | null
          reason: string
          record_id: string
          record_label: string | null
          record_table: string
          resolved_at: string | null
          resolved_by: string | null
          resolved_province: string | null
          status: string
          suggested_province: string | null
          updated_at: string
        }[]
        SetofOptions: {
          from: "*"
          to: "province_review_queue"
          isOneToOne: false
          isSetofReturn: true
        }
      }
      admin_psw_readiness_summary: {
        Args: Record<PropertyKey, never>
        Returns: {
          psw_count: number
          reason: string
        }[]
      }
      admin_record_adjustment_charge: {
        Args: {
          p_adjustment_invoice_id?: string
          p_amount: number
          p_booking_id: string
          p_failure_reason?: string
          p_payment_intent_id: string
          p_stripe_status: string
        }
        Returns: undefined
      }
      admin_record_adjustment_invoice_sent: {
        Args: {
          p_adjustment_invoice_id: string
          p_amount: number
          p_booking_id: string
        }
        Returns: undefined
      }
      admin_record_adjustment_refund: {
        Args: {
          p_amount: number
          p_booking_id: string
          p_failure_reason?: string
          p_stripe_refund_id: string
        }
        Returns: undefined
      }
      admin_record_external_payout: {
        Args: {
          p_amount: number
          p_method: Database["public"]["Enums"]["payout_method"]
          p_note?: string
          p_paid_at: string
          p_payee_name: string
          p_reference?: string
        }
        Returns: string
      }
      admin_record_manual_payout: {
        Args: {
          p_allow_surplus?: boolean
          p_amount: number
          p_entry_amounts?: number[]
          p_entry_ids: string[]
          p_method: Database["public"]["Enums"]["payout_method"]
          p_note?: string
          p_paid_at: string
          p_psw_id: string
          p_reference?: string
        }
        Returns: Json
      }
      admin_record_provider_registration_evidence: {
        Args: {
          p_authorization_id: string
          p_evidence_reference: string
          p_expires_at: string
          p_permit_number: string
          p_reason: string
          p_registration_body: string
          p_registration_number: string
        }
        Returns: {
          created_at: string
          evidence_checked_at: string | null
          evidence_checked_by: string | null
          evidence_reference: string | null
          expires_at: string | null
          id: string
          job_eligible: boolean
          notes: string | null
          permit_number: string | null
          provider_type: string
          province: string
          psw_profile_id: string
          registration_body: string | null
          registration_number: string | null
          restrictions: string | null
          updated_at: string
          verification_status: string
          verified_at: string | null
          verified_by: string | null
        }
        SetofOptions: {
          from: "*"
          to: "provider_provincial_authorizations"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      admin_reject_payout: {
        Args: { p_notes: string; p_request_id: string }
        Returns: undefined
      }
      admin_reject_psw_update: {
        Args: { p_note?: string; p_update_id: string }
        Returns: undefined
      }
      admin_resolve_account_deletion: {
        Args: { p_action: string; p_reason?: string; p_request_id: string }
        Returns: Json
      }
      admin_resolve_unreconciled_payment: {
        Args: {
          p_booking_id: string
          p_note?: string
          p_unreconciled_id: string
        }
        Returns: undefined
      }
      admin_restore_psw: { Args: { p_psw_id: string }; Returns: undefined }
      admin_revoke_public_display_consent: {
        Args: { p_psw_id: string; p_reason: string }
        Returns: undefined
      }
      admin_set_billable_hours: {
        Args: {
          p_billable_hours: number
          p_booking_id: string
          p_note?: string
        }
        Returns: Json
      }
      admin_set_cancellation_refund_decision: {
        Args: {
          p_booking_id: string
          p_decision: Database["public"]["Enums"]["cancellation_refund_decision_enum"]
          p_note?: string
        }
        Returns: undefined
      }
      admin_set_care_report_resend_decision: {
        Args: {
          p_booking_id: string
          p_do_not_resend: boolean
          p_note?: string
        }
        Returns: Json
      }
      admin_set_earning_status: {
        Args: {
          p_entry_id: string
          p_note?: string
          p_status: Database["public"]["Enums"]["provider_earning_status"]
        }
        Returns: Json
      }
      admin_set_payable_hours: {
        Args: { p_entry_id: string; p_note?: string; p_override_hours: number }
        Returns: undefined
      }
      admin_set_provider_earning_rate: {
        Args: {
          p_provider_type: string
          p_province: string
          p_rate_cents: number
          p_reason: string
        }
        Returns: {
          created_at: string
          currency: string
          id: string
          is_active: boolean
          notes: string | null
          provider_type: string
          province: string
          rate_cents: number | null
          rule_version: string
          updated_at: string
        }
        SetofOptions: {
          from: "*"
          to: "provider_earning_rates"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      admin_set_province_activation: {
        Args: {
          p_bookings: boolean
          p_code: string
          p_launch_status: string
          p_payments: boolean
          p_reason: string
          p_recruitment: boolean
        }
        Returns: {
          agreement_version: string
          bookings_enabled: boolean
          cities: string[]
          code: string
          created_at: string
          currency: string
          is_active: boolean
          launch_status: string
          name: string
          payments_enabled: boolean
          policy_version: string
          pricing_regions: string[]
          privacy_policy_version: string
          provider_term_long: string
          provider_term_short: string
          provider_type: string
          provider_types: string[]
          recruitment_enabled: boolean
          registration_label: string | null
          registration_required: boolean
          required_documents: string[]
          support_email: string | null
          support_phone: string | null
          tax_config: NonNullable<Json>
          timezone: string
          travel_zones: NonNullable<Json>
          updated_at: string
        }
        SetofOptions: {
          from: "*"
          to: "provinces"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      admin_set_provincial_authorization: {
        Args: {
          p_expires_at: string
          p_job_eligible: boolean
          p_provider_type: string
          p_province: string
          p_psw_profile_id: string
          p_reason: string
          p_registration_number: string
          p_restrictions: string
          p_verification_status: string
        }
        Returns: {
          created_at: string
          evidence_checked_at: string | null
          evidence_checked_by: string | null
          evidence_reference: string | null
          expires_at: string | null
          id: string
          job_eligible: boolean
          notes: string | null
          permit_number: string | null
          provider_type: string
          province: string
          psw_profile_id: string
          registration_body: string | null
          registration_number: string | null
          restrictions: string | null
          updated_at: string
          verification_status: string
          verified_at: string | null
          verified_by: string | null
        }
        SetofOptions: {
          from: "*"
          to: "provider_provincial_authorizations"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      admin_set_psw_pay_rate: {
        Args: { p_booking_id: string; p_new_rate: number; p_reason: string }
        Returns: Json
      }
      admin_set_public_summary: {
        Args: { p_psw_id: string; p_summary: string }
        Returns: undefined
      }
      admin_set_refund_needed: {
        Args: { p_booking_id: string; p_needed: boolean; p_note?: string }
        Returns: Json
      }
      admin_set_verification_status: {
        Args: { p_booking_id: string; p_reason?: string; p_status: string }
        Returns: undefined
      }
      admin_unban_psw: { Args: { p_psw_id: string }; Returns: undefined }
      admin_void_manual_payout: {
        Args: { p_payout_id: string; p_reason: string }
        Returns: undefined
      }
      alert_admins_on_stale_incomplete_payments: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
      auto_expire_vsc_psws: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
      automatic_provider_payouts_enabled: {
        Args: Record<PropertyKey, never>
        Returns: boolean
      }
      booked_hours_compat: { Args: { p_hours: number }; Returns: number }
      booking_payment_cleared: {
        Args: { p_payment_status: string; p_stripe_payment_intent_id: string }
        Returns: boolean
      }
      booking_requires_vehicle: {
        Args: { p_is_transport: boolean; p_service_type: string[] }
        Returns: boolean
      }
      can_activate_province: {
        Args: Record<PropertyKey, never>
        Returns: boolean
      }
      can_view_psw_dispatch: { Args: { p_psw_id: string }; Returns: boolean }
      cancel_pending_notifications_for_booking: {
        Args: {
          _booking_id: string
          _reason?: string
          _template_keys?: string[]
        }
        Returns: number
      }
      check_in_to_shift: {
        Args: {
          p_accuracy_m?: number
          p_booking_id: string
          p_distance_m?: number
          p_gps_failure_reason?: string
          p_lat?: number
          p_lng?: number
          p_outside_radius?: boolean
        }
        Returns: Json
      }
      claim_booking: {
        Args: {
          p_booking_id: string
          p_correlation_id?: string
          p_psw_id: string
          p_psw_license_plate?: string
          p_psw_name: string
          p_psw_photo_url?: string
          p_psw_vehicle_photo_url?: string
        }
        Returns: Json
      }
      cleanup_push_delivery_logs: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
      client_cancel_booking: { Args: { p_booking_id: string }; Returns: Json }
      client_push_tokens_for_booking: {
        Args: { _booking_id: string }
        Returns: {
          email: string
          platform: string
          token: string
        }[]
      }
      complete_shift_signout:
        | {
            Args: {
              _booking_id: string
              _care_sheet: Json
              _care_sheet_flag_reason: Json
              _care_sheet_flagged: boolean
              _flagged_for_overtime: boolean
              _overtime_minutes: number
              _sign_out_accuracy_m: number
              _sign_out_distance_m: number
              _sign_out_lat: number
              _sign_out_lng: number
              _sign_out_outside_radius: boolean
            }
            Returns: Json
          }
        | {
            Args: {
              _booking_id: string
              _care_sheet: Json
              _care_sheet_flag_reason?: Json
              _care_sheet_flagged?: boolean
              _sign_out_accuracy_m?: number
              _sign_out_distance_m?: number
              _sign_out_lat?: number
              _sign_out_lng?: number
              _sign_out_outside_radius?: boolean
            }
            Returns: Json
          }
      consume_rate_limit: {
        Args: {
          _bucket: string
          _limit: number
          _subject: string
          _window_seconds: number
        }
        Returns: boolean
      }
      count_available_jobs_for_psw: {
        Args: { p_psw_id: string; p_radius_km?: number }
        Returns: number
      }
      count_nearby_psws: {
        Args: { p_lat: number; p_lng: number; p_radius_km?: number }
        Returns: number
      }
      create_payout_request: { Args: { p_psw_id: string }; Returns: Json }
      create_recovery_booking_from_pi: {
        Args: {
          p_amount: number
          p_client_email: string
          p_client_name?: string
          p_client_phone?: string
          p_payment_intent_id: string
          p_payment_status?: string
          p_service_date?: string
          p_service_time?: string
          p_service_type?: string
          p_source?: string
          p_status?: string
        }
        Returns: string
      }
      current_psw_profile_id: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      daily_vsc_check: { Args: Record<PropertyKey, never>; Returns: Json }
      deactivate_client_push_token: {
        Args: { _token: string }
        Returns: undefined
      }
      deactivate_invalid_push_tokens: {
        Args: { _reason?: string; _tokens: string[] }
        Returns: number
      }
      deactivate_worker_push_token: {
        Args: { _reason?: string; _token: string }
        Returns: Json
      }
      delete_psw_cascade: { Args: { p_psw_id: string }; Returns: undefined }
      dispatch_location_max_age_hours: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
      eligible_psws_for_booking: {
        Args: { p_booking_id: string; p_radius_km?: number }
        Returns: {
          distance_km: number
          email: string
          first_name: string
          psw_id: string
          radius_km: number
        }[]
      }
      expiring_provincial_registrations: {
        Args: { p_days?: number }
        Returns: {
          days_left: number
          email: string
          first_name: string
          province: string
          psw_id: string
          registration_expiry: string
        }[]
      }
      finalize_paid_group_from_stripe: {
        Args: {
          p_currency?: string
          p_group_id: string
          p_payment_intent_id: string
          p_stripe_charge_id?: string
          p_stripe_customer_id?: string
          p_stripe_event_id?: string
          p_stripe_payment_method_id?: string
        }
        Returns: Json
      }
      find_canonical_client: {
        Args: { p_email: string; p_phone: string }
        Returns: {
          client_email: string
          client_name: string
          client_phone: string
          match_source: string
        }[]
      }
      format_booking_code: { Args: { n: number }; Returns: string }
      format_psw_number: { Args: { n: number }; Returns: string }
      generate_invoice_number: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      geo_distance_m: {
        Args: { lat1: number; lat2: number; lng1: number; lng2: number }
        Returns: number
      }
      get_city_coverage_public: {
        Args: { p_lat: number; p_lng: number; p_radius_km?: number }
        Returns: {
          has_coverage: boolean
          languages: string[]
        }[]
      }
      get_coverage_inventory_public: {
        Args: { p_lat: number; p_lng: number; p_radius_km?: number }
        Returns: {
          has_coverage: boolean
          languages: string[]
        }[]
      }
      get_expiring_vsc_psws: {
        Args: Record<PropertyKey, never>
        Returns: {
          days_until_expiry: number
          email: string
          first_name: string
          id: string
          last_name: string
          police_check_date: string
        }[]
      }
      get_my_assigned_pay_rates: {
        Args: Record<PropertyKey, never>
        Returns: {
          booking_id: string
          psw_pay_rate: number
        }[]
      }
      get_nearby_psws: {
        Args: { p_lat: number; p_lng: number; p_radius_km?: number }
        Returns: {
          first_name: string
          gender: string
          home_city: string
          home_lat: number
          home_lng: number
          id: string
          languages: string[]
          last_name: string
          profile_photo_url: string
          years_experience: string
        }[]
      }
      get_nearby_psws_public: {
        Args: { p_lat: number; p_lng: number; p_radius_km?: number }
        Returns: {
          distance_km: number
          first_name: string
          gender: string
          home_city: string
          languages: string[]
          last_initial: string
          profile_photo_url: string
          years_experience: string
        }[]
      }
      get_psw_banking_for_cpa: {
        Args: { p_psw_id: string }
        Returns: {
          account_number: string
          institution_number: string
          transit_number: string
        }[]
      }
      get_psw_entry_payment_status: {
        Args: { p_psw_id: string }
        Returns: {
          entry_id: string
          hourly_rate: number
          hours_worked: number
          paid_amount: number
          remaining_amount: number
          requires_admin_review: boolean
          scheduled_date: string
          status: string
          task_name: string
          total_owed: number
        }[]
      }
      get_psw_payout_summary: {
        Args: { p_psw_id: string }
        Returns: {
          last_payout_at: string
          outstanding_balance: number
          payout_count: number
          total_earned: number
          total_paid: number
        }[]
      }
      get_public_psws_by_city: {
        Args: { p_city: string }
        Returns: {
          first_name: string
          languages: string[]
          last_initial: string
          profile_photo_url: string
          public_summary: string
          service_city: string
        }[]
      }
      get_unserved_order_by_token: {
        Args: { _token: string }
        Returns: {
          address: string | null
          admin_notes: string | null
          assigned_psw_id: string | null
          audit_log: NonNullable<Json>
          booking_code: string | null
          booking_id: string | null
          city: string | null
          client_email: string | null
          client_name: string | null
          client_phone: string | null
          created_at: string
          decline_reason: string | null
          distance_km: number | null
          full_client_payload: Json | null
          id: string
          lat: number | null
          lng: number | null
          notes: string | null
          payment_intent_id: string | null
          payment_link_token: string | null
          payment_status: string | null
          pending_expires_at: string | null
          postal_code_raw: string | null
          postal_fsa: string | null
          psw_count_found: number
          radius_checked_km: number | null
          reason: string
          requested_start_time: string | null
          resolved_action: string | null
          resolved_at: string | null
          resolved_by: string | null
          service_province: string | null
          service_type: string | null
          severity: string
          source_event_id: string | null
          source_table: string | null
          status: string
          tasks: string[] | null
        }[]
        SetofOptions: {
          from: "*"
          to: "unserved_orders"
          isOneToOne: false
          isSetofReturn: true
        }
      }
      get_vsc_status: { Args: { p_police_check_date: string }; Returns: string }
      has_pending_account_deletion: {
        Args: { _email: string }
        Returns: boolean
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      is_admin: { Args: Record<PropertyKey, never>; Returns: boolean }
      is_approved_psw: { Args: Record<PropertyKey, never>; Returns: boolean }
      is_own_psw_folder: { Args: { _path: string }; Returns: boolean }
      is_qa_allowed_recipient: { Args: { p_email: string }; Returns: boolean }
      is_qa_psw: { Args: Record<PropertyKey, never>; Returns: boolean }
      is_valid_earning_transition: {
        Args: {
          p_new: Database["public"]["Enums"]["provider_earning_status"]
          p_old: Database["public"]["Enums"]["provider_earning_status"]
        }
        Returns: boolean
      }
      log_claim_attempt: {
        Args: {
          _booking_code: string
          _booking_id: string
          _client_info: Json
          _correlation_id: string
          _outcome: string
          _psw_email: string
          _psw_id: string
          _reason: string
        }
        Returns: undefined
      }
      log_email_send: {
        Args: {
          _body: string
          _error_message?: string
          _recipient_email: string
          _status: string
          _subject: string
          _template_id?: string
          _template_name?: string
        }
        Returns: string
      }
      mask_email: { Args: { _email: string }; Returns: string }
      mask_service_address: {
        Args: { p_address: string; p_postal: string }
        Returns: string
      }
      my_dispatch_readiness: {
        Args: Record<PropertyKey, never>
        Returns: {
          coverage_radius_km: number
          has_home_coords: boolean
          lifecycle_status: string
          police_check_date: string
          psw_id: string
          ready: boolean
          reasons: string[]
          vetting_status: string
          vsc_status: string
        }[]
      }
      nextval_psw_number: { Args: Record<PropertyKey, never>; Returns: number }
      normalize_email: { Args: { p: string }; Returns: string }
      normalize_name: { Args: { p: string }; Returns: string }
      normalize_phone: { Args: { p: string }; Returns: string }
      payroll_entry_is_paid: {
        Args: {
          e: Omit<
            Database["public"]["Tables"]["payroll_entries"]["Row"],
            Database["public"]["Tables"]["payroll_entries"]["ComputedFields"]
          >
        }
        Returns: boolean
      }
      phase8_earnings_selftest: {
        Args: Record<PropertyKey, never>
        Returns: {
          detail: string
          passed: boolean
          test_name: string
        }[]
      }
      phase9_earnings_classified: {
        Args: Record<PropertyKey, never>
        Returns: {
          approved_rate: number
          cls: string
          compensation_snapshot: Json
          expected_cents: number
          gross_cents: number
          hourly_rate: number
          id: string
          minutes: number
          provider_type: string
          province: string
          rate_cents: number
          total_owed: number
        }[]
      }
      phase9_earnings_reconciliation: {
        Args: { p_apply?: boolean }
        Returns: {
          action: string
          classification: string
          entry_count: number
          entry_ids: string[]
        }[]
      }
      phase9_earnings_selftest: {
        Args: Record<PropertyKey, never>
        Returns: {
          detail: string
          passed: boolean
          test_name: string
        }[]
      }
      postal_fsa: { Args: { p_postal: string }; Returns: string }
      provider_rate_cents: {
        Args: { p_provider_type: string; p_province: string }
        Returns: number
      }
      province_activation_ready: {
        Args: { p_province_code: string }
        Returns: boolean
      }
      province_from_postal: { Args: { p_postal: string }; Returns: string }
      province_launch_ready: { Args: { p_code: string }; Returns: boolean }
      province_local_today: { Args: { p_province: string }; Returns: string }
      province_readiness_evidence: {
        Args: { p_code: string }
        Returns: {
          auto_ok: boolean
          detail: string
          item_key: string
        }[]
      }
      psw_available_jobs: {
        Args: { p_psw_id: string; p_radius_km?: number }
        Returns: {
          booking_code: string
          care_conditions: string[]
          care_conditions_other: string
          client_name: string
          created_at: string
          distance_km: number
          end_time: string
          id: string
          is_asap: boolean
          is_recurring: boolean
          is_transport_booking: boolean
          patient_address: string
          patient_postal_code: string
          payment_status: string
          pickup_postal_code: string
          preferred_gender: string
          preferred_languages: string[]
          psw_assigned: string
          psw_pay_rate: number
          radius_km: number
          scheduled_date: string
          service_latitude: number
          service_longitude: number
          service_type: string[]
          special_notes: string
          start_time: string
          status: string
          stripe_payment_intent_id: string
        }[]
      }
      psw_coverage_eligible_row: {
        Args: {
          p: Omit<
            Database["public"]["Tables"]["psw_profiles"]["Row"],
            Database["public"]["Tables"]["psw_profiles"]["ComputedFields"]
          >
        }
        Returns: boolean
      }
      psw_dispatch_location: {
        Args: { p_psw_id: string }
        Returns: {
          age_hours: number
          is_fresh: boolean
          lat: number
          lng: number
          source: string
        }[]
      }
      psw_dispatch_readiness: {
        Args: { p_psw_id: string }
        Returns: {
          coverage_radius_km: number
          has_home_coords: boolean
          lifecycle_status: string
          police_check_date: string
          psw_id: string
          ready: boolean
          reasons: string[]
          vetting_status: string
          vsc_status: string
        }[]
      }
      psw_earnings_statement: {
        Args: { p_from: string; p_to: string }
        Returns: {
          adjustment_note: string
          adjustments_cents: number
          booking_code: string
          earning_status: string
          entry_id: string
          final_cents: number
          gross_cents: number
          hours: number
          paid_at: string
          payment_method: string
          payment_reference: string
          rate_cents: number
          service: string
          service_date: string
        }[]
      }
      psw_eligible_booking_ids: {
        Args: { p_psw_id: string; p_radius_km?: number }
        Returns: {
          booking_code: string
          booking_id: string
          distance_km: number
          radius_km: number
        }[]
      }
      psw_mark_on_my_way: { Args: { p_booking_id: string }; Returns: Json }
      psw_pay_cents: {
        Args: { p_minutes: number; p_rate: number }
        Returns: number
      }
      psw_pay_estimates: {
        Args: { p_psw_id?: string }
        Returns: {
          booked_minutes: number
          booking_id: string
          psw_pay_cents: number
          psw_pay_rate: number
        }[]
      }
      psw_public_display_eligible: {
        Args: {
          p_archived_at: string
          p_banned_at: string
          p_consent: boolean
          p_is_test: boolean
          p_lifecycle: string
          p_police_check_date: string
          p_police_expired: boolean
          p_revoked_at: string
          p_vetting: string
        }
        Returns: boolean
      }
      psw_save_care_sheet: {
        Args: {
          _booking_id: string
          _care_sheet: Json
          _flag_reason?: Json
          _flagged?: boolean
          _psw_name?: string
          _submit?: boolean
        }
        Returns: boolean
      }
      psw_unassign_booking: {
        Args: { p_booking_id: string; p_reason?: string }
        Returns: Json
      }
      psw_unclaim_shift: {
        Args: { _booking_id: string; _reason?: string }
        Returns: boolean
      }
      psw_update_own_address: {
        Args: {
          p_city: string
          p_lat: number
          p_lng: number
          p_postal_code: string
          p_province: string
          p_street_address: string
          p_unit: string
        }
        Returns: Json
      }
      record_psw_location: {
        Args: {
          p_accuracy_m?: number
          p_is_mocked?: boolean
          p_lat: number
          p_lng: number
          p_source?: string
        }
        Returns: Json
      }
      redact_pii_text: { Args: { t: string }; Returns: string }
      register_client_push_token: {
        Args: { _app_version?: string; _platform: string; _token: string }
        Returns: Json
      }
      register_worker_push_token: {
        Args: {
          _app_version?: string
          _device_model?: string
          _platform: string
          _token: string
        }
        Returns: Json
      }
      resolve_client_pricing_tier: {
        Args: { p_email: string }
        Returns: string
      }
      resolve_provider_pay_rate: {
        Args: { p_provider_type?: string; p_province?: string }
        Returns: number
      }
      resolve_psw_pay_rate: {
        Args: { p_service_type: string[] }
        Returns: number
      }
      retry_failed_assignment_emails: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      save_care_sheet_draft: {
        Args: { _booking_id: string; _care_sheet: Json }
        Returns: boolean
      }
      send_vsc_expiry_warnings: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
      set_my_public_display_consent: {
        Args: { p_display: boolean; p_photo: boolean; p_version: string }
        Returns: undefined
      }
      set_payroll_entry_earning_status: {
        Args: { p_booking_id: string }
        Returns: undefined
      }
      suspend_expired_provincial_registrations: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
      sync_completed_bookings_to_payroll: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
      unserved_severity_from_reason: {
        Args: { p_reason: string }
        Returns: string
      }
      upsert_payroll_entry_for_booking: {
        Args: { p_booking_id: string }
        Returns: undefined
      }
      verify_client_registration: { Args: { p_id: string }; Returns: boolean }
      verify_psw_badge: {
        Args: { p_id: string }
        Returns: {
          first_name: string
          home_city: string
          is_verified: boolean
          last_initial: string
          profile_photo_url: string
        }[]
      }
      worker_authorized_in_province: {
        Args: {
          p_provider_type?: string
          p_province: string
          p_psw_profile_id: string
        }
        Returns: boolean
      }
      worker_push_tokens_for_emails: {
        Args: { _emails: string[] }
        Returns: {
          email: string
          platform: string
          token: string
        }[]
      }
    }
    Enums: {
      app_role:
        | "admin"
        | "moderator"
        | "user"
        | "psw"
        | "client"
        | "province_admin"
      cancellation_refund_decision_enum:
        | "refunded"
        | "retained_per_policy"
        | "pending_review"
      payout_method: "e_transfer" | "bank_transfer" | "cash" | "other"
      provider_earning_status:
        | "pending_shift_completion"
        | "pending_care_sheet"
        | "pending_office_review"
        | "approved_for_manual_payment"
        | "disputed"
        | "paid_manually"
        | "voided"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      app_role: [
        "admin",
        "moderator",
        "user",
        "psw",
        "client",
        "province_admin",
      ],
      cancellation_refund_decision_enum: [
        "refunded",
        "retained_per_policy",
        "pending_review",
      ],
      payout_method: ["e_transfer", "bank_transfer", "cash", "other"],
      provider_earning_status: [
        "pending_shift_completion",
        "pending_care_sheet",
        "pending_office_review",
        "approved_for_manual_payment",
        "disputed",
        "paid_manually",
        "voided",
      ],
    },
  },
} as const
