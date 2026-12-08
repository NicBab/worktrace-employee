import React from "react";
import { Link } from "@/lib/navigation";
import { Receipt, FileText, TrendingUp, DollarSign, Wallet, Target } from "lucide-react";
import SectionCard from "@/components/shared/SectionCard";
import EmptyState from "@/components/shared/EmptyState";
import { TableSkeleton } from "@/components/shared/States";
import { InvoiceStatusBadge, EstimateStatusBadge } from "@/components/finance/FinanceBadges";
import { useProjectFinancialSummary, useInvoices, useEstimates, useProjectBudgets, useCostLedger } from "@/lib/hooks/useFinance";
import { formatCurrency, formatDate } from "@/lib/format";

export default function ProjectFinancialsTab({ projectId, projectName }) {
  const { data: summary, isLoading: summaryLoading } = useProjectFinancialSummary(projectId);
  const { data: budgets, isLoading: budgetLoading } = useProjectBudgets(projectId);
  const { data: invoices, isLoading: invLoading } = useInvoices({ projectId });
  const { data: estimates, isLoading: estLoading } = useEstimates({ projectId });
  const { data: costEntries, isLoading: costLoading } = useCostLedger({ projectId });

  if (summaryLoading || budgetLoading) return <TableSkeleton />;

  const budget = budgets?.[0];
  const actualCosts = summary?.actualCosts || budget?.actualCosts || 0;
  const totalBudget = budget?.totalBudget || 0;
  const remaining = totalBudget - actualCosts;
  const usedPercent = totalBudget > 0 ? Math.round((actualCosts / totalBudget) * 100) : 0;

  const stats = [
    { label: "Contract Value", value: formatCurrency(budget?.contractValue || summary?.contractValue || 0), icon: DollarSign, color: "text-blue-400" },
    { label: "Billed to Date", value: formatCurrency(summary?.billedToDate || budget?.billedToDate || 0), icon: Receipt, color: "text-cyan-400" },
    { label: "Collected", value: formatCurrency(summary?.collectedToDate || budget?.collectedToDate || 0), icon: TrendingUp, color: "text-green-400" },
    { label: "Actual Costs", value: formatCurrency(actualCosts), icon: Wallet, color: "text-amber-400" },
    { label: "Remaining Budget", value: formatCurrency(remaining), icon: Target, color: remaining >= 0 ? "text-green-400" : "text-red-400" },
    { label: "Margin", value: `${summary?.marginPercent || budget?.marginPercent || 0}%`, icon: TrendingUp, color: "text-purple-400" },
  ];

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-3">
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

      {budget && (
        <SectionCard title="Budget vs Actual">
          <div className="space-y-3">
            <div>
              <div className="flex items-center justify-between text-sm mb-1">
                <span className="text-muted-foreground">Budget Used</span>
                <span className={usedPercent > 90 ? "text-red-400 font-medium" : "text-foreground font-medium"}>{usedPercent}%</span>
              </div>
              <div className="h-2 rounded-full bg-muted overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all ${usedPercent > 90 ? "bg-red-500" : usedPercent > 75 ? "bg-amber-500" : "bg-green-500"}`}
                  style={{ width: `${Math.min(usedPercent, 100)}%` }}
                />
              </div>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 text-sm pt-2">
              <div><p className="text-xs text-muted-foreground">Labor Budget</p><p>{formatCurrency(budget.laborBudget)}</p></div>
              <div><p className="text-xs text-muted-foreground">Material Budget</p><p>{formatCurrency(budget.materialBudget)}</p></div>
              <div><p className="text-xs text-muted-foreground">Equipment Budget</p><p>{formatCurrency(budget.equipmentBudget)}</p></div>
              <div><p className="text-xs text-muted-foreground">Subcontractor</p><p>{formatCurrency(budget.subcontractorBudget)}</p></div>
              <div><p className="text-xs text-muted-foreground">Travel Budget</p><p>{formatCurrency(budget.travelBudget)}</p></div>
              <div><p className="text-xs text-muted-foreground">Overhead</p><p>{formatCurrency(budget.overheadBudget)}</p></div>
            </div>
          </div>
        </SectionCard>
      )}

      <SectionCard title="Recent Cost Entries" noBodyPadding>
        {costLoading ? (
          <TableSkeleton rows={4} cols={4} />
        ) : (costEntries || []).length === 0 ? (
          <EmptyState icon={Wallet} title="No cost entries" description="No cost ledger entries for this project." />
        ) : (
          <div className="divide-y divide-border">
            {(costEntries || []).slice(0, 8).map((c) => (
              <div key={c.id} className="p-4 flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-sm font-medium truncate">{c.description}</p>
                  <p className="text-xs text-muted-foreground">
                    {formatDate(c.entryDate)} · {c.costCategory} · {c.costCodeName}
                  </p>
                </div>
                <div className="text-right shrink-0">
                  <p className="text-sm font-medium">{formatCurrency(c.amount)}</p>
                  <p className="text-xs text-muted-foreground">{c.billableStatus}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </SectionCard>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <SectionCard title="Invoices" noBodyPadding>
          {invLoading ? (
            <TableSkeleton rows={3} cols={3} />
          ) : (invoices || []).length === 0 ? (
            <EmptyState icon={Receipt} title="No invoices" description="No invoices for this project." />
          ) : (
            <div className="divide-y divide-border">
              {(invoices || []).slice(0, 5).map((inv) => (
                <Link key={inv.id} to={`/financial/invoices/${inv.id}`} className="block p-4 hover:bg-muted/30">
                  <div className="flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-sm font-medium truncate font-mono">{inv.invoiceNumber}</p>
                      <p className="text-xs text-muted-foreground">{formatDate(inv.invoiceDate)} · {formatCurrency(inv.total)}</p>
                    </div>
                    <InvoiceStatusBadge status={inv.status} />
                  </div>
                </Link>
              ))}
            </div>
          )}
        </SectionCard>

        <SectionCard title="Estimates" noBodyPadding>
          {estLoading ? (
            <TableSkeleton rows={3} cols={3} />
          ) : (estimates || []).length === 0 ? (
            <EmptyState icon={FileText} title="No estimates" description="No estimates for this project." />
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
      </div>
    </div>
  );
}