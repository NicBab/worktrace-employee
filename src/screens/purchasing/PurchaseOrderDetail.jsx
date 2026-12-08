import React, { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { ClipboardList, Plus, Check, X, Truck, ArrowLeft, FileText } from "lucide-react";
import { Button } from "@/components/ui/button";
import PageHeader from "@/components/shared/PageHeader";
import SectionCard from "@/components/shared/SectionCard";
import EmptyState from "@/components/shared/EmptyState";
import { TableSkeleton } from "@/components/shared/States";
import DataTable from "@/components/shared/DataTable";
import PoLineDialog from "@/components/resources/PoLineDialog";
import ReceivingDialog from "@/components/resources/ReceivingDialog";
import { PoStatusBadge, PoLineStatusBadge } from "@/components/resources/ResourceStatusBadges";
import { usePurchaseOrder, usePoLines, useChangePoStatus, useDeletePoLine } from "@/lib/hooks/useResources";
import { canTransitionPO, PO_TRANSITIONS } from "@/lib/ops/resourceConfig";
import { formatCurrency, formatDate } from "@/lib/format";
import { useToast } from "@/components/ui/use-toast";

export default function PurchaseOrderDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  const { data: po, isLoading } = usePurchaseOrder(id);
  const { data: lines } = usePoLines(id);
  const statusMut = useChangePoStatus();
  const deleteLineMut = useDeletePoLine();

  const [showLineDialog, setShowLineDialog] = useState(false);
  const [receivingLine, setReceivingLine] = useState(null);

  if (isLoading) return <TableSkeleton />;
  if (!po) return (
    <EmptyState icon={ClipboardList} title="Purchase order not found" action={<Button variant="outline" onClick={() => navigate("/purchase-orders")}>Back</Button>} />
  );

  const handleStatusChange = async (newStatus) => {
    try {
      await statusMut.mutateAsync({ id: po.id, status: newStatus });
      toast({ title: `PO ${newStatus.replace(/_/g, " ")}` });
    } catch (err) {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    }
  };

  const availableTransitions = PO_TRANSITIONS[po.status] || [];

  const lineColumns = [
    { key: "itemNumber", header: "Item #", render: (r) => <span className="font-mono text-xs">{r.itemNumber}</span> },
    { key: "itemName", header: "Description", render: (r) => (
      <div>
        <p className="font-medium">{r.itemName}</p>
        {r.itemDescription && <p className="text-xs text-muted-foreground truncate max-w-xs">{r.itemDescription}</p>}
      </div>
    ) },
    { key: "quantity", header: "Ordered", render: (r) => <span className="font-medium">{r.quantity}</span> },
    { key: "receivedQuantity", header: "Received", render: (r) => (
      <span className={(r.receivedQuantity || 0) >= r.quantity ? "text-success font-medium" : (r.receivedQuantity || 0) > 0 ? "text-warning font-medium" : "text-muted-foreground"}>{r.receivedQuantity || 0}</span>
    ) },
    { key: "remainingQuantity", header: "Remaining", render: (r) => r.remainingQuantity || 0 },
    { key: "unitCost", header: "Unit Cost", render: (r) => formatCurrency(r.unitCost || 0) },
    { key: "lineTotal", header: "Total", render: (r) => formatCurrency(r.lineTotal || 0) },
    { key: "status", header: "Status", render: (r) => <PoLineStatusBadge status={r.status} /> },
    { key: "actions", header: "", render: (r) => (
      <div className="flex items-center gap-1">
        {(po.status === "ordered" || po.status === "partially_received") && r.remainingQuantity > 0 && (
          <Button size="sm" variant="outline" onClick={(e) => { e.stopPropagation(); setReceivingLine(r); }}>
            <Truck className="w-3 h-3" /> Receive
          </Button>
        )}
        {po.status === "draft" && (
          <button onClick={(e) => { e.stopPropagation(); deleteLineMut.mutate(r.id); }} className="text-muted-foreground hover:text-destructive p-1">
            <X className="w-3.5 h-3.5" />
          </button>
        )}
      </div>
    ) },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title={po.poNumber}
        description={`${po.vendorName || "—"} · ${formatCurrency(po.grandTotal || 0)}`}
        icon={ClipboardList}
        breadcrumbs={[{ label: "Purchase Orders", to: "/purchase-orders" }, { label: po.poNumber }]}
        actions={
          <div className="flex items-center gap-2">
            <PoStatusBadge status={po.status} />
            {availableTransitions.map((target) => (
              <Button
                key={target}
                size="sm"
                variant={target === "cancelled" ? "outline" : "default"}
                onClick={() => handleStatusChange(target)}
                disabled={statusMut.isPending}
              >
                {target === "cancelled" ? <X className="w-3.5 h-3.5" /> : <Check className="w-3.5 h-3.5" />}
                {target.replace(/_/g, " ")}
              </Button>
            ))}
          </div>
        }
      />

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <SectionCard title="PO Information">
          <dl className="space-y-2 text-sm">
            <div className="flex justify-between">
              <dt className="text-muted-foreground">Job</dt>
              <dd className="font-mono text-xs text-right">
                {po.jobType === "general" ? "General expense" : po.jobNumber || po.workOrderNumber || po.projectNumber || "—"}
              </dd>
            </div>
            <div className="flex justify-between"><dt className="text-muted-foreground">Customer</dt><dd className="truncate max-w-[60%] text-right">{po.customerName || "—"}</dd></div>
            <div className="flex justify-between"><dt className="text-muted-foreground">Requested By</dt><dd>{po.requestedByName || "—"}</dd></div>
            <div className="flex justify-between"><dt className="text-muted-foreground">Buyer</dt><dd>{po.buyerName || "—"}</dd></div>
            <div className="flex justify-between"><dt className="text-muted-foreground">Warehouse</dt><dd>{po.warehouseName || "—"}</dd></div>
            <div className="flex justify-between"><dt className="text-muted-foreground">Expected Date</dt><dd>{po.expectedDate ? formatDate(po.expectedDate) : "—"}</dd></div>
            <div className="flex justify-between"><dt className="text-muted-foreground">Shipping Method</dt><dd>{po.shippingMethod || "—"}</dd></div>
            <div className="flex justify-between"><dt className="text-muted-foreground">Payment Terms</dt><dd>{po.paymentTerms || "—"}</dd></div>
          </dl>
        </SectionCard>

        <SectionCard title="Approval">
          <dl className="space-y-2 text-sm">
            <div className="flex justify-between"><dt className="text-muted-foreground">Approval Required</dt><dd>{po.approvalRequired ? "Yes" : "No"}</dd></div>
            <div className="flex justify-between"><dt className="text-muted-foreground">Approved By</dt><dd>{po.approvedByName || "—"}</dd></div>
            <div className="flex justify-between"><dt className="text-muted-foreground">Approved At</dt><dd>{po.approvedAt ? formatDate(po.approvedAt) : "—"}</dd></div>
            <div className="flex justify-between"><dt className="text-muted-foreground">Ordered At</dt><dd>{po.orderedAt ? formatDate(po.orderedAt) : "—"}</dd></div>
          </dl>
        </SectionCard>

        <SectionCard title="Totals">
          <dl className="space-y-2 text-sm">
            <div className="flex justify-between"><dt className="text-muted-foreground">Subtotal</dt><dd>{formatCurrency(po.subtotal || 0)}</dd></div>
            <div className="flex justify-between"><dt className="text-muted-foreground">Tax</dt><dd>{formatCurrency(po.taxTotal || 0)}</dd></div>
            <div className="flex justify-between"><dt className="text-muted-foreground">Discount</dt><dd>-{formatCurrency(po.discountTotal || 0)}</dd></div>
            <div className="flex justify-between border-t border-border pt-2 mt-2"><dt className="font-medium">Grand Total</dt><dd className="font-semibold text-base">{formatCurrency(po.grandTotal || 0)}</dd></div>
          </dl>
        </SectionCard>
      </div>

      <SectionCard
        title="PO Lines"
        description={`${lines?.length || 0} line items`}
        actions={po.status === "draft" && <Button size="sm" onClick={() => setShowLineDialog(true)}><Plus className="w-3.5 h-3.5" /> Add Line</Button>}
        noBodyPadding
      >
        {lines?.length === 0 ? (
          <EmptyState icon={FileText} title="No lines" description="Add line items to this purchase order." action={po.status === "draft" && <Button size="sm" onClick={() => setShowLineDialog(true)}><Plus className="w-4 h-4" /> Add Line</Button>} />
        ) : (
          <DataTable columns={lineColumns} data={lines || []} />
        )}
      </SectionCard>

      {po.notes && (
        <SectionCard title="Notes">
          <p className="text-sm text-muted-foreground whitespace-pre-wrap">{po.notes}</p>
        </SectionCard>
      )}

      <PoLineDialog open={showLineDialog} onOpenChange={setShowLineDialog} po={po} />
      {receivingLine && (
        <ReceivingDialog open={!!receivingLine} onOpenChange={(v) => !v && setReceivingLine(null)} po={po} poLine={receivingLine} />
      )}
    </div>
  );
}