import React, { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { FileText } from "lucide-react";
import PageHeader from "@/components/shared/PageHeader";
import SectionCard from "@/components/shared/SectionCard";
import EmptyState from "@/components/shared/EmptyState";
import SearchInput from "@/components/shared/SearchInput";
import { TableSkeleton } from "@/components/shared/States";
import { Badge } from "@/components/ui/badge";
import { usePortalCustomer } from "@/lib/hooks/usePortal";
import { useEstimates } from "@/lib/hooks/useFinance";
import { formatCurrency, formatDate } from "@/lib/format";

export default function PortalEstimates() {
  const customer = usePortalCustomer();
  const [search, setSearch] = useState("");
  const { data: estimates, isLoading } = useEstimates();

  const filtered = useMemo(() => {
    let items = (estimates || []).filter(e => e.customerId === customer?.id);
    if (search) items = items.filter(e => `${e.title} ${e.estimateNumber}`.toLowerCase().includes(search.toLowerCase()));
    return items;
  }, [estimates, customer, search]);

  return (
    <div className="space-y-4 max-w-5xl">
      <PageHeader title="Estimates" description="Review and approve estimates for your projects" icon={FileText} />

      <SectionCard title={`${filtered.length} estimates`} actions={<SearchInput value={search} onChange={setSearch} placeholder="Search estimates..." className="w-56" />} noBodyPadding>
        {isLoading ? <TableSkeleton rows={6} cols={4} /> : filtered.length === 0 ? (
          <EmptyState icon={FileText} title="No estimates found" />
        ) : (
          <div className="divide-y divide-border">
            {filtered.map(est => (
              <Link key={est.id} to={`/portal/estimates/${est.id}`} className="flex items-center justify-between p-4 hover:bg-accent/50 transition-colors">
                <div>
                  <p className="font-medium text-foreground hover:text-primary">{est.title || est.estimateNumber}</p>
                  <p className="text-xs text-muted-foreground font-mono mt-0.5">{est.estimateNumber} · {est.issueDate ? formatDate(est.issueDate) : "—"}</p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-sm font-medium text-primary">{formatCurrency(est.total || 0)}</span>
                  <Badge variant={est.status === "accepted" || est.status === "approved" ? "default" : est.status === "pending" || est.status === "sent" ? "secondary" : "outline"} className="text-[10px]">{est.status}</Badge>
                </div>
              </Link>
            ))}
          </div>
        )}
      </SectionCard>
    </div>
  );
}