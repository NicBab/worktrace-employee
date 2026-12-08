import React, { useState } from "react";
import AnalyticsWorkspace from "@/components/analytics/AnalyticsWorkspace";
import AnalyticsToolbar from "@/components/analytics/AnalyticsToolbar";
import { TableSkeleton, ErrorState } from "@/components/shared/States";
import SectionCard from "@/components/shared/SectionCard";
import EmptyState from "@/components/shared/EmptyState";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus, Trash2, Clock, Send } from "lucide-react";
import { useReports, useCreateReport, useDeleteReport, useScheduledReports, useCreateScheduledReport, useDeleteScheduledReport } from "@/lib/hooks/useAnalytics";
import { useAuth } from "@/lib/AuthContext";
import { relativeTime } from "@/lib/format";
import { cn } from "@/lib/utils";

const DOMAINS = [
  { key: "work_orders", label: "Work Orders" },
  { key: "projects", label: "Projects" },
  { key: "financial", label: "Financial" },
  { key: "inventory", label: "Inventory" },
  { key: "customers", label: "Customers" },
  { key: "safety", label: "Safety" },
  { key: "compliance", label: "Compliance" },
  { key: "workforce", label: "Workforce" },
];

const VISUALIZATION_TYPES = [
  { key: "table", label: "Table" },
  { key: "line_chart", label: "Line Chart" },
  { key: "bar_chart", label: "Bar Chart" },
  { key: "pie_chart", label: "Pie Chart" },
  { key: "kpi_card", label: "KPI Card" },
  { key: "stacked_bar", label: "Stacked Bar" },
  { key: "area_chart", label: "Area Chart" },
  { key: "donut_chart", label: "Donut Chart" },
];

export default function ReportBuilder() {
  const [showCreate, setShowCreate] = useState(false);
  const [showSchedule, setShowSchedule] = useState(false);
  const { data: reports, isLoading, isError, refetch } = useReports();
  const { data: scheduledReports } = useScheduledReports();
  const createReport = useCreateReport();
  const deleteReport = useDeleteReport();
  const createScheduledReport = useCreateScheduledReport();
  const deleteScheduledReport = useDeleteScheduledReport();
  const { user } = useAuth();

  return (
    <AnalyticsWorkspace title="Report Builder" description="Create, schedule, and manage custom reports">
      <div className="flex items-center justify-between">
        <AnalyticsToolbar range="this_month" onRangeChange={() => {}} dataThrough={new Date().toISOString()} />
        <Button size="sm" onClick={() => setShowCreate(true)} className="gap-1.5"><Plus className="w-3.5 h-3.5" /> New Report</Button>
      </div>

      {isLoading ? <TableSkeleton rows={5} cols={4} /> : isError ? <ErrorState onRetry={refetch} /> : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <SectionCard title="Saved Reports" description={`${(reports || []).length} reports`} noBodyPadding>
            {(reports || []).length === 0 ? <EmptyState title="No reports yet" description="Create a report to get started" action={<Button size="sm" onClick={() => setShowCreate(true)} className="gap-1.5"><Plus className="w-3.5 h-3.5" /> New Report</Button>} /> : (
              <div className="divide-y divide-border">
                {reports.map((r) => (
                  <div key={r.id} className="flex items-center justify-between p-3 hover:bg-muted/30 group">
                    <div className="min-w-0">
                      <p className="text-sm font-medium truncate">{r.name}</p>
                      <p className="text-xs text-muted-foreground truncate">{DOMAINS.find((d) => d.key === r.domain)?.label || r.domain} · {VISUALIZATION_TYPES.find((v) => v.key === r.visualizationType)?.label || r.visualizationType}</p>
                    </div>
                    <div className="flex items-center gap-1">
                      <span className="text-xs text-muted-foreground">{relativeTime(r.created_date)}</span>
                      <Button variant="ghost" size="icon" className="h-7 w-7 text-muted-foreground hover:text-destructive" onClick={() => deleteReport.mutate(r.id)}><Trash2 className="w-3.5 h-3.5" /></Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </SectionCard>

          <SectionCard title="Scheduled Reports" description={`${(scheduledReports || []).length} schedules`} noBodyPadding actions={<Button variant="outline" size="sm" onClick={() => setShowSchedule(true)} className="gap-1.5"><Clock className="w-3.5 h-3.5" /> Schedule</Button>}>
            {(scheduledReports || []).length === 0 ? <EmptyState title="No scheduled reports" /> : (
              <div className="divide-y divide-border">
                {scheduledReports.map((s) => {
                  const report = reports?.find((r) => r.id === s.reportDefinitionId);
                  return (
                    <div key={s.id} className="flex items-center justify-between p-3 hover:bg-muted/30">
                      <div className="min-w-0">
                        <p className="text-sm font-medium truncate">{s.name}</p>
                        <p className="text-xs text-muted-foreground truncate">{report?.name || "Unknown report"} · {s.scheduleRule} · {s.format}</p>
                      </div>
                      <div className="flex items-center gap-1">
                        <span className={cn("text-xs px-1.5 py-0.5 rounded", s.status === "active" ? "bg-green-500/10 text-green-400" : "bg-muted text-muted-foreground")}>{s.status}</span>
                        <Button variant="ghost" size="icon" className="h-7 w-7 text-muted-foreground hover:text-destructive" onClick={() => deleteScheduledReport.mutate(s.id)}><Trash2 className="w-3.5 h-3.5" /></Button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </SectionCard>
        </div>
      )}

      <CreateReportDialog open={showCreate} onOpenChange={setShowCreate} onCreate={createReport} domains={DOMAINS} visTypes={VISUALIZATION_TYPES} userName={user?.full_name || user?.email} />
      <ScheduleReportDialog open={showSchedule} onOpenChange={setShowSchedule} onCreate={createScheduledReport} reports={reports || []} />
    </AnalyticsWorkspace>
  );
}

function CreateReportDialog({ open, onOpenChange, onCreate, domains, visTypes, userName }) {
  const [name, setName] = useState("");
  const [domain, setDomain] = useState(domains[0].key);
  const [visType, setVisType] = useState(visTypes[0].key);
  const [description, setDescription] = useState("");

  const handleCreate = () => {
    if (!name.trim()) return;
    onCreate.mutate({
      name, description, domain, visualizationType: visType,
      visibility: "organization", ownerName: userName,
      fieldSelectionsJson: "[]", filterDefinitionJson: "{}", groupDefinitionJson: "[]", sortDefinitionJson: "[]",
    }, { onSuccess: () => { onOpenChange(false); setName(""); setDescription(""); } });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader><DialogTitle>Create Report Definition</DialogTitle></DialogHeader>
        <div className="space-y-3 py-2">
          <div className="space-y-1.5"><Label>Report Name</Label><Input value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Monthly WO Summary" /></div>
          <div className="space-y-1.5"><Label>Domain</Label>
            <Select value={domain} onValueChange={setDomain}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent>{domains.map((d) => <SelectItem key={d.key} value={d.key}>{d.label}</SelectItem>)}</SelectContent></Select>
          </div>
          <div className="space-y-1.5"><Label>Visualization</Label>
            <Select value={visType} onValueChange={setVisType}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent>{visTypes.map((v) => <SelectItem key={v.key} value={v.key}>{v.label}</SelectItem>)}</SelectContent></Select>
          </div>
          <div className="space-y-1.5"><Label>Description (optional)</Label><Input value={description} onChange={(e) => setDescription(e.target.value)} placeholder="What this report shows..." /></div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button onClick={handleCreate} disabled={!name.trim() || onCreate.isPending}>Create</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function ScheduleReportDialog({ open, onOpenChange, onCreate, reports }) {
  const [reportId, setReportId] = useState("");
  const [name, setName] = useState("");
  const [scheduleRule, setScheduleRule] = useState("weekly");
  const [format, setFormat] = useState("pdf");
  const [deliveryTime, setDeliveryTime] = useState("08:00");

  const handleCreate = () => {
    if (!reportId || !name.trim()) return;
    const report = reports.find((r) => r.id === reportId);
    onCreate.mutate({
      reportDefinitionId: reportId, reportDefinitionName: report?.name || "",
      name, scheduleRule, format, deliveryTime, timeZone: "America/Chicago",
    }, { onSuccess: () => { onOpenChange(false); setName(""); setReportId(""); } });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader><DialogTitle>Schedule Report Delivery</DialogTitle></DialogHeader>
        <div className="space-y-3 py-2">
          <div className="space-y-1.5"><Label>Report</Label>
            <Select value={reportId} onValueChange={setReportId}><SelectTrigger><SelectValue placeholder="Select report..." /></SelectTrigger><SelectContent>{reports.map((r) => <SelectItem key={r.id} value={r.id}>{r.name}</SelectItem>)}</SelectContent></Select>
          </div>
          <div className="space-y-1.5"><Label>Schedule Name</Label><Input value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Weekly WO Summary" /></div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5"><Label>Frequency</Label>
              <Select value={scheduleRule} onValueChange={setScheduleRule}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent>
                <SelectItem value="daily">Daily</SelectItem><SelectItem value="weekly">Weekly</SelectItem><SelectItem value="monthly">Monthly</SelectItem><SelectItem value="quarterly">Quarterly</SelectItem>
              </SelectContent></Select>
            </div>
            <div className="space-y-1.5"><Label>Format</Label>
              <Select value={format} onValueChange={setFormat}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent>
                <SelectItem value="pdf">PDF</SelectItem><SelectItem value="csv">CSV</SelectItem><SelectItem value="xlsx">Excel</SelectItem><SelectItem value="email_summary">Email Summary</SelectItem>
              </SelectContent></Select>
            </div>
          </div>
          <div className="space-y-1.5"><Label>Delivery Time</Label><Input type="time" value={deliveryTime} onChange={(e) => setDeliveryTime(e.target.value)} /></div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button onClick={handleCreate} disabled={!reportId || !name.trim() || onCreate.isPending}><Send className="w-3.5 h-3.5" /> Schedule</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}