"use client";
import React, { useMemo, useState } from "react";
import { Link } from "@/lib/navigation";
import { ClipboardList, FolderKanban, ArrowUpDown } from "lucide-react";
import SectionCard from "@/components/shared/SectionCard";
import TablePager from "@/components/shared/TablePager";
import EmployeeFilterBar from "@/components/employee/EmployeeFilterBar";
import { WOStatusBadge, ProjectStatusBadge } from "@/components/ops/StatusBadges";
import { useEmployeeContext } from "@/components/employee/EmployeeContext";
import { useAssignedWorkOrders, useAuthorizedProjects } from "@/lib/hooks/useEmployee";
import { useTableState } from "@/lib/hooks/useTableState";
import { formatDate } from "@/lib/format";
import { cn } from "@/lib/utils";

const TABS = [
  { key: "jobs", label: "My Jobs", icon: ClipboardList },
  { key: "projects", label: "My Projects", icon: FolderKanban },
];

export default function EmployeeWork() {
  const { member } = useEmployeeContext();
  const [tab, setTab] = useState("jobs");
  const [status, setStatus] = useState("");

  const { data: jobs } = useAssignedWorkOrders(member?.id);
  const { data: projects } = useAuthorizedProjects(member?.id);

  const jobStatuses = useMemo(
    () => [...new Set((jobs || []).map((j) => j.status).filter(Boolean))],
    [jobs]
  );
  const projectStatuses = useMemo(
    () => [...new Set((projects || []).map((p) => p.status).filter(Boolean))],
    [projects]
  );

  const jobList = useMemo(
    () => (jobs || []).filter((j) => !status || j.status === status),
    [jobs, status]
  );
  const projectList = useMemo(
    () => (projects || []).filter((p) => !status || p.status === status),
    [projects, status]
  );

  const jobTable = useTableState({
    items: jobList,
    searchFields: ["workOrderNumber", "title", "customerName", "siteName", "projectName"],
    initialSortKey: "scheduledStartAt",
    initialSortDir: "asc",
    pageSize: 12,
  });
  const projectTable = useTableState({
    items: projectList,
    searchFields: ["projectNumber", "name", "customerId"],
    initialSortKey: "updated_date",
    initialSortDir: "desc",
    pageSize: 12,
  });

  const active = tab === "jobs" ? jobTable : projectTable;

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-semibold">My Work</h1>
        <p className="text-sm text-muted-foreground">Jobs and projects you are authorized to work on.</p>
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
          search={active.search}
          onSearch={active.setSearch}
          placeholder={tab === "jobs" ? "Search job #, title, customer…" : "Search project # or name…"}
          status={status}
          onStatus={setStatus}
          statusOptions={(tab === "jobs" ? jobStatuses : projectStatuses).map((s) => ({
            value: s,
            label: s.replace(/_/g, " "),
          }))}
        />

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs text-muted-foreground border-b border-border">
                <Th onClick={() => active.toggleSort(tab === "jobs" ? "workOrderNumber" : "projectNumber")}>Number</Th>
                <Th onClick={() => active.toggleSort(tab === "jobs" ? "title" : "name")}>Name</Th>
                <Th>Customer</Th>
                <Th onClick={() => active.toggleSort(tab === "jobs" ? "scheduledStartAt" : "plannedEndAt")}>
                  {tab === "jobs" ? "Scheduled" : "Ends"}
                </Th>
                <Th>Status</Th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {active.rows.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-10 text-center text-sm text-muted-foreground">
                    {tab === "jobs" ? "No jobs assigned to you yet." : "No project access assigned yet."}
                  </td>
                </tr>
              ) : (
                active.rows.map((row) => (
                  <tr key={row.id} className="hover:bg-accent/30 transition-colors">
                    <td className="px-3 py-2.5">
                      <Link
                        to={tab === "jobs" ? `/mobile/work-orders/${row.id}` : `/projects/${row.id}`}
                        className="font-mono text-xs font-medium text-primary hover:underline"
                      >
                        {tab === "jobs" ? row.workOrderNumber : row.projectNumber || "—"}
                      </Link>
                    </td>
                    <td className="px-3 py-2.5 max-w-[240px]">
                      <Link to={tab === "jobs" ? `/mobile/work-orders/${row.id}` : `/projects/${row.id}`} className="truncate block hover:underline">
                        {tab === "jobs" ? row.title || "Untitled job" : row.name}
                      </Link>
                      <span className="text-xs text-muted-foreground truncate block">
                        {tab === "jobs" ? row.projectName || row.siteName || "—" : row.description || "—"}
                      </span>
                    </td>
                    <td className="px-3 py-2.5 text-xs text-muted-foreground truncate max-w-[180px]">
                      {row.customerName || row.customerId || "—"}
                    </td>
                    <td className="px-3 py-2.5 text-xs text-muted-foreground">
                      {formatDate(tab === "jobs" ? row.scheduledStartAt : row.plannedEndAt, "MMM d, yyyy")}
                    </td>
                    <td className="px-3 py-2.5">
                      {tab === "jobs" ? <WOStatusBadge status={row.status} /> : <ProjectStatusBadge status={row.status} />}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <TablePager
          page={active.page}
          pageCount={active.pageCount}
          total={active.total}
          onPage={active.setPage}
        />
      </SectionCard>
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