import React from "react";
import { Link } from "react-router-dom";
import {
  DollarSign, FileText, Receipt, CreditCard, AlertTriangle, TrendingUp,
  ClipboardCheck, FilePlus, ArrowRight, RefreshCw, AlertCircle,
} from "lucide-react";
import PageHeader from "@/components/shared/PageHeader";
import FinanceKpiCard from "@/components/finance/FinanceKpiCard";
import FinanceNavCard from "@/components/finance/FinanceNavCard";
import SectionCard from "@/components/shared/SectionCard";
import EmptyState from "@/components/shared/EmptyState";
import { useFinancialKpis, useInvoices } from "@/lib/hooks/useFinance";
import { useOrg } from "@/lib/org/OrgContext";
import { formatCurrency, formatDate } from "@/lib/format";
import { InvoiceStatusBadge } from "@/components/finance/FinanceBadges";

export default function FinancialOverview() {
  const { activeOrgId } = useOrg();
  const { data: kpis, isLoading } = useFinancialKpis();
  const { data: invoices } = useInvoices();

  const overdueInvoices = (invoices || []).filter(
    (i) => i.dueDate && new Date(i.dueDate) < new Date() && (i.balanceDue || 0) > 0 && i.status !== "voided"
  );
  const exportFailed = (invoices || []).filter((i) => i.accountingSyncStatus === "failed");

  return (
    <div className="space-y-6">
      <PageHeader
        title="Financial Overview"
        description="Track estimates, invoices, payments, and profitability across your organization."
        icon={DollarSign}
      />

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <FinanceKpiCard label="Unbilled Revenue" value={formatCurrency(kpis?.unbilledRevenue)} icon={FileText} tone="blue" sublabel={`${kpis?.billingCandidatesReady || 0} ready for review`} />
        <FinanceKpiCard label="Invoices Sent" value={kpis?.invoicesSentCount || 0} icon={Receipt} tone="violet" sublabel={formatCurrency(kpis?.accountsReceivable) + " A/R"} />
        <FinanceKpiCard label="Past Due" value={formatCurrency(kpis?.pastDue)} icon={AlertTriangle} tone="rose" sublabel={`${kpis?.pastDueCount || 0} overdue invoices`} />
        <FinanceKpiCard label="Payments This Month" value={formatCurrency(kpis?.paymentsThisMonth)} icon={CreditCard} tone="emerald" />
        <FinanceKpiCard label="Gross Margin" value={`${kpis?.grossMargin || 0}%`} icon={TrendingUp} tone={kpis?.grossMargin >= 30 ? "emerald" : kpis?.grossMargin >= 15 ? "amber" : "rose"} />
        <FinanceKpiCard label="Estimates Awaiting Response" value={kpis?.estimatesAwaitingResponse || 0} icon={ClipboardCheck} tone="amber" />
        <FinanceKpiCard label="Change Orders Pending" value={kpis?.changeOrdersPending || 0} icon={FilePlus} tone="orange" />
        <FinanceKpiCard label="Approved for Invoice" value={kpis?.billingCandidatesApproved || 0} icon={ArrowRight} tone="emerald" />
      </div>

      {/* Navigation cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
        <FinanceNavCard to="/financial/estimates" title="Estimates" description="Create quotes, track approvals" icon={FileText} />
        <FinanceNavCard to="/financial/change-orders" title="Change Orders" description="Manage scope changes" icon={FilePlus} />
        <FinanceNavCard to="/financial/billing-review" title="Billing Review" description="Approve billable charges" icon={ClipboardCheck} />
        <FinanceNavCard to="/financial/invoices" title="Invoices" description="Generate and send invoices" icon={Receipt} />
        <FinanceNavCard to="/financial/payments" title="Payments" description="Track and allocate payments" icon={CreditCard} />
        <FinanceNavCard to="/financial/job-costing" title="Job Costing" description="Analyze project profitability" icon={TrendingUp} />
        <FinanceNavCard to="/financial/rate-books" title="Rate Books" description="Manage pricing rules" icon={DollarSign} />
        <FinanceNavCard to="/admin/financial-settings" title="Financial Settings" description="Configure billing defaults" icon={RefreshCw} />
      </div>

      {/* Overdue invoices + Export failures */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <SectionCard title="Overdue Invoices" description="Invoices past their due date with outstanding balances">
          {overdueInvoices.length === 0 ? (
            <EmptyState icon={Receipt} title="No overdue invoices" description="All invoices are current." />
          ) : (
            <div className="space-y-2">
              {overdueInvoices.slice(0, 5).map((inv) => (
                <Link key={inv.id} to={`/financial/invoices/${inv.id}`} className="flex items-center justify-between gap-3 p-2 rounded-lg hover:bg-accent/40 transition-colors">
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-foreground truncate">{inv.invoiceNumber}</p>
                    <p className="text-xs text-muted-foreground truncate">{inv.customerName}</p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-sm font-medium text-rose-500">{formatCurrency(inv.balanceDue)}</p>
                    <p className="text-xs text-muted-foreground">Due {formatDate(inv.dueDate)}</p>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </SectionCard>

        <SectionCard title="Accounting Sync Issues" description="Failed exports and sync conflicts">
          {exportFailed.length === 0 ? (
            <EmptyState icon={RefreshCw} title="No sync issues" description="All accounting exports are healthy." />
          ) : (
            <div className="space-y-2">
              {exportFailed.slice(0, 5).map((inv) => (
                <Link key={inv.id} to={`/financial/invoices/${inv.id}`} className="flex items-center justify-between gap-3 p-2 rounded-lg hover:bg-accent/40 transition-colors">
                  <div className="flex items-center gap-2 min-w-0">
                    <AlertCircle className="w-4 h-4 text-rose-500 shrink-0" />
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-foreground truncate">{inv.invoiceNumber}</p>
                      <p className="text-xs text-muted-foreground truncate">{inv.externalSyncError || "Sync failed"}</p>
                    </div>
                  </div>
                  <InvoiceStatusBadge status={inv.status} />
                </Link>
              ))}
            </div>
          )}
        </SectionCard>
      </div>
    </div>
  );
}