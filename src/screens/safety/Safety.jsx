import React, { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ShieldCheck, AlertTriangle, FileCheck, Clock, Plus, ChevronRight, Flag, Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import PageHeader from "@/components/shared/PageHeader";
import SectionCard from "@/components/shared/SectionCard";
import EmptyState from "@/components/shared/EmptyState";
import { TableSkeleton } from "@/components/shared/States";
import ReportFilterBar from "@/components/reports/ReportFilterBar";
import ReportPdfActions from "@/components/reports/ReportPdfActions";
import CreateReportDialog from "@/components/reports/CreateReportDialog";

import { useJsas } from "@/lib/hooks/useField";
import { useWorkOrders } from "@/lib/hooks/useOps";
import { useOrg } from "@/lib/org/OrgContext";
import { JsaStatusBadge, RiskBandBadge } from "@/components/field/FieldStatusBadges";
import { formatDate } from "@/lib/format";
import { JSA_STATUSES, jsaStatusByKey } from "@/lib/ops/fieldConfig";
import {
  emptyReportFilters, reportEmployeeNames, distinctValues, matchesSearch, matchesEmployee,
  matchesReportType, withinDateRange, sortReports, REPORT_TYPE_OPTIONS,
} from "@/lib/reports/reportFilters";
import { downloadCsv, exportFilename } from "@/lib/reports/reportExport";
import { jsaPdf } from "@/lib/reports/reportPdf";

const EMPLOYEE_FIELDS = ["foremanName", "fieldSupervisorName", "createdByName"];
const SEARCH_FIELDS = [
  "jsaNumber", "workOrderNumber", "projectNumber", "customerName", "projectName", "siteName", "crewName",
  ...EMPLOYEE_FIELDS, "jobDescription", "scope",
];

const EXPORT_COLUMNS = [
  { label: "Report #", value: (r) => r.jsaNumber },
  { label: "Report Type", value: (r) => (Number(r.version || 1) > 1 ? "Revision" : "Original") },
  { label: "Status", value: (r) => jsaStatusByKey(r.status)?.label || r.status },
  { label: "Date", value: (r) => r.workDate },
  { label: "Job #", value: (r) => r.workOrderNumber || r.projectNumber || "" },
  { label: "Customer", value: (r) => r.customerName },
  { label: "Project", value: (r) => r.projectName },
  { label: "Site", value: (r) => r.siteName },
  { label: "Job Description", value: (r) => r.jobDescription },
  { label: "Crew", value: (r) => r.crewName },
  { label: "Foreman", value: (r) => r.foremanName },
  { label: "Field Supervisor", value: (r) => r.fieldSupervisorName },
  { label: "Highest Risk", value: (r) => r.highestRiskBand || "" },
  { label: "Critical Hazard", value: (r) => (r.hasCriticalHazard ? "Yes" : "No") },
];

const STATUS_OPTIONS = JSA_STATUSES.map((s) => ({ value: s.key, label: s.label }));

export default function Safety() {
  const navigate = useNavigate();
  const { can } = useOrg();
  const { data: jsas, isLoading } = useJsas();
  const { data: workOrders } = useWorkOrders();
  const [search, setSearch] = useState("");
  const [filters, setFilters] = useState(emptyReportFilters);
  const [sortKey, setSortKey] = useState("date");
  const [sortDir, setSortDir] = useState("desc");
  const [createOpen, setCreateOpen] = useState(false);

  const todayStr = new Date().toDateString();

  const kpis = useMemo(() => {
    const list = jsas || [];
    return {
      approved: list.filter((j) => j.status === "approved").length,
      awaitingReview: list.filter((j) => j.status === "awaiting_supervisor_review").length,
      highRisk: list.filter((j) => j.highestRiskBand === "high" || j.highestRiskBand === "critical").length,
      today: list.filter((j) => j.workDate && new Date(j.workDate).toDateString() === todayStr).length,
    };
  }, [jsas, todayStr]);

  const employees = useMemo(() => reportEmployeeNames(jsas, EMPLOYEE_FIELDS), [jsas]);
  const jobs = useMemo(() => {
    const set = new Set([...distinctValues(jsas, "workOrderNumber"), ...distinctValues(jsas, "projectNumber")]);
    return [...set].sort((a, b) => String(a).localeCompare(String(b)));
  }, [jsas]);
  const customers = useMemo(() => distinctValues(jsas, "customerName"), [jsas]);
  const projects = useMemo(() => distinctValues(jsas, "projectName"), [jsas]);

  const filtered = useMemo(() => {
    const list = (jsas || []).filter((j) =>
      matchesSearch(j, search, SEARCH_FIELDS) &&
      matchesEmployee(j, filters.employee, EMPLOYEE_FIELDS) &&
      (!filters.jobNumber || (j.workOrderNumber || j.projectNumber) === filters.jobNumber) &&
      (!filters.customerName || j.customerName === filters.customerName) &&
      (!filters.projectName || j.projectName === filters.projectName) &&
      matchesReportType(j, filters.reportType) &&
      (!filters.status || j.status === filters.status) &&
      withinDateRange(j.workDate, filters.dateFrom, filters.dateTo)
    );
    return sortReports(list, sortKey, sortDir);
  }, [jsas, search, filters, sortKey, sortDir]);

  const blockedWos = useMemo(
    () => (workOrders || []).filter((w) => w.status === "safety_hold"),
    [workOrders]
  );

  const clearFilters = () => {
    setFilters(emptyReportFilters());
    setSearch("");
  };

  const handleExport = () => {
    downloadCsv(exportFilename("safety-reports"), EXPORT_COLUMNS, filtered);
  };

  if (isLoading) return (
    <div className="space-y-6">
      <PageHeader title="Safety" icon={ShieldCheck} description="Job Safety Analysis, hazard tracking, and safety compliance." />
      <TableSkeleton />
    </div>
  );

  return (
    <div className="space-y-6 wt-animate-in">
      <PageHeader
        title="Safety"
        description="Job Safety Analysis, hazard tracking, and safety compliance."
        icon={ShieldCheck}
        breadcrumbs={[{ label: "Safety" }]}
        actions={
          can("safety", "create") && (
            <Button size="sm" onClick={() => setCreateOpen(true)}>
              <Plus className="w-4 h-4" /> New Report
            </Button>
          )
        }
      />

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <SimpleKpi label="JSAs Today" value={kpis.today} icon={Clock} />
        <SimpleKpi label="Awaiting Review" value={kpis.awaitingReview} icon={FileCheck} color="text-amber-400" />
        <SimpleKpi label="High / Critical Risk" value={kpis.highRisk} icon={AlertTriangle} color="text-orange-400" />
        <SimpleKpi label="Approved" value={kpis.approved} icon={ShieldCheck} color="text-emerald-400" />
      </div>

      {blockedWos.length > 0 && (
        <SectionCard>
          <div className="flex items-center gap-3">
            <div className="grid place-items-center h-10 w-10 rounded-lg bg-amber-500/10 text-amber-400">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="text-sm font-semibold">{blockedWos.length} Work Order(s) on Safety Hold</h3>
              <p className="text-xs text-muted-foreground truncate">
                {blockedWos.map((w) => w.workOrderNumber).join(", ")}
              </p>
            </div>
            <Button size="sm" variant="outline" onClick={() => navigate("/work-orders")}>View</Button>
          </div>
        </SectionCard>
      )}

      <ReportFilterBar
        search={search}
        onSearchChange={setSearch}
        filters={filters}
        onFilterChange={setFilters}
        onClear={clearFilters}
        employees={employees}
        jobs={jobs}
        customers={customers}
        projects={projects}
        reportTypes={REPORT_TYPE_OPTIONS}
        statuses={STATUS_OPTIONS}
        sortKey={sortKey}
        sortDirection={sortDir}
        onSortChange={(key, dir) => { setSortKey(key); setSortDir(dir); }}
      >
        {can("safety", "export") && (
          <Button variant="outline" size="sm" className="h-9 gap-1.5 text-xs" onClick={handleExport} disabled={filtered.length === 0}>
            <Download className="w-3.5 h-3.5" /> Export
          </Button>
        )}
      </ReportFilterBar>

      <SectionCard
        title="JSA Queue"
        description={`${filtered.length} of ${(jsas || []).length} JSA(s)`}
        noBodyPadding
      >
        {filtered.length === 0 ? (
          <EmptyState
            icon={ShieldCheck}
            title="No reports match"
            description="Adjust your search or clear the filters to see more results."
            action={<Button variant="outline" size="sm" onClick={clearFilters}>Clear Filters</Button>}
          />
        ) : (
          <div className="divide-y divide-border">
            {filtered.map((jsa) => (
              <div key={jsa.id} className="flex items-center gap-1 px-2 sm:px-4 hover:bg-accent/40 transition-colors">
                <button
                  onClick={() => navigate(`/safety/jsa/${jsa.id}`)}
                  className="flex items-center gap-4 flex-1 min-w-0 py-3 text-left"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 mb-1 flex-wrap">
                      <span className="text-xs font-mono font-medium text-primary">{jsa.jsaNumber}</span>
                      <JsaStatusBadge status={jsa.status} />
                      {Number(jsa.version || 1) > 1 && (
                        <span className="text-[10px] text-muted-foreground">v{jsa.version}</span>
                      )}
                      {jsa.hasCriticalHazard && (
                        <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-xs font-medium bg-rose-500/10 text-rose-400">
                          <Flag className="w-3 h-3" /> Critical
                        </span>
                      )}
                    </div>
                    <p className="text-sm font-medium truncate">
                      {jsa.jobDescription || jsa.workOrderNumber || "Untitled JSA"}
                    </p>
                    <p className="text-xs text-muted-foreground truncate">
                      {jsa.workOrderNumber || jsa.projectNumber || jsa.projectName || "—"} · {jsa.customerName || "—"} · {jsa.siteName || "—"} · {formatDate(jsa.workDate)}
                    </p>
                  </div>
                  {jsa.highestRiskBand && <RiskBandBadge band={jsa.highestRiskBand} />}
                  <ChevronRight className="w-4 h-4 text-muted-foreground shrink-0" />
                </button>
                <ReportPdfActions build={() => jsaPdf(jsa)} filename={`${jsa.jsaNumber || "JSA"}.pdf`} />
              </div>
            ))}
          </div>
        )}
      </SectionCard>

      <CreateReportDialog open={createOpen} onOpenChange={setCreateOpen} reportType="jsa" />
    </div>
  );
}

function SimpleKpi({ label, value, icon: Icon, color }) {
  return (
    <div className="wt-surface p-4">
      <div className="flex items-center justify-between">
        <p className="text-xs font-medium text-muted-foreground">{label}</p>
        {Icon && <Icon className={`w-4 h-4 ${color || "text-primary"}`} />}
      </div>
      <p className="text-2xl font-semibold tracking-tight tabular-nums mt-1">{value}</p>
    </div>
  );
}