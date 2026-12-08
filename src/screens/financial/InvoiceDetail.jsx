import React, { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  Receipt, Plus, Trash2, Send, CheckCircle, Ban, CreditCard,
} from "lucide-react";
import PageHeader from "@/components/shared/PageHeader";
import SectionCard from "@/components/shared/SectionCard";
import EmptyState from "@/components/shared/EmptyState";
import { FullPageLoader, ErrorState } from "@/components/shared/States";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import DataTable from "@/components/shared/DataTable";
import {
  useInvoice, useInvoiceLines, useInvoiceApprovals,
  useCreateInvoiceLine, useDeleteInvoiceLine,
  useApproveInvoice, useSendInvoice, useVoidInvoice,
} from "@/lib/hooks/useFinance";
import { useOrg } from "@/lib/org/OrgContext";
import { formatCurrency, formatDate } from "@/lib/format";
import { InvoiceStatusBadge, SyncStatusBadge } from "@/components/finance/FinanceBadges";
import { INVOICE_LINE_SOURCE_TYPES } from "@/lib/ops/financeConfig";
import { useToast } from "@/components/ui/use-toast";

export default function InvoiceDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { activeOrgId } = useOrg();
  const { toast } = useToast();
  const { data: invoice, isLoading, error } = useInvoice(id);
  const { data: lines } = useInvoiceLines(id);
  const { data: approvals } = useInvoiceApprovals(id);

  const createLineMut = useCreateInvoiceLine();
  const deleteLineMut = useDeleteInvoiceLine();
  const approveMut = useApproveInvoice();
  const sendMut = useSendInvoice();
  const voidMut = useVoidInvoice();

  const [showLineForm, setShowLineForm] = useState(false);
  const [newLine, setNewLine] = useState({ sourceType: "manual", description: "", quantity: 1, unit: "each", unitPrice: 0 });
  const [voidReason, setVoidReason] = useState("");

  if (isLoading) return <FullPageLoader label="Loading invoice..." />;
  if (error) return <ErrorState message={error.message} onRetry={() => navigate("/financial/invoices")} />;
  if (!invoice) return <ErrorState message="Invoice not found" onRetry={() => navigate("/financial/invoices")} />;

  const isImmutable = invoice.status === "sent" || invoice.status === "paid" || invoice.status === "voided" || invoice.status === "exported";

  async function handleAddLine(e) {
    e.preventDefault();
    await createLineMut.mutateAsync({
      organizationId: activeOrgId, invoiceId: id,
      ...newLine, quantity: Number(newLine.quantity), unitPrice: Number(newLine.unitPrice),
    });
    setNewLine({ sourceType: "manual", description: "", quantity: 1, unit: "each", unitPrice: 0 });
    setShowLineForm(false);
    toast({ title: "Line added" });
  }

  async function handleApprove() {
    await approveMut.mutateAsync({ id, data: { organizationId: activeOrgId, approvedByMembershipId: "current", approvedByName: "Current User", invoiceNumber: invoice.invoiceNumber } });
    toast({ title: "Invoice approved" });
  }

  async function handleSend() {
    await sendMut.mutateAsync({ id, data: { organizationId: activeOrgId, recipient: invoice.customerName } });
    toast({ title: "Invoice sent" });
  }

  async function handleVoid() {
    if (!voidReason) { toast({ title: "Void reason required", variant: "destructive" }); return; }
    await voidMut.mutateAsync({ id, data: { organizationId: activeOrgId, reason: voidReason, voidedByMembershipId: "current", voidedByName: "Current User" } });
    toast({ title: "Invoice voided" });
    setVoidReason("");
  }

  const LINE_COLUMNS = [
    { key: "sourceType", label: "Type", render: (r) => INVOICE_LINE_SOURCE_TYPES[r.sourceType] || r.sourceType },
    { key: "description", label: "Description" },
    { key: "quantity", label: "Qty", align: "right" },
    { key: "unitPrice", label: "Unit Price", render: (r) => formatCurrency(r.unitPrice), align: "right" },
    { key: "extendedAmount", label: "Amount", render: (r) => formatCurrency(r.extendedAmount), align: "right" },
    !isImmutable ? { key: "actions", label: "", render: (r) => <button onClick={() => deleteLineMut.mutate(r.id)} className="text-muted-foreground hover:text-destructive"><Trash2 className="w-3.5 h-3.5" /></button> } : null,
  ].filter(Boolean);

  return (
    <div className="space-y-6">
      <PageHeader
        title={invoice.invoiceNumber}
        description={invoice.customerName}
        breadcrumbs={[{ label: "Invoices", to: "/financial/invoices" }, { label: invoice.invoiceNumber }]}
        actions={
          <div className="flex gap-2">
            {invoice.status === "draft" && <Button variant="outline" onClick={handleApprove} disabled={approveMut.isPending}><CheckCircle className="w-4 h-4" /> Approve</Button>}
            {invoice.status === "approved" && <Button onClick={handleSend} disabled={sendMut.isPending}><Send className="w-4 h-4" /> Send</Button>}
            {!isImmutable && invoice.status !== "voided" && <Button variant="destructive" size="icon" onClick={handleVoid} disabled={voidMut.isPending} title="Void"><Ban className="w-4 h-4" /></Button>}
          </div>
        }
      />

      <div className="flex flex-wrap items-center gap-3">
        <InvoiceStatusBadge status={invoice.status} />
        <span className="text-sm text-muted-foreground">Due: {formatDate(invoice.dueDate)}</span>
        <span className="text-sm text-muted-foreground">·</span>
        <span className="text-sm text-muted-foreground">Total: {formatCurrency(invoice.total)}</span>
        <span className="text-sm text-muted-foreground">·</span>
        <span className="text-sm text-muted-foreground">Balance: {formatCurrency(invoice.balanceDue)}</span>
        {invoice.accountingSyncStatus !== "not_synced" && <SyncStatusBadge status={invoice.accountingSyncStatus} />}
      </div>

      <Tabs defaultValue="lines">
        <TabsList>
          <TabsTrigger value="lines">Lines</TabsTrigger>
          <TabsTrigger value="details">Details</TabsTrigger>
          <TabsTrigger value="approvals">Approvals</TabsTrigger>
          {invoice.status === "voided" && <TabsTrigger value="void">Void Info</TabsTrigger>}
        </TabsList>

        <TabsContent value="lines" className="space-y-4">
          {!isImmutable && showLineForm && (
            <SectionCard title="Add Line">
              <form onSubmit={handleAddLine} className="grid grid-cols-1 md:grid-cols-5 gap-3 items-end">
                <div><Label>Type</Label><select className="h-9 w-full rounded-md border border-input bg-transparent px-3 text-sm" value={newLine.sourceType} onChange={(e) => setNewLine({ ...newLine, sourceType: e.target.value })}>{Object.entries(INVOICE_LINE_SOURCE_TYPES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></div>
                <div className="md:col-span-2"><Label>Description</Label><Input value={newLine.description} onChange={(e) => setNewLine({ ...newLine, description: e.target.value })} required /></div>
                <div><Label>Qty</Label><Input type="number" step="any" value={newLine.quantity} onChange={(e) => setNewLine({ ...newLine, quantity: e.target.value })} /></div>
                <div><Label>Unit Price</Label><Input type="number" step="any" value={newLine.unitPrice} onChange={(e) => setNewLine({ ...newLine, unitPrice: e.target.value })} /></div>
                <div className="flex gap-2 md:col-span-5"><Button type="submit" size="sm"><Plus className="w-4 h-4" /> Add</Button><Button type="button" size="sm" variant="outline" onClick={() => setShowLineForm(false)}>Cancel</Button></div>
              </form>
            </SectionCard>
          )}
          {lines && lines.length > 0 ? <DataTable columns={LINE_COLUMNS} data={lines} rowKey="id" /> : <EmptyState icon={Receipt} title="No lines yet" />}
          {!isImmutable && !showLineForm && <Button variant="outline" size="sm" onClick={() => setShowLineForm(true)}><Plus className="w-4 h-4" /> Add Line</Button>}

          <div className="flex justify-end">
            <div className="wt-surface p-4 w-72 space-y-1.5 text-sm">
              <div className="flex justify-between"><span className="text-muted-foreground">Subtotal</span><span>{formatCurrency(invoice.subtotal)}</span></div>
              <div className="flex justify-between"><span className="text-muted-foreground">Discount</span><span>-{formatCurrency(invoice.discountAmount)}</span></div>
              <div className="flex justify-between"><span className="text-muted-foreground">Tax</span><span>{formatCurrency(invoice.taxAmount)}</span></div>
              {invoice.retainageAmount > 0 && <div className="flex justify-between"><span className="text-muted-foreground">Retainage</span><span>-{formatCurrency(invoice.retainageAmount)}</span></div>}
              <div className="flex justify-between font-semibold border-t border-border pt-1.5"><span>Total</span><span>{formatCurrency(invoice.total)}</span></div>
              <div className="flex justify-between text-muted-foreground"><span>Paid</span><span>{formatCurrency(invoice.amountPaid)}</span></div>
              <div className="flex justify-between text-muted-foreground"><span>Credits</span><span>-{formatCurrency(invoice.creditApplied)}</span></div>
              <div className="flex justify-between font-semibold border-t border-border pt-1.5"><span>Balance Due</span><span>{formatCurrency(invoice.balanceDue)}</span></div>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="details">
          <SectionCard title="Invoice Details">
            <dl className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
              <div><dt className="text-muted-foreground">Customer</dt><dd>{invoice.customerName}</dd></div>
              <div><dt className="text-muted-foreground">Project</dt><dd>{invoice.projectName || "—"}</dd></div>
              <div><dt className="text-muted-foreground">Billing Method</dt><dd className="capitalize">{invoice.billingMethod?.replace(/_/g, " ")}</dd></div>
              <div><dt className="text-muted-foreground">Customer PO</dt><dd>{invoice.customerPoNumber || "—"}</dd></div>
              <div><dt className="text-muted-foreground">Invoice Date</dt><dd>{formatDate(invoice.invoiceDate)}</dd></div>
              <div><dt className="text-muted-foreground">Due Date</dt><dd>{formatDate(invoice.dueDate)}</dd></div>
              {invoice.deliveryStatus !== "not_sent" && <div><dt className="text-muted-foreground">Delivery</dt><dd className="capitalize">{invoice.deliveryStatus}</dd></div>}
              {invoice.deliverySentAt && <div><dt className="text-muted-foreground">Sent At</dt><dd>{formatDate(invoice.deliverySentAt)}</dd></div>}
            </dl>
          </SectionCard>
        </TabsContent>

        <TabsContent value="approvals">
          <SectionCard title="Approval History">
            {approvals && approvals.length > 0 ? (
              <div className="space-y-3">
                {approvals.map((a) => (
                  <div key={a.id} className="p-3 rounded-lg bg-muted/30">
                    <p className="text-sm font-medium capitalize">{a.reviewerName} — {a.action}</p>
                    {a.comments && <p className="text-xs text-muted-foreground mt-1">{a.comments}</p>}
                    <p className="text-xs text-muted-foreground mt-1">{formatDate(a.created_date)}</p>
                  </div>
                ))}
              </div>
            ) : <EmptyState title="No approvals yet" />}
          </SectionCard>
        </TabsContent>

        {invoice.status === "voided" && (
          <TabsContent value="void">
            <SectionCard title="Void Information">
              <dl className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                <div><dt className="text-muted-foreground">Voided By</dt><dd>{invoice.voidedByName || "—"}</dd></div>
                <div><dt className="text-muted-foreground">Voided At</dt><dd>{formatDate(invoice.voidedAt)}</dd></div>
                <div className="md:col-span-2"><dt className="text-muted-foreground">Reason</dt><dd className="mt-1">{invoice.voidReason || "—"}</dd></div>
              </dl>
            </SectionCard>
          </TabsContent>
        )}
      </Tabs>

      {!isImmutable && invoice.status !== "voided" && (
        <SectionCard title="Void Invoice" description="Requires a reason. A voided invoice remains visible and auditable.">
          <div className="flex gap-2">
            <Input value={voidReason} onChange={(e) => setVoidReason(e.target.value)} placeholder="Reason for voiding..." className="flex-1" />
            <Button variant="destructive" onClick={handleVoid} disabled={voidMut.isPending}><Ban className="w-4 h-4" /> Void Invoice</Button>
          </div>
        </SectionCard>
      )}
    </div>
  );
}