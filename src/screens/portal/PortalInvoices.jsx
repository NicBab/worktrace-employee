import React, { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Receipt } from "lucide-react";
import PageHeader from "@/components/shared/PageHeader";
import SectionCard from "@/components/shared/SectionCard";
import EmptyState from "@/components/shared/EmptyState";
import SearchInput from "@/components/shared/SearchInput";
import { TableSkeleton } from "@/components/shared/States";
import { Badge } from "@/components/ui/badge";
import { usePortalCustomer } from "@/lib/hooks/usePortal";
import { useInvoices } from "@/lib/hooks/useFinance";
import { formatCurrency, formatDate } from "@/lib/format";

export default function PortalInvoices() {
  const customer = usePortalCustomer();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const { data: invoices, isLoading } = useInvoices();

  const filtered = useMemo(() => {
    let items = (invoices || []).filter(i => i.customerId === customer?.id);
    if (search) items = items.filter(i => `${i.invoiceNumber}`.toLowerCase().includes(search.toLowerCase()));
    if (statusFilter) items = items.filter(i => i.status === statusFilter);
    return items;
  }, [invoices, customer, search, statusFilter]);

  return (
    <div className="space-y-4 max-w-5xl">
      <PageHeader title="Invoices" description="View and download your invoices" icon={Receipt} />

      <SectionCard
        title={`${filtered.length} invoices`}
        actions={
          <div className="flex items-center gap-2">
            <SearchInput value={search} onChange={setSearch} placeholder="Search invoices..." className="w-56" />
            <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="h-9 rounded-md border border-input bg-transparent px-3 text-sm">
              <option value="">All Statuses</option>
              <option value="draft">Draft</option>
              <option value="sent">Sent</option>
              <option value="paid">Paid</option>
              <option value="void">Void</option>
            </select>
          </div>
        }
        noBodyPadding
      >
        {isLoading ? <TableSkeleton rows={6} cols={4} /> : filtered.length === 0 ? (
          <EmptyState icon={Receipt} title="No invoices found" />
        ) : (
          <div className="divide-y divide-border">
            {filtered.map(inv => (
              <Link key={inv.id} to={`/portal/invoices/${inv.id}`} className="flex items-center justify-between p-4 hover:bg-accent/50 transition-colors">
                <div>
                  <p className="font-medium text-foreground hover:text-primary">{inv.invoiceNumber}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">Issued {inv.issueDate ? formatDate(inv.issueDate) : "—"} · Due {inv.dueDate ? formatDate(inv.dueDate) : "—"}</p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-sm font-medium text-primary">{formatCurrency(inv.balanceDue || inv.total || 0)}</span>
                  <Badge variant={inv.status === "paid" ? "default" : inv.status === "void" ? "destructive" : "secondary"} className="text-[10px]">{inv.status}</Badge>
                </div>
              </Link>
            ))}
          </div>
        )}
      </SectionCard>
    </div>
  );
}