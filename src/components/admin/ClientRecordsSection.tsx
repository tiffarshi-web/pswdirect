import { useState, useMemo, useEffect } from "react";
import { 
  Users, 
  Search, 
  User, 
  MapPin, 
  Phone, 
  Mail, 
  Calendar,
  Clock,
  FileText,
  ChevronRight,
  ArrowLeft,
  CheckCircle,
  AlertCircle,
  Loader2,
  Receipt,
  DollarSign
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { supabase } from "@/integrations/supabase/client";
import { useProvinceFilter } from "@/contexts/ProvinceFilterContext";
import { scopeToProvince } from "@/lib/provinceScope";
import { formatServiceType } from "@/lib/businessConfig";
import { format, parseISO } from "date-fns";
import { ClientMergeDialog } from "./ClientMergeDialog";

const normPhone = (p?: string) => (p || "").replace(/\D/g, "").replace(/^1(\d{10})$/, "$1");
const normEmail = (e?: string) => (e || "").trim().toLowerCase();

interface CareSheetData {
  moodOnArrival: string;
  moodOnDeparture: string;
  tasksCompleted: string[];
  observations: string;
  pswFirstName: string;
  officeNumber: string;
  isHospitalDischarge?: boolean;
  dischargeDocuments?: string;
  additionalNotes?: string;
  photos?: { name: string; type: string; dataUrl: string }[];
}

interface InvoiceRecord {
  id: string;
  invoice_number: string;
  document_status: string;
  total: number;
  booking_id: string;
}

interface ClientOrder {
  id: string;
  bookingId: string;
  date: string;
  startTime: string;
  endTime: string;
  status: string;
  services: string[];
  pswAssigned: string | null;
  total: number;
  careSheet?: CareSheetData;
  invoice?: InvoiceRecord;
}

interface ClientRecord {
  id: string;
  name: string;
  email: string;
  phone: string;
  address: string;
  postalCode: string;
  completedOrders: number;
  activeOrders: number;
  lastServiceDate?: string;
  orders: ClientOrder[];
}

export const ClientRecordsSection = () => {
  const { eqValue: provinceEq } = useProvinceFilter();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedClient, setSelectedClient] = useState<ClientRecord | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshVersion, setRefreshVersion] = useState(0);
  const [clientRecords, setClientRecords] = useState<ClientRecord[]>([]);
  const [careSheetToView, setCareSheetToView] = useState<{
    careSheet: CareSheetData;
    orderId: string;
    date: string;
  } | null>(null);
  const [mergeOpen, setMergeOpen] = useState(false);
  const [suggestedAlias, setSuggestedAlias] = useState<string | undefined>(undefined);

  // Compute possible duplicates: clients sharing a normalized phone with another client
  const duplicateGroups = useMemo(() => {
    const byPhone = new Map<string, ClientRecord[]>();
    clientRecords.forEach((c) => {
      const p = normPhone(c.phone);
      if (!p || p.length < 10) return;
      const arr = byPhone.get(p) || [];
      arr.push(c);
      byPhone.set(p, arr);
    });
    const dupes = new Map<string, ClientRecord[]>();
    byPhone.forEach((arr, p) => {
      if (arr.length > 1) dupes.set(p, arr);
    });
    return dupes;
  }, [clientRecords]);

  const possibleDuplicateFor = (c: ClientRecord): ClientRecord[] => {
    const p = normPhone(c.phone);
    if (!p) return [];
    return (duplicateGroups.get(p) || []).filter((x) => normEmail(x.email) !== normEmail(c.email));
  };

  // Fetch clients from bookings table (the single source of truth)
  useEffect(() => {
    const fetchClients = async () => {
      setLoading(true);

      // Fetch bookings and invoices in parallel
      const [bookingsRes, invoicesRes] = await Promise.all([
        scopeToProvince(supabase
          .from("bookings")
          .select("*")
          // QA ISOLATION: synthetic test data is excluded from production reporting.
          .eq("is_test_data", false), "service_province", provinceEq)
          .order("scheduled_date", { ascending: false }),
        supabase
          .from("invoices")
          .select("id, invoice_number, document_status, total, booking_id"),
      ]);

      if (bookingsRes.error) {
        console.error("Error fetching bookings for clients:", bookingsRes.error);
        setLoading(false);
        return;
      }

      // Build invoice lookup by booking_id
      const invoiceMap = new Map<string, InvoiceRecord>();
      (invoicesRes.data || []).forEach((inv: any) => {
        invoiceMap.set(inv.booking_id, {
          id: inv.id,
          invoice_number: inv.invoice_number,
          document_status: inv.document_status,
          total: inv.total,
          booking_id: inv.booking_id,
        });
      });

      const clientMap = new Map<string, ClientRecord>();

      (bookingsRes.data || []).forEach((b: any) => {
        const clientKey = (b.client_email || "").toLowerCase();
        if (!clientKey) return;

        const order: ClientOrder = {
          id: b.booking_code || b.id,
          bookingId: b.id,
          date: b.scheduled_date,
          startTime: b.start_time,
          endTime: b.end_time,
          status: b.status,
          services: b.service_type || [],
          pswAssigned: b.psw_first_name || b.psw_assigned || null,
          total: b.total || 0,
          careSheet: b.care_sheet ? (b.care_sheet as CareSheetData) : undefined,
          invoice: invoiceMap.get(b.id),
        };

        const existing = clientMap.get(clientKey);
        if (existing) {
          existing.orders.push(order);
          if (b.status === "completed") existing.completedOrders++;
          if (b.status === "confirmed" || b.status === "pending" || b.status === "active") existing.activeOrders++;
          if (b.scheduled_date && (!existing.lastServiceDate || b.scheduled_date > existing.lastServiceDate)) {
            existing.lastServiceDate = b.scheduled_date;
          }
        } else {
          clientMap.set(clientKey, {
            id: clientKey,
            name: b.client_name || `${b.client_first_name || ""} ${b.client_last_name || ""}`.trim() || clientKey,
            email: b.client_email,
            phone: b.client_phone || "",
            address: b.client_address || "",
            postalCode: b.client_postal_code || "",
            completedOrders: b.status === "completed" ? 1 : 0,
            activeOrders: (b.status === "confirmed" || b.status === "pending" || b.status === "active") ? 1 : 0,
            lastServiceDate: b.scheduled_date || undefined,
            orders: [order],
          });
        }
      });

      // Sort orders within each client and sort clients by last service date
      const records = Array.from(clientMap.values());
      records.forEach(c => c.orders.sort((a, b) => b.date.localeCompare(a.date)));
      records.sort((a, b) => (b.lastServiceDate || "").localeCompare(a.lastServiceDate || ""));

      setClientRecords(records);
      setSelectedClient(current => current ? records.find(record => record.id === current.id) || null : null);
      setLoading(false);
    };

    fetchClients();
  }, [provinceEq, refreshVersion]);

  // Filter clients
  const filteredClients = useMemo(() => {
    if (!searchQuery.trim()) return clientRecords;
    
    const query = searchQuery.toLowerCase();
    return clientRecords.filter(client =>
      client.name.toLowerCase().includes(query) ||
      client.email.toLowerCase().includes(query) ||
      client.phone.includes(query) ||
      client.postalCode.toLowerCase().includes(query)
    );
  }, [clientRecords, searchQuery]);

  const formatDate = (dateStr: string) => {
    try {
      return format(parseISO(dateStr), "MMM d, yyyy");
    } catch {
      return dateStr;
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "completed":
        return <Badge className="bg-primary/10 text-primary border-primary/30">Completed</Badge>;
      case "active":
      case "in-progress":
      case "confirmed":
        return <Badge className="bg-emerald-500/10 text-emerald-600 border-emerald-200">Active</Badge>;
      case "pending":
        return <Badge className="bg-amber-500/10 text-amber-600 border-amber-200">Pending</Badge>;
      case "cancelled":
        return <Badge className="bg-red-500/10 text-red-600 border-red-200">Cancelled</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  const getInvoiceStatusBadge = (status: string) => {
    switch (status) {
      case "paid":
        return <Badge className="bg-primary/10 text-primary border-primary/30 text-xs">Paid</Badge>;
      case "pending_payment":
        return <Badge className="bg-amber-500/10 text-amber-600 border-amber-200 text-xs">Pending</Badge>;
      case "cancelled":
        return <Badge className="bg-red-500/10 text-red-600 border-red-200 text-xs">Cancelled</Badge>;
      default:
        return <Badge variant="outline" className="text-xs">{status}</Badge>;
    }
  };

  if (loading) {
    return (
      <Card>
        <CardContent className="p-8 flex items-center justify-center">
          <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
        </CardContent>
      </Card>
    );
  }

  // Client detail view
  if (selectedClient) {
    const totalRevenue = selectedClient.orders
      .filter(o => o.status !== "cancelled")
      .reduce((sum, o) => sum + (o.total || 0), 0);

    const dupes = possibleDuplicateFor(selectedClient);

    return (
      <div className="space-y-6">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon" onClick={() => setSelectedClient(null)}>
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <div className="flex-1">
            <h2 className="text-xl font-semibold text-foreground">{selectedClient.name}</h2>
            <p className="text-sm text-muted-foreground">{selectedClient.email}</p>
          </div>
          <Button variant="outline" size="sm" onClick={() => { setSuggestedAlias(undefined); setMergeOpen(true); }}>
            Merge duplicate
          </Button>
          <Button variant="outline" size="sm" onClick={() => setRefreshVersion(version => version + 1)}>
            Refresh
          </Button>
        </div>

        {dupes.length > 0 && (
          <Card className="border-amber-300 bg-amber-50 dark:bg-amber-950/20">
            <CardContent className="p-4 space-y-2">
              <div className="flex items-center gap-2 text-amber-700 dark:text-amber-400 font-medium">
                <AlertCircle className="w-4 h-4" />
                Possible existing client found
              </div>
              <p className="text-xs text-muted-foreground">
                These records share the same phone number. Click Merge to consolidate.
              </p>
              <div className="space-y-1">
                {dupes.map((d) => (
                  <div key={d.id} className="flex items-center justify-between text-sm">
                    <span><strong>{d.name}</strong> · {d.email} · {d.orders.length} orders</span>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => { setSuggestedAlias(d.email); setMergeOpen(true); }}
                    >
                      Merge into this client
                    </Button>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Client Info Card */}
        <Card className="shadow-card">
          <CardContent className="p-4 space-y-3">
            <div className="grid grid-cols-2 gap-4">
              <div className="flex items-center gap-2 text-sm">
                <Mail className="w-4 h-4 text-muted-foreground" />
                <span>{selectedClient.email}</span>
              </div>
              {selectedClient.phone && (
                <div className="flex items-center gap-2 text-sm">
                  <Phone className="w-4 h-4 text-muted-foreground" />
                  <a href={`tel:${selectedClient.phone}`} className="text-primary hover:underline">
                    {selectedClient.phone}
                  </a>
                </div>
              )}
              {selectedClient.address && (
                <div className="flex items-center gap-2 text-sm col-span-2">
                  <MapPin className="w-4 h-4 text-muted-foreground" />
                  <span>{selectedClient.address}</span>
                  {selectedClient.postalCode && (
                    <span className="text-muted-foreground">({selectedClient.postalCode})</span>
                  )}
                </div>
              )}
            </div>
            <div className="flex gap-4 pt-3 border-t border-border">
              <div className="text-center">
                <p className="text-2xl font-bold text-foreground">{selectedClient.orders.length}</p>
                <p className="text-xs text-muted-foreground">Total Orders</p>
              </div>
              <div className="text-center">
                <p className="text-2xl font-bold text-primary">{selectedClient.completedOrders}</p>
                <p className="text-xs text-muted-foreground">Completed</p>
              </div>
              <div className="text-center">
                <p className="text-2xl font-bold text-emerald-600">{selectedClient.activeOrders}</p>
                <p className="text-xs text-muted-foreground">Active</p>
              </div>
              <div className="text-center">
                <p className="text-2xl font-bold text-foreground">${totalRevenue.toFixed(2)}</p>
                <p className="text-xs text-muted-foreground">Total Revenue</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Order History with Invoice Visibility */}
        <Card className="shadow-card">
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <FileText className="w-4 h-4 text-primary" />
              Order History
            </CardTitle>
            <CardDescription>
              All bookings for this client with invoice status
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {selectedClient.orders.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-4">No orders found</p>
            ) : (
              selectedClient.orders.map(order => (
                <div 
                  key={order.bookingId} 
                  className={`p-4 rounded-lg border ${
                    order.careSheet?.isHospitalDischarge 
                      ? "border-red-500 bg-red-50/50 dark:bg-red-950/20" 
                      : "border-border"
                  }`}
                >
                  {/* Row 1: Booking code + status + total */}
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-bold text-sm">{order.id}</span>
                        {order.careSheet?.isHospitalDischarge && (
                          <Badge className="bg-red-500/10 text-red-600 border-red-200 text-xs">
                            Hospital Discharge
                          </Badge>
                        )}
                      </div>
                      <div className="flex items-center gap-2 text-sm text-muted-foreground mt-1">
                        <Calendar className="w-3 h-3" />
                        <span>{formatDate(order.date)}</span>
                        <Clock className="w-3 h-3 ml-2" />
                        <span>{order.startTime} - {order.endTime}</span>
                      </div>
                    </div>
                    <div className="flex flex-col items-end gap-1">
                      {getStatusBadge(order.status)}
                      <span className="text-sm font-semibold text-foreground">
                        ${order.total.toFixed(2)}
                      </span>
                    </div>
                  </div>

                  {/* Row 2: Service badges */}
                  <div className="flex flex-wrap gap-1 mt-2">
                    {order.services.map((service, i) => (
                      <Badge key={i} variant="outline" className="text-xs">
                        {typeof service === "string" && service.includes("-") 
                          ? formatServiceType(service) 
                          : service}
                      </Badge>
                    ))}
                  </div>

                  {/* Row 3: PSW + Invoice + Care Sheet */}
                  <div className="flex items-center justify-between mt-3 pt-3 border-t border-border">
                    <div className="text-sm">
                      <span className="text-muted-foreground">PSW: </span>
                      <span className="font-medium">{order.pswAssigned || "Unassigned"}</span>
                    </div>
                    
                    <div className="flex items-center gap-2">
                      {/* Invoice visibility */}
                      {order.invoice ? (
                        <div className="flex items-center gap-1.5">
                          {getInvoiceStatusBadge(order.invoice.document_status)}
                          <span className="text-xs font-mono text-muted-foreground">
                            {order.invoice.invoice_number}
                          </span>
                          <Receipt className="w-3.5 h-3.5 text-primary" />
                        </div>
                      ) : (
                        <span className="text-xs text-muted-foreground italic">No invoice yet</span>
                      )}

                      {/* Care sheet button */}
                      {order.careSheet && (
                        <Button 
                          variant="ghost" 
                          size="sm" 
                          className="text-primary ml-1"
                          onClick={() => setCareSheetToView({
                            careSheet: order.careSheet!,
                            orderId: order.id,
                            date: order.date,
                          })}
                        >
                          <FileText className="w-4 h-4 mr-1" />
                          Care Sheet
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
              ))
            )}
          </CardContent>
        </Card>

        {/* Care Sheet Dialog */}
        <Dialog open={!!careSheetToView} onOpenChange={() => setCareSheetToView(null)}>
          <DialogContent className="max-w-lg">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <FileText className="w-5 h-5 text-primary" />
                Care Sheet - {careSheetToView?.orderId}
              </DialogTitle>
            </DialogHeader>
            {careSheetToView && (
              <div className="space-y-4">
                <div className="text-sm text-muted-foreground">
                  {formatDate(careSheetToView.date)}
                </div>
                
                {careSheetToView.careSheet.isHospitalDischarge && (
                  <div className="p-3 bg-red-500/10 rounded-lg border border-red-200">
                    <div className="flex items-center gap-2 text-red-700 dark:text-red-400 font-medium">
                      <AlertCircle className="w-4 h-4" />
                      Hospital/Doctor Discharge
                    </div>
                    {careSheetToView.careSheet.dischargeDocuments && (
                      <Button 
                        variant="link" 
                        className="p-0 h-auto text-red-600"
                        onClick={() => window.open(careSheetToView.careSheet.dischargeDocuments, "_blank")}
                      >
                        View Discharge Documents
                      </Button>
                    )}
                  </div>
                )}

                <div className="grid grid-cols-2 gap-4">
                  <div className="p-3 bg-muted rounded-lg">
                    <p className="text-xs text-muted-foreground">Mood on Arrival</p>
                    <p className="font-medium capitalize">{careSheetToView.careSheet.moodOnArrival}</p>
                  </div>
                  <div className="p-3 bg-muted rounded-lg">
                    <p className="text-xs text-muted-foreground">Mood on Departure</p>
                    <p className="font-medium capitalize">{careSheetToView.careSheet.moodOnDeparture}</p>
                  </div>
                </div>

                <div>
                  <p className="text-sm font-medium mb-2">Tasks Completed</p>
                  <div className="space-y-1">
                    {careSheetToView.careSheet.tasksCompleted?.map((task, i) => (
                      <div key={i} className="flex items-center gap-2 text-sm">
                        <CheckCircle className="w-4 h-4 text-primary" />
                        <span>{task}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {careSheetToView.careSheet.observations && (
                  <div>
                    <p className="text-sm font-medium mb-2">Observations</p>
                    <p className="text-sm text-muted-foreground p-3 bg-muted rounded-lg">
                      {careSheetToView.careSheet.observations}
                    </p>
                  </div>
                )}

                {careSheetToView.careSheet.additionalNotes && (
                  <div>
                    <p className="text-sm font-medium mb-2">Anything Else (caregiver)</p>
                    <p className="text-sm text-muted-foreground p-3 bg-muted rounded-lg whitespace-pre-wrap">
                      {careSheetToView.careSheet.additionalNotes}
                    </p>
                  </div>
                )}

                {careSheetToView.careSheet.photos && careSheetToView.careSheet.photos.length > 0 && (
                  <div>
                    <p className="text-sm font-medium mb-2">Photos</p>
                    <div className="grid grid-cols-3 gap-2">
                      {careSheetToView.careSheet.photos.map((photo, i) => (
                        <img
                          key={i}
                          src={photo.dataUrl}
                          alt={`Care sheet photo ${i + 1}`}
                          className="h-24 w-full object-cover rounded-lg border border-border cursor-pointer"
                          onClick={() => window.open(photo.dataUrl, "_blank")}
                        />
                      ))}
                    </div>
                  </div>
                )}



                <div className="text-sm text-muted-foreground pt-3 border-t border-border">
                  <p>PSW: {careSheetToView.careSheet.pswFirstName}</p>
                  <p>Office: {careSheetToView.careSheet.officeNumber}</p>
                </div>
              </div>
            )}
          </DialogContent>
        </Dialog>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Card className="shadow-card">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="w-5 h-5 text-primary" />
            Client Records
          </CardTitle>
          <CardDescription>
            Searchable database of all clients with order history and care sheet access.
          </CardDescription>
          <Button variant="outline" size="sm" className="self-start" onClick={() => setRefreshVersion(version => version + 1)}>
            Refresh
          </Button>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Search */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search by name, email, phone, or postal code..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>

          {/* Stats */}
          <div className="grid grid-cols-3 gap-4">
            <div className="text-center p-3 bg-muted rounded-lg">
              <p className="text-2xl font-bold text-primary">{clientRecords.length}</p>
              <p className="text-xs text-muted-foreground">Total Clients</p>
            </div>
            <div className="text-center p-3 bg-muted rounded-lg">
              <p className="text-2xl font-bold text-emerald-600">
                {clientRecords.filter(c => c.activeOrders > 0).length}
              </p>
              <p className="text-xs text-muted-foreground">With Active Orders</p>
            </div>
            <div className="text-center p-3 bg-muted rounded-lg">
              <p className="text-2xl font-bold text-foreground">
                {clientRecords.reduce((sum, c) => sum + c.completedOrders, 0)}
              </p>
              <p className="text-xs text-muted-foreground">Completed Orders</p>
            </div>
          </div>

          {/* Client List */}
          <div className="space-y-2 max-h-[500px] overflow-y-auto">
            {filteredClients.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                {searchQuery ? "No clients match your search" : "No clients found"}
              </div>
            ) : (
              filteredClients.map(client => (
                <div
                  key={client.id}
                  onClick={() => setSelectedClient(client)}
                  className="p-4 rounded-lg border border-border hover:border-primary/50 hover:bg-muted/50 transition-colors cursor-pointer"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                        <User className="w-5 h-5 text-primary" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <p className="font-medium text-foreground">{client.name}</p>
                          {possibleDuplicateFor(client).length > 0 && (
                            <Badge className="bg-amber-500/10 text-amber-600 border-amber-200 text-xs">
                              <AlertCircle className="w-3 h-3 mr-1" /> Possible duplicate
                            </Badge>
                          )}
                        </div>
                        <p className="text-sm text-muted-foreground">{client.email}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="text-right text-sm">
                        <p className="text-muted-foreground">
                          {client.completedOrders} completed
                        </p>
                        {client.activeOrders > 0 && (
                          <Badge variant="outline" className="text-emerald-600 border-emerald-300">
                            {client.activeOrders} active
                          </Badge>
                        )}
                      </div>
                      <ChevronRight className="w-5 h-5 text-muted-foreground" />
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </CardContent>
      </Card>

      {selectedClient && (
        <ClientMergeDialog
          open={mergeOpen}
          onOpenChange={setMergeOpen}
          canonicalEmail={selectedClient.email}
          canonicalName={selectedClient.name}
          canonicalPhone={selectedClient.phone}
          suggestedAliasEmail={suggestedAlias}
          onMerged={() => { setSelectedClient(null); window.location.reload(); }}
        />
      )}
    </div>
  );
};
