import React, { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { Truck, Plus, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import PageHeader from "@/components/shared/PageHeader";
import SectionCard from "@/components/shared/SectionCard";
import EmptyState from "@/components/shared/EmptyState";
import SearchInput from "@/components/shared/SearchInput";
import { TableSkeleton } from "@/components/shared/States";
import DataTable from "@/components/shared/DataTable";
import AssetFormDialog from "@/screens/assets/AssetFormDialog";
import { AssetStatusBadge, AssetCategoryBadge } from "@/components/resources/ResourceStatusBadges";
import { useAssets } from "@/lib/hooks/useResources";
import { formatCurrency } from "@/lib/format";

export default function Assets() {
  const navigate = useNavigate();
  const { data: assets, isLoading } = useAssets();
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [showForm, setShowForm] = useState(false);

  const filtered = useMemo(() => {
    if (!assets) return [];
    const q = search.toLowerCase();
    return assets.filter((a) => {
      if (categoryFilter !== "all" && a.category !== categoryFilter) return false;
      return !q || a.assetNumber?.toLowerCase().includes(q) || a.name?.toLowerCase().includes(q) ||
        a.serialNumber?.toLowerCase().includes(q) || a.manufacturer?.toLowerCase().includes(q);
    });
  }, [assets, search, categoryFilter]);

  const columns = [
    { key: "assetNumber", header: "Asset #", render: (row) => <span className="font-mono text-xs">{row.assetNumber}</span> },
    { key: "name", header: "Name", render: (row) => (
      <div>
        <p className="font-medium">{row.name}</p>
        {row.manufacturer && <p className="text-xs text-muted-foreground">{row.manufacturer} {row.model}</p>}
      </div>
    ) },
    { key: "category", header: "Category", render: (row) => <AssetCategoryBadge category={row.category} /> },
    { key: "status", header: "Status", render: (row) => <AssetStatusBadge status={row.status} /> },
    { key: "assignedMemberName", header: "Assigned To", render: (row) => row.assignedMemberName || row.assignedCrewName || row.assignedWorkOrderNumber || row.assignedWarehouseName || "—" },
    { key: "currentLocation", header: "Location", render: (row) => row.currentLocation || "—" },
    { key: "purchaseCost", header: "Cost", render: (row) => row.purchaseCost ? formatCurrency(row.purchaseCost) : "—" },
  ];

  const categories = ["all", "vehicle", "trailer", "heavy_equipment", "tool", "electronics", "test_equipment", "facility", "rental", "customer_asset"];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Assets"
        description="Track equipment, vehicles, tools, and test instruments with assignment history."
        icon={Truck}
        actions={<Button onClick={() => setShowForm(true)}><Plus className="w-4 h-4" /> New Asset</Button>}
      />

      <SectionCard
        title="All Assets"
        actions={
          <div className="flex items-center gap-2">
            <Select value={categoryFilter} onValueChange={setCategoryFilter}>
              <SelectTrigger className="w-40 h-9"><SelectValue /></SelectTrigger>
              <SelectContent>
                {categories.map((c) => <SelectItem key={c} value={c}>{c === "all" ? "All Categories" : c.replace(/_/g, " ").replace(/\b\w/g, l => l.toUpperCase())}</SelectItem>)}
              </SelectContent>
            </Select>
            <SearchInput value={search} onChange={setSearch} placeholder="Search…" className="w-48" />
          </div>
        }
        noBodyPadding
      >
        {isLoading ? (
          <TableSkeleton />
        ) : filtered.length === 0 ? (
          <EmptyState
            icon={Truck}
            title="No assets found"
            description={search || categoryFilter !== "all" ? "Try different filters." : "Register your first asset to start tracking."}
            action={!search && categoryFilter === "all" && <Button onClick={() => setShowForm(true)}><Plus className="w-4 h-4" /> New Asset</Button>}
          />
        ) : (
          <DataTable columns={columns} data={filtered} onRowClick={(row) => navigate(`/assets/${row.id}`)} />
        )}
      </SectionCard>

      <AssetFormDialog open={showForm} onOpenChange={setShowForm} onSuccess={() => setShowForm(false)} />
    </div>
  );
}