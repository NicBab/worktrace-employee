import React, { useState } from "react";
import { useParams, Link } from "react-router-dom";
import { FileText, Check, X, Download } from "lucide-react";
import PageHeader from "@/components/shared/PageHeader";
import SectionCard from "@/components/shared/SectionCard";
import EmptyState from "@/components/shared/EmptyState";
import { TableSkeleton } from "@/components/shared/States";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useEstimate, useEstimateSections, useEstimateLines, useUpdateEstimate } from "@/lib/hooks/useFinance";
import { isRecordEditable } from "@/lib/recordPolicy";
import { formatCurrency, formatDate } from "@/lib/format";

export default function PortalEstimateDetail() {
  const { id } = useParams();
  const { data: estimate, isLoading } = useEstimate(id);
  const { data: sections } = useEstimateSections(id);
  const { data: lines } = useEstimateLines(id);
  const updateEstimate = useUpdateEstimate();
  const [actionTaken, setActionTaken] = useState(false);

  if (isLoading) return <TableSkeleton rows={6} cols={3} />;
  if (!estimate) return <EmptyState icon={FileText} title="Estimate not found" />;

  const editable = isRecordEditable(estimate.status);
  const canAct = editable && (estimate.status === "sent" || estimate.status === "pending" || estimate.status === "pending_approval");

  const handleAccept = () => {
    updateEstimate.mutate({ id, data: { status: "accepted", customerAcceptedAt: new Date().toISOString() } });
    setActionTaken(true);
  };
  const handleReject = () => {
    updateEstimate.mutate({ id, data: { status: "rejected" } });
    setActionTaken(true);
  };

  return (
    <div className="space-y-4 max-w-4xl">
      <PageHeader
        title={estimate.title || estimate.estimateNumber}
        description={estimate.estimateNumber}
        icon={FileText}
        breadcrumbs={[{ label: "Estimates", to: "/portal/estimates" }, { label: estimate.estimateNumber }]}
        actions={
          <div className="flex items-center gap-2">
            <Badge variant="secondary">{estimate.status}</Badge>
            {canAct && !actionTaken && (
              <>
                <Button variant="outline" onClick={handleReject} disabled={updateEstimate.isPending}>
                  <X className="w-4 h-4" /> Reject
                </Button>
                <Button onClick={handleAccept} disabled={updateEstimate.isPending}>
                  <Check className="w-4 h-4" /> Accept
                </Button>
              </>
            )}
            {actionTaken && <span className="text-xs text-muted-foreground">Status updated</span>}
          </div>
        }
      />

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <div className="wt-surface p-3"><p className="text-xs text-muted-foreground">Issue Date</p><p className="text-sm font-medium mt-1">{estimate.issueDate ? formatDate(estimate.issueDate) : "—"}</p></div>
        <div className="wt-surface p-3"><p className="text-xs text-muted-foreground">Valid Until</p><p className="text-sm font-medium mt-1">{estimate.expirationDate ? formatDate(estimate.expirationDate) : "—"}</p></div>
        <div className="wt-surface p-3"><p className="text-xs text-muted-foreground">Status</p><p className="text-sm font-medium mt-1"><Badge variant="secondary">{estimate.status}</Badge></p></div>
        <div className="wt-surface p-3"><p className="text-xs text-muted-foreground">Total</p><p className="text-sm font-medium mt-1 text-primary">{formatCurrency(estimate.total || 0)}</p></div>
      </div>

      <SectionCard title="Estimate Details" noBodyPadding>
        {(sections || []).length === 0 && (lines || []).length === 0 ? (
          <EmptyState icon={FileText} title="No line items" />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead><tr className="border-b border-border text-left text-xs text-muted-foreground">
                <th className="px-4 py-2 font-medium">Description</th>
                <th className="px-4 py-2 font-medium text-right">Qty</th>
                <th className="px-4 py-2 font-medium text-right">Unit Price</th>
                <th className="px-4 py-2 font-medium text-right">Total</th>
              </tr></thead>
              <tbody>
                {(sections || []).map(sec => (
                  <React.Fragment key={sec.id}>
                    <tr className="border-b border-border/50 bg-muted/20"><td colSpan={4} className="px-4 py-2 font-medium text-xs uppercase tracking-wider text-muted-foreground">{sec.name}</td></tr>
                    {(lines || []).filter(l => l.sectionId === sec.id).map(line => (
                      <tr key={line.id} className="border-b border-border/50">
                        <td className="px-4 py-2">{line.description}</td>
                        <td className="px-4 py-2 text-right">{line.quantity}</td>
                        <td className="px-4 py-2 text-right">{formatCurrency(line.unitPrice || 0)}</td>
                        <td className="px-4 py-2 text-right font-medium">{formatCurrency((line.quantity || 0) * (line.unitPrice || 0))}</td>
                      </tr>
                    ))}
                  </React.Fragment>
                ))}
                {(lines || []).filter(l => !l.sectionId).map(line => (
                  <tr key={line.id} className="border-b border-border/50">
                    <td className="px-4 py-2">{line.description}</td>
                    <td className="px-4 py-2 text-right">{line.quantity}</td>
                    <td className="px-4 py-2 text-right">{formatCurrency(line.unitPrice || 0)}</td>
                    <td className="px-4 py-2 text-right font-medium">{formatCurrency((line.quantity || 0) * (line.unitPrice || 0))}</td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="border-t-2 border-border">
                  <td colSpan={3} className="px-4 py-3 text-right font-medium">Total</td>
                  <td className="px-4 py-3 text-right text-lg font-bold text-primary">{formatCurrency(estimate.total || 0)}</td>
                </tr>
              </tfoot>
            </table>
          </div>
        )}
      </SectionCard>
    </div>
  );
}