import React, { useState } from "react";
import { ClipboardCheck, Search, CheckCircle, Pause, AlertTriangle } from "lucide-react";
import PageHeader from "@/components/shared/PageHeader";
import SearchInput from "@/components/shared/SearchInput";
import DataTable from "@/components/shared/DataTable";
import EmptyState from "@/components/shared/EmptyState";
import { TableSkeleton } from "@/components/shared/States";
import {
  useBillingCandidates, useApproveBillingCandidate, useHoldBillingCandidate,
} from "@/lib/hooks/useFinance";
import { useOrg } from "@/lib/org/OrgContext";
import { formatCurrency, formatDate } from "@/lib/format";
import { BillingCandidateStatusBadge, BillingMethodBadge } from "@/components/finance/FinanceBadges";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/use-toast";

const COLUMNS = (activeOrgId, onApprove, onHold) => [
  { key: "serviceDate", label: "Date", render: (r) => formatDate(r.serviceDate) },
  { key: "customerName", label: "Customer" },
  { key: "workOrderNumber", label: "Work Order" },
  { key: "sourceType", label: "Type", render: (r) => <span className="capitalize">{r.sourceType?.replace(/_/g, " ")}</span> },
  { key: "sourceDescription", label: "Description" },
  { key: "billingMethod", label: "Method", render: (r) => <BillingMethodBadge method={r.billingMethod} /> },
  { key: "proposedAmount", label: "Amount", render: (r) => formatCurrency(r.proposedAmount), align: "right" },
  { key: "marginPercent", label: "Margin", render: (r) => `${r.marginPercent?.toFixed(1)}%`, align: "right" },
  { key: "status", label: "Status", render: (r) => <BillingCandidateStatusBadge status={r.status} /> },
  {
    key: "actions", label: "",
    render: (r) => {
      if (r.status === "approved_for_invoice" || r.status === "added_to_invoice") return null;
      return (
        <div className="flex gap-1">
          <button onClick={() => onApprove(r)} className="p-1 rounded hover:bg-emerald-500/10 text-emerald-500" title="Approve"><CheckCircle className="w-4 h-4" /></button>
          <button onClick={() => onHold(r)} className="p-1 rounded hover:bg-rose-500/10 text-rose-500" title="Hold"><Pause className="w-4 h-4" /></button>
        </div>
      );
    },
  },
];

export default function BillingReview() {
  const { activeOrgId } = useOrg();
  const { toast } = useToast();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const { data: candidates, isLoading } = useBillingCandidates();
  const approveMut = useApproveBillingCandidate();
  const holdMut = useHoldBillingCandidate();

  const filtered = (candidates || []).filter((c) => {
    if (search && !`${c.customerName} ${c.workOrderNumber} ${c.sourceDescription}`.toLowerCase().includes(search.toLowerCase())) return false;
    if (statusFilter && c.status !== statusFilter) return false;
    return true;
  });

  async function handleApprove(c) {
    await approveMut.mutateAsync({ id: c.id, data: { organizationId: activeOrgId, approvedByMembershipId: "current", approvedByName: "Current User" } });
    toast({ title: "Approved for invoicing" });
  }
  async function handleHold(c) {
    const reason = window.prompt("Hold reason?");
    if (!reason) return;
    await holdMut.mutateAsync({ id: c.id, data: { organizationId: activeOrgId, holdReason: reason } });
    toast({ title: "Candidate held" });
  }

  const readyCount = (candidates || []).filter((c) => c.status === "ready_for_review").length;
  const approvedCount = (candidates || []).filter((c) => c.status === "approved_for_invoice").length;
  const totalAmount = (candidates || []).filter((c) => c.status === "approved_for_invoice").reduce((s, c) => s + (c.proposedAmount || 0), 0);

  return (
    <div className="space-y-6">
      <PageHeader title="Billing Review" description="Convert approved field records into invoice-ready charges." icon={ClipboardCheck} />

      <div className="grid grid-cols-3 gap-3">
        <div className="wt-surface p-3"><p className="text-xs text-muted-foreground">Ready for Review</p><p className="text-lg font-semibold">{readyCount}</p></div>
        <div className="wt-surface p-3"><p className="text-xs text-muted-foreground">Approved</p><p className="text-lg font-semibold text-emerald-500">{approvedCount}</p></div>
        <div className="wt-surface p-3"><p className="text-xs text-muted-foreground">Approved Total</p><p className="text-lg font-semibold">{formatCurrency(totalAmount)}</p></div>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <SearchInput value={search} onChange={setSearch} placeholder="Search billing candidates..." className="flex-1" />
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="h-9 rounded-md border border-input bg-transparent px-3 text-sm">
          <option value="">All Statuses</option>
          <option value="not_ready">Not Ready</option>
          <option value="ready_for_review">Ready for Review</option>
          <option value="in_review">In Review</option>
          <option value="approved_for_invoice">Approved</option>
          <option value="held">Held</option>
          <option value="excluded">Excluded</option>
        </select>
      </div>

      {isLoading ? <TableSkeleton /> : filtered.length === 0 ? (
        <EmptyState icon={ClipboardCheck} title="No billing candidates" description="Approved field records will appear here for billing review." />
      ) : (
        <DataTable columns={COLUMNS(activeOrgId, handleApprove, handleHold)} data={filtered} rowKey="id" />
      )}
    </div>
  );
}