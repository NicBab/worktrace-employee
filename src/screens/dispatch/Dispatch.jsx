import React, { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { Radio, Plus, RefreshCw, List, Columns3, Calendar as CalIcon, Map as MapIcon, Search, Inbox, AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { cn } from "@/lib/utils";
import PageHeader from "@/components/shared/PageHeader";
import SectionCard from "@/components/shared/SectionCard";
import SearchInput from "@/components/shared/SearchInput";
import EmptyState from "@/components/shared/EmptyState";
import { TableSkeleton } from "@/components/shared/States";
import WorkOrderCard from "@/components/ops/WorkOrderCard";
import DispatchKanban from "@/components/dispatch/DispatchKanban";
import DispatchCalendar from "@/components/dispatch/DispatchCalendar";
import DispatchMap from "@/components/dispatch/DispatchMap";
import { useWorkOrders, useConflicts, useChangeWorkOrderStatus, useCurrentMember } from "@/lib/hooks/useOps";
import { useOrg } from "@/lib/org/OrgContext";
import { WORK_ORDER_STATUSES, WORK_ORDER_PRIORITIES, woStatusByKey, canTransition } from "@/lib/ops/workOrderConfig";
import { WOStatusBadge, WOPriorityBadge } from "@/components/ops/StatusBadges";
import { formatDate, formatTime, relativeTime } from "@/lib/format";
import { toast } from "@/components/ui/use-toast";

const VIEWS = [
  { key: "list", label: "List", icon: List },
  { key: "kanban", label: "Kanban", icon: Columns3 },
  { key: "calendar", label: "Calendar", icon: CalIcon },
  { key: "map", label: "Map", icon: MapIcon },
];

const CREW_COLOR = "#3b82f6";

export default function Dispatch() {
  const navigate = useNavigate();
  const { can, canUseFeature } = useOrg();
  const { data: workOrders, isLoading, refetch, dataUpdatedAt } = useWorkOrders();
  const { data: allConflicts } = useConflicts(null);
  const [view, setView] = useState("list");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [priorityFilter, setPriorityFilter] = useState("all");
  const [crewFilter, setCrewFilter] = useState("all");
  const [showUnscheduled, setShowUnscheduled] = useState(false);
  const [selectedDate, setSelectedDate] = useState(new Date());

  const crews = useMemo(() => [...new Set((workOrders || []).map((w) => w.assignedCrewName).filter(Boolean))], [workOrders]);

  const filtered = useMemo(() => {
    if (!workOrders) return [];
    return workOrders.filter((w) => {
      if (statusFilter !== "all" && w.status !== statusFilter) return false;
      if (priorityFilter !== "all" && w.priority !== priorityFilter) return false;
      if (crewFilter !== "all" && w.assignedCrewName !== crewFilter) return false;
      if (!showUnscheduled && (w.status === "unscheduled" || w.status === "draft")) return false;
      const q = search.toLowerCase();
      if (q && !`${w.workOrderNumber} ${w.title} ${w.customerName}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [workOrders, search, statusFilter, priorityFilter, crewFilter, showUnscheduled]);

  const unscheduled = useMemo(() => (workOrders || []).filter((w) => w.status === "unscheduled" || w.status === "draft"), [workOrders]);

  if (!can("dispatch", "view")) {
    return <EmptyState icon={Radio} title="No access" description="You don't have permission to view dispatch." />;
  }

  return (
    <div className="space-y-4 wt-animate-in">
      <PageHeader
        breadcrumbs={[{ label: "Dispatch" }]}
        title="Dispatch"
        description="Unified operational command center across all scheduled work."
        icon={Radio}
        actions={
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <RefreshCw className="w-3 h-3" />
              <span>Updated {relativeTime(dataUpdatedAt || Date.now())}</span>
            </div>
            <Button variant="ghost" size="sm" className="h-8 gap-1" onClick={() => refetch()}><RefreshCw className="w-3.5 h-3.5" /> Refresh</Button>
            {can("work_orders", "create") && <Button size="sm" className="gap-1" onClick={() => navigate("/work-orders/new")}><Plus className="w-3.5 h-3.5" /> New</Button>}
          </div>
        }
      />

      {/* Connection state — accurately labeled, not claiming live */}
      <div className="flex items-center gap-2 text-xs text-muted-foreground">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-muted/30 px-2.5 py-1">
          <span className="h-1.5 w-1.5 rounded-full bg-sky-400" /> Manual refresh
        </span>
        <span>Use the Refresh button to load the latest dispatch data.</span>
      </div>

      {/* View selector + filters */}
      <div className="flex flex-col lg:flex-row gap-2">
        <div className="flex items-center gap-0.5 rounded-lg bg-muted/40 p-0.5">
          {VIEWS.map((v) => (
            <button key={v.key} onClick={() => setView(v.key)} className={cn("flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm font-medium transition-colors", view === v.key ? "bg-background text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground")}>
              <v.icon className="w-3.5 h-3.5" /> {v.label}
            </button>
          ))}
        </div>
        <div className="flex flex-1 flex-wrap items-center gap-2">
          <SearchInput value={search} onChange={setSearch} placeholder="Search…" className="flex-1 min-w-[160px]" />
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="h-9 w-full sm:w-36 text-sm"><SelectValue placeholder="Status" /></SelectTrigger>
            <SelectContent><SelectItem value="all">All</SelectItem>{WORK_ORDER_STATUSES.filter((s) => s.dispatchVisible).map((s) => <SelectItem key={s.key} value={s.key}>{s.label}</SelectItem>)}</SelectContent>
          </Select>
          <Select value={priorityFilter} onValueChange={setPriorityFilter}>
            <SelectTrigger className="h-9 w-full sm:w-32 text-sm"><SelectValue placeholder="Priority" /></SelectTrigger>
            <SelectContent><SelectItem value="all">All</SelectItem>{WORK_ORDER_PRIORITIES.map((p) => <SelectItem key={p.key} value={p.key}>{p.label}</SelectItem>)}</SelectContent>
          </Select>
          <Select value={crewFilter} onValueChange={setCrewFilter}>
            <SelectTrigger className="h-9 w-full sm:w-36 text-sm"><SelectValue placeholder="Crew" /></SelectTrigger>
            <SelectContent><SelectItem value="all">All crews</SelectItem>{crews.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent>
          </Select>
          <Button variant={showUnscheduled ? "default" : "outline"} size="sm" className="h-9 gap-1" onClick={() => setShowUnscheduled(!showUnscheduled)}><Inbox className="w-3.5 h-3.5" /> Unscheduled ({unscheduled.length})</Button>
        </div>
      </div>

      {/* Unscheduled queue */}
      {showUnscheduled && (
        <SectionCard title="Unscheduled Work Queue" description="Drag into the calendar or assign a crew." noBodyPadding>
          {unscheduled.length === 0 ? (
            <EmptyState icon={Inbox} title="Queue empty" description="No unscheduled work orders." className="py-6" />
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2 p-3">
              {unscheduled.map((w) => (
                <WorkOrderCard key={w.id} wo={w} conflicts={allConflicts || []} onClick={() => navigate(`/work-orders/${w.id}`)} />
              ))}
            </div>
          )}
        </SectionCard>
      )}

      {/* Views */}
      {isLoading ? (
        <TableSkeleton />
      ) : view === "list" ? (
        <DispatchListView workOrders={filtered} conflicts={allConflicts || []} onOpen={(id) => navigate(`/work-orders/${id}`)} />
      ) : view === "kanban" ? (
        <DispatchKanban workOrders={filtered} conflicts={allConflicts || []} onOpen={(id) => navigate(`/work-orders/${id}`)} />
      ) : view === "calendar" ? (
        <DispatchCalendar workOrders={filtered} conflicts={allConflicts || []} selectedDate={selectedDate} onDateChange={setSelectedDate} onOpen={(id) => navigate(`/work-orders/${id}`)} />
      ) : (
        <DispatchMap workOrders={filtered} onOpen={(id) => navigate(`/work-orders/${id}`)} />
      )}
    </div>
  );
}

function DispatchListView({ workOrders, conflicts, onOpen }) {
  if (workOrders.length === 0) return <EmptyState icon={List} title="No work orders" description="No work orders match your filters." />;
  return (
    <SectionCard noBodyPadding>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border">
              <th className="text-left font-medium text-xs text-muted-foreground px-4 py-2.5">Schedule</th>
              <th className="text-left font-medium text-xs text-muted-foreground px-4 py-2.5">Work Order</th>
              <th className="text-left font-medium text-xs text-muted-foreground px-4 py-2.5">Priority</th>
              <th className="text-left font-medium text-xs text-muted-foreground px-4 py-2.5">Status</th>
              <th className="text-left font-medium text-xs text-muted-foreground px-4 py-2.5">Customer</th>
              <th className="text-left font-medium text-xs text-muted-foreground px-4 py-2.5">Crew</th>
              <th className="text-left font-medium text-xs text-muted-foreground px-4 py-2.5">Warnings</th>
            </tr>
          </thead>
          <tbody>
            {workOrders.map((w) => {
              const wc = conflicts.filter((c) => c.workOrderId === w.id && (!c.resolution || c.resolution === "open"));
              return (
                <tr key={w.id} onClick={() => onOpen(w.id)} className="border-b border-border/50 cursor-pointer hover:bg-muted/30">
                  <td className="px-4 py-3 text-xs whitespace-nowrap">{w.scheduledStartAt ? <><p className="font-medium">{formatDate(w.scheduledStartAt)}</p><p className="text-muted-foreground">{formatTime(w.scheduledStartAt)}</p></> : <span className="text-muted-foreground">—</span>}</td>
                  <td className="px-4 py-3"><p className="font-medium truncate max-w-[200px]">{w.title}</p><p className="text-xs text-muted-foreground font-mono">{w.workOrderNumber}</p></td>
                  <td className="px-4 py-3"><WOPriorityBadge priority={w.priority} /></td>
                  <td className="px-4 py-3"><WOStatusBadge status={w.status} /></td>
                  <td className="px-4 py-3 text-muted-foreground truncate max-w-[120px]">{w.customerName}</td>
                  <td className="px-4 py-3 text-xs">{w.assignedCrewName ? <span className="inline-flex items-center gap-1"><span className="h-2 w-2 rounded-full" style={{ backgroundColor: CREW_COLOR }} /> {w.assignedCrewName}</span> : "—"}</td>
                  <td className="px-4 py-3">{wc.length > 0 ? <span className="inline-flex items-center gap-0.5 text-amber-400 text-xs"><AlertTriangle className="w-3 h-3" /> {wc.length}</span> : <span className="text-muted-foreground">—</span>}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </SectionCard>
  );
}