import React, { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Warehouse, MapPin, Phone, Clock, Edit3, Grid3x3, Package } from "lucide-react";
import { Button } from "@/components/ui/button";
import PageHeader from "@/components/shared/PageHeader";
import SectionCard from "@/components/shared/SectionCard";
import EmptyState from "@/components/shared/EmptyState";
import { TableSkeleton } from "@/components/shared/States";
import DataTable from "@/components/shared/DataTable";
import WarehouseFormDialog from "@/screens/warehouses/WarehouseFormDialog";
import BinManagerDialog from "@/components/resources/BinManagerDialog";
import { WarehouseTypeBadge } from "@/components/resources/ResourceStatusBadges";
import { useWarehouse, useBins, useItems } from "@/lib/hooks/useResources";
import { StockLevelBadge } from "@/components/resources/ResourceStatusBadges";

export default function WarehouseDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { data: warehouse, isLoading } = useWarehouse(id);
  const { data: bins } = useBins(id);
  const { data: items } = useItems({ warehouseId: id });

  const [showEdit, setShowEdit] = useState(false);
  const [showBins, setShowBins] = useState(false);

  if (isLoading) return <TableSkeleton />;
  if (!warehouse) return (
    <EmptyState icon={Warehouse} title="Warehouse not found" action={<Button variant="outline" onClick={() => navigate("/warehouses")}>Back</Button>} />
  );

  const binColumns = [
    { key: "fullBinCode", header: "Bin Code", render: (r) => <span className="font-mono text-xs font-medium">{r.fullBinCode}</span> },
    { key: "aisle", header: "Aisle", render: (r) => r.aisle || "—" },
    { key: "rack", header: "Rack", render: (r) => r.rack || "—" },
    { key: "shelf", header: "Shelf", render: (r) => r.shelf || "—" },
    { key: "bin", header: "Bin", render: (r) => r.bin || "—" },
    { key: "capacity", header: "Capacity", render: (r) => r.capacity || "—" },
  ];

  const stockedItems = items?.filter((i) => (i.onHand || 0) > 0) || [];

  return (
    <div className="space-y-6">
      <PageHeader
        title={warehouse.name}
        description={`Code: ${warehouse.code}`}
        icon={Warehouse}
        breadcrumbs={[{ label: "Warehouses", to: "/warehouses" }, { label: warehouse.code }]}
        actions={
          <Button variant="outline" onClick={() => setShowEdit(true)}>
            <Edit3 className="w-4 h-4" /> Edit
          </Button>
        }
      />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <SectionCard title="Warehouse Details">
          <dl className="space-y-2 text-sm">
            <div className="flex justify-between">
              <dt className="text-muted-foreground">Type</dt>
              <dd><WarehouseTypeBadge type={warehouse.warehouseType} /></dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted-foreground">Status</dt>
              <dd className={warehouse.status === "active" ? "text-success" : "text-muted-foreground"}>{warehouse.status === "active" ? "Active" : "Inactive"}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted-foreground">Manager</dt>
              <dd>{warehouse.managerName || "—"}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted-foreground">Phone</dt>
              <dd>{warehouse.phone || "—"}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted-foreground">Hours</dt>
              <dd>{warehouse.hours || "—"}</dd>
            </div>
            {warehouse.isDefault && (
              <div className="flex justify-between">
                <dt className="text-muted-foreground">Default</dt>
                <dd className="text-primary font-medium">Yes</dd>
              </div>
            )}
          </dl>
        </SectionCard>

        <SectionCard title="Location">
          {warehouse.address || warehouse.city ? (
            <div className="space-y-2 text-sm">
              {warehouse.address && <p className="flex items-center gap-2"><MapPin className="w-3.5 h-3.5 text-muted-foreground" /> {warehouse.address}</p>}
              {(warehouse.city || warehouse.state || warehouse.zip) && (
                <p className="text-muted-foreground pl-5">{[warehouse.city, warehouse.state, warehouse.zip].filter(Boolean).join(", ")}</p>
              )}
              {warehouse.notes && <p className="text-xs text-muted-foreground pt-2 border-t border-border">{warehouse.notes}</p>}
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">No address on file.</p>
          )}
        </SectionCard>
      </div>

      <SectionCard
        title="Bin Locations"
        description={`${bins?.length || 0} bins configured`}
        actions={<Button size="sm" variant="outline" onClick={() => setShowBins(true)}><Grid3x3 className="w-3.5 h-3.5" /> Manage Bins</Button>}
        noBodyPadding
      >
        {bins?.length === 0 ? (
          <EmptyState icon={Grid3x3} title="No bin locations" description="Add bin locations to track stock at a granular level." action={<Button size="sm" onClick={() => setShowBins(true)}>Manage Bins</Button>} />
        ) : (
          <DataTable columns={binColumns} data={bins || []} />
        )}
      </SectionCard>

      <SectionCard title="Stocked Items" description={`${stockedItems.length} items with on-hand stock`} noBodyPadding>
        {stockedItems.length === 0 ? (
          <EmptyState icon={Package} title="No stocked items" description="Items with this warehouse as default will appear here." />
        ) : (
          <DataTable
            columns={[
              { key: "itemNumber", header: "Item #", render: (r) => <span className="font-mono text-xs">{r.itemNumber}</span> },
              { key: "name", header: "Name", render: (r) => <span className="font-medium">{r.name}</span> },
              { key: "onHand", header: "On Hand", render: (r) => <span className="font-medium">{r.onHand}</span> },
              { key: "unitOfMeasure", header: "UoM", render: (r) => <span className="text-xs text-muted-foreground">{r.unitOfMeasure}</span> },
              { key: "status", header: "Status", render: (r) => <StockLevelBadge item={r} /> },
            ]}
            data={stockedItems}
            onRowClick={(row) => navigate(`/inventory/${row.id}`)}
          />
        )}
      </SectionCard>

      <WarehouseFormDialog open={showEdit} onOpenChange={setShowEdit} warehouse={warehouse} />
      <BinManagerDialog open={showBins} onOpenChange={setShowBins} warehouse={warehouse} />
    </div>
  );
}