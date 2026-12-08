import React, { useState } from "react";
import { Receipt, Search } from "lucide-react";
import PageHeader from "@/components/shared/PageHeader";
import SearchInput from "@/components/shared/SearchInput";
import DataTable from "@/components/shared/DataTable";
import EmptyState from "@/components/shared/EmptyState";
import { TableSkeleton } from "@/components/shared/States";
import { useCreditMemos } from "@/lib/hooks/useFinance";
import { formatCurrency, formatDate } from "@/lib/format";
import { CreditMemoStatusBadge } from "@/components/finance/FinanceBadges";

const COLUMNS = [
  { key: "creditMemoNumber", label: "Number" },
  { key: "customerName", label: "Customer" },
  { key: "originalInvoiceNumber", label: "Original Invoice" },
  { key: "creditDate", label: "Date", render: (r) => formatDate(r.creditDate) },
  { key: "reason", label: "Reason", render: (r) => <span className="capitalize text-xs">{r.reason?.replace(/_/g, " ")}</span> },
  { key: "total", label: "Amount", render: (r) => formatCurrency(r.total), align: "right" },
  { key: "remainingAmount", label: "Remaining", render: (r) => formatCurrency(r.remainingAmount), align: "right" },
  { key: "status", label: "Status", render: (r) => <CreditMemoStatusBadge status={r.status} /> },
];

export default function CreditMemos() {
  const [search, setSearch] = useState("");
  const { data: memos, isLoading } = useCreditMemos();

  const filtered = (memos || []).filter((m) =>
    !search || `${m.creditMemoNumber} ${m.customerName}`.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <PageHeader title="Credit Memos" description="Controlled credit workflows for billing corrections and customer concessions." icon={Receipt} />
      <SearchInput value={search} onChange={setSearch} placeholder="Search credit memos..." />
      {isLoading ? <TableSkeleton /> : filtered.length === 0 ? (
        <EmptyState icon={Receipt} title="No credit memos found" description="Use credit memos for billing corrections instead of editing sent invoices." />
      ) : (
        <DataTable columns={COLUMNS} data={filtered} rowKey="id" />
      )}
    </div>
  );
}