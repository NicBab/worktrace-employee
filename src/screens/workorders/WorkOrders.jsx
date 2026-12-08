import React, { useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { ClipboardList, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { cn } from "@/lib/utils";
import PageHeader from "@/components/shared/PageHeader";
import SectionCard from "@/components/shared/SectionCard";
import SearchInput from "@/components/shared/SearchInput";
import EmptyState from "@/components/shared/EmptyState";
import { TableSkeleton } from "@/components/shared/States";
import { WOStatusBadge, WOPriorityBadge } from "@/components/ops/StatusBadges";
import { useWorkOrders, useCurrentMember } from "@/lib/hooks/useOps";
import { useOrg } from "@/lib/org/OrgContext";
import { WORK_ORDER_STATUSES, WORK_ORDER_PRIORITIES } from "@/lib/ops/workOrderConfig";
import { formatDate, formatTime, relativeTime } from "@/lib/format";
import EnterpriseTable from "@/components/data-table/EnterpriseTable";
import SplitView from "@/components/workspace/SplitView";
import WorkOrderSplitDetail from "@/components/workorders/WorkOrderSplitDetail";

const SAVED_VIEWS = [
  { key: "all", label: "All" },
  { key: "today", label: "Today" },
  { key: "unscheduled", label: "Unscheduled" },
  { key: "emergency", label: "Emergency" },
  { key: "mine", label: "My Work Orders" },
  { key: "waiting", label: "Waiting" },
  { key: "pending_review", label: "Pending Review" },
];

const WO_COLUMNS = [
  { key: "workOrderNumber", header: "Work Order", sortable: true, width: 200, alwaysVisible: true, accessor: (w) => w.workOrderNumber,
    render: (w) => (<div><p className="font-medium text-foreground truncate max-w-[220px]">{w.title}</p><p className="text-xs text-muted-foreground font-mono">{w.workOrderNumber}</p></div>) },
  { key: "customerName", header: "Customer", sortable: true, width: 160, accessor: (w) => w.customerName,
    render: (w) => <span className="text-muted-foreground truncate">{w.customerName}</span> },
  { key: "scheduledStartAt", header: "Schedule", sortable: true, width: 140, accessor: (w) => w.scheduledStartAt,
    render: (w) => w.scheduledStartAt ? (<div><p className="font-medium text-xs">{formatDate(w.scheduledStartAt)}</p><p className="text-muted-foreground text-xs">{formatTime(w.scheduledStartAt)}</p></div>) : <span className="text-muted-foreground text-xs">Unscheduled</span> },
  { key: "priority", header: "Priority", sortable: true, width: 110, accessor: (w) => w.priority, render: (w) => <WOPriorityBadge priority={w.priority} /> },
  { key: "status", header: "Status", sortable: true, width: 130, alwaysVisible: true, accessor: (w) => w.status, render: (w) => <WOStatusBadge status={w.status} /> },
  { key: "assignedCrewName", header: "Crew", sortable: true, width: 130, accessor: (w) => w.assignedCrewName, render: (w) => <span className="text-xs text-muted-foreground">{w.assignedCrewName || "—"}</span> },
  { key: "updated_date", header: "Updated", sortable: true, width: 120, accessor: (w) => w.updated_date, render: (w) => <span className="text-xs text-muted-foreground">{relativeTime(w.updated_date || w.created_date)}</span> },
];

export default function WorkOrders() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const selectedId = searchParams.get("selected");
  const { can } = useOrg();
  const { data: workOrders, isLoading } = useWorkOrders();
  const { data: me } = useCurrentMember();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [priorityFilter, setPriorityFilter] = useState("all");
  const [savedView, setSavedView] = useState("all");
  const [sortConfig, setSortConfig] = useState(null);

  const isToday = (d) => {
    if (!d) return false;
    const date = new Date(d);
    const now = new Date();
    return date.getDate() === now.getDate() && date.getMonth() === now.getMonth() && date.getFullYear() === now.getFullYear();
  };

  const filtered = useMemo(() => {
    if (!workOrders) return [];
    let result = workOrders.filter((w) => {
      if (statusFilter !== "all" && w.status !== statusFilter) return false;
      if (priorityFilter !== "all" && w.priority !== priorityFilter) return false;
      if (savedView === "today" && !isToday(w.scheduledStartAt)) return false;
      if (savedView === "unscheduled" && w.status !== "unscheduled" && w.status !== "draft") return false;
      if (savedView === "emergency" && w.priority !== "emergency") return false;
      if (savedView === "mine" && me && !(w.assignedMemberIds || []).includes(me.id)) return false;
      if (savedView === "waiting" && !["waiting_customer", "waiting_parts", "paused"].includes(w.status)) return false;
      if (savedView === "pending_review" && w.status !== "pending_review") return false;
      const q = search.toLowerCase();
      if (q && !`${w.workOrderNumber} ${w.title} ${w.customerName} ${w.siteName} ${w.assignedCrewName}`.toLowerCase().includes(q)) return false;
      return true;
    });
    // Apply sort
    if (sortConfig) {
      const { key, direction } = sortConfig;
      const col = WO_COLUMNS.find((c) => c.key === key);
      const accessor = col?.accessor || ((w) => w[key]);
      result = [...result].sort((a, b) => {
        const av = accessor(a), bv = accessor(b);
        if (av == null) return 1;
        if (bv == null) return -1;
        if (typeof av === "string") return direction === "asc" ? av.localeCompare(bv) : bv.localeCompare(av);
        return direction === "asc" ? av - bv : bv - av;
      });
    } else {
      result = [...result].sort((a, b) => {
        const pa = (WORK_ORDER_PRIORITIES.find(p => p.key === a.priority)?.weight || 0);
        const pb = (WORK_ORDER_PRIORITIES.find(p => p.key === b.priority)?.weight || 0);
        if (pb !== pa) return pb - pa;
        return new Date(b.updated_date || 0) - new Date(a.updated_date || 0);
      });
    }
    return result;
  }, [workOrders, search, statusFilter, priorityFilter, savedView, me, sortConfig]);

  const selectedWO = useMemo(() => filtered.find((w) => w.id === selectedId), [filtered, selectedId]);

  const handleSelect = (id) => {
    if (id) setSearchParams({ selected: id });
    else setSearchParams({});
  };

  const handleRowClick = (w) => {
    handleSelect(w.id);
  };

  if (!can("work_orders", "view")) {
    return <EmptyState icon={ClipboardList} title="No access" description="You don't have permission to view work orders." />;
  }

  const listContent = (
    <SectionCard noBodyPadding className="h-full flex flex-col">
      <div className="flex flex-col sm:flex-row gap-2 p-3 border-b border-border">
        <SearchInput value={search} onChange={setSearch} placeholder="Search work orders…" className="flex-1" />
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="h-9 w-full sm:w-44 text-sm"><SelectValue placeholder="Status" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All statuses</SelectItem>
            {WORK_ORDER_STATUSES.map((s) => <SelectItem key={s.key} value={s.key}>{s.label}</SelectItem>)}
          </SelectContent>
        </Select>
        <Select value={priorityFilter} onValueChange={setPriorityFilter}>
          <SelectTrigger className="h-9 w-full sm:w-40 text-sm"><SelectValue placeholder="Priority" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All priorities</SelectItem>
            {WORK_ORDER_PRIORITIES.map((p) => <SelectItem key={p.key} value={p.key}>{p.label}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>
      <div className="flex-1 overflow-hidden">
        {isLoading ? (
          <TableSkeleton />
        ) : filtered.length === 0 ? (
          <EmptyState icon={ClipboardList} title="No work orders found" description="Try adjusting your filters or create a new work order." action={can("work_orders","create") && <Button size="sm" onClick={() => navigate("/work-orders/new")}><Plus className="w-3.5 h-3.5 mr-1" /> New Work Order</Button>} />
        ) : (
          <EnterpriseTable
            tableKey="work-orders"
            columns={WO_COLUMNS}
            data={filtered}
            onRowClick={handleRowClick}
            sortConfig={sortConfig}
            onSort={setSortConfig}
          />
        )}
      </div>
    </SectionCard>
  );

  return (
    <div className="space-y-4 wt-animate-in h-full flex flex-col">
      <PageHeader
        breadcrumbs={[{ label: "Work Orders" }]}
        title="Work Orders"
        description="The central operational record for every job."
        icon={ClipboardList}
        actions={
          <>
            {can("work_orders", "create") && <Button size="sm" className="gap-1" onClick={() => navigate("/work-orders/new")}><Plus className="w-3.5 h-3.5" /> New Work Order</Button>}
          </>
        }
      />

      {/* Saved views / quick filters */}
      <div className="flex items-center gap-1.5 flex-wrap">
        {SAVED_VIEWS.map((v) => (
          <button key={v.key} onClick={() => setSavedView(v.key)} className={cn("rounded-full px-3 py-1 text-xs font-medium transition-colors", savedView === v.key ? "bg-primary text-primary-foreground" : "bg-muted/40 text-muted-foreground hover:text-foreground")}>{v.label}</button>
        ))}
      </div>

      {/* Split view */}
      <div className="flex-1 min-h-0">
        <SplitView
          moduleKey="work-orders"
          selectedId={selectedId}
          onSelect={handleSelect}
          onExpand={() => selectedWO && navigate(`/work-orders/${selectedWO.id}`)}
          records={filtered}
          recordIdField="id"
          list={listContent}
          detail={<WorkOrderSplitDetail workOrder={selectedWO} />}
        />
      </div>
    </div>
  );
}