import { useState, useEffect } from "react";
import { CareConditionBadges } from "@/components/ui/CareConditionBadges";
import { Clock, MapPin, User, ChevronRight, AlertTriangle, X, Calendar, Navigation, Phone, Building, LogIn } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { 
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { getPSWShiftsAsync, unclaimShift, type ShiftRecord } from "@/lib/shiftStore";
import { fetchOfficeNumber, DEFAULT_OFFICE_NUMBER } from "@/lib/messageTemplates";
import { useAuth } from "@/contexts/AuthContext";

const CANCEL_REASONS = [
  { value: "emergency", label: "Emergency" },
  { value: "scheduling_conflict", label: "Scheduling Conflict" },
  { value: "too_far", label: "Too Far" },
  { value: "other", label: "Other" },
];

const todayISO = () => {
  const d = new Date();
  return `${d.getFullYear()}-${`${d.getMonth() + 1}`.padStart(2, "0")}-${`${d.getDate()}`.padStart(2, "0")}`;
};

/** A claimed shift is ready for check-in once its scheduled date has arrived. */
const isReadyToCheckIn = (shift: ShiftRecord): boolean =>
  !shift.checkedInAt && shift.scheduledDate <= todayISO();

interface PSWUpcomingTabProps {
  onSelectShift?: (shift: ShiftRecord) => void;
}

export const PSWUpcomingTab = ({ onSelectShift }: PSWUpcomingTabProps) => {
  const { user } = useAuth();
  const [upcomingShifts, setUpcomingShifts] = useState<ShiftRecord[]>([]);
  const [shiftToCancel, setShiftToCancel] = useState<ShiftRecord | null>(null);
  const [showCancelDialog, setShowCancelDialog] = useState(false);
  const [cancelReason, setCancelReason] = useState("");
  const [cancelOtherText, setCancelOtherText] = useState("");
  const [isCancelling, setIsCancelling] = useState(false);
  const [officeNumber, setOfficeNumber] = useState(DEFAULT_OFFICE_NUMBER);

  useEffect(() => {
    fetchOfficeNumber().then(setOfficeNumber);
  }, []);

  useEffect(() => {
    if (user?.id) loadShifts();
    const interval = setInterval(loadShifts, 30000);
    const onFocus = () => { if (user?.id) loadShifts(); };
    window.addEventListener("focus", onFocus);
    document.addEventListener("visibilitychange", onFocus);
    return () => {
      clearInterval(interval);
      window.removeEventListener("focus", onFocus);
      document.removeEventListener("visibilitychange", onFocus);
    };
  }, [user?.id]);

  const loadShifts = async () => {
    const pswId = user?.id || "";
    if (!pswId) return;
    const shifts = await getPSWShiftsAsync(pswId);
    // Show every assigned shift that has not been signed out yet — including
    // ones already checked in — so an assigned job can never disappear.
    const upcoming = shifts.filter(
      s => (s.status === "claimed" || s.status === "checked-in") && !s.signedOutAt,
    );
    upcoming.sort((a, b) => 
      new Date(`${a.scheduledDate} ${a.scheduledStart}`).getTime() - 
      new Date(`${b.scheduledDate} ${b.scheduledStart}`).getTime()
    );
    setUpcomingShifts(upcoming);
  };


  const isLateCancellation = (shift: ShiftRecord): boolean => {
    const shiftStart = new Date(`${shift.scheduledDate} ${shift.scheduledStart}`);
    return (shiftStart.getTime() - Date.now()) / (1000 * 60 * 60) < 24;
  };

  const handleCancelClick = (shift: ShiftRecord) => {
    setShiftToCancel(shift);
    setCancelReason("");
    setCancelOtherText("");
    setShowCancelDialog(true);
  };

  const handleConfirmCancel = async () => {
    if (!shiftToCancel || !cancelReason) return;
    setIsCancelling(true);
    const isLate = isLateCancellation(shiftToCancel);
    const reason = cancelReason === "other" ? `Other: ${cancelOtherText}` : CANCEL_REASONS.find(r => r.value === cancelReason)?.label || cancelReason;
    
    const updated = await unclaimShift(shiftToCancel.id, reason);
    if (updated) {
      if (isLate) {
        toast.warning("Shift released — Late cancellation recorded", {
          description: "This cancellation has been noted. The job is now available to other PSWs.",
        });
      } else {
        toast.success("Shift released successfully", {
          description: "The job has been returned to the open pool and other PSWs have been notified.",
        });
      }
      loadShifts();
    } else {
      toast.error("Failed to release shift. Please try again.");
    }
    setIsCancelling(false);
    setShowCancelDialog(false);
    setShiftToCancel(null);
  };

  const launchNavigation = (address: string, e: React.MouseEvent) => {
    e.stopPropagation();
    window.open(`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(address)}`, "_blank");
  };

  const callOffice = (e: React.MouseEvent) => {
    e.stopPropagation();
    window.open(`tel:${officeNumber.replace(/\D/g, "")}`, "_self");
  };

  if (upcomingShifts.length === 0) {
    return (
      <div className="space-y-4">
        <div><h2 className="text-xl font-semibold text-foreground">My Schedule</h2><p className="text-sm text-muted-foreground mt-1">Your upcoming claimed shifts</p></div>
        <div className="text-center py-12">
          <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mx-auto mb-4"><Calendar className="w-8 h-8 text-muted-foreground" /></div>
          <h3 className="text-lg font-medium text-foreground mb-2">No Upcoming Shifts</h3>
          <p className="text-muted-foreground mb-4">Claim available shifts to add them to your schedule</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div><h2 className="text-xl font-semibold text-foreground">My Schedule</h2><p className="text-sm text-muted-foreground mt-1">{upcomingShifts.length} upcoming shift{upcomingShifts.length !== 1 ? "s" : ""}</p></div>
      <div className="space-y-3">
        {upcomingShifts.map((shift) => {
          const isLate = isLateCancellation(shift);
          const inProgress = !!shift.checkedInAt;
          const readyNow = isReadyToCheckIn(shift);

          return (
            <Card key={shift.id} className={`shadow-card hover:shadow-card-hover transition-shadow cursor-pointer ${readyNow ? "ring-2 ring-accent border-accent" : ""}`} onClick={() => onSelectShift?.(shift)}>
              <CardContent className="p-4">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center"><User className="w-5 h-5 text-primary" /></div>
                    <div>
                      <h3 className="font-medium text-foreground">{shift.clientName}</h3>
                      <div className="flex items-center gap-1 text-sm text-muted-foreground"><Calendar className="w-3 h-3" /><span>{shift.scheduledDate === todayISO() ? "Today" : shift.scheduledDate}</span></div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge className={inProgress ? "bg-emerald-100 text-emerald-700 border-emerald-200" : readyNow ? "bg-accent text-accent-foreground" : "bg-blue-100 text-blue-700 border-blue-200"}>{inProgress ? "In progress" : readyNow ? "Ready to check in" : "Claimed"}</Badge>
                    <ChevronRight className="w-5 h-5 text-muted-foreground" />
                  </div>
                </div>
                {readyNow && (
                  <Button
                    variant="brand"
                    className="w-full mb-3 h-12 text-base"
                    onClick={(e) => { e.stopPropagation(); onSelectShift?.(shift); }}
                  >
                    <LogIn className="w-5 h-5 mr-2" />
                    Check In &amp; Start Shift
                    <ChevronRight className="w-4 h-4 ml-2" />
                  </Button>
                )}
                <div className="space-y-2 text-sm mb-3">
                  <div className="flex items-center gap-2 text-muted-foreground"><Clock className="w-4 h-4" /><span>{shift.scheduledStart} - {shift.scheduledEnd}</span></div>
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <MapPin className="w-4 h-4" /><span className="flex-1">{shift.isTransportShift && shift.pickupAddress ? `Pick-up: ${shift.pickupAddress}` : shift.patientAddress}</span>
                    <Button variant="ghost" size="sm" className="h-6 px-2" onClick={(e) => launchNavigation((shift.isTransportShift && shift.pickupAddress) || shift.patientAddress, e)}>
                      <Navigation className="w-3 h-3" />
                    </Button>
                  </div>
                  {(shift.unitNumber || shift.buzzerCode || shift.entryPoint) && (
                    <div className="text-xs text-muted-foreground pl-6">
                      {[
                        shift.unitNumber ? `Unit ${shift.unitNumber}` : null,
                        shift.buzzerCode ? `Buzzer ${shift.buzzerCode}` : null,
                        shift.entryPoint || null,
                      ].filter(Boolean).join(" • ")}
                    </div>
                  )}
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <Building className="w-4 h-4" /><span className="flex-1">Contact Office</span>
                    <Button variant="outline" size="sm" className="h-6 px-2 text-primary border-primary/30" onClick={(e) => callOffice(e)}>
                      <Phone className="w-3 h-3 mr-1" />Call Office
                    </Button>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2 mb-3">
                  {shift.services.map((service, i) => <Badge key={i} variant="outline" className="text-xs">{service}</Badge>)}
                </div>

                {shift.careConditions && shift.careConditions.length > 0 && (
                  <div className="mb-2">
                    <CareConditionBadges conditions={shift.careConditions} otherText={shift.careConditionsOther} />
                  </div>
                )}

                {shift.specialNotes && (
                  <div className="mb-3 p-2 bg-muted rounded-lg">
                    <p className="text-xs font-medium text-muted-foreground mb-1">Special Instructions</p>
                    <p className="text-sm text-foreground">{shift.specialNotes}</p>
                  </div>
                )}
                <div className="flex gap-2 pt-2 border-t border-border">
                  <Button variant="brand" className="flex-1" onClick={(e) => { e.stopPropagation(); onSelectShift?.(shift); }}>
                    {inProgress ? "Open Active Shift" : "View Full Shift Details"}
                  </Button>
                  {!inProgress && (
                    <Button variant="outline" className="border-destructive/30 text-destructive hover:bg-destructive/10" onClick={(e) => { e.stopPropagation(); handleCancelClick(shift); }}>
                      <X className="w-4 h-4 mr-1" />Release Job
                    </Button>
                  )}
                </div>

                {isLate && (
                  <div className="mt-2 flex items-center gap-2 text-xs text-amber-600">
                    <AlertTriangle className="w-3 h-3" /><span>Late cancellation (within 24h)</span>
                  </div>
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>

      <AlertDialog open={showCancelDialog} onOpenChange={setShowCancelDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2"><AlertTriangle className="w-5 h-5 text-destructive" />Release This Job?</AlertDialogTitle>
            <AlertDialogDescription asChild>
              <div className="space-y-3">
                <p>Are you sure you want to release your shift with <strong>{shiftToCancel?.clientFirstName}</strong> on <strong>{shiftToCancel?.scheduledDate}</strong>?</p>
                <p className="text-sm text-muted-foreground">The job will be returned to the open pool and other PSWs will be notified immediately.</p>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-foreground">Reason for releasing</label>
                  <Select value={cancelReason} onValueChange={setCancelReason}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select a reason..." />
                    </SelectTrigger>
                    <SelectContent>
                      {CANCEL_REASONS.map(r => (
                        <SelectItem key={r.value} value={r.value}>{r.label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {cancelReason === "other" && (
                    <Textarea
                      placeholder="Please describe..."
                      value={cancelOtherText}
                      onChange={(e) => setCancelOtherText(e.target.value)}
                      className="mt-1"
                      rows={2}
                    />
                  )}
                </div>

                {shiftToCancel && isLateCancellation(shiftToCancel) && (
                  <div className="p-3 bg-destructive/10 rounded-lg border border-destructive/20">
                    <p className="text-sm font-medium text-destructive">⚠️ Late Cancellation Warning</p>
                    <p className="text-sm text-destructive/90 mt-1">This shift starts in less than 24 hours.</p>
                  </div>
                )}
                <div className="p-3 bg-muted rounded-lg text-sm">
                  <p className="font-medium text-foreground mb-1">Cancellation Policy:</p>
                  <ul className="text-muted-foreground space-y-1">
                    <li>• Cancelling frequently may affect your account standing</li>
                    <li>• 1st missed/late cancel: Written warning</li>
                    <li>• 2nd missed/late cancel: 1 week suspension</li>
                    <li>• 3rd missed/late cancel: Contract termination</li>
                  </ul>
                </div>
              </div>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isCancelling}>Keep Shift</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              onClick={handleConfirmCancel}
              disabled={!cancelReason || isCancelling || (cancelReason === "other" && !cancelOtherText.trim())}
            >
              {isCancelling ? "Releasing..." : "Yes, Release Job"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};
