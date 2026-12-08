import React, { useState } from "react";
import { Link } from "react-router-dom";
import { FileText, Plus, Search } from "lucide-react";
import PageHeader from "@/components/shared/PageHeader";
import SearchInput from "@/components/shared/SearchInput";
import DataTable from "@/components/shared/DataTable";
import EmptyState from "@/components/shared/EmptyState";
import { TableSkeleton } from "@/components/shared/States";
import { useEstimates } from "@/lib/hooks/useFinance";
import { useOrg } from "@/lib/org/OrgContext";
import { formatCurrency, formatDate } from "@/lib/format";
import { EstimateStatusBadge } from "@/components/finance/FinanceBadges";
import { Button } from "@/components/ui/button";

const COLUMNS = [
  { key: "estimateNumber", label: "Number", render: (r) => <Link to={`/financial/estimates/${r.id}`} className="text-primary hover:underline font-medium">{r.estimateNumber}</Link> },
  { key: "customerName", label: "Customer" },
  { key: "title", label: "Title" },
  { key: "version", label: "Ver", render: (r) => `v${r.version}` },
  { key: "total", label: "Amount", render: (r) => formatCurrency(r.total), align: "right" },
  { key: "status", label: "Status", render: (r) => <EstimateStatusBadge status={r.status} /> },
  { key: "preparedByName", label: "Prepared By" },
  { key: "expirationDate", label: "Expires", render: (r) => formatDate(r.expirationDate) },
];

export default function Estimates() {
  const { activeOrgId } = useOrg();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const { data: estimates, isLoading } = useEstimates();

  const filtered = (estimates || []).filter((e) => {
    if (search && !`${e.estimateNumber} ${e.customerName} ${e.title}`.toLowerCase().includes(search.toLowerCase())) return false;
    if (statusFilter && e.status !== statusFilter) return false;
    return true;
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="Estimates"
        description="Create quotes, manage approvals, and convert accepted estimates to projects."
        icon={FileText}
        actions={<Button asChild><Link to="/financial/estimates/new"><Plus className="w-4 h-4" /> New Estimate</Link></Button>}
      />

      <div className="flex flex-col sm:flex-row gap-3">
        <SearchInput value={search} onChange={setSearch} placeholder="Search estimates..." className="flex-1" />
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="h-9 rounded-md border border-input bg-transparent px-3 text-sm">
          <option value="">All Statuses</option>
          <option value="draft">Draft</option>
          <option value="internal_review">Internal Review</option>
          <option value="approved_for_sending">Approved for Sending</option>
          <option value="sent">Sent</option>
          <option value="viewed">Viewed</option>
          <option value="changes_requested">Changes Requested</option>
          <option value="accepted">Accepted</option>
          <option value="rejected">Rejected</option>
          <option value="expired">Expired</option>
          <option value="converted">Converted</option>
        </select>
      </div>

      {isLoading ? (
        <TableSkeleton />
      ) : filtered.length === 0 ? (
        <EmptyState icon={FileText} title="No estimates found" description="Create your first estimate to get started." action={<Button asChild><Link to="/financial/estimates/new"><Plus className="w-4 h-4" /> New Estimate</Link></Button>} />
      ) : (
        <DataTable columns={COLUMNS} data={filtered} rowKey="id" onRowClick={(r) => window.location.href = `/financial/estimates/${r.id}`} />
      )}
    </div>
  );
}