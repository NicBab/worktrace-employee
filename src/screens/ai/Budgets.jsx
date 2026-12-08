import React from "react";
import { DollarSign, AlertTriangle, TrendingUp, Coins, Check } from "lucide-react";
import PageHeader from "@/components/shared/PageHeader";
import SectionCard from "@/components/shared/SectionCard";
import { Badge } from "@/components/ui/badge";
import EmptyState from "@/components/shared/EmptyState";
import { AIKpiCard, AILayout, AIStatusBadge } from "@/components/ai/AIShared";
import { useAIBudgets, useOrgBudget, useAIUsageSummary } from "@/lib/ai/useAI";

export default function Budgets() {
  const budgetsQuery = useAIBudgets();
  const orgBudgetQuery = useOrgBudget();
  const usageQuery = useAIUsageSummary();
  const budgets = budgetsQuery.data || [];
  const orgBudget = orgBudgetQuery.data;
  const usage = usageQuery.data || { totalCost: 0, totalTokens: 0 };

  const monthlySpent = orgBudget?.monthlySpentUsd || 0;
  const monthlyLimit = orgBudget?.monthlyBudgetUsd || 500;
  const usagePct = (monthlySpent / monthlyLimit) * 100;
  const remaining = monthlyLimit - monthlySpent;

  return (
    <AILayout>
      <PageHeader
        icon={DollarSign}
        title="Budgets & Cost Controls"
        description="Per-organization and per-user AI cost limits, model restrictions, and usage analytics"
      />

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-6">
        <AIKpiCard label="Monthly Budget" value={`$${monthlyLimit.toFixed(0)}`} icon={<DollarSign className="w-3.5 h-3.5" />} accent="violet" />
        <AIKpiCard label="Spent This Month" value={`$${monthlySpent.toFixed(2)}`} icon={<TrendingUp className="w-3.5 h-3.5" />} accent="amber" />
        <AIKpiCard label="Remaining" value={`$${remaining.toFixed(2)}`} icon={<Check className="w-3.5 h-3.5" />} accent="green" />
        <AIKpiCard label="Total Tokens" value={(usage.totalTokens || 0).toLocaleString()} icon={<Coins className="w-3.5 h-3.5" />} accent="blue" />
      </div>

      {/* Budget Usage Bar */}
      {orgBudget && (
        <div className="mt-6">
          <SectionCard title="Organization Budget Usage" description={`Reset day: ${orgBudget.resetDay} of each month`}>
            <div className="space-y-3">
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-xs text-muted-foreground">Monthly Budget</span>
                  <span className="text-xs text-foreground tabular-nums">${monthlySpent.toFixed(2)} / ${monthlyLimit.toFixed(0)}</span>
                </div>
                <div className="h-3 rounded-full bg-muted overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all ${usagePct >= 100 ? "bg-red-500" : usagePct >= 80 ? "bg-amber-500" : "bg-violet-500"}`}
                    style={{ width: `${Math.min(100, usagePct)}%` }}
                  />
                </div>
                <div className="flex items-center justify-between mt-1">
                  <span className="text-[10px] text-muted-foreground">{usagePct.toFixed(1)}% used</span>
                  {usagePct >= 80 && (
                    <Badge variant="outline" className="text-[9px] text-amber-500">
                      <AlertTriangle className="w-2.5 h-2.5 mr-0.5" />
                      {usagePct >= 100 ? "Exceeded" : "Approaching limit"}
                    </Badge>
                  )}
                </div>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2 border-t border-border">
                <div>
                  <span className="text-[10px] text-muted-foreground">Daily Budget</span>
                  <div className="text-sm text-foreground">${orgBudget.dailyBudgetUsd || 0}</div>
                </div>
                <div>
                  <span className="text-[10px] text-muted-foreground">Max Per Request</span>
                  <div className="text-sm text-foreground">${orgBudget.maxCostPerRequestUsd || 0}</div>
                </div>
                <div>
                  <span className="text-[10px] text-muted-foreground">Alert At</span>
                  <div className="text-sm text-foreground">{orgBudget.alertThresholdPercent || 80}%</div>
                </div>
                <div>
                  <span className="text-[10px] text-muted-foreground">Caching</span>
                  <div className="text-sm text-foreground">{orgBudget.cachingEnabled ? "Enabled" : "Disabled"}</div>
                </div>
              </div>
            </div>
          </SectionCard>
        </div>
      )}

      {/* All Budgets */}
      <div className="mt-6">
        <h3 className="text-sm font-medium text-foreground mb-3">All Budgets</h3>
        <div className="space-y-2">
          {budgets.map((b) => (
            <SectionCard key={b.id}>
              <div className="flex items-center gap-3">
                <div className="grid place-items-center h-8 w-8 rounded-lg bg-violet-500/10 text-violet-400 shrink-0">
                  <DollarSign className="w-4 h-4" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium text-foreground capitalize">{b.budgetScope}</span>
                    {b.scopeName && <span className="text-xs text-muted-foreground">· {b.scopeName}</span>}
                    <AIStatusBadge status={b.status} />
                  </div>
                  <div className="flex items-center gap-4 mt-1 text-[10px] text-muted-foreground">
                    <span>Monthly: ${b.monthlySpentUsd?.toFixed(2) || 0} / ${b.monthlyBudgetUsd || 0}</span>
                    <span>Daily: ${b.dailySpentUsd?.toFixed(2) || 0} / ${b.dailyBudgetUsd || 0}</span>
                  </div>
                </div>
              </div>
            </SectionCard>
          ))}
        </div>
      </div>

      {budgets.length === 0 && (
        <EmptyState icon={DollarSign} title="No budgets configured" description="Set up monthly and daily AI cost limits to control spending" />
      )}
    </AILayout>
  );
}