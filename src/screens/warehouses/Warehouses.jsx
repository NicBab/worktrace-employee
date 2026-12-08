import React, { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { Warehouse, Plus, MapPin, Phone, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import PageHeader from "@/components/shared/PageHeader";
import SectionCard from "@/components/shared/SectionCard";
import EmptyState from "@/components/shared/EmptyState";
import SearchInput from "@/components/shared/SearchInput";
import { TableSkeleton } from "@/components/shared/States";
import DataTable from "@/components/shared/DataTable";
import WarehouseFormDialog from "@/screens/warehouses/WarehouseFormDialog";
import { WarehouseTypeBadge } from "@/components/resources/ResourceStatusBadges";
import { useWarehouses } from "@/lib/hooks/useResources";

export default function Warehouses() {
  const navigate = useNavigate();
  const { data: warehouses, isLoading } = useWarehouses();
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);

  const filtered = useMemo(() => {
    if (!warehouses) return [];
    const q = search.toLowerCase();
    return warehouses.filter((w) => !q || w.name?.toLowerCase().includes(q) || w.code?.toLowerCase().includes(q));
  }, [warehouses, search]);

  const columns = [
    { key: "code", header: "Code", render: (row) => <span className="font-mono text-xs">{row.code}</span> },
    { key: "name", header: "Name", render: (row) => (
      <div>
        <p className="font-medium">{row.name}</p>
        {row.isDefault && <span className="text-xs text-primary">Default</span>}
      </div>
    ) },
    { key: "warehouseType", header: "Type", render: (row) => <WarehouseTypeBadge type={row.warehouseType} /> },
    { key: "managerName", header: "Manager", render: (row) => row.managerName || "—" },
    { key: "address", header: "Location", render: (row) => (
      <span className="text-xs text-muted-foreground">
        {row.city && row.state ? `${row.city}, ${row.state}` : row.address || "—"}
      </span>
    ) },
    { key: "status", header: "Status", render: (row) => (
      <span className={row.status === "active" ? "text-success text-xs" : "text-muted-foreground text-xs"}>{row.status === "active" ? "Active" : "Inactive"}</span>
    ) },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Warehouses"
        description="Manage warehouse locations, bin locations, and stock storage."
        icon={Warehouse}
        actions={<Button onClick={() => setShowForm(true)}><Plus className="w-4 h-4" /> New Warehouse</Button>}
      />

      <SectionCard
        title="All Warehouses"
        actions={<SearchInput value={search} onChange={setSearch} placeholder="Search…" className="w-56" />}
        noBodyPadding
      >
        {isLoading ? (
          <TableSkeleton />
        ) : filtered.length === 0 ? (
          <EmptyState
            icon={Warehouse}
            title="No warehouses found"
            description={search ? "Try a different search." : "Create your first warehouse to start tracking inventory locations."}
            action={!search && <Button onClick={() => setShowForm(true)}><Plus className="w-4 h-4" /> New Warehouse</Button>}
          />
        ) : (
          <DataTable columns={columns} data={filtered} onRowClick={(row) => navigate(`/warehouses/${row.id}`)} />
        )}
      </SectionCard>

      <WarehouseFormDialog open={showForm} onOpenChange={setShowForm} onSuccess={() => setShowForm(false)} />
    </div>
  );
}