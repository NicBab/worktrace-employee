import React, { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { FilePlus, CheckCircle, GitBranch } from "lucide-react";
import PageHeader from "@/components/shared/PageHeader";
import SectionCard from "@/components/shared/SectionCard";
import EmptyState from "@/components/shared/EmptyState";
import { FullPageLoader, ErrorState } from "@/components/shared/States";
import DataTable from "@/components/shared/DataTable";
import { Button } from "@/components/ui/button";
import {
  useChangeOrder, useChangeOrderLines, useApplyChangeOrder,
} from "@/lib/hooks/useFinance";
import { useOrg } from "@/lib/org/OrgContext";
import { formatCurrency, formatDate } from "@/lib/format";
import { ChangeOrderStatusBadge } from "@/components/finance/FinanceBadges";
import { useToast } from "@/components/ui/use-toast";

export default function ChangeOrderDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { activeOrgId } = useOrg();
  const { toast } = useToast();
  const { data: co, isLoading, error } = useChangeOrder(id);
  const { data: lines } = useChangeOrderLines(id);
  const applyMut = useApplyChangeOrder();

  if (isLoading) return <FullPageLoader label="Loading change order..." />;
  if (error) return <ErrorState message={error.message} onRetry={() => navigate("/financial/change-orders")} />;
  if (!co) return <ErrorState message="Change order not found" onRetry={() => navigate("/financial/change-orders")} />;

  const isImmutable = co.isImmutable || co.status === "applied" || co.status === "superseded";

  async function handleApply() {
    await applyMut.mutateAsync({ id, data: { organizationId: activeOrgId, appliedByMembershipId: "current", appliedByName: "Current User" } });
    toast({ title: "Change order applied" });
  }

  const LINE_COLUMNS = [
    { key: "lineType", label: "Type", render: (r) => <span className="capitalize">{r.lineType}</span> },
    { key: "description", label: "Description" },
    { key: "quantity", label: "Qty", align: "right" },
    { key: "unitPrice", label: "Unit Price", render: (r) => formatCurrency(r.unitPrice), align: "right" },
    { key: "extendedPrice", label: "Ext. Price", render: (r) => formatCurrency(r.extendedPrice), align: "right" },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title={`${co.changeOrderNumber} — v${co.version}`}
        description={co.title}
        breadcrumbs={[{ label: "Change Orders", to: "/financial/change-orders" }, { label: co.changeOrderNumber }]}
        actions={
          co.status === "accepted" && !isImmutable ? <Button onClick={handleApply} disabled={applyMut.isPending}><CheckCircle className="w-4 h-4" /> Apply Change Order</Button> : null
        }
      />

      <div className="flex flex-wrap items-center gap-3">
        <ChangeOrderStatusBadge status={co.status} />
        <span className="text-sm text-muted-foreground">{co.customerName}</span>
        {co.projectName && <><span className="text-sm text-muted-foreground">·</span><span className="text-sm text-muted-foreground">{co.projectName}</span></>}
        <span className="text-sm text-muted-foreground">·</span>
        <span className="text-sm text-muted-foreground">Price Impact: {formatCurrency(co.priceImpact)}</span>
        <span className="text-sm text-muted-foreground">·</span>
        <span className="text-sm text-muted-foreground">Cost Impact: {formatCurrency(co.estimatedCostImpact)}</span>
        {co.scheduleImpactDays > 0 && <><span className="text-sm text-muted-foreground">·</span><span className="text-sm text-muted-foreground">Schedule: +{co.scheduleImpactDays}d</span></>}
      </div>

      <SectionCard title="Description">
        <p className="text-sm whitespace-pre-wrap">{co.description || "No description provided."}</p>
        <div className="mt-4 grid grid-cols-2 gap-4 text-sm">
          <div><span className="text-muted-foreground">Reason: </span><span className="capitalize">{co.reason?.replace(/_/g, " ")}</span></div>
          <div><span className="text-muted-foreground">Requested By: </span>{co.requestedByName || "—"}</div>
        </div>
      </SectionCard>

      <SectionCard title="Change Order Lines">
        {lines && lines.length > 0 ? (
          <DataTable columns={LINE_COLUMNS} data={lines} rowKey="id" />
        ) : (
          <EmptyState icon={FilePlus} title="No lines" />
        )}
      </SectionCard>
    </div>
  );
}