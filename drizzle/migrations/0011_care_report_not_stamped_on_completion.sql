CREATE OR REPLACE FUNCTION public.notify_client_on_order_completed()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
BEGIN
  IF NEW.status IS DISTINCT FROM 'completed' THEN
    RETURN NEW;
  END IF;
  IF OLD.status = 'completed' THEN
    RETURN NEW;
  END IF;

  -- Completion summary email
  IF NEW.completion_email_sent_at IS NULL
     AND NEW.client_email IS NOT NULL AND NEW.client_email <> '' THEN
    PERFORM public._invoke_edge_function(
      'send-completion-email',
      jsonb_build_object('booking_id', NEW.id)
    );
    NEW.completion_email_sent_at := now();
  END IF;

  -- The care report is sent by notify_client_on_care_sheet_submitted when the
  -- caregiver submits it, and care_sheet_sent_at is stamped by
  -- send-care-sheet-email only after the email provider accepts the message.
  -- This trigger previously stamped care_sheet_sent_at here, before delivery,
  -- which made the email function skip the report as "already delivered".
  RETURN NEW;
END;
$function$;