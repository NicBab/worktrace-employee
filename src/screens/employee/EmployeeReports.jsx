import React, { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { FileText, ShieldCheck, Plus, ArrowUpDown } from "lucide-react";
import SectionCard from "@/components/shared/SectionCard";
import TablePager from "@/components/shared/TablePager";
import EmployeeFilterBar from "@/components/employee/EmployeeFilterBar";
import CreateReportDialog from "@/components/reports/CreateReportDialog";
import { Button } from "@/components/ui/button";
import { DlrStatusBadge, JsaStatusBadge } from "@/components/field/FieldStatusBadges";
import SignoffBadge from "@/components/portal/SignoffBadge";
import { signoffStatusOf } from "@/lib/portal/reportSignoff";
import { useEmployeeContext } from "@/components/employee/EmployeeContext";
import { useMemberDlrs, useMemberJsas } from "@/lib/hooks/useEmployee";
import { useTableState } from "@/lib/hooks/useTableState";
import { DLR_STATUSES, JSA_STATUSES } from "@/lib/ops/fieldConfig";
import { formatDate } from "@/lib/format";
import { cn } from "@/lib/utils";

const TABS = [
  { key: "dlr", label: "Daily Labor Reports", icon: FileText, module: "dlr" },
  { key: "jsa", label: "Safety Reports", icon: ShieldCheck, module: "safety" },
];

export default function EmployeeReports() {
  const { member, can } = useEmployeeContext();
  const [params, setParams] = useSearchParams();
  const [tab, setTab] = useState(params.get("new") === "jsa" ? "jsa" : "dlr");
  const [dialog, setDialog] = useState(null);
  const [status, setStatus] = useState("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");

  useEffect(() => {
    const requested = params.get("new");
    if (requested === "dlr" || requested === "jsa") {
      setTab(requested);
      setDialog(requested);
      setParams({}, { replace: true });
    }
  }, []);

  const { data: dlrs } = useMemberDlrs(member?.id);
  const { data: jsas } = useMemberJsas(member?.id);

  const isDlr = tab === "dlr";
  const statuses = isDlr ? DLR_STATUSES : JSA_STATUSES;

  const rows = useMemo(() => {
    const source = isDlr ? dlrs : jsas;
    return (source || []).filter((r) => {
      if (status && r.status !== status) return false;
      if (from && String(r.workDate || "") < from) return false;
      if (to && String(r.workDate || "") > to) return false;
      return true;
    });
  }, [isDlr, dlrs, jsas, status, from, to]);

  const table = useTableState({
    items: rows,
    searchFields: ["dlrNumber", "jsaNumber", "workOrderNumber", "projectNumber", "projectName", "customerName", "workSummary", "jobDescription"],
    initialSortKey: "workDate",
    initialSortDir: "desc",
    pageSize: 15,
  });

  const canCreate = can(isDlr ? "dlr" : "safety", "create");

  return (
    <div className="space-y-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold">My Reports</h1>
          <p className="text-sm text-muted-foreground">Daily labor and safety reports you created.</p>
        </div>
        {canCreate && (
          <Button size="sm" onClick={() => setDialog(tab)}>
            <Plus className="w-3.5 h-3.5" /> New {isDlr ? "DLR" : "Safety Report"}
          </Button>
        )}
      </div>

      <div className="flex gap-2">
        {TABS.map(({ key, label, icon: Icon }) => (
          <button
            key={key}
            onClick={() => { setTab(key); setStatus(""); }}
            className={cn(
              "flex items-center gap-2 h-9 px-3 rounded-lg border text-sm transition-colors",
              tab === key
                ? "border-primary/40 bg-primary/10 text-primary font-medium"
                : "border-border text-muted-foreground hover:bg-accent/50"
            )}
          >
            <Icon className="w-4 h-4" /> {label}
          </button>
        ))}
      </div>

      <SectionCard noBodyPadding>
        <EmployeeFilterBar
          search={table.search}
          onSearch={table.setSearch}
          placeholder="Search report #, job, customer…"
          status={status}
          onStatus={setStatus}
          statusOptions={statuses.map((s) => ({ value: s.key, label: s.label }))}
          from={from}
          to={to}
          onFrom={setFrom}
          onTo={setTo}
        />

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs text-muted-foreground border-b border-border">
                <Th onClick={() => table.toggleSort(isDlr ? "dlrNumber" : "jsaNumber")}>Report</Th>
                <Th>Job</Th>
                <Th onClick={() => table.toggleSort("workDate")}>Work date</Th>
                <Th>{isDlr ? "Hours" : "Risk"}</Th>
                <Th>Status</Th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {table.rows.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-10 text-center text-sm text-muted-foreground">
                    No {isDlr ? "labor" : "safety"} reports yet.
                  </td>
                </tr>
              ) : (
                table.rows.map((row) => {
                  const jobLabel =
                    row.workOrderNumber || row.projectNumber || row.projectName || row.customerName || "—";
                  const href = isDlr ? `/dlr/${row.id}` : `/safety/jsa/${row.id}`;
                  return (
                    <tr key={row.id} className="hover:bg-accent/30 transition-colors">
                      <td className="px-3 py-2.5">
                        <Link to={href} className="font-mono text-xs font-medium text-primary hover:underline">
                          {isDlr ? row.dlrNumber : row.jsaNumber}
                        </Link>
                      </td>
                      <td className="px-3 py-2.5 max-w-[220px]">
                        <Link to={href} className="truncate block hover:underline">{jobLabel}</Link>
                        <span className="text-xs text-muted-foreground truncate block">
                          {row.customerName || "—"}
                        </span>
                      </td>
                      <td className="px-3 py-2.5 text-xs text-muted-foreground">
                        {formatDate(row.workDate, "MMM d, yyyy")}
                      </td>
                      <td className="px-3 py-2.5 text-xs tabular-nums">
                        {isDlr
                          ? Number(row.totalLaborHours || 0).toFixed(1)
                          : row.highestRiskBand || "—"}
                      </td>
                      <td className="px-3 py-2.5">
                        {isDlr ? <DlrStatusBadge status={row.status} /> : <JsaStatusBadge status={row.status} />}
                        {row.customerSignoffStatus && (
                          <div className="mt-1">
                            <SignoffBadge status={signoffStatusOf(row)} />
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        <TablePager page={table.page} pageCount={table.pageCount} total={table.total} onPage={table.setPage} />
      </SectionCard>

      <CreateReportDialog
        open={!!dialog}
        onOpenChange={(open) => !open && setDialog(null)}
        reportType={dialog || "dlr"}
        member={member}
      />
    </div>
  );
}

function Th({ children, onClick }) {
  return (
    <th className="px-3 py-2 font-medium">
      {onClick ? (
        <button onClick={onClick} className="inline-flex items-center gap-1 hover:text-foreground">
          {children} <ArrowUpDown className="w-3 h-3 opacity-60" />
        </button>
      ) : (
        children
      )}
    </th>
  );
}