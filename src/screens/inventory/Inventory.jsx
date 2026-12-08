import React, { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { Package, Plus, AlertTriangle, PackageX, DollarSign, Layers } from "lucide-react";
import { Button } from "@/components/ui/button";
import PageHeader from "@/components/shared/PageHeader";
import SectionCard from "@/components/shared/SectionCard";
import EmptyState from "@/components/shared/EmptyState";
import SearchInput from "@/components/shared/SearchInput";
import { TableSkeleton } from "@/components/shared/States";
import DataTable from "@/components/shared/DataTable";
import ResourceKpi from "@/components/resources/ResourceKpi";
import ItemFormDialog from "@/screens/inventory/ItemFormDialog";
import { StockLevelBadge, AbcBadge } from "@/components/resources/ResourceStatusBadges";
import { useItems, useInventoryKpis } from "@/lib/hooks/useResources";
import { formatCurrency } from "@/lib/format";

export default function Inventory() {
  const navigate = useNavigate();
  const { data: items, isLoading } = useItems();
  const { data: kpis } = useInventoryKpis();
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);

  const filtered = useMemo(() => {
    if (!items) return [];
    const q = search.toLowerCase();
    return items.filter((i) =>
      !q ||
      i.itemNumber?.toLowerCase().includes(q) ||
      i.name?.toLowerCase().includes(q) ||
      i.manufacturerPartNumber?.toLowerCase().includes(q) ||
      i.barcode?.toLowerCase().includes(q) ||
      i.upc?.toLowerCase().includes(q)
    );
  }, [items, search]);

  const columns = [
    { key: "itemNumber", header: "Item #", render: (row) => <span className="font-mono text-xs">{row.itemNumber}</span> },
    { key: "name", header: "Name", render: (row) => (
      <div>
        <p className="font-medium truncate">{row.name}</p>
        {row.manufacturer && <p className="text-xs text-muted-foreground">{row.manufacturer} {row.manufacturerPartNumber}</p>}
      </div>
    ) },
    { key: "categoryName", header: "Category", render: (row) => row.categoryName || "—" },
    { key: "onHand", header: "On Hand", render: (row) => (
      <span className={row.onHand <= 0 ? "text-destructive font-medium" : "font-medium"}>{row.onHand || 0}</span>
    ) },
    { key: "available", header: "Available", render: (row) => (
      <span className={(row.available || 0) <= 0 ? "text-muted-foreground" : ""}>{row.available || 0}</span>
    ) },
    { key: "unitOfMeasure", header: "UoM", render: (row) => <span className="text-xs text-muted-foreground">{row.unitOfMeasure}</span> },
    { key: "stock", header: "Status", render: (row) => row.trackQuantity ? <StockLevelBadge item={row} /> : <span className="text-xs text-muted-foreground">Non-stock</span> },
    { key: "abc", header: "ABC", render: (row) => <AbcBadge classification={row.abcClassification} /> },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Inventory"
        description="Item master with transaction-based quantity tracking across warehouses."
        icon={Package}
        actions={
          <Button onClick={() => setShowForm(true)}>
            <Plus className="w-4 h-4" /> New Item
          </Button>
        }
      />

      {kpis && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <ResourceKpi icon={Layers} label="Total Items" value={kpis.totalItems || 0} />
          <ResourceKpi icon={DollarSign} label="Inventory Value" value={formatCurrency(kpis.totalValue || 0)} />
          <ResourceKpi icon={AlertTriangle} label="Low Stock" value={kpis.lowStockCount || 0} accent="warning" />
          <ResourceKpi icon={PackageX} label="Out of Stock" value={kpis.outOfStockCount || 0} accent="danger" />
        </div>
      )}

      <SectionCard
        title="Item Master"
        actions={
          <SearchInput value={search} onChange={setSearch} placeholder="Search items…" className="w-56" />
        }
        noBodyPadding
      >
        {isLoading ? (
          <TableSkeleton />
        ) : filtered.length === 0 ? (
          <EmptyState
            icon={Package}
            title="No items found"
            description={search ? "Try a different search term." : "Create your first inventory item to get started."}
            action={!search && <Button onClick={() => setShowForm(true)}><Plus className="w-4 h-4" /> New Item</Button>}
          />
        ) : (
          <DataTable
            columns={columns}
            data={filtered}
            onRowClick={(row) => navigate(`/inventory/${row.id}`)}
          />
        )}
      </SectionCard>

      <ItemFormDialog open={showForm} onOpenChange={setShowForm} onSuccess={() => setShowForm(false)} />
    </div>
  );
}