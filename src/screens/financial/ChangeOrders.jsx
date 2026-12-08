import React, { useState } from "react";
import { Link } from "react-router-dom";
import { FilePlus, Search } from "lucide-react";
import PageHeader from "@/components/shared/PageHeader";
import SearchInput from "@/components/shared/SearchInput";
import DataTable from "@/components/shared/DataTable";
import EmptyState from "@/components/shared/EmptyState";
import { TableSkeleton } from "@/components/shared/States";
import { useChangeOrders } from "@/lib/hooks/useFinance";
import { formatCurrency, formatDate } from "@/lib/format";
import { ChangeOrderStatusBadge } from "@/components/finance/FinanceBadges";

const COLUMNS = [
  { key: "changeOrderNumber", label: "Number", render: (r) => <Link to={`/financial/change-orders/${r.id}`} className="text-primary hover:underline font-medium">{r.changeOrderNumber}</Link> },
  { key: "customerName", label: "Customer" },
  { key: "projectName", label: "Project" },
  { key: "title", label: "Title" },
  { key: "version", label: "Ver", render: (r) => `v${r.version}` },
  { key: "priceImpact", label: "Price Impact", render: (r) => formatCurrency(r.priceImpact), align: "right" },
  { key: "status", label: "Status", render: (r) => <ChangeOrderStatusBadge status={r.status} /> },
  { key: "reason", label: "Reason", render: (r) => <span className="capitalize text-xs">{r.reason?.replace(/_/g, " ")}</span> },
];

export default function ChangeOrders() {
  const [search, setSearch] = useState("");
  const { data: changeOrders, isLoading } = useChangeOrders();

  const filtered = (changeOrders || []).filter((co) =>
    !search || `${co.changeOrderNumber} ${co.customerName} ${co.title}`.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <PageHeader title="Change Orders" description="Manage scope, price, and schedule changes after estimate approval." icon={FilePlus} />
      <SearchInput value={search} onChange={setSearch} placeholder="Search change orders..." />
      {isLoading ? <TableSkeleton /> : filtered.length === 0 ? (
        <EmptyState icon={FilePlus} title="No change orders found" description="Create a change order to modify approved scope or pricing." />
      ) : (
        <DataTable columns={COLUMNS} data={filtered} rowKey="id" onRowClick={(r) => window.location.href = `/financial/change-orders/${r.id}`} />
      )}
    </div>
  );
}