import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { AlertTriangle } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { useAuth } from "@/contexts/AuthContext";

const CANCELLATION_REASONS = [
  "Client cancelled",
  "PSW unavailable",
  "Duplicate order",
  "Admin error",
  "No suitable PSW found",
  "Other",
] as const;

interface CancelOrderDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  bookingId: string;
  bookingCode: string;
  clientName: string;
  clientEmail: string;
  pswAssigned?: string | null;
  paymentStatus?: string | null;
  onCancelled: () => void;
}

type RefundDecision = "refunded" | "retained_per_policy" | "pending_review";

export const CancelOrderDialog = ({
  open,
  onOpenChange,
  bookingId,
  bookingCode,
  clientName,
  clientEmail,
  pswAssigned,
  paymentStatus,
  onCancelled,
}: CancelOrderDialogProps) => {
  const { user } = useAuth();
  const [reason, setReason] = useState("");
  const [note, setNote] = useState("");
  const [refundDecision, setRefundDecision] = useState<RefundDecision | "">("");
  const [refundNeeded, setRefundNeeded] = useState(false);
  const [cancelling, setCancelling] = useState(false);

  const requiresRefundDecision = paymentStatus === "paid";

  const handleCancel = async () => {
    if (!reason) {
      toast.error("Please select a cancellation reason");
      return;
    }
    if (requiresRefundDecision && !refundDecision) {
      toast.error("This order is paid — please select a refund decision");
      return;
    }

    setCancelling(true);
    try {
      const adminEmail = user?.email || "admin";

      // 1. Update booking status to cancelled (+ refund decision if paid)
      const updatePayload: Record<string, any> = {
        status: "cancelled",
        cancelled_at: new Date().toISOString(),
        cancelled_by: adminEmail,
        cancellation_reason: reason,
        cancellation_note: note || null,
      };
      if (requiresRefundDecision && refundDecision) {
        updatePayload.cancellation_refund_decision = refundDecision;
        updatePayload.cancellation_refund_decision_note = note || null;
        updatePayload.cancellation_refund_decision_by = adminEmail;
        updatePayload.cancellation_refund_decision_at = new Date().toISOString();
        if (refundDecision === "refunded") {
          updatePayload.was_refunded = true;
          updatePayload.refunded_at = new Date().toISOString();
          updatePayload.refund_reason = reason;
        }
      }

      const { error: bookingError } = await supabase
        .from("bookings")
        .update(updatePayload as any)
        .eq("id", bookingId);

      if (bookingError) throw bookingError;

      // 1a. Office-only "Refund needed" marker. This is an internal note: it
      // does not issue a refund and nothing about it is sent to the client.
      if (refundNeeded) {
        const { error: markerErr } = await supabase.rpc("admin_set_refund_needed", {
          p_booking_id: bookingId,
          p_needed: true,
          p_note: note || null,
        });
        if (markerErr) {
          console.error("Refund-needed marker failed (order still cancelled):", markerErr);
          toast.warning("Order cancelled, but the \"Refund needed\" marker was not saved — add it from Refund Decisions.");
        }
      }

      // 1b. If refund chosen, trigger Stripe refund via existing edge function
      if (requiresRefundDecision && refundDecision === "refunded") {
        try {
          await supabase.functions.invoke("process-refund", {
            body: {
              bookingCode,
              reason: `Admin cancellation: ${reason}`,
              processedBy: adminEmail,
              isDryRun: false,
            },
          });
        } catch (refundErr) {
          console.error("Refund invocation failed (booking still cancelled):", refundErr);
          toast.warning("Order cancelled, but refund call failed — process manually.");
        }
      }

      // 2. Mark linked invoice as cancelled/void (if exists)
      await supabase
        .from("invoices")
        .update({
          status: "cancelled",
          document_status: "void",
        })
        .eq("booking_id", bookingId);

      // 3. Notify assigned PSW if applicable
      if (pswAssigned) {
        const { data: pswProfile } = await supabase
          .from("psw_profiles")
          .select("email, first_name")
          .eq("id", pswAssigned)
          .maybeSingle();

        if (pswProfile?.email) {
          await supabase.from("notifications").insert({
            user_email: pswProfile.email,
            title: "❌ Shift Cancelled",
            body: `Order ${bookingCode} for ${clientName} has been cancelled by admin. Reason: ${reason}.`,
            type: "shift_cancelled",
          });
        }
      }

      // 4. Notify client
      if (clientEmail) {
        await supabase.from("notifications").insert({
          user_email: clientEmail,
          title: "Order Cancelled",
          body: `Your order ${bookingCode} has been cancelled. Reason: ${reason}. If you have questions, please contact us.`,
          type: "order_cancelled",
        });
      }

      toast.success(`Order ${bookingCode} cancelled`);
      setReason("");
      setNote("");
      setRefundDecision("");
      setRefundNeeded(false);
      onOpenChange(false);
      onCancelled();
    } catch (err: any) {
      console.error("Cancel error:", err);
      toast.error(`Failed to cancel: ${err.message}`);
    } finally {
      setCancelling(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-destructive">
            <AlertTriangle className="w-5 h-5" />
            Cancel Order
          </DialogTitle>
          <DialogDescription>
            Cancel order <strong>{bookingCode}</strong> for {clientName}. This cannot be undone.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="space-y-2">
            <Label>Cancellation Reason *</Label>
            <Select value={reason} onValueChange={setReason}>
              <SelectTrigger>
                <SelectValue placeholder="Select reason..." />
              </SelectTrigger>
              <SelectContent>
                {CANCELLATION_REASONS.map((r) => (
                  <SelectItem key={r} value={r}>{r}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {requiresRefundDecision && (
            <div className="space-y-2 p-3 rounded-md border border-amber-300 bg-amber-50 dark:bg-amber-950/20">
              <Label className="text-amber-900 dark:text-amber-200">
                Refund Decision * <span className="text-xs font-normal">(payment is paid)</span>
              </Label>
              <Select value={refundDecision} onValueChange={(v) => setRefundDecision(v as RefundDecision)}>
                <SelectTrigger>
                  <SelectValue placeholder="Select financial decision..." />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="refunded">Issue full refund (via Stripe)</SelectItem>
                  <SelectItem value="retained_per_policy">Retain payment per policy</SelectItem>
                  <SelectItem value="pending_review">Mark for review later</SelectItem>
                </SelectContent>
              </Select>
            </div>
          )}

          <div className="flex items-start gap-2 rounded-md border border-border p-3">
            <Checkbox
              id="refund-needed"
              checked={refundNeeded}
              onCheckedChange={(v) => setRefundNeeded(v === true)}
              className="mt-0.5"
            />
            <div className="space-y-1">
              <Label htmlFor="refund-needed" className="cursor-pointer">Refund needed (office only)</Label>
              <p className="text-xs text-muted-foreground">
                Internal marker for follow-up. It does not issue a refund and the client is not told anything about a refund.
              </p>
            </div>
          </div>

          <div className="space-y-2">
            <Label>Admin Notes (optional)</Label>
            <Textarea
              placeholder="Additional details / reason for refund decision..."
              value={note}
              onChange={(e) => setNote(e.target.value)}
              rows={3}
            />
          </div>
        </div>

        <DialogFooter className="gap-2">
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={cancelling}>
            Back
          </Button>
          <Button
            variant="destructive"
            onClick={handleCancel}
            disabled={cancelling || !reason || (requiresRefundDecision && !refundDecision)}
          >
            {cancelling ? "Cancelling..." : "Confirm Cancel"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
