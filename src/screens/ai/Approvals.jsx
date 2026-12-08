import React from "react";
import { CheckSquare, Check, X, Clock, FileText, Mail, DollarSign, ShoppingCart, ShieldCheck, ClipboardList, ArrowRight } from "lucide-react";
import PageHeader from "@/components/shared/PageHeader";
import SectionCard from "@/components/shared/SectionCard";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import EmptyState from "@/components/shared/EmptyState";
import { AIKpiCard, AILayout, AIStatusBadge, ConfidenceBar } from "@/components/ai/AIShared";
import { useActionRequests, useReviewActionRequest } from "@/lib/ai/useAI";
import { AI_ACTION_TYPES } from "@/lib/ai/aiConfig";

const ACTION_ICONS = {
  create_invoice: DollarSign, create_estimate: FileText, create_purchase_order: ShoppingCart,
  send_email: Mail, modify_workflow: ClipboardList, update_safety_doc: ShieldCheck,
  create_work_order: ClipboardList, update_customer: CheckSquare,
  create_change_order: FileText, schedule_dispatch: Clock, update_inventory: ShoppingCart,
  create_dlr: ClipboardList, create_jsa: ShieldCheck,
};

export default function Approvals() {
  const [filter, setFilter] = React.useState("pending_review");
  const reqsQuery = useActionRequests();
  const reviewMutation = useReviewActionRequest();
  const requests = (reqsQuery.data || []).filter((r) => filter === "all" || r.status === filter);

  const pending = (reqsQuery.data || []).filter((r) => r.status === "pending_review");
  const approved = (reqsQuery.data || []).filter((r) => r.status === "approved" || r.status === "applied");
  const rejected = (reqsQuery.data || []).filter((r) => r.status === "rejected");

  return (
    <AILayout>
      <PageHeader
        icon={CheckSquare}
        title="Approval Queue"
        description="Human review required before AI-generated content triggers any business action"
      />

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-6">
        <AIKpiCard label="Pending Review" value={pending.length} icon={<Clock className="w-3.5 h-3.5" />} accent="amber" />
        <AIKpiCard label="Approved" value={approved.length} icon={<Check className="w-3.5 h-3.5" />} accent="green" />
        <AIKpiCard label="Rejected" value={rejected.length} icon={<X className="w-3.5 h-3.5" />} accent="red" />
        <AIKpiCard label="Total" value={reqsQuery.data?.length || 0} icon={<CheckSquare className="w-3.5 h-3.5" />} accent="violet" />
      </div>

      {/* Safety Banner */}
      <div className="mt-6 p-3 rounded-lg bg-amber-500/5 border border-amber-500/20 flex items-center gap-2">
        <ShieldCheck className="w-4 h-4 text-amber-500 shrink-0" />
        <p className="text-xs text-amber-500">
          AI never executes irreversible actions autonomously. All financial, operational, and safety actions require human approval.
        </p>
      </div>

      {/* Filter */}
      <div className="flex gap-1.5 mt-6">
        {["pending_review", "approved", "rejected", "applied", "all"].map((f) => (
          <button key={f} onClick={() => setFilter(f)} className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-colors ${filter === f ? "bg-violet-500/15 text-violet-400 border border-violet-500/20" : "border border-border text-muted-foreground hover:bg-accent"}`}>
            {f.replace(/_/g, " ")}
          </button>
        ))}
      </div>

      {/* Requests */}
      <div className="space-y-2 mt-4">
        {requests.map((r) => {
          const actionType = AI_ACTION_TYPES.find((t) => t.value === r.actionType);
          const Icon = ACTION_ICONS[r.actionType] || CheckSquare;
          return (
            <SectionCard key={r.id}>
              <div className="flex items-start gap-3">
                <div className="grid place-items-center h-8 w-8 rounded-lg bg-violet-500/10 text-violet-400 shrink-0">
                  <Icon className="w-4 h-4" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h4 className="text-sm font-medium text-foreground">{r.actionLabel || actionType?.label || r.actionType}</h4>
                    <AIStatusBadge status={r.status} />
                    {r.assistantType && <Badge variant="outline" className="text-[9px] capitalize">{r.assistantType}</Badge>}
                  </div>
                  {r.reasoning && <p className="text-xs text-muted-foreground mt-1">{r.reasoning}</p>}
                  {r.draftContent && (
                    <div className="mt-2 text-[10px] text-foreground bg-muted/20 rounded p-2 max-h-24 overflow-y-auto">
                      {r.draftContent.slice(0, 300)}
                    </div>
                  )}
                  <div className="flex items-center gap-4 mt-2">
                    {r.confidenceScore > 0 && (
                      <div className="flex-1 max-w-[200px]">
                        <span className="text-[10px] text-muted-foreground block mb-1">Confidence</span>
                        <ConfidenceBar score={r.confidenceScore} />
                      </div>
                    )}
                    {r.targetEntityName && <span className="text-[10px] text-muted-foreground">{r.targetEntityName}</span>}
                  </div>
                </div>
                {r.status === "pending_review" && (
                  <div className="flex items-center gap-1 shrink-0">
                    <Button size="sm" onClick={() => reviewMutation.mutate({ id: r.id, decision: "approved", reviewer: { reviewedByName: "Admin" } })}>
                      <Check className="w-3.5 h-3.5 mr-0.5" />Approve
                    </Button>
                    <Button size="sm" variant="outline" onClick={() => reviewMutation.mutate({ id: r.id, decision: "rejected", reason: "Reviewed and rejected", reviewer: { reviewedByName: "Admin" } })}>
                      <X className="w-3.5 h-3.5" />
                    </Button>
                  </div>
                )}
                {r.status === "approved" && (
                  <Button size="sm" variant="outline">
                    Apply <ArrowRight className="w-3.5 h-3.5" />
                  </Button>
                )}
              </div>
            </SectionCard>
          );
        })}
      </div>

      {requests.length === 0 && (
        <EmptyState icon={CheckSquare} title="No action requests" description="AI-generated actions that need human approval will appear here" />
      )}
    </AILayout>
  );
}