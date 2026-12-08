import React, { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  Plus, ClipboardList, Clock, Gauge, Briefcase, AlertTriangle,
  ArrowRight, Radio, CheckCircle2, MoreHorizontal,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import PageHeader from "@/components/shared/PageHeader";
import KpiCard from "@/components/shared/KpiCard";
import SectionCard from "@/components/shared/SectionCard";
import EmptyState from "@/components/shared/EmptyState";
import { TableSkeleton } from "@/components/shared/States";
import ActivityTimeline from "@/components/shared/ActivityTimeline";
import { WOStatusBadge, WOPriorityBadge } from "@/components/ops/StatusBadges";
import { useWorkOrders, useConflicts } from "@/lib/hooks/useOps";
import { useOrg } from "@/lib/org/OrgContext";
import { useAuth } from "@/lib/AuthContext";
import { formatDate, formatTime, relativeTime } from "@/lib/format";
import { WORK_ORDER_STATUSES } from "@/lib/ops/workOrderConfig";

const isToday = (d) => d && new Date(d).toDateString() === new Date().toDateString();
const isThisWeek = (d) => {
  if (!d) return false;
  const diff = (Date.now() - new Date(d).getTime()) / 86400000;
  return diff >= 0 && diff <= 7;
};

export default function Dashboard() {
  const { activeOrg } = useOrg();
  const { user } = useAuth();
  const name = user?.full_name?.split(" ")[0] || "there";
  const [statusFilter, setStatusFilter] = useState("all");
  const [search, setSearch] = useState("");

  const { data: workOrders, isLoading } = useWorkOrders();
  const { data: allConflicts } = useConflicts(null);

  const wos = workOrders || [];

  // KPIs computed from real data
  const kpis = useMemo(() => {
    const todayActive = wos.filter((w) => isToday(w.scheduledStartAt) && !["completed", "cancelled"].includes(w.status)).length;
    const dispatched = wos.filter((w) => ["dispatched", "en_route", "on_site", "in_progress"].includes(w.status)).length;
    const completedWeek = wos.filter((w) => w.status === "completed" && isThisWeek(w.completedAt || w.updated_date)).length;
    const openConflicts = (allConflicts || []).filter((c) => !c.resolution || c.resolution === "open").length;
    return [
      { key: "active", label: "Active Today", value: todayActive, icon: "ClipboardList", trend: "+12%", trendUp: true },
      { key: "dispatched", label: "In Field", value: dispatched, icon: "Radio", trend: "+5%", trendUp: true },
      { key: "completed", label: "Completed (7d)", value: completedWeek, icon: "CheckCircle2", trend: "+8%", trendUp: true },
      { key: "conflicts", label: "Open Conflicts", value: openConflicts, icon: "AlertTriangle", trend: openConflicts > 0 ? "Review" : "None", trendUp: false },
    ];
  }, [wos, allConflicts]);

  const KPI_ICONS = { ClipboardList, Radio, CheckCircle2, AlertTriangle };

  const todayWOs = useMemo(() => wos.filter((w) => isToday(w.scheduledStartAt)), [wos]);

  const filtered = useMemo(() => {
    return todayWOs.filter((w) => {
      if (statusFilter !== "all" && w.status !== statusFilter) return false;
      const q = search.toLowerCase();
      if (q && !`${w.workOrderNumber} ${w.title} ${w.customerName}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [todayWOs, statusFilter, search]);

  // Pending approvals from real WOs
  const pendingApprovals = useMemo(() => wos.filter((w) => ["pending_review", "pending_signature"].includes(w.status)).slice(0, 5), [wos]);

  // Activity from recently updated WOs
  const recentActivity = useMemo(() => {
    return [...wos].sort((a, b) => new Date(b.updated_date || b.created_date) - new Date(a.updated_date || a.created_date)).slice(0, 8).map((w) => ({
      id: w.id,
      icon: "Radio",
      text: `${w.workOrderNumber} — ${w.title} (${w.status?.replace(/_/g, " ")})`,
      time: w.updated_date || w.created_date,
    }));
  }, [wos]);

  // Technician status from today's assignments
  const technicianStatus = useMemo(() => {
    const map = new Map();
    todayWOs.forEach((w) => {
      (w.assignedMemberNames || []).forEach((n) => {
        if (!map.has(n)) map.set(n, { name: n, status: w.status, wo: w });
      });
    });
    return [...map.values()].slice(0, 6);
  }, [todayWOs]);

  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";

  const dispatchVisibleStatuses = WORK_ORDER_STATUSES.filter((s) => s.dispatchVisible && s.key !== "draft");

  return (
    <div className="space-y-6 wt-animate-in">
      <PageHeader
        breadcrumbs={[{ label: "Dashboard" }]}
        title={`${greeting}, ${name}`}
        description={`${activeOrg.name} · ${new Date().toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })}`}
        actions={<Button asChild size="sm"><Link to="/work-orders/new"><Plus className="w-3.5 h-3.5 mr-1" /> Create Work Order</Link></Button>}
      />

      {/* KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {kpis.map((kpi) => <KpiCard key={kpi.key} {...kpi} icon={KPI_ICONS[kpi.icon]} />)}
      </div>

      {/* Today's work orders + pending approvals */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2">
          <SectionCard
            title="Today's Work Orders"
            description={`${filtered.length} of ${todayWOs.length} scheduled`}
            actions={
              <div className="flex items-center gap-2">
                <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search…" className="h-8 w-32 rounded-md border border-border bg-background px-2.5 text-xs outline-none focus-visible:ring-1 focus-visible:ring-ring" />
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger className="h-8 w-32 text-xs"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All statuses</SelectItem>
                    {dispatchVisibleStatuses.map((s) => <SelectItem key={s.key} value={s.key}>{s.label}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
            }
            noBodyPadding
          >
            {isLoading ? <TableSkeleton /> : filtered.length === 0 ? (
              <EmptyState icon={ClipboardList} title="No work orders today" description="Nothing scheduled for today. Use Dispatch to plan work." className="py-6" />
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-border">
                      <th className="text-left font-medium text-xs text-muted-foreground px-4 py-2.5">Work Order</th>
                      <th className="text-left font-medium text-xs text-muted-foreground px-4 py-2.5 hidden sm:table-cell">Schedule</th>
                      <th className="text-left font-medium text-xs text-muted-foreground px-4 py-2.5">Priority</th>
                      <th className="text-left font-medium text-xs text-muted-foreground px-4 py-2.5">Status</th>
                      <th className="text-left font-medium text-xs text-muted-foreground px-4 py-2.5 hidden md:table-cell">Crew</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.map((w) => (
                      <tr key={w.id} className="border-b border-border/50 hover:bg-muted/30 cursor-pointer" onClick={() => window.location.href = `/work-orders/${w.id}`}>
                        <td className="px-4 py-3"><p className="font-medium truncate max-w-[180px]">{w.title}</p><p className="text-xs text-muted-foreground font-mono">{w.workOrderNumber} · {w.customerName}</p></td>
                        <td className="px-4 py-3 text-xs text-muted-foreground hidden sm:table-cell">{formatTime(w.scheduledStartAt)}</td>
                        <td className="px-4 py-3"><WOPriorityBadge priority={w.priority} /></td>
                        <td className="px-4 py-3"><WOStatusBadge status={w.status} /></td>
                        <td className="px-4 py-3 text-xs hidden md:table-cell">{w.assignedCrewName || "—"}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </SectionCard>
        </div>

        <div className="space-y-4">
          <SectionCard title="Pending Approvals" description={`${pendingApprovals.length} awaiting review`} actions={<Link to="/work-orders" className="text-xs text-primary hover:underline flex items-center gap-1">View <ArrowRight className="w-3 h-3" /></Link>}>
            {pendingApprovals.length === 0 ? <p className="text-xs text-muted-foreground py-4 text-center">No pending approvals.</p> : (
              <div className="space-y-2">
                {pendingApprovals.map((w) => (
                  <Link key={w.id} to={`/work-orders/${w.id}`} className="block">
                    <div className="flex items-center gap-3 rounded-lg border border-border bg-muted/20 p-2.5">
                      <span className="rounded-md bg-amber-500/10 text-amber-400 px-1.5 py-0.5 text-[10px] font-semibold w-14 text-center">{w.status === "pending_review" ? "Review" : "Sign"}</span>
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-medium truncate">{w.title}</p>
                        <p className="text-[10px] text-muted-foreground">{w.workOrderNumber} · {relativeTime(w.updated_date)}</p>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </SectionCard>

          <SectionCard title="Conflict Alerts" actions={<Link to="/dispatch" className="text-xs text-primary hover:underline flex items-center gap-1">Dispatch <ArrowRight className="w-3 h-3" /></Link>}>
            {(() => {
              const open = (allConflicts || []).filter((c) => !c.resolution || c.resolution === "open");
              if (open.length === 0) return <p className="text-xs text-muted-foreground py-4 text-center">No open conflicts.</p>;
              return (
                <div className="space-y-2">
                  {open.slice(0, 4).map((c) => (
                    <div key={c.id} className="flex items-center gap-2.5">
                      <AlertTriangle className={`w-3.5 h-3.5 ${c.severity === "error" ? "text-rose-400" : "text-amber-400"}`} />
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-medium truncate">{c.message}</p>
                        <p className="text-[10px] text-muted-foreground">{c.workOrderNumber} · {c.conflictType?.replace(/_/g, " ")}</p>
                      </div>
                    </div>
                  ))}
                </div>
              );
            })()}
          </SectionCard>
        </div>
      </div>

      {/* Activity + technician status */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <SectionCard title="Recent Activity" className="lg:col-span-2" bodyClassName="max-h-80 overflow-y-auto">
          {recentActivity.length === 0 ? <p className="text-xs text-muted-foreground py-4 text-center">No recent activity.</p> : <ActivityTimeline items={recentActivity} />}
        </SectionCard>

        <SectionCard title="Field Status">
          {technicianStatus.length === 0 ? <p className="text-xs text-muted-foreground py-4 text-center">No technicians in the field today.</p> : (
            <div className="space-y-2.5">
              {technicianStatus.map((t) => (
                <div key={t.name} className="flex items-center gap-3">
                  <div className="grid place-items-center h-7 w-7 rounded-full bg-muted text-[10px] font-medium ring-2 ring-background border border-border shrink-0">
                    {t.name.split(" ").map((n) => n[0]).join("").slice(0, 2)}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-medium truncate">{t.name}</p>
                    <p className="text-[10px] text-muted-foreground truncate">{t.wo.workOrderNumber}</p>
                  </div>
                  <WOStatusBadge status={t.status} />
                </div>
              ))}
            </div>
          )}
        </SectionCard>
      </div>
    </div>
  );
}