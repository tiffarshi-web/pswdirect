// Care reports with no delivery record — office review and controlled resend.
// Nothing here sends on its own: a report is emailed to the client only when
// an office user presses "Resend to client" and confirms for that one order.

import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { FileText, Loader2, RefreshCw, Send, Ban, Undo2 } from "lucide-react";
import { format } from "date-fns";
import { toast } from "sonner";

/** Date the delivery fault began; reports before it are shown only on request. */
export const CARE_REPORT_FAULT_START = "2026-09-14";

// Same fields the client email leaves out (images and internal flags).
const HIDDEN_FIELDS = new Set([
  "photos", "doctorNoteDocuments", "doctorNoteFileName",
  "dischargeDocuments", "incidentReported", "followUpRecommended",
]);

export const careReportEntries = (sheet: unknown): Array<{ label: string; value: string }> => {
  if (!sheet || typeof sheet !== "object") return [];
  return Object.entries(sheet as Record<string, unknown>)
    .filter(([k, v]) => !HIDDEN_FIELDS.has(k) && v !== null && v !== undefined && v !== "")
    .map(([k, v]) => ({
      label: k.replace(/_/g, " ").replace(/([a-z])([A-Z])/g, "$1 $2").replace(/\b\w/g, (c) => c.toUpperCase()),
      value: Array.isArray(v) ? v.join(", ") : typeof v === "object" ? JSON.stringify(v) : String(v),
    }));
};

export const parseFunctionReply = (data: unknown): { success?: boolean; skipped?: string; error?: string } | null => {
  if (typeof data === "string") {
    try { return JSON.parse(data); } catch { return null; }
  }
  return (data as { success?: boolean; skipped?: string; error?: string }) ?? null;
};

type QueueRow = {
  booking_id: string;
  booking_code: string;
  scheduled_date: string | null;
  care_sheet_submitted_at: string | null;
  order_status: string | null;
  client_name: string | null;
  client_email: string | null;
  psw_first_name: string | null;
  care_sheet: unknown;
  delivery_status: string | null;
  delivery_error: string | null;
  delivery_attempts: number;
  decision: string | null;
  decision_note: string | null;
  decided_by: string | null;
  decided_at: string | null;
};

export const CareReportResendSection = () => {
  const queryClient = useQueryClient();
  const [includeOlder, setIncludeOlder] = useState(false);
  const [openId, setOpenId] = useState<string | null>(null);
  const [confirmRow, setConfirmRow] = useState<QueueRow | null>(null);
  const [dismissRow, setDismissRow] = useState<QueueRow | null>(null);
  const [dismissNote, setDismissNote] = useState("");

  const queryKey = ["care-report-resend-queue", includeOlder];
  const { data: rows = [], isLoading, isFetching, error, refetch } = useQuery({
    queryKey,
    queryFn: async () => {
      const { data, error } = await supabase.rpc("admin_care_report_resend_queue", {
        p_since: includeOlder ? null : CARE_REPORT_FAULT_START,
      });
      if (error) throw error;
      return (data || []) as QueueRow[];
    },
  });

  const invalidate = () => queryClient.invalidateQueries({ queryKey: ["care-report-resend-queue"] });

  // The only place a care report is re-sent: one order, on explicit confirmation.
  const resend = useMutation({
    mutationFn: async (row: QueueRow) => {
      const { data, error } = await supabase.functions.invoke("send-care-sheet-email", {
        body: { booking_id: row.booking_id, force: true },
      });
      if (error) throw new Error(error.message);
      // The function replies without a JSON content type, so the body can arrive as text.
      const res = parseFunctionReply(data);
      if (!res?.success) {
        throw new Error(res?.skipped ? `Not sent (${res.skipped})` : res?.error || "The email was not accepted for delivery");
      }
      return row;
    },
    onSuccess: (row) => {
      toast.success(`Care report for ${row.booking_code} sent to the client`);
      invalidate();
    },
    onError: (e: Error) => toast.error(`Resend failed: ${e.message}`),
    onSettled: () => { setConfirmRow(null); invalidate(); },
  });

  const setDecision = useMutation({
    mutationFn: async (v: { row: QueueRow; doNotResend: boolean; note: string }) => {
      const { error } = await supabase.rpc("admin_set_care_report_resend_decision", {
        p_booking_id: v.row.booking_id,
        p_do_not_resend: v.doNotResend,
        p_note: v.note || null,
      });
      if (error) throw error;
      return v;
    },
    onSuccess: (v) => {
      toast.success(v.doNotResend ? `${v.row.booking_code} marked "do not resend"` : `${v.row.booking_code} returned to review`);
      setDismissRow(null);
      setDismissNote("");
      invalidate();
    },
    onError: (e: Error) => toast.error(`Could not save: ${e.message}`),
  });

  const pending = rows.filter((r) => !r.decision);
  const dismissed = rows.filter((r) => r.decision === "do_not_resend");

  const renderRow = (r: QueueRow) => {
    const entries = careReportEntries(r.care_sheet);
    const isOpen = openId === r.booking_id;
    return (
      <Card key={r.booking_id}>
        <CardContent className="p-4 space-y-3">
          <div className="flex items-start justify-between gap-3 flex-wrap">
            <div className="space-y-1">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="font-semibold text-foreground">{r.booking_code}</span>
                {r.delivery_status === "failed" && <Badge variant="destructive">Last attempt failed</Badge>}
                {r.decision === "do_not_resend" && <Badge variant="secondary">Do not resend</Badge>}
              </div>
              <p className="text-sm text-muted-foreground">
                {r.client_name || "Client"} · {r.client_email}
              </p>
              <p className="text-xs text-muted-foreground">
                Visit {r.scheduled_date || "—"}
                {r.psw_first_name ? ` · Caregiver ${r.psw_first_name}` : ""}
                {r.care_sheet_submitted_at
                  ? ` · Report submitted ${format(new Date(r.care_sheet_submitted_at), "MMM d, yyyy h:mm a")}`
                  : ""}
              </p>
              {r.delivery_error && <p className="text-xs text-destructive">Error: {r.delivery_error}</p>}
              {r.decision_note && (
                <p className="text-xs text-muted-foreground">
                  <span className="font-medium text-foreground">Office note:</span> {r.decision_note}
                  {r.decided_by ? ` (${r.decided_by})` : ""}
                </p>
              )}
            </div>
            <div className="flex items-center gap-2 flex-wrap">
              <Button size="sm" variant="outline" onClick={() => setOpenId(isOpen ? null : r.booking_id)}>
                <FileText className="w-4 h-4 mr-1" />
                {isOpen ? "Hide report" : "Review report"}
              </Button>
              {r.decision === "do_not_resend" ? (
                <Button
                  size="sm"
                  variant="ghost"
                  disabled={setDecision.isPending}
                  onClick={() => setDecision.mutate({ row: r, doNotResend: false, note: "" })}
                >
                  <Undo2 className="w-4 h-4 mr-1" />
                  Return to review
                </Button>
              ) : (
                <>
                  <Button size="sm" variant="ghost" onClick={() => { setDismissRow(r); setDismissNote(""); }}>
                    <Ban className="w-4 h-4 mr-1" />
                    Do not resend
                  </Button>
                  <Button size="sm" onClick={() => setConfirmRow(r)}>
                    <Send className="w-4 h-4 mr-1" />
                    Resend to client
                  </Button>
                </>
              )}
            </div>
          </div>
          {isOpen && (
            <div className="rounded-md border border-border bg-muted/30 p-3">
              {entries.length === 0 ? (
                <p className="text-sm text-muted-foreground">This report has no detailed entries.</p>
              ) : (
                <dl className="grid grid-cols-1 sm:grid-cols-[minmax(0,14rem)_1fr] gap-x-4 gap-y-1 text-sm">
                  {entries.map((e) => (
                    <div key={e.label} className="contents">
                      <dt className="font-medium text-muted-foreground">{e.label}</dt>
                      <dd className="text-foreground break-words">{e.value}</dd>
                    </div>
                  ))}
                </dl>
              )}
              <p className="text-xs text-muted-foreground mt-2">
                This is what the client email contains. Photos and internal flags are never included.
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    );
  };

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader className="flex-row items-start justify-between space-y-0 gap-3">
          <div>
            <CardTitle className="flex items-center gap-2">
              <FileText className="w-5 h-5 text-primary" />
              Care reports not delivered
            </CardTitle>
            <CardDescription>
              Submitted care reports with no record of the email reaching the client. Nothing is sent automatically —
              review each report, then resend it or mark it "do not resend".
            </CardDescription>
          </div>
          <Button variant="outline" size="sm" onClick={() => refetch()} disabled={isFetching} aria-label="Refresh">
            {isFetching ? <Loader2 className="w-4 h-4 animate-spin" /> : <RefreshCw className="w-4 h-4" />}
          </Button>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center gap-2">
            <Switch id="older-reports" checked={includeOlder} onCheckedChange={setIncludeOlder} />
            <Label htmlFor="older-reports" className="text-sm">
              Include reports submitted before Sept 14, 2026 (delivery records for those may be incomplete)
            </Label>
          </div>

          {error ? (
            <p className="text-sm text-destructive" role="alert">Could not load care reports: {(error as Error).message}</p>
          ) : (
            <Tabs defaultValue="pending">
              <TabsList>
                <TabsTrigger value="pending">
                  Needs review <Badge variant="secondary" className="ml-2">{pending.length}</Badge>
                </TabsTrigger>
                <TabsTrigger value="dismissed">
                  Do not resend <Badge variant="outline" className="ml-2">{dismissed.length}</Badge>
                </TabsTrigger>
              </TabsList>
              <TabsContent value="pending" className="mt-4 space-y-2">
                {isLoading ? (
                  <p className="text-sm text-muted-foreground py-8 text-center">Loading…</p>
                ) : pending.length === 0 ? (
                  <p className="text-sm text-muted-foreground py-8 text-center">No care reports are waiting for review.</p>
                ) : (
                  pending.map(renderRow)
                )}
              </TabsContent>
              <TabsContent value="dismissed" className="mt-4 space-y-2">
                {dismissed.length === 0 ? (
                  <p className="text-sm text-muted-foreground py-8 text-center">No reports marked "do not resend".</p>
                ) : (
                  dismissed.map(renderRow)
                )}
              </TabsContent>
            </Tabs>
          )}
        </CardContent>
      </Card>

      <AlertDialog open={!!confirmRow} onOpenChange={(o) => { if (!o && !resend.isPending) setConfirmRow(null); }}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Resend this care report?</AlertDialogTitle>
            <AlertDialogDescription>
              {confirmRow
                ? `This emails the care report for ${confirmRow.booking_code} (visit ${confirmRow.scheduled_date || "—"}) to ${confirmRow.client_email} now. Only this one report is sent.`
                : null}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={resend.isPending}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              disabled={resend.isPending}
              onClick={(e) => { e.preventDefault(); if (confirmRow) resend.mutate(confirmRow); }}
            >
              {resend.isPending ? "Sending…" : "Send report"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog open={!!dismissRow} onOpenChange={(o) => { if (!o) setDismissRow(null); }}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Mark "do not resend"?</AlertDialogTitle>
            <AlertDialogDescription>
              {dismissRow ? `${dismissRow.booking_code} will leave the review list. Nothing is sent to the client.` : null}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <div className="space-y-2">
            <Label htmlFor="dismiss-note">Office note (optional)</Label>
            <Textarea id="dismiss-note" rows={3} value={dismissNote} onChange={(e) => setDismissNote(e.target.value)} />
          </div>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              disabled={setDecision.isPending}
              onClick={(e) => {
                e.preventDefault();
                if (dismissRow) setDecision.mutate({ row: dismissRow, doNotResend: true, note: dismissNote });
              }}
            >
              Confirm
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};
