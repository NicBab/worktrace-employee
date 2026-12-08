import React, { useState } from "react";
import { Link } from "react-router-dom";
import { CreditCard, Plus, Search, DollarSign } from "lucide-react";
import PageHeader from "@/components/shared/PageHeader";
import SearchInput from "@/components/shared/SearchInput";
import DataTable from "@/components/shared/DataTable";
import EmptyState from "@/components/shared/EmptyState";
import { TableSkeleton } from "@/components/shared/States";
import { usePayments } from "@/lib/hooks/useFinance";
import { formatCurrency, formatDate } from "@/lib/format";
import { PaymentStatusBadge } from "@/components/finance/FinanceBadges";

const COLUMNS = [
  { key: "paymentNumber", label: "Number", render: (r) => <Link to={`/financial/payments/${r.id}`} className="text-primary hover:underline font-medium">{r.paymentNumber}</Link> },
  { key: "customerName", label: "Customer" },
  { key: "paymentDate", label: "Date", render: (r) => formatDate(r.paymentDate) },
  { key: "amount", label: "Amount", render: (r) => formatCurrency(r.amount), align: "right" },
  { key: "allocatedAmount", label: "Allocated", render: (r) => formatCurrency(r.allocatedAmount), align: "right" },
  { key: "unallocatedAmount", label: "Unallocated", render: (r) => formatCurrency(r.unallocatedAmount), align: "right" },
  { key: "method", label: "Method", render: (r) => <span className="capitalize">{r.method?.replace(/_/g, " ")}</span> },
  { key: "status", label: "Status", render: (r) => <PaymentStatusBadge status={r.status} /> },
];

export default function Payments() {
  const [search, setSearch] = useState("");
  const { data: payments, isLoading } = usePayments();

  const filtered = (payments || []).filter((p) =>
    !search || `${p.paymentNumber} ${p.customerName}`.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <PageHeader title="Payments" description="Track customer payments and allocate them to invoices." icon={CreditCard} />
      <SearchInput value={search} onChange={setSearch} placeholder="Search payments..." />
      {isLoading ? <TableSkeleton /> : filtered.length === 0 ? (
        <EmptyState icon={CreditCard} title="No payments found" description="Record a payment to get started." />
      ) : (
        <DataTable columns={COLUMNS} data={filtered} rowKey="id" onRowClick={(r) => window.location.href = `/financial/payments/${r.id}`} />
      )}
    </div>
  );
}