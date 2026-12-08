import React, { useState } from "react";
import { TrendingUp, Search } from "lucide-react";
import PageHeader from "@/components/shared/PageHeader";
import SearchInput from "@/components/shared/SearchInput";
import DataTable from "@/components/shared/DataTable";
import EmptyState from "@/components/shared/EmptyState";
import { TableSkeleton } from "@/components/shared/States";
import { useCostLedger } from "@/lib/hooks/useFinance";
import { formatCurrency, formatDate } from "@/lib/format";
import { COST_LEDGER_SOURCE_TYPES } from "@/lib/ops/financeConfig";

const COLUMNS = [
  { key: "postingDate", label: "Posted", render: (r) => formatDate(r.postingDate) },
  { key: "customerName", label: "Customer" },
  { key: "projectName", label: "Project" },
  { key: "workOrderNumber", label: "Work Order" },
  { key: "sourceType", label: "Source", render: (r) => COST_LEDGER_SOURCE_TYPES[r.sourceType] || r.sourceType },
  { key: "sourceDescription", label: "Description" },
  { key: "costCodeName", label: "Cost Code" },
  { key: "quantity", label: "Qty", align: "right" },
  { key: "unitCost", label: "Unit Cost", render: (r) => formatCurrency(r.unitCost), align: "right" },
  { key: "extendedCost", label: "Total Cost", render: (r) => <span className={r.isReversal ? "text-rose-500" : ""}>{formatCurrency(r.extendedCost)}</span>, align: "right" },
  {
    key: "status",
    label: "Status",
    render: (r) => (
      r.status === "pending"
        ? <span className="text-xs text-amber-400">Pending</span>
        : r.status === "reversed" || r.isReversal
          ? <span className="text-xs text-rose-500">Reversed</span>
          : <span className="text-xs text-muted-foreground">Posted</span>
    ),
  },
];

export default function JobCosting() {
  const [search, setSearch] = useState("");
  const { data: entries, isLoading } = useCostLedger();

  const filtered = (entries || []).filter((e) =>
    !search || `${e.customerName} ${e.projectName} ${e.workOrderNumber} ${e.sourceDescription} ${e.costCodeName}`.toLowerCase().includes(search.toLowerCase())
  );

  // Committed cost only — pending expenses awaiting approval are tracked separately
  // so financial totals never mix unapproved spend with actual cost.
  const isCommitted = (e) => !e.isReversal && e.status !== "pending" && e.status !== "reversed";
  const posted = filtered.filter(isCommitted);
  const pendingCost = filtered.filter((e) => e.status === "pending").reduce((s, e) => s + (e.extendedCost || 0), 0);

  const totalCost = posted.reduce((s, e) => s + (e.extendedCost || 0), 0);
  const bySource = posted.reduce((acc, e) => {
    const key = e.sourceType;
    acc[key] = (acc[key] || 0) + (e.extendedCost || 0);
    return acc;
  }, {});

  return (
    <div className="space-y-6">
      <PageHeader title="Job Costing" description="Operational cost ledger — actual costs from labor, materials, equipment, expenses, and purchases." icon={TrendingUp} />

      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
        <div className="wt-surface p-3"><p className="text-xs text-muted-foreground">Total Cost</p><p className="text-lg font-semibold">{formatCurrency(totalCost)}</p></div>
        <div className="wt-surface p-3"><p className="text-xs text-muted-foreground">Labor</p><p className="text-lg font-semibold">{formatCurrency(bySource.labor || 0)}</p></div>
        <div className="wt-surface p-3"><p className="text-xs text-muted-foreground">Materials</p><p className="text-lg font-semibold">{formatCurrency(bySource.material || 0)}</p></div>
        <div className="wt-surface p-3"><p className="text-xs text-muted-foreground">Equipment</p><p className="text-lg font-semibold">{formatCurrency(bySource.equipment || 0)}</p></div>
        <div className="wt-surface p-3"><p className="text-xs text-muted-foreground">Pending Approval</p><p className="text-lg font-semibold text-amber-400">{formatCurrency(pendingCost)}</p></div>
      </div>

      <SearchInput value={search} onChange={setSearch} placeholder="Search cost entries..." />

      {isLoading ? <TableSkeleton /> : filtered.length === 0 ? (
        <EmptyState icon={TrendingUp} title="No cost entries" description="Posted costs from field execution will appear here." />
      ) : (
        <DataTable columns={COLUMNS} data={filtered} rowKey="id" />
      )}
    </div>
  );
}