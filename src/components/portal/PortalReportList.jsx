import React, { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { FileText, ShieldCheck, ChevronRight } from "lucide-react";
import SectionCard from "@/components/shared/SectionCard";
import EmptyState from "@/components/shared/EmptyState";
import { TableSkeleton } from "@/components/shared/States";
import SignoffBadge from "@/components/portal/SignoffBadge";
import ReportFilters from "@/components/portal/ReportFilters";
import { DlrStatusBadge, JsaStatusBadge } from "@/components/field/FieldStatusBadges";
import { usePortalReports } from "@/lib/hooks/usePortal";
import { signoffStatusOf, reportNumber } from "@/lib/portal/reportSignoff";
import { formatDate, formatNumber } from "@/lib/format";

const EMPTY_FILTERS = { from: "", to: "", employee: "", job: "", project: "", status: "" };

const employeeOf = (r) => r.foremanName || r.createdByName || "";
const jobOf = (r) => r.workOrderNumber || r.projectNumber || "";

export default function PortalReportList({ type }) {
  const { data: reports, isLoading } = usePortalReports(type);
  const [filters, setFilters] = useState(EMPTY_FILTERS);

  const source = reports || [];

  const options = useMemo(
    () => ({
      employees: [...new Set(source.map(employeeOf).filter(Boolean))].sort(),
      jobs: [...new Set(source.map(jobOf).filter(Boolean))].sort(),
      projects: [...new Set(source.map((r) => r.projectName).filter(Boolean))].sort(),
    }),
    [source]
  );

  const rows = useMemo(
    () =>
      source.filter((r) => {
        const date = String(r.workDate || "");
        if (filters.from && date < filters.from) return false;
        if (filters.to && date > filters.to) return false;
        if (filters.employee && employeeOf(r) !== filters.employee) return false;
        if (filters.job && jobOf(r) !== filters.job) return false;
        if (filters.project && r.projectName !== filters.project) return false;
        if (filters.status && signoffStatusOf(r) !== filters.status) return false;
        return true;
      }),
    [source, filters]
  );

  if (isLoading) return <TableSkeleton rows={5} cols={4} />;

  if (source.length === 0) {
    return (
      <EmptyState
        icon={type === "dlr" ? FileText : ShieldCheck}
        title={`No ${type === "dlr" ? "daily labor reports" : "safety reports"} yet`}
        description="Reports submitted for your work orders and projects will appear here for review and signature."
      />
    );
  }

  return (
    <SectionCard title={`${rows.length} of ${source.length} reports`} noBodyPadding>
      <ReportFilters value={filters} onChange={setFilters} options={options} />

      {rows.length === 0 ? (
        <EmptyState
          icon={type === "dlr" ? FileText : ShieldCheck}
          title="No reports match these filters"
          description="Adjust the date range or clear filters to see more."
        />
      ) : (
        <>
          {/* Desktop table */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs text-muted-foreground border-b border-border">
                  <th className="px-4 py-2.5 font-medium">Report</th>
                  <th className="px-3 py-2.5 font-medium">Job / Project</th>
                  <th className="px-3 py-2.5 font-medium">Work date</th>
                  <th className="px-3 py-2.5 font-medium">Employee</th>
                  <th className="px-3 py-2.5 font-medium">Approval</th>
                  <th className="w-8" />
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {rows.map((r) => {
                  const href = `/portal/reports/${type}/${r.id}`;
                  return (
                    <tr key={r.id} className="hover:bg-accent/30 transition-colors">
                      <td className="px-4 py-3">
                        <Link to={href} className="font-mono text-xs font-medium text-primary hover:underline">
                          {reportNumber(r, type)}
                        </Link>
                        <p className="text-[11px] text-muted-foreground truncate max-w-[220px]">
                          {type === "dlr" ? r.workSummary || r.customerName : r.jobDescription || r.customerName}
                        </p>
                      </td>
                      <td className="px-3 py-3 text-xs">
                        <p className="truncate max-w-[180px]">{jobOf(r) || "—"}</p>
                        <p className="text-muted-foreground truncate max-w-[180px]">
                          {r.projectName || r.siteName || r.customerName || "—"}
                        </p>
                      </td>
                      <td className="px-3 py-3 text-xs text-muted-foreground whitespace-nowrap">
                        {formatDate(r.workDate)}
                      </td>
                      <td className="px-3 py-3 text-xs">
                        <p>{employeeOf(r) || "—"}</p>
                        {type === "dlr" && (
                          <p className="text-muted-foreground">{formatNumber(r.totalLaborHours || 0)} hrs</p>
                        )}
                      </td>
                      <td className="px-3 py-3">
                        <SignoffBadge status={signoffStatusOf(r)} />
                        <div className="mt-1">
                          {type === "dlr" ? (
                            <DlrStatusBadge status={r.status} />
                          ) : (
                            <JsaStatusBadge status={r.status} />
                          )}
                        </div>
                      </td>
                      <td className="pr-3">
                        <Link to={href} aria-label="Open report" className="text-muted-foreground hover:text-foreground">
                          <ChevronRight className="w-4 h-4" />
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Mobile / tablet cards */}
          <div className="md:hidden divide-y divide-border">
            {rows.map((r) => {
              const href = `/portal/reports/${type}/${r.id}`;
              return (
                <Link key={r.id} to={href} className="block p-4 active:bg-accent/40">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="font-mono text-xs font-medium text-primary">{reportNumber(r, type)}</p>
                      <p className="text-sm mt-0.5 truncate">
                        {type === "dlr" ? r.workSummary || r.customerName : r.jobDescription || r.customerName}
                      </p>
                      <p className="text-xs text-muted-foreground mt-1 truncate">
                        {jobOf(r) || "—"} · {formatDate(r.workDate)}
                      </p>
                      <p className="text-xs text-muted-foreground truncate">{employeeOf(r) || "—"}</p>
                    </div>
                    <SignoffBadge status={signoffStatusOf(r)} />
                  </div>
                </Link>
              );
            })}
          </div>
        </>
      )}
    </SectionCard>
  );
}