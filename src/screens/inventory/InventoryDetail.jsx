import React, { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Package, ArrowLeft, Plus, Minus, ArrowRightLeft, ClipboardCheck, Edit3 } from "lucide-react";
import { Button } from "@/components/ui/button";
import PageHeader from "@/components/shared/PageHeader";
import SectionCard from "@/components/shared/SectionCard";
import EmptyState from "@/components/shared/EmptyState";
import { TableSkeleton } from "@/components/shared/States";
import DataTable from "@/components/shared/DataTable";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import ItemFormDialog from "@/screens/inventory/ItemFormDialog";
import TransactionDialog from "@/components/resources/TransactionDialog";
import { StockLevelBadge, AbcBadge, TxTypeBadge } from "@/components/resources/ResourceStatusBadges";
import { useItem, useTransactions, useLots, useSerials } from "@/lib/hooks/useResources";
import { formatCurrency, formatDate, formatTime } from "@/lib/format";

export default function InventoryDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { data: item, isLoading } = useItem(id);
  const { data: transactions } = useTransactions({ itemId: id });
  const { data: lots } = useLots(id);
  const { data: serials } = useSerials(id);

  const [showEdit, setShowEdit] = useState(false);
  const [txDialog, setTxDialog] = useState(null);

  const txColumns = [
    { key: "transactionNumber", header: "Tx #", render: (r) => <span className="font-mono text-xs">{r.transactionNumber}</span> },
    { key: "transactionType", header: "Type", render: (r) => <TxTypeBadge type={r.transactionType} /> },
    { key: "quantity", header: "Qty", render: (r) => {
      const cfg = r.transactionType;
      const isOut = ["issue", "consumption", "scrap", "damage"].includes(cfg);
      return <span className={isOut ? "text-destructive font-medium" : "text-success font-medium"}>{isOut ? "-" : "+"}{r.quantity}</span>;
    } },
    { key: "warehouseName", header: "Warehouse", render: (r) => r.warehouseName || r.fromWarehouseName || "—" },
    { key: "memberName", header: "By", render: (r) => r.memberName || "—" },
    { key: "reference", header: "Reference", render: (r) => r.reference || "—" },
    { key: "created_date", header: "Date", render: (r) => (
      <div className="text-xs text-muted-foreground">
        {formatDate(r.transactionDate || r.created_date)} {formatTime(r.transactionDate || r.created_date)}
      </div>
    ) },
  ];

  if (isLoading) return <TableSkeleton />;
  if (!item) return (
    <EmptyState icon={Package} title="Item not found" action={<Button variant="outline" onClick={() => navigate("/inventory")}>Back to Inventory</Button>} />
  );

  const detailRows = [
    ["Item Number", item.itemNumber],
    ["Description", item.description],
    ["Category", item.categoryName],
    ["Subcategory", item.subcategory],
    ["Brand", item.brand],
    ["Model", item.model],
    ["Manufacturer", item.manufacturer],
    ["Mfr Part #", item.manufacturerPartNumber],
    ["Vendor Part #", item.vendorPartNumber],
    ["UPC", item.upc],
    ["Barcode", item.barcode],
    ["Unit of Measure", item.unitOfMeasure],
    ["Standard Cost", formatCurrency(item.standardCost || 0)],
    ["Preferred Vendor", item.preferredVendorName],
    ["Lead Time", item.leadTimeDays ? `${item.leadTimeDays} days` : "—"],
  ].filter(([, v]) => v);

  return (
    <div className="space-y-6">
      <PageHeader
        title={item.name}
        description={item.itemNumber}
        icon={Package}
        breadcrumbs={[{ label: "Inventory", to: "/inventory" }, { label: item.itemNumber }]}
        actions={
          <Button variant="outline" onClick={() => setShowEdit(true)}>
            <Edit3 className="w-4 h-4" /> Edit
          </Button>
        }
      />

      <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
        <SectionCard title="On Hand" bodyClassName="py-3">
          <p className="text-2xl font-semibold">{item.onHand || 0}</p>
          <p className="text-xs text-muted-foreground">{item.unitOfMeasure}</p>
        </SectionCard>
        <SectionCard title="Allocated" bodyClassName="py-3">
          <p className="text-2xl font-semibold text-primary">{item.allocated || 0}</p>
          <p className="text-xs text-muted-foreground">{item.unitOfMeasure}</p>
        </SectionCard>
        <SectionCard title="Reserved" bodyClassName="py-3">
          <p className="text-2xl font-semibold text-primary">{item.reserved || 0}</p>
          <p className="text-xs text-muted-foreground">{item.unitOfMeasure}</p>
        </SectionCard>
        <SectionCard title="Available" bodyClassName="py-3">
          <p className="text-2xl font-semibold text-success">{item.available || 0}</p>
          <p className="text-xs text-muted-foreground">{item.unitOfMeasure}</p>
        </SectionCard>
        <SectionCard title="Status" bodyClassName="py-3">
          <StockLevelBadge item={item} />
          <div className="mt-1"><AbcBadge classification={item.abcClassification} /></div>
        </SectionCard>
      </div>

      {item.trackQuantity && (
        <div className="flex flex-wrap gap-2">
          <Button size="sm" onClick={() => setTxDialog("receive")}><Plus className="w-3.5 h-3.5" /> Receive</Button>
          <Button size="sm" variant="outline" onClick={() => setTxDialog("issue")}><Minus className="w-3.5 h-3.5" /> Issue</Button>
          <Button size="sm" variant="outline" onClick={() => setTxDialog("transfer")}><ArrowRightLeft className="w-3.5 h-3.5" /> Transfer</Button>
          <Button size="sm" variant="outline" onClick={() => setTxDialog("adjustment")}><ClipboardCheck className="w-3.5 h-3.5" /> Adjust / Count</Button>
        </div>
      )}

      <Tabs defaultValue="details">
        <TabsList>
          <TabsTrigger value="details">Details</TabsTrigger>
          <TabsTrigger value="transactions">Transaction History</TabsTrigger>
          {item.trackLot && <TabsTrigger value="lots">Lots</TabsTrigger>}
          {item.trackSerial && <TabsTrigger value="serials">Serials</TabsTrigger>}
        </TabsList>

        <TabsContent value="details">
          <SectionCard title="Item Information" noBodyPadding>
            <div className="divide-y divide-border">
              {detailRows.map(([label, value]) => (
                <div key={label} className="flex items-center justify-between px-4 py-2.5">
                  <span className="text-sm text-muted-foreground">{label}</span>
                  <span className="text-sm font-medium">{value}</span>
                </div>
              ))}
            </div>
          </SectionCard>
          <div className="mt-3 flex flex-wrap gap-2">
            {item.trackQuantity && <span className="text-xs rounded-md border border-border px-2 py-1">Track Quantity</span>}
            {item.trackSerial && <span className="text-xs rounded-md border border-border px-2 py-1">Track Serial</span>}
            {item.trackLot && <span className="text-xs rounded-md border border-border px-2 py-1">Track Lot</span>}
            {item.hasExpiration && <span className="text-xs rounded-md border border-border px-2 py-1">Has Expiration</span>}
            {item.hazmat && <span className="text-xs rounded-md border border-destructive/30 text-destructive px-2 py-1">Hazmat</span>}
          </div>
        </TabsContent>

        <TabsContent value="transactions">
          <SectionCard title="Transaction History" description="Immutable record — quantities are derived from these transactions." noBodyPadding>
            {transactions?.length === 0 ? (
              <EmptyState icon={ArrowLeft} title="No transactions yet" description="Receive, issue, transfer, or adjust to create transaction records." />
            ) : (
              <DataTable columns={txColumns} data={transactions || []} loading={!transactions} />
            )}
          </SectionCard>
        </TabsContent>

        {item.trackLot && (
          <TabsContent value="lots">
            <SectionCard title="Lots" noBodyPadding>
              {lots?.length === 0 ? (
                <EmptyState icon={Package} title="No lots tracked" />
              ) : (
                <DataTable
                  columns={[
                    { key: "lotNumber", header: "Lot #", render: (r) => <span className="font-mono text-xs">{r.lotNumber}</span> },
                    { key: "quantityOnHand", header: "Qty On Hand", render: (r) => <span className="font-medium">{r.quantityOnHand}</span> },
                    { key: "warehouseName", header: "Warehouse", render: (r) => r.warehouseName || "—" },
                    { key: "binCode", header: "Bin", render: (r) => r.binCode || "—" },
                    { key: "receivedDate", header: "Received", render: (r) => formatDate(r.receivedDate) },
                    { key: "expirationDate", header: "Expires", render: (r) => r.expirationDate ? formatDate(r.expirationDate) : "—" },
                  ]}
                  data={lots || []}
                />
              )}
            </SectionCard>
          </TabsContent>
        )}

        {item.trackSerial && (
          <TabsContent value="serials">
            <SectionCard title="Serial Numbers" noBodyPadding>
              {serials?.length === 0 ? (
                <EmptyState icon={Package} title="No serials tracked" />
              ) : (
                <DataTable
                  columns={[
                    { key: "serialNumber", header: "Serial #", render: (r) => <span className="font-mono text-xs">{r.serialNumber}</span> },
                    { key: "status", header: "Status", render: (r) => <span className="capitalize">{r.status?.replace(/_/g, " ")}</span> },
                    { key: "warehouseName", header: "Warehouse", render: (r) => r.warehouseName || "—" },
                    { key: "binCode", header: "Bin", render: (r) => r.binCode || "—" },
                    { key: "receivedDate", header: "Received", render: (r) => formatDate(r.receivedDate) },
                  ]}
                  data={serials || []}
                />
              )}
            </SectionCard>
          </TabsContent>
        )}
      </Tabs>

      <ItemFormDialog open={showEdit} onOpenChange={setShowEdit} item={item} />
      {txDialog && (
        <TransactionDialog open={!!txDialog} onOpenChange={(v) => !v && setTxDialog(null)} item={item} mode={txDialog} />
      )}
    </div>
  );
}