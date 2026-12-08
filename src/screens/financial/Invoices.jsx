import React, { useState } from "react";
import { Link } from "react-router-dom";
import { Receipt, Plus, Search } from "lucide-react";
import PageHeader from "@/components/shared/PageHeader";
import SearchInput from "@/components/shared/SearchInput";
import DataTable from "@/components/shared/DataTable";
import EmptyState from "@/components/shared/EmptyState";
import { TableSkeleton } from "@/components/shared/States";
import { useInvoices } from "@/lib/hooks/useFinance";
import { formatCurrency, formatDate } from "@/lib/format";
import { InvoiceStatusBadge, SyncStatusBadge } from "@/components/finance/FinanceBadges";
import { Button } from "@/components/ui/button";

const COLUMNS = [
  { key: "invoiceNumber", label: "Number", render: (r) => <Link to={`/financial/invoices/${r.id}`} className="text-primary hover:underline font-medium">{r.invoiceNumber}</Link> },
  { key: "customerName", label: "Customer" },
  { key: "invoiceDate", label: "Date", render: (r) => formatDate(r.invoiceDate) },
  { key: "dueDate", label: "Due", render: (r) => formatDate(r.dueDate) },
  { key: "total", label: "Total", render: (r) => formatCurrency(r.total), align: "right" },
  { key: "balanceDue", label: "Balance", render: (r) => formatCurrency(r.balanceDue), align: "right" },
  { key: "status", label: "Status", render: (r) => <InvoiceStatusBadge status={r.status} /> },
  { key: "accountingSyncStatus", label: "Sync", render: (r) => r.accountingSyncStatus !== "not_synced" ? <SyncStatusBadge status={r.accountingSyncStatus} /> : <span className="text-xs text-muted-foreground">—</span> },
];

export default function Invoices() {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const { data: invoices, isLoading } = useInvoices();

  const filtered = (invoices || []).filter((i) => {
    if (search && !`${i.invoiceNumber} ${i.customerName}`.toLowerCase().includes(search.toLowerCase())) return false;
    if (statusFilter && i.status !== statusFilter) return false;
    return true;
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="Invoices"
        description="Generate, approve, and deliver invoices to customers."
        icon={Receipt}
        actions={<Button asChild><Link to="/financial/invoices/new"><Plus className="w-4 h-4" /> New Invoice</Link></Button>}
      />

      <div className="flex flex-col sm:flex-row gap-3">
        <SearchInput value={search} onChange={setSearch} placeholder="Search invoices..." className="flex-1" />
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="h-9 rounded-md border border-input bg-transparent px-3 text-sm">
          <option value="">All Statuses</option>
          <option value="draft">Draft</option>
          <option value="internal_review">Internal Review</option>
          <option value="approved">Approved</option>
          <option value="sent">Sent</option>
          <option value="partially_paid">Partially Paid</option>
          <option value="paid">Paid</option>
          <option value="overdue">Overdue</option>
          <option value="disputed">Disputed</option>
          <option value="voided">Voided</option>
          <option value="export_failed">Export Failed</option>
        </select>
      </div>

      {isLoading ? <TableSkeleton /> : filtered.length === 0 ? (
        <EmptyState icon={Receipt} title="No invoices found" description="Create your first invoice to get started." action={<Button asChild><Link to="/financial/invoices/new"><Plus className="w-4 h-4" /> New Invoice</Link></Button>} />
      ) : (
        <DataTable columns={COLUMNS} data={filtered} rowKey="id" onRowClick={(r) => window.location.href = `/financial/invoices/${r.id}`} />
      )}
    </div>
  );
}