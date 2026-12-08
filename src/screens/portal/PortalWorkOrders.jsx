import React, { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ClipboardList } from "lucide-react";
import PageHeader from "@/components/shared/PageHeader";
import SectionCard from "@/components/shared/SectionCard";
import EmptyState from "@/components/shared/EmptyState";
import SearchInput from "@/components/shared/SearchInput";
import { TableSkeleton } from "@/components/shared/States";
import { Badge } from "@/components/ui/badge";
import { usePortalCustomer } from "@/lib/hooks/usePortal";
import { useWorkOrders } from "@/lib/hooks/useOps";
import { formatDate } from "@/lib/format";

const STATUS_VARIANTS = { draft: "secondary", assigned: "default", in_progress: "default", completed: "secondary", cancelled: "destructive", on_hold: "secondary", scheduled: "default", dispatched: "default" };

export default function PortalWorkOrders() {
  const customer = usePortalCustomer();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const { data: workOrders, isLoading } = useWorkOrders();

  const filtered = useMemo(() => {
    let items = (workOrders || []).filter(w => w.customerId === customer?.id);
    if (search) items = items.filter(w => `${w.title} ${w.workOrderNumber}`.toLowerCase().includes(search.toLowerCase()));
    if (statusFilter) items = items.filter(w => w.status === statusFilter);
    return items;
  }, [workOrders, customer, search, statusFilter]);

  return (
    <div className="space-y-4 max-w-5xl">
      <PageHeader title="Work Orders" description="Track the status of your service requests" icon={ClipboardList} />

      <SectionCard
        title={`${filtered.length} work orders`}
        actions={
          <div className="flex items-center gap-2">
            <SearchInput value={search} onChange={setSearch} placeholder="Search work orders..." className="w-56" />
            <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="h-9 rounded-md border border-input bg-transparent px-3 text-sm">
              <option value="">All Statuses</option>
              <option value="draft">Draft</option>
              <option value="scheduled">Scheduled</option>
              <option value="in_progress">In Progress</option>
              <option value="completed">Completed</option>
              <option value="cancelled">Cancelled</option>
            </select>
          </div>
        }
        noBodyPadding
      >
        {isLoading ? <TableSkeleton rows={6} cols={4} /> : filtered.length === 0 ? (
          <EmptyState icon={ClipboardList} title="No work orders found" description="Your service requests will appear here." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead><tr className="border-b border-border text-left text-xs text-muted-foreground">
                <th className="px-4 py-2 font-medium">Work Order</th>
                <th className="px-4 py-2 font-medium">Scheduled</th>
                <th className="px-4 py-2 font-medium">Priority</th>
                <th className="px-4 py-2 font-medium">Status</th>
              </tr></thead>
              <tbody>
                {filtered.map(wo => (
                  <tr key={wo.id} className="border-b border-border/50 hover:bg-muted/30 transition-colors cursor-pointer" onClick={() => window.location.hash = `/portal/work-orders/${wo.id}`}>
                    <td className="px-4 py-3">
                      <Link to={`/portal/work-orders/${wo.id}`} className="block">
                        <span className="font-medium text-foreground hover:text-primary">{wo.title}</span>
                        <span className="block text-xs text-muted-foreground font-mono">{wo.workOrderNumber}</span>
                      </Link>
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">{wo.scheduledStart ? formatDate(wo.scheduledStart) : "—"}</td>
                    <td className="px-4 py-3"><Badge variant={wo.priority === "emergency" ? "destructive" : "secondary"} className="text-[10px]">{wo.priority || "—"}</Badge></td>
                    <td className="px-4 py-3"><Badge variant={STATUS_VARIANTS[wo.status] || "secondary"} className="text-[10px]">{wo.status}</Badge></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </SectionCard>
    </div>
  );
}