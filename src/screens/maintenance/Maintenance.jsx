import React, { useState, useMemo } from "react";
import { Wrench, Search, AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import PageHeader from "@/components/shared/PageHeader";
import SectionCard from "@/components/shared/SectionCard";
import EmptyState from "@/components/shared/EmptyState";
import SearchInput from "@/components/shared/SearchInput";
import { TableSkeleton } from "@/components/shared/States";
import DataTable from "@/components/shared/DataTable";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { MaintenanceStatusBadge } from "@/components/resources/ResourceStatusBadges";
import { useMaintenanceSchedules, useMaintenanceRecords, useAssets } from "@/lib/hooks/useResources";
import { formatDate, formatCurrency } from "@/lib/format";
import { MAINTENANCE_STATUSES } from "@/lib/ops/resourceConfig";

export default function Maintenance() {
  const { data: assets } = useAssets();
  const { data: schedules, isLoading: loadingSched } = useMaintenanceSchedules();
  const { data: records, isLoading: loadingRec } = useMaintenanceRecords();

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const assetMap = useMemo(() => {
    const m = new Map();
    (assets || []).forEach((a) => m.set(a.id, a));
    return m;
  }, [assets]);

  const filteredSchedules = useMemo(() => {
    if (!schedules) return [];
    const q = search.toLowerCase();
    return schedules.filter((s) => {
      if (statusFilter !== "all" && s.status !== statusFilter) return false;
      return !q || s.taskName?.toLowerCase().includes(q) || s.assetName?.toLowerCase().includes(q) ||
        s.assetNumber?.toLowerCase().includes(q);
    });
  }, [schedules, search, statusFilter]);

  const overdueCount = (schedules || []).filter(s => s.status === "overdue").length;
  const dueSoonCount = (schedules || []).filter(s => s.status === "due_soon").length;

  const scheduleColumns = [
    { key: "assetName", header: "Asset", render: (r) => (
      <div>
        <p className="font-medium">{r.assetName || "—"}</p>
        {r.assetNumber && <p className="text-xs text-muted-foreground font-mono">{r.assetNumber}</p>}
      </div>
    ) },
    { key: "taskName", header: "Task", render: (r) => <span className="font-medium">{r.taskName}</span> },
    { key: "taskType", header: "Type", render: (r) => <span className="capitalize text-xs">{r.taskType?.replace(/_/g, " ")}</span> },
    { key: "intervalType", header: "Interval", render: (r) => r.intervalValue ? `${r.intervalValue} ${r.intervalType}` : "—" },
    { key: "nextDueDate", header: "Next Due", render: (r) => r.nextDueDate ? formatDate(r.nextDueDate) : "—" },
    { key: "status", header: "Status", render: (r) => <MaintenanceStatusBadge status={r.status} /> },
    { key: "assignedTechnicianName", header: "Tech", render: (r) => r.assignedTechnicianName || "—" },
  ];

  const recordColumns = [
    { key: "assetName", header: "Asset", render: (r) => (
      <div>
        <p className="font-medium">{r.assetName || "—"}</p>
        {r.assetNumber && <p className="text-xs text-muted-foreground font-mono">{r.assetNumber}</p>}
      </div>
    ) },
    { key: "taskName", header: "Task", render: (r) => <span className="font-medium">{r.taskName}</span> },
    { key: "taskType", header: "Type", render: (r) => <span className="capitalize text-xs">{r.taskType?.replace(/_/g, " ")}</span> },
    { key: "completedDate", header: "Completed", render: (r) => formatDate(r.completedDate) },
    { key: "completedByName", header: "By", render: (r) => r.completedByName || "—" },
    { key: "meterReading", header: "Meter", render: (r) => r.meterReading || "—" },
    { key: "cost", header: "Cost", render: (r) => r.cost ? formatCurrency(r.cost) : "—" },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Maintenance"
        description="Track preventive maintenance schedules and completed service records across all assets."
        icon={Wrench}
      />

      {(overdueCount > 0 || dueSoonCount > 0) && (
        <div className="flex items-center gap-4">
          {overdueCount > 0 && (
            <div className="flex items-center gap-2 rounded-lg border border-destructive/30 bg-destructive/10 px-4 py-2.5">
              <AlertTriangle className="w-4 h-4 text-destructive" />
              <span className="text-sm font-medium text-destructive">{overdueCount} Overdue</span>
            </div>
          )}
          {dueSoonCount > 0 && (
            <div className="flex items-center gap-2 rounded-lg border border-warning/30 bg-warning/10 px-4 py-2.5">
              <AlertTriangle className="w-4 h-4 text-warning" />
              <span className="text-sm font-medium text-warning">{dueSoonCount} Due Soon</span>
            </div>
          )}
        </div>
      )}

      <Tabs defaultValue="schedules">
        <TabsList>
          <TabsTrigger value="schedules">Schedules</TabsTrigger>
          <TabsTrigger value="records">Completed Records</TabsTrigger>
        </TabsList>

        <TabsContent value="schedules">
          <SectionCard
            title="Maintenance Schedules"
            actions={
              <div className="flex items-center gap-2">
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger className="w-36 h-9"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Statuses</SelectItem>
                    {Object.entries(MAINTENANCE_STATUSES).map(([k, v]) => <SelectItem key={k} value={k}>{v.label}</SelectItem>)}
                  </SelectContent>
                </Select>
                <SearchInput value={search} onChange={setSearch} placeholder="Search…" className="w-48" />
              </div>
            }
            noBodyPadding
          >
            {loadingSched ? (
              <TableSkeleton />
            ) : filteredSchedules.length === 0 ? (
              <EmptyState icon={Wrench} title="No maintenance schedules" description="Schedules are created per-asset from the asset detail page." />
            ) : (
              <DataTable columns={scheduleColumns} data={filteredSchedules} />
            )}
          </SectionCard>
        </TabsContent>

        <TabsContent value="records">
          <SectionCard title="Completed Maintenance Records" noBodyPadding>
            {loadingRec ? (
              <TableSkeleton />
            ) : (records || []).length === 0 ? (
              <EmptyState icon={Wrench} title="No maintenance records" description="Completed maintenance will appear here." />
            ) : (
              <DataTable columns={recordColumns} data={records || []} />
            )}
          </SectionCard>
        </TabsContent>
      </Tabs>
    </div>
  );
}