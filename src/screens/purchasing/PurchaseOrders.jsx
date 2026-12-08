import React, { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { ClipboardList, Plus, Clock, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import PageHeader from "@/components/shared/PageHeader";
import SectionCard from "@/components/shared/SectionCard";
import EmptyState from "@/components/shared/EmptyState";
import SearchInput from "@/components/shared/SearchInput";
import { TableSkeleton } from "@/components/shared/States";
import DataTable from "@/components/shared/DataTable";
import ResourceKpi from "@/components/resources/ResourceKpi";
import { PoStatusBadge } from "@/components/resources/ResourceStatusBadges";
import { usePurchaseOrders, useInventoryKpis } from "@/lib/hooks/useResources";
import { formatCurrency, formatDate } from "@/lib/format";

export default function PurchaseOrders() {
  const navigate = useNavigate();
  const { data: pos, isLoading } = usePurchaseOrders();
  const { data: kpis } = useInventoryKpis();
  const [search, setSearch] = useState("");

  const filtered = useMemo(() => {
    if (!pos) return [];
    const q = search.toLowerCase();
    return pos.filter((p) => !q ||
      p.poNumber?.toLowerCase().includes(q) ||
      p.vendorName?.toLowerCase().includes(q) ||
      p.jobNumber?.toLowerCase().includes(q) ||
      p.workOrderNumber?.toLowerCase().includes(q) ||
      p.projectNumber?.toLowerCase().includes(q) ||
      p.customerName?.toLowerCase().includes(q));
  }, [pos, search]);

  const columns = [
    { key: "poNumber", header: "PO #", render: (row) => <span className="font-mono text-xs font-medium">{row.poNumber}</span> },
    {
      key: "jobNumber",
      header: "Job",
      render: (row) =>
        row.jobType === "general" || (!row.jobNumber && !row.workOrderNumber && !row.projectNumber) ? (
          <span className="text-xs text-muted-foreground">General</span>
        ) : (
          <span className="font-mono text-xs text-primary">{row.jobNumber || row.workOrderNumber || row.projectNumber}</span>
        ),
    },
    { key: "vendorName", header: "Vendor", render: (row) => <span className="font-medium">{row.vendorName || "—"}</span> },
    { key: "warehouseName", header: "Warehouse", render: (row) => row.warehouseName || "—" },
    { key: "expectedDate", header: "Expected", render: (row) => row.expectedDate ? formatDate(row.expectedDate) : "—" },
    { key: "grandTotal", header: "Total", render: (row) => formatCurrency(row.grandTotal || 0) },
    { key: "status", header: "Status", render: (row) => <PoStatusBadge status={row.status} /> },
  ];

  const pendingCount = pos?.filter((p) => p.status === "pending_approval").length || 0;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Purchase Orders"
        description="Create, approve, and track purchase orders with partial receiving support."
        icon={ClipboardList}
        actions={<Button onClick={() => navigate("/purchase-orders/new")}><Plus className="w-4 h-4" /> New PO</Button>}
      />

      {pos && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <ResourceKpi icon={ClipboardList} label="Total POs" value={pos.length} />
          <ResourceKpi icon={Clock} label="Pending Approval" value={pendingCount} accent="warning" />
          <ResourceKpi icon={CheckCircle2} label="Received" value={pos.filter((p) => p.status === "received" || p.status === "closed").length} accent="success" />
          <ResourceKpi icon={Clock} label="To Reorder" value={kpis?.toReorderCount || 0} accent="warning" />
        </div>
      )}

      <SectionCard
        title="All Purchase Orders"
        actions={<SearchInput value={search} onChange={setSearch} placeholder="Search POs…" className="w-56" />}
        noBodyPadding
      >
        {isLoading ? (
          <TableSkeleton />
        ) : filtered.length === 0 ? (
          <EmptyState
            icon={ClipboardList}
            title="No purchase orders found"
            description={search ? "Try a different search." : "Create your first purchase order to start ordering inventory."}
            action={!search && <Button onClick={() => navigate("/purchase-orders/new")}><Plus className="w-4 h-4" /> New PO</Button>}
          />
        ) : (
          <DataTable columns={columns} data={filtered} onRowClick={(row) => navigate(`/purchase-orders/${row.id}`)} />
        )}
      </SectionCard>
    </div>
  );
}