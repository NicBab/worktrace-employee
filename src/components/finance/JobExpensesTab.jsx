import React, { useMemo, useState } from "react";
import { Receipt, Plus } from "lucide-react";
import SectionCard from "@/components/shared/SectionCard";
import EmptyState from "@/components/shared/EmptyState";
import { TableSkeleton } from "@/components/shared/States";
import { Button } from "@/components/ui/button";
import { ExpenseStatusBadge } from "@/components/finance/FinanceBadges";
import ExpenseReceiptActions from "@/components/finance/ExpenseReceiptActions";
import ExpenseApprovalActions from "@/components/finance/ExpenseApprovalActions";
import ExpenseFormDialog from "@/components/finance/ExpenseFormDialog";
import { useExpenses } from "@/lib/hooks/useFinance";
import { useOrg } from "@/lib/org/OrgContext";
import { EXPENSE_CATEGORIES, APPROVED_EXPENSE_STATUSES } from "@/lib/ops/financeConfig";
import { formatCurrency, formatDate } from "@/lib/format";

export default function JobExpensesTab({ workOrder }) {
  const { can } = useOrg();
  const [showForm, setShowForm] = useState(false);
  const { data: expenses, isLoading } = useExpenses({ workOrderId: workOrder.id });

  const { approved, pending, approvedTotal, pendingTotal } = useMemo(() => {
    const list = expenses || [];
    const approvedList = list.filter((e) => APPROVED_EXPENSE_STATUSES.includes(e.approvalStatus));
    const pendingList = list.filter((e) => e.approvalStatus === "submitted");
    return {
      approved: approvedList,
      pending: pendingList,
      approvedTotal: approvedList.reduce((sum, e) => sum + (e.amount || 0), 0),
      pendingTotal: pendingList.reduce((sum, e) => sum + (e.amount || 0), 0),
    };
  }, [expenses]);

  const list = expenses || [];

  return (
    <div className="space-y-4">
      {/* Job expense totals — approved cost is committed, pending is awaiting review */}
      <div className="grid grid-cols-3 gap-3">
        <div className="wt-surface p-3">
          <p className="text-xs text-muted-foreground">Approved</p>
          <p className="text-lg font-semibold">{formatCurrency(approvedTotal)}</p>
          <p className="text-[10px] text-muted-foreground">{approved.length} approved</p>
        </div>
        <div className="wt-surface p-3">
          <p className="text-xs text-muted-foreground">Pending approval</p>
          <p className="text-lg font-semibold text-amber-400">{formatCurrency(pendingTotal)}</p>
          <p className="text-[10px] text-muted-foreground">{pending.length} awaiting</p>
        </div>
        <div className="wt-surface p-3">
          <p className="text-xs text-muted-foreground">Total submitted</p>
          <p className="text-lg font-semibold">{formatCurrency(approvedTotal + pendingTotal)}</p>
          <p className="text-[10px] text-muted-foreground">{list.length} expenses</p>
        </div>
      </div>

      <SectionCard
        title="Job Expenses"
        description={`${list.length} submitted against this job`}
        actions={
          can("expenses", "create") && (
            <Button size="sm" onClick={() => setShowForm(true)}>
              <Plus className="w-3.5 h-3.5" /> New Expense
            </Button>
          )
        }
        noBodyPadding
      >
        {isLoading ? (
          <TableSkeleton rows={3} cols={4} />
        ) : list.length === 0 ? (
          <EmptyState
            icon={Receipt}
            title="No expenses yet"
            description="Expenses submitted against this job will appear here."
          />
        ) : (
          <div className="divide-y divide-border">
            {list.map((expense) => (
              <div key={expense.id} className="px-4 py-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-sm font-medium">{formatCurrency(expense.amount)}</span>
                      <span className="text-xs text-muted-foreground">
                        {EXPENSE_CATEGORIES[expense.category] || expense.category}
                      </span>
                      <ExpenseStatusBadge status={expense.approvalStatus} />
                    </div>
                    <p className="text-xs text-muted-foreground mt-0.5 truncate">
                      {expense.memberName || "—"} · {formatDate(expense.expenseDate)}
                      {expense.description ? ` · ${expense.description}` : ""}
                    </p>
                    {expense.approvalStatus === "rejected" && expense.rejectionReason && (
                      <p className="text-xs text-rose-400 mt-1">Rejected: {expense.rejectionReason}</p>
                    )}
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <ExpenseReceiptActions expense={expense} />
                    <ExpenseApprovalActions
                      expense={expense}
                      organizationId={expense.organizationId || workOrder.organizationId}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </SectionCard>

      {showForm && (
        <ExpenseFormDialog
          open={showForm}
          onOpenChange={setShowForm}
          defaultWorkOrderId={workOrder.id}
        />
      )}
    </div>
  );
}