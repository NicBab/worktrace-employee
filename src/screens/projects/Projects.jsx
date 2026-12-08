import React, { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { FolderKanban, Plus, Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import PageHeader from "@/components/shared/PageHeader";
import SectionCard from "@/components/shared/SectionCard";
import SearchInput from "@/components/shared/SearchInput";
import EmptyState from "@/components/shared/EmptyState";
import { TableSkeleton } from "@/components/shared/States";
import { ProjectStatusBadge } from "@/components/ops/StatusBadges";
import { useProjects, useWorkOrders } from "@/lib/hooks/useOps";
import { useOrg } from "@/lib/org/OrgContext";
import { PROJECT_STATUSES } from "@/lib/ops/customerConfig";
import { formatDate } from "@/lib/format";

export default function Projects() {
  const navigate = useNavigate();
  const { can } = useOrg();
  const { data: projects, isLoading } = useProjects();
  const { data: workOrders } = useWorkOrders();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const woCountByProject = useMemo(() => {
    const map = {};
    (workOrders || []).forEach((w) => { if (w.projectId) map[w.projectId] = (map[w.projectId] || 0) + 1; });
    return map;
  }, [workOrders]);

  const filtered = useMemo(() => {
    if (!projects) return [];
    return projects.filter((p) => {
      if (statusFilter !== "all" && p.status !== statusFilter) return false;
      const q = search.toLowerCase();
      if (q && !`${p.name} ${p.projectNumber} ${p.projectManagerName}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [projects, search, statusFilter]);

  if (!can("projects", "view")) return <EmptyState icon={FolderKanban} title="No access" description="You don't have permission to view projects." />;

  return (
    <div className="space-y-6 wt-animate-in">
      <PageHeader
        breadcrumbs={[{ label: "Projects" }]}
        title="Projects"
        description="Group related work, schedules, costs, and documents."
        icon={FolderKanban}
        actions={<><Button variant="outline" size="sm" className="gap-1"><Download className="w-3.5 h-3.5" /> Export</Button>{can("projects", "create") && <Button size="sm" className="gap-1" onClick={() => navigate("/projects/new")}><Plus className="w-3.5 h-3.5" /> New Project</Button>}</>}
      />

      <SectionCard noBodyPadding>
        <div className="flex flex-col sm:flex-row gap-2 p-3 border-b border-border">
          <SearchInput value={search} onChange={setSearch} placeholder="Search projects…" className="flex-1" />
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="h-9 w-full sm:w-40 text-sm"><SelectValue placeholder="Status" /></SelectTrigger>
            <SelectContent><SelectItem value="all">All statuses</SelectItem>{PROJECT_STATUSES.map((s) => <SelectItem key={s.key} value={s.key}>{s.label}</SelectItem>)}</SelectContent>
          </Select>
        </div>

        {isLoading ? <TableSkeleton /> : filtered.length === 0 ? (
          <EmptyState icon={FolderKanban} title="No projects found" description="Try adjusting your filters or create a new project." />
        ) : (
          <>
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border">
                    <th className="text-left font-medium text-xs text-muted-foreground px-4 py-2.5">Project</th>
                    <th className="text-left font-medium text-xs text-muted-foreground px-4 py-2.5">Customer</th>
                    <th className="text-left font-medium text-xs text-muted-foreground px-4 py-2.5">PM / Supervisor</th>
                    <th className="text-left font-medium text-xs text-muted-foreground px-4 py-2.5">Schedule</th>
                    <th className="text-left font-medium text-xs text-muted-foreground px-4 py-2.5">Progress</th>
                    <th className="text-left font-medium text-xs text-muted-foreground px-4 py-2.5">WOs</th>
                    <th className="text-left font-medium text-xs text-muted-foreground px-4 py-2.5">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((p) => (
                    <tr key={p.id} onClick={() => navigate(`/projects/${p.id}`)} className="border-b border-border/50 cursor-pointer hover:bg-muted/30">
                      <td className="px-4 py-3"><p className="font-medium">{p.name}</p>{p.projectNumber && <p className="text-xs text-muted-foreground font-mono">{p.projectNumber}</p>}</td>
                      <td className="px-4 py-3 text-muted-foreground truncate max-w-[120px]">{p.customerName || p.customerId}</td>
                      <td className="px-4 py-3 text-xs"><p>{p.projectManagerName || "—"}</p><p className="text-muted-foreground">{p.fieldSupervisorName || ""}</p></td>
                      <td className="px-4 py-3 text-xs text-muted-foreground">{p.plannedStartAt ? formatDate(p.plannedStartAt) : "—"} → {p.plannedEndAt ? formatDate(p.plannedEndAt) : ""}</td>
                      <td className="px-4 py-3"><div className="flex items-center gap-2"><div className="h-1.5 w-16 rounded-full bg-muted overflow-hidden"><div className="h-full bg-primary" style={{ width: `${p.progressPercent || 0}%` }} /></div><span className="text-xs text-muted-foreground">{p.progressPercent || 0}%</span></div></td>
                      <td className="px-4 py-3 text-xs">{woCountByProject[p.id] || 0}</td>
                      <td className="px-4 py-3"><ProjectStatusBadge status={p.status} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="md:hidden divide-y divide-border">
              {filtered.map((p) => (
                <button key={p.id} onClick={() => navigate(`/projects/${p.id}`)} className="w-full text-left p-4 hover:bg-muted/30">
                  <div className="flex items-center justify-between mb-1"><p className="text-sm font-medium">{p.name}</p><ProjectStatusBadge status={p.status} /></div>
                  {p.projectNumber && <p className="text-xs text-muted-foreground font-mono mb-1">{p.projectNumber}</p>}
                  <p className="text-xs text-muted-foreground">{p.customerName || "—"}</p>
                  <div className="flex items-center gap-2 mt-2"><div className="h-1.5 flex-1 rounded-full bg-muted overflow-hidden"><div className="h-full bg-primary" style={{ width: `${p.progressPercent || 0}%` }} /></div><span className="text-xs text-muted-foreground">{p.progressPercent || 0}%</span></div>
                </button>
              ))}
            </div>
          </>
        )}
      </SectionCard>
    </div>
  );
}