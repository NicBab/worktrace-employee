import React from "react";
import { Link } from "react-router-dom";
import { Receipt, FileText, CreditCard, TrendingUp, DollarSign, AlertCircle } from "lucide-react";
import SectionCard from "@/components/shared/SectionCard";
import EmptyState from "@/components/shared/EmptyState";
import { TableSkeleton } from "@/components/shared/States";
import {
  InvoiceStatusBadge, PaymentStatusBadge, EstimateStatusBadge, BillingMethodBadge,
} from "@/components/finance/FinanceBadges";
import { useCustomerFinancialSummary, useInvoices, useEstimates, usePayments } from "@/lib/hooks/useFinance";
import { formatCurrency, formatDate } from "@/lib/format";

export default function CustomerFinancialsTab({ customerId }) {
  const { data: summary, isLoading: summaryLoading } = useCustomerFinancialSummary(customerId);
  const { data: invoices, isLoading: invLoading } = useInvoices({ customerId });
  const { data: estimates, isLoading: estLoading } = useEstimates({ customerId });
  const { data: payments, isLoading: pmtLoading } = usePayments({ customerId });

  if (summaryLoading || invLoading) return <TableSkeleton />;

  const outstandingInvoices = (invoices || []).filter((i) => !["paid", "voided"].includes(i.status));
  const outstandingTotal = outstandingInvoices.reduce((sum, i) => sum + (i.balanceDue || 0), 0);

  const stats = [
    { label: "Total Billed", value: formatCurrency(summary?.totalBilled || 0), icon: DollarSign, color: "text-blue-400" },
    { label: "Collected", value: formatCurrency(summary?.totalCollected || 0), icon: TrendingUp, color: "text-green-400" },
    { label: "Outstanding", value: formatCurrency(outstandingTotal), icon: AlertCircle, color: "text-amber-400" },
    { label: "Open Estimates", value: formatCurrency((estimates || []).filter((e) => !["accepted", "rejected", "expired", "converted", "cancelled"].includes(e.status)).reduce((s, e) => s + (e.total || 0), 0)), icon: FileText, color: "text-purple-400" },
  ];

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {stats.map((s) => (
          <div key={s.label} className="wt-surface p-4">
            <div className="flex items-center justify-between mb-1">
              <span className="text-xs text-muted-foreground">{s.label}</span>
              <s.icon className={`w-3.5 h-3.5 ${s.color}`} />
            </div>
            <p className="text-lg font-semibold">{s.value}</p>
          </div>
        ))}
      </div>

      <SectionCard title="Recent Invoices" noBodyPadding>
        {(invoices || []).length === 0 ? (
          <EmptyState icon={Receipt} title="No invoices" description="No invoices for this customer yet." />
        ) : (
          <div className="divide-y divide-border">
            {(invoices || []).slice(0, 8).map((inv) => (
              <Link key={inv.id} to={`/financial/invoices/${inv.id}`} className="block p-4 hover:bg-muted/30">
                <div className="flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-sm font-medium truncate">{inv.invoiceNumber}</p>
                    <p className="text-xs text-muted-foreground">
                      {formatDate(inv.invoiceDate)} · {formatCurrency(inv.total)}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    {inv.balanceDue > 0 && <span className="text-xs text-amber-400">{formatCurrency(inv.balanceDue)} due</span>}
                    <InvoiceStatusBadge status={inv.status} />
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </SectionCard>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <SectionCard title="Estimates" noBodyPadding>
          {estLoading ? (
            <TableSkeleton rows={3} cols={3} />
          ) : (estimates || []).length === 0 ? (
            <EmptyState icon={FileText} title="No estimates" description="No estimates for this customer." />
          ) : (
            <div className="divide-y divide-border">
              {(estimates || []).slice(0, 5).map((est) => (
                <Link key={est.id} to={`/financial/estimates/${est.id}`} className="block p-4 hover:bg-muted/30">
                  <div className="flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-sm font-medium truncate">{est.title}</p>
                      <p className="text-xs text-muted-foreground font-mono">{est.estimateNumber}</p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className="text-xs text-muted-foreground">{formatCurrency(est.total)}</span>
                      <EstimateStatusBadge status={est.status} />
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </SectionCard>

        <SectionCard title="Payments" noBodyPadding>
          {pmtLoading ? (
            <TableSkeleton rows={3} cols={3} />
          ) : (payments || []).length === 0 ? (
            <EmptyState icon={CreditCard} title="No payments" description="No payments recorded for this customer." />
          ) : (
            <div className="divide-y divide-border">
              {(payments || []).slice(0, 5).map((pmt) => (
                <Link key={pmt.id} to={`/financial/payments/${pmt.id}`} className="block p-4 hover:bg-muted/30">
                  <div className="flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-sm font-medium truncate font-mono">{pmt.paymentNumber}</p>
                      <p className="text-xs text-muted-foreground">
                        {formatDate(pmt.paymentDate)} · {formatCurrency(pmt.amount)}
                      </p>
                    </div>
                    <PaymentStatusBadge status={pmt.status} />
                  </div>
                </Link>
              ))}
            </div>
          )}
        </SectionCard>
      </div>

      {summary?.billingProfile && (
        <SectionCard title="Billing Profile">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
            <div>
              <p className="text-xs text-muted-foreground">Billing Method</p>
              <div className="mt-1"><BillingMethodBadge method={summary.billingProfile.billingMethod} /></div>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Payment Terms</p>
              <p>{summary.billingProfile.paymentTermName || "—"}</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Billing Contact</p>
              <p>{summary.billingProfile.billingContactName || "—"}</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Billing Email</p>
              <p>{summary.billingProfile.billingEmail || "—"}</p>
            </div>
            <div className="sm:col-span-2">
              <p className="text-xs text-muted-foreground">Billing Address</p>
              <p>{summary.billingProfile.billingAddress || "—"}</p>
            </div>
          </div>
        </SectionCard>
      )}
    </div>
  );
}