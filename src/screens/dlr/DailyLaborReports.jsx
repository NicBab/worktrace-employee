import React, { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { FileText, Clock, AlertCircle, CheckCircle2, Plus, ChevronRight, Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import PageHeader from "@/components/shared/PageHeader";
import SectionCard from "@/components/shared/SectionCard";
import EmptyState from "@/components/shared/EmptyState";
import { TableSkeleton } from "@/components/shared/States";
import ReportFilterBar from "@/components/reports/ReportFilterBar";
import ReportPdfActions from "@/components/reports/ReportPdfActions";
import CreateReportDialog from "@/components/reports/CreateReportDialog";

import { useDlrs } from "@/lib/hooks/useField";
import { useOrg } from "@/lib/org/OrgContext";
import { DlrStatusBadge } from "@/components/field/FieldStatusBadges";
import { formatDate, formatNumber } from "@/lib/format";
import { DLR_STATUSES, dlrStatusByKey } from "@/lib/ops/fieldConfig";
import {
  emptyReportFilters, reportEmployeeNames, distinctValues, matchesSearch, matchesEmployee,
  matchesReportType, withinDateRange, sortReports, REPORT_TYPE_OPTIONS,
} from "@/lib/reports/reportFilters";
import { downloadCsv, exportFilename } from "@/lib/reports/reportExport";
import { dlrPdf } from "@/lib/reports/reportPdf";

const EMPLOYEE_FIELDS = ["foremanName", "fieldSupervisorName", "createdByName", "submittedByName"];
const SEARCH_FIELDS = [
  "dlrNumber", "workOrderNumber", "projectNumber", "customerName", "projectName", "siteName", "crewName",
  ...EMPLOYEE_FIELDS, "workSummary", "progressNotes", "internalNotes",
];

const EXPORT_COLUMNS = [
  { label: "Report #", value: (r) => r.dlrNumber },
  { label: "Report Type", value: (r) => (Number(r.version || 1) > 1 ? "Revision" : "Original") },
  { label: "Status", value: (r) => dlrStatusByKey(r.status)?.label || r.status },
  { label: "Date", value: (r) => r.workDate },
  { label: "Job #", value: (r) => r.workOrderNumber || r.projectNumber || "" },
  { label: "Customer", value: (r) => r.customerName },
  { label: "Project", value: (r) => r.projectName },
  { label: "Site", value: (r) => r.siteName },
  { label: "Crew", value: (r) => r.crewName },
  { label: "Foreman", value: (r) => r.foremanName },
  { label: "Field Supervisor", value: (r) => r.fieldSupervisorName },
  { label: "Labor Hours", value: (r) => r.totalLaborHours ?? 0 },
  { label: "Headcount", value: (r) => r.headcount ?? 0 },
];

const STATUS_OPTIONS = DLR_STATUSES.map((s) => ({ value: s.key, label: s.label }));

export default function DailyLaborReports() {
  const navigate = useNavigate();
  const { can } = useOrg();
  const { data: dlrs, isLoading } = useDlrs();
  const [search, setSearch] = useState("");
  const [filters, setFilters] = useState(emptyReportFilters);
  const [sortKey, setSortKey] = useState("date");
  const [sortDir, setSortDir] = useState("desc");
  const [createOpen, setCreateOpen] = useState(false);

  const todayStr = new Date().toDateString();

  const kpis = useMemo(() => {
    const list = dlrs || [];
    return {
      today: list.filter((d) => d.workDate && new Date(d.workDate).toDateString() === todayStr).length,
      awaitingReview: list.filter((d) => d.status === "awaiting_supervisor_review").length,
      awaitingSignature: list.filter((d) => d.status === "awaiting_customer_signature").length,
      totalHours: list.reduce((sum, d) => sum + (d.totalLaborHours || 0), 0),
    };
  }, [dlrs, todayStr]);

  const employees = useMemo(() => reportEmployeeNames(dlrs, EMPLOYEE_FIELDS), [dlrs]);
  const jobs = useMemo(() => {
    const set = new Set([...distinctValues(dlrs, "workOrderNumber"), ...distinctValues(dlrs, "projectNumber")]);
    return [...set].sort((a, b) => String(a).localeCompare(String(b)));
  }, [dlrs]);
  const customers = useMemo(() => distinctValues(dlrs, "customerName"), [dlrs]);
  const projects = useMemo(() => distinctValues(dlrs, "projectName"), [dlrs]);

  const filtered = useMemo(() => {
    const list = (dlrs || []).filter((d) =>
      matchesSearch(d, search, SEARCH_FIELDS) &&
      matchesEmployee(d, filters.employee, EMPLOYEE_FIELDS) &&
      (!filters.jobNumber || (d.workOrderNumber || d.projectNumber) === filters.jobNumber) &&
      (!filters.customerName || d.customerName === filters.customerName) &&
      (!filters.projectName || d.projectName === filters.projectName) &&
      matchesReportType(d, filters.reportType) &&
      (!filters.status || d.status === filters.status) &&
      withinDateRange(d.workDate, filters.dateFrom, filters.dateTo)
    );
    return sortReports(list, sortKey, sortDir);
  }, [dlrs, search, filters, sortKey, sortDir]);

  const clearFilters = () => {
    setFilters(emptyReportFilters());
    setSearch("");
  };

  const handleExport = () => {
    downloadCsv(exportFilename("daily-labor-reports"), EXPORT_COLUMNS, filtered);
  };

  if (isLoading) return (
    <div className="space-y-6">
      <PageHeader title="Daily Labor Reports" icon={FileText} />
      <TableSkeleton />
    </div>
  );

  return (
    <div className="space-y-6 wt-animate-in">
      <PageHeader
        title="Daily Labor Reports"
        description="Field reporting with labor, materials, equipment, signatures, and PDF delivery."
        icon={FileText}
        breadcrumbs={[{ label: "Daily Labor Reports" }]}
        actions={
          can("dlr", "create") && (
            <Button size="sm" onClick={() => setCreateOpen(true)}>
              <Plus className="w-4 h-4" /> New Report
            </Button>
          )
        }
      />

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <div className="wt-surface p-4">
          <div className="flex items-center justify-between"><p className="text-xs font-medium text-muted-foreground">DLRs Today</p><Clock className="w-4 h-4 text-primary" /></div>
          <p className="text-2xl font-semibold mt-1">{kpis.today}</p>
        </div>
        <div className="wt-surface p-4">
          <div className="flex items-center justify-between"><p className="text-xs font-medium text-muted-foreground">Awaiting Review</p><AlertCircle className="w-4 h-4 text-amber-400" /></div>
          <p className="text-2xl font-semibold mt-1">{kpis.awaitingReview}</p>
        </div>
        <div className="wt-surface p-4">
          <div className="flex items-center justify-between"><p className="text-xs font-medium text-muted-foreground">Awaiting Signature</p><AlertCircle className="w-4 h-4 text-amber-400" /></div>
          <p className="text-2xl font-semibold mt-1">{kpis.awaitingSignature}</p>
        </div>
        <div className="wt-surface p-4">
          <div className="flex items-center justify-between"><p className="text-xs font-medium text-muted-foreground">Total Labor Hours</p><CheckCircle2 className="w-4 h-4 text-emerald-400" /></div>
          <p className="text-2xl font-semibold mt-1">{formatNumber(kpis.totalHours, true)}</p>
        </div>
      </div>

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
        {can("dlr", "export") && (
          <Button variant="outline" size="sm" className="h-9 gap-1.5 text-xs" onClick={handleExport} disabled={filtered.length === 0}>
            <Download className="w-3.5 h-3.5" /> Export
          </Button>
        )}
      </ReportFilterBar>

      <SectionCard
        title="Report Queue"
        description={`${filtered.length} of ${(dlrs || []).length} report(s)`}
        noBodyPadding
      >
        {filtered.length === 0 ? (
          <EmptyState
            icon={FileText}
            title="No reports match"
            description="Adjust your search or clear the filters to see more results."
            action={<Button variant="outline" size="sm" onClick={clearFilters}>Clear Filters</Button>}
          />
        ) : (
          <div className="divide-y divide-border">
            {filtered.map((dlr) => (
              <div key={dlr.id} className="flex items-center gap-1 px-2 sm:px-4 hover:bg-accent/40 transition-colors">
                <button
                  onClick={() => navigate(`/dlr/${dlr.id}`)}
                  className="flex items-center gap-4 flex-1 min-w-0 py-3 text-left"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-xs font-mono font-medium text-primary">{dlr.dlrNumber}</span>
                      <DlrStatusBadge status={dlr.status} />
                      {Number(dlr.version || 1) > 1 && (
                        <span className="text-[10px] text-muted-foreground">v{dlr.version}</span>
                      )}
                    </div>
                    <p className="text-sm font-medium truncate">{dlr.workOrderNumber || dlr.projectNumber || dlr.projectName || "—"} · {dlr.customerName || "—"}</p>
                    <p className="text-xs text-muted-foreground truncate">
                      {dlr.siteName || "—"} · {formatDate(dlr.workDate)} · {dlr.foremanName || dlr.createdByName || "—"}
                    </p>
                  </div>
                  <div className="text-right shrink-0 hidden sm:block">
                    <p className="text-sm font-medium">{formatNumber(dlr.totalLaborHours || 0)} hrs</p>
                    <p className="text-xs text-muted-foreground">{dlr.headcount || 0} crew</p>
                  </div>
                  <ChevronRight className="w-4 h-4 text-muted-foreground shrink-0" />
                </button>
                <ReportPdfActions build={() => dlrPdf(dlr)} filename={`${dlr.dlrNumber || "DLR"}.pdf`} />
              </div>
            ))}
          </div>
        )}
      </SectionCard>

      <CreateReportDialog open={createOpen} onOpenChange={setCreateOpen} reportType="dlr" />
    </div>
  );
}