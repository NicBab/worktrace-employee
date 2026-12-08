import React, { useMemo, useState } from "react";
import { Receipt, Plus } from "lucide-react";
import PageHeader from "@/components/shared/PageHeader";
import SearchInput from "@/components/shared/SearchInput";
import EmptyState from "@/components/shared/EmptyState";
import { TableSkeleton } from "@/components/shared/States";
import { Button } from "@/components/ui/button";
import ExpenseFormDialog from "@/components/finance/ExpenseFormDialog";
import ExpenseReceiptActions from "@/components/finance/ExpenseReceiptActions";
import ExpenseApprovalActions from "@/components/finance/ExpenseApprovalActions";
import { ExpenseStatusBadge } from "@/components/finance/FinanceBadges";
import { useExpenses } from "@/lib/hooks/useFinance";
import { useCurrentMember } from "@/lib/hooks/useOps";
import { useOrg } from "@/lib/org/OrgContext";
import { EXPENSE_CATEGORIES, APPROVED_EXPENSE_STATUSES } from "@/lib/ops/financeConfig";
import { formatCurrency, formatDate } from "@/lib/format";
import { cn } from "@/lib/utils";

const SCOPES = [
  { key: "all", label: "All" },
  { key: "mine", label: "Mine" },
  { key: "pending", label: "Pending" },
  { key: "approved", label: "Approved" },
];

export default function Expenses() {
  const { activeOrgId, can } = useOrg();
  const { data: me } = useCurrentMember();
  const [search, setSearch] = useState("");
  const [scope, setScope] = useState("all");
  const [showForm, setShowForm] = useState(false);
  const { data: expenses, isLoading } = useExpenses();

  const { visible, pendingTotal, approvedTotal } = useMemo(() => {
    const all = expenses || [];
    const mine = all.filter((e) => e.membershipId && e.membershipId === me?.id);

    let scoped = all;
    if (scope === "mine") scoped = mine;
    else if (scope === "pending") scoped = all.filter((e) => e.approvalStatus === "submitted");
    else if (scope === "approved") scoped = all.filter((e) => APPROVED_EXPENSE_STATUSES.includes(e.approvalStatus));

    const term = search.trim().toLowerCase();
    const filtered = term
      ? scoped.filter((e) =>
          `${e.expenseNumber || ""} ${e.memberName || ""} ${e.customerName || ""} ${e.workOrderNumber || ""} ${e.description || ""}`
            .toLowerCase()
            .includes(term)
        )
      : scoped;

    return {
      visible: filtered,
      pendingTotal: all
        .filter((e) => e.approvalStatus === "submitted")
        .reduce((sum, e) => sum + (e.amount || 0), 0),
      approvedTotal: all
        .filter((e) => APPROVED_EXPENSE_STATUSES.includes(e.approvalStatus))
        .reduce((sum, e) => sum + (e.amount || 0), 0),
    };
  }, [expenses, scope, search, me?.id]);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Expenses"
        description="Submit job expenses with a receipt, then track approval status."
        icon={Receipt}
        actions={
          can("expenses", "create") && (
            <Button onClick={() => setShowForm(true)}>
              <Plus className="w-4 h-4" /> New Expense
            </Button>
          )
        }
      />

      <div className="grid grid-cols-2 gap-3">
        <div className="wt-surface p-3">
          <p className="text-xs text-muted-foreground">Pending approval</p>
          <p className="text-lg font-semibold text-amber-400">{formatCurrency(pendingTotal)}</p>
        </div>
        <div className="wt-surface p-3">
          <p className="text-xs text-muted-foreground">Approved</p>
          <p className="text-lg font-semibold">{formatCurrency(approvedTotal)}</p>
        </div>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="flex items-center gap-1 rounded-lg border border-border bg-card p-1">
          {SCOPES.map((s) => (
            <button
              key={s.key}
              onClick={() => setScope(s.key)}
              className={cn(
                "rounded-md px-3 py-1.5 text-xs transition-colors",
                scope === s.key ? "bg-primary text-primary-foreground font-medium" : "text-muted-foreground hover:text-foreground"
              )}
            >
              {s.label}
            </button>
          ))}
        </div>
        <div className="flex-1">
          <SearchInput value={search} onChange={setSearch} placeholder="Search expenses..." />
        </div>
      </div>

      {isLoading ? (
        <TableSkeleton />
      ) : visible.length === 0 ? (
        <EmptyState
          icon={Receipt}
          title="No expenses found"
          description="Submit a job expense with a receipt to get started."
        />
      ) : (
        <div className="wt-surface divide-y divide-border">
          {visible.map((expense) => (
            <div key={expense.id} className="p-4">
              <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-sm font-semibold">{formatCurrency(expense.amount)}</span>
                    <span className="text-xs text-muted-foreground">
                      {EXPENSE_CATEGORIES[expense.category] || expense.category}
                    </span>
                    <ExpenseStatusBadge status={expense.approvalStatus} />
                    {expense.workOrderNumber && (
                      <span className="font-mono text-xs text-primary">{expense.workOrderNumber}</span>
                    )}
                  </div>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    {expense.memberName || "—"} · {formatDate(expense.expenseDate)}
                    {expense.customerName ? ` · ${expense.customerName}` : ""}
                    {expense.description ? ` · ${expense.description}` : ""}
                  </p>
                  {expense.approvalStatus === "rejected" && expense.rejectionReason && (
                    <p className="text-xs text-rose-400 mt-1">Rejected: {expense.rejectionReason}</p>
                  )}
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <ExpenseReceiptActions expense={expense} showLabels />
                  <ExpenseApprovalActions
                    expense={expense}
                    organizationId={expense.organizationId || activeOrgId}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {showForm && (
        <ExpenseFormDialog open={showForm} onOpenChange={setShowForm} />
      )}
    </div>
  );
}