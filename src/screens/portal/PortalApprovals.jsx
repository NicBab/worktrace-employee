import React, { useMemo } from "react";
import { Link } from "react-router-dom";
import { CheckSquare, FileText } from "lucide-react";
import PageHeader from "@/components/shared/PageHeader";
import SectionCard from "@/components/shared/SectionCard";
import EmptyState from "@/components/shared/EmptyState";
import { TableSkeleton } from "@/components/shared/States";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { usePortalCustomer } from "@/lib/hooks/usePortal";
import { useEstimates, useChangeOrders, useUpdateEstimate } from "@/lib/hooks/useFinance";
import { formatCurrency, formatDate } from "@/lib/format";

export default function PortalApprovals() {
  const customer = usePortalCustomer();
  const { data: estimates, isLoading: estLoading } = useEstimates();
  const { data: changeOrders, isLoading: coLoading } = useChangeOrders();
  const updateEstimate = useUpdateEstimate();

  const pendingEstimates = useMemo(() => {
    return (estimates || []).filter(e => e.customerId === customer?.id && ["sent", "pending", "pending_approval"].includes(e.status));
  }, [estimates, customer]);

  const pendingCOs = useMemo(() => {
    return (changeOrders || []).filter(co => co.customerId === customer?.id && ["sent", "pending_approval"].includes(co.status));
  }, [changeOrders, customer]);

  const isLoading = estLoading || coLoading;

  return (
    <div className="space-y-4 max-w-5xl">
      <PageHeader title="Approvals" description="Review and approve pending estimates and change orders" icon={CheckSquare} />

      {isLoading ? <TableSkeleton rows={4} cols={3} /> : (
        <>
          <SectionCard title={`Pending Estimates (${pendingEstimates.length})`} noBodyPadding>
            {pendingEstimates.length === 0 ? (
              <EmptyState icon={FileText} title="No pending estimates" />
            ) : (
              <div className="divide-y divide-border">
                {pendingEstimates.map(est => (
                  <div key={est.id} className="p-4 flex items-center justify-between">
                    <Link to={`/portal/estimates/${est.id}`} className="flex-1 min-w-0">
                      <p className="font-medium text-foreground hover:text-primary truncate">{est.title || est.estimateNumber}</p>
                      <p className="text-xs text-muted-foreground font-mono mt-0.5">{est.estimateNumber} · {formatCurrency(est.total || 0)}</p>
                    </Link>
                    <div className="flex items-center gap-2 ml-3">
                      <Button variant="outline" size="sm" onClick={() => updateEstimate.mutate({ id: est.id, data: { status: "rejected" } })}>Reject</Button>
                      <Button size="sm" onClick={() => updateEstimate.mutate({ id: est.id, data: { status: "accepted", customerAcceptedAt: new Date().toISOString() } })}>Approve</Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </SectionCard>

          <SectionCard title={`Pending Change Orders (${pendingCOs.length})`} noBodyPadding>
            {pendingCOs.length === 0 ? (
              <EmptyState icon={FileText} title="No pending change orders" />
            ) : (
              <div className="divide-y divide-border">
                {pendingCOs.map(co => (
                  <Link key={co.id} to={`/portal/estimates/${co.estimateId || co.id}`} className="flex items-center justify-between p-4 hover:bg-accent/50 transition-colors">
                    <div>
                      <p className="font-medium text-foreground">{co.title || co.changeOrderNumber}</p>
                      <p className="text-xs text-muted-foreground font-mono mt-0.5">{co.changeOrderNumber} · {formatCurrency(co.total || 0)}</p>
                    </div>
                    <Badge variant="secondary" className="text-[10px]">{co.status}</Badge>
                  </Link>
                ))}
              </div>
            )}
          </SectionCard>
        </>
      )}
    </div>
  );
}