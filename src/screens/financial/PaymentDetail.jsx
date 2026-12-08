import React, { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { CreditCard, ArrowRight, CheckCircle, DollarSign } from "lucide-react";
import PageHeader from "@/components/shared/PageHeader";
import SectionCard from "@/components/shared/SectionCard";
import EmptyState from "@/components/shared/EmptyState";
import { FullPageLoader, ErrorState } from "@/components/shared/States";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import DataTable from "@/components/shared/DataTable";
import {
  usePayment, usePaymentAllocations, useInvoices, useAllocatePayment,
} from "@/lib/hooks/useFinance";
import { useOrg } from "@/lib/org/OrgContext";
import { formatCurrency, formatDate } from "@/lib/format";
import { PaymentStatusBadge } from "@/components/finance/FinanceBadges";
import { useToast } from "@/components/ui/use-toast";

export default function PaymentDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { activeOrgId } = useOrg();
  const { toast } = useToast();
  const { data: payment, isLoading, error } = usePayment(id);
  const { data: allocations } = usePaymentAllocations(id);
  const { data: invoices } = useInvoices();
  const allocateMut = useAllocatePayment();

  const [selectedInvoice, setSelectedInvoice] = useState("");
  const [allocAmount, setAllocAmount] = useState("");

  if (isLoading) return <FullPageLoader label="Loading payment..." />;
  if (error) return <ErrorState message={error.message} onRetry={() => navigate("/financial/payments")} />;
  if (!payment) return <ErrorState message="Payment not found" onRetry={() => navigate("/financial/payments")} />;

  const customerInvoices = (invoices || []).filter(
    (i) => i.customerId === payment.customerId && (i.balanceDue || 0) > 0 && i.status !== "voided" && i.status !== "draft"
  );

  async function handleAllocate(e) {
    e.preventDefault();
    if (!selectedInvoice) { toast({ title: "Select an invoice", variant: "destructive" }); return; }
    const amt = Number(allocAmount);
    if (!amt || amt <= 0) { toast({ title: "Enter a valid amount", variant: "destructive" }); return; }
    await allocateMut.mutateAsync({
      paymentId: id,
      data: { organizationId: activeOrgId, invoiceId: selectedInvoice, amount: amt, appliedByMembershipId: "current", appliedByName: "Current User" },
    });
    toast({ title: "Payment allocated" });
    setSelectedInvoice("");
    setAllocAmount("");
  }

  const ALLOC_COLUMNS = [
    { key: "invoiceNumber", label: "Invoice", render: (r) => <a href={`/financial/invoices/${r.invoiceId}`} className="text-primary hover:underline">{r.invoiceNumber}</a> },
    { key: "amount", label: "Amount", render: (r) => formatCurrency(r.amount), align: "right" },
    { key: "appliedAt", label: "Applied", render: (r) => formatDate(r.appliedAt) },
    { key: "appliedByName", label: "By" },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title={payment.paymentNumber}
        description={payment.customerName}
        breadcrumbs={[{ label: "Payments", to: "/financial/payments" }, { label: payment.paymentNumber }]}
      />

      <div className="flex flex-wrap items-center gap-3">
        <PaymentStatusBadge status={payment.status} />
        <span className="text-sm text-muted-foreground">Date: {formatDate(payment.paymentDate)}</span>
        <span className="text-sm text-muted-foreground">·</span>
        <span className="text-sm text-muted-foreground">Amount: {formatCurrency(payment.amount)}</span>
        <span className="text-sm text-muted-foreground">·</span>
        <span className="text-sm text-muted-foreground">Method: <span className="capitalize">{payment.method?.replace(/_/g, " ")}</span></span>
        {payment.referenceNumber && <><span className="text-sm text-muted-foreground">·</span><span className="text-sm text-muted-foreground">Ref: {payment.referenceNumber}</span></>}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-1">
          <SectionCard title="Payment Summary">
            <dl className="space-y-2 text-sm">
              <div className="flex justify-between"><dt className="text-muted-foreground">Total Amount</dt><dd className="font-medium">{formatCurrency(payment.amount)}</dd></div>
              <div className="flex justify-between"><dt className="text-muted-foreground">Allocated</dt><dd className="font-medium text-emerald-500">{formatCurrency(payment.allocatedAmount)}</dd></div>
              <div className="flex justify-between"><dt className="text-muted-foreground">Unallocated</dt><dd className="font-medium text-amber-500">{formatCurrency(payment.unallocatedAmount)}</dd></div>
            </dl>
          </SectionCard>
        </div>

        <div className="lg:col-span-2">
          <SectionCard title="Allocate to Invoice" description="Apply payment to an open invoice for this customer">
            {payment.unallocatedAmount > 0 ? (
              <form onSubmit={handleAllocate} className="space-y-3">
                <div>
                  <Label>Invoice</Label>
                  <select value={selectedInvoice} onChange={(e) => setSelectedInvoice(e.target.value)} className="h-9 w-full rounded-md border border-input bg-transparent px-3 text-sm">
                    <option value="">Select invoice...</option>
                    {customerInvoices.map((inv) => (
                      <option key={inv.id} value={inv.id}>{inv.invoiceNumber} — Balance: {formatCurrency(inv.balanceDue)}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <Label>Amount to Allocate</Label>
                  <Input type="number" step="any" value={allocAmount} onChange={(e) => setAllocAmount(e.target.value)} placeholder={payment.unallocatedAmount.toFixed(2)} />
                </div>
                <Button type="submit" size="sm" disabled={allocateMut.isPending}><ArrowRight className="w-4 h-4" /> Allocate</Button>
              </form>
            ) : (
              <EmptyState icon={CheckCircle} title="Fully allocated" description="This payment has been fully allocated to invoices." />
            )}
          </SectionCard>
        </div>
      </div>

      <SectionCard title="Allocation History">
        {allocations && allocations.length > 0 ? (
          <DataTable columns={ALLOC_COLUMNS} data={allocations} rowKey="id" />
        ) : (
          <EmptyState icon={CreditCard} title="No allocations yet" description="Allocate this payment to one or more invoices." />
        )}
      </SectionCard>
    </div>
  );
}