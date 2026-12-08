import React, { useState } from "react";
import { ShieldCheck, Filter, Brain, Eye, CheckCircle, XCircle, Edit, Clock, DollarSign, Coins } from "lucide-react";
import PageHeader from "@/components/shared/PageHeader";
import SectionCard from "@/components/shared/SectionCard";
import { Badge } from "@/components/ui/badge";
import EmptyState from "@/components/shared/EmptyState";
import { AIKpiCard, AILayout } from "@/components/ai/AIShared";
import { useGovernanceRecords } from "@/lib/ai/useAI";

export default function Governance() {
  const [filter, setFilter] = useState("all");
  const govQuery = useGovernanceRecords();
  const records = (govQuery.data || []).filter((r) => filter === "all" || r.assistantType === filter);

  const total = govQuery.data?.length || 0;
  const edited = (govQuery.data || []).filter((r) => r.humanEdited).length;
  const approved = (govQuery.data || []).filter((r) => r.approvalStatus === "approved").length;
  const hallucinations = (govQuery.data || []).filter((r) => r.hallucinationFlagged).length;

  return (
    <AILayout>
      <PageHeader
        icon={ShieldCheck}
        title="AI Governance & Audit"
        description="Every AI interaction is logged — prompts, context, model, response, edits, approvals, cost"
      />

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-6">
        <AIKpiCard label="Total Records" value={total} icon={<ShieldCheck className="w-3.5 h-3.5" />} accent="violet" />
        <AIKpiCard label="Human Edited" value={edited} icon={<Edit className="w-3.5 h-3.5" />} accent="amber" />
        <AIKpiCard label="Approved" value={approved} icon={<CheckCircle className="w-3.5 h-3.5" />} accent="green" />
        <AIKpiCard label="Hallucinations Flagged" value={hallucinations} icon={<Brain className="w-3.5 h-3.5" />} accent="red" />
      </div>

      {/* Filter */}
      <div className="flex flex-wrap gap-1.5 mt-6">
        {["all", "copilot", "dispatch", "safety", "estimating", "financial", "inventory", "fleet", "reporting", "customer"].map((f) => (
          <button key={f} onClick={() => setFilter(f)} className={`px-2.5 py-1 rounded-lg text-xs font-medium capitalize transition-colors ${filter === f ? "bg-violet-500/15 text-violet-400 border border-violet-500/20" : "border border-border text-muted-foreground hover:bg-accent"}`}>{f}</button>
        ))}
      </div>

      {/* Records */}
      <div className="space-y-2 mt-4">
        {records.slice(0, 30).map((r) => (
          <SectionCard key={r.id}>
            <div className="flex items-start gap-3">
              <div className="grid place-items-center h-8 w-8 rounded-lg bg-violet-500/10 text-violet-400 shrink-0">
                <ShieldCheck className="w-4 h-4" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <Badge variant="outline" className="text-[9px] capitalize">{r.assistantType}</Badge>
                  <span className="text-[10px] text-muted-foreground">{r.modelUsed}</span>
                  <span className="text-[10px] text-muted-foreground">· {r.providerUsed}</span>
                  {r.latencyMs > 0 && <span className="text-[10px] text-muted-foreground">· {(r.latencyMs / 1000).toFixed(1)}s</span>}
                  {r.humanEdited && <Badge variant="outline" className="text-[9px] text-amber-500"><Edit className="w-2.5 h-2.5 mr-0.5" />Edited</Badge>}
                  {r.hallucinationFlagged && <Badge variant="outline" className="text-[9px] text-red-500">Hallucination</Badge>}
                  {r.permissionFilterApplied && <Badge variant="outline" className="text-[9px] text-green-500"><Filter className="w-2.5 h-2.5 mr-0.5" />Filtered</Badge>}
                </div>
                <p className="text-xs text-foreground mt-1 line-clamp-2">{r.promptText}</p>
                {r.responseText && (
                  <p className="text-[10px] text-muted-foreground mt-1 line-clamp-2">{r.responseText}</p>
                )}
                <div className="flex items-center gap-3 mt-1 text-[10px] text-muted-foreground">
                  {r.tokenInput > 0 && <span>{r.tokenInput + r.tokenOutput} tokens</span>}
                  {r.costUsd > 0 && <span>${r.costUsd.toFixed(4)}</span>}
                  {r.userFullName && <span>· {r.userFullName}</span>}
                  {r.approvalStatus && r.approvalStatus !== "not_required" && <span>· {r.approvalStatus}</span>}
                </div>
              </div>
            </div>
          </SectionCard>
        ))}
      </div>

      {records.length === 0 && (
        <EmptyState icon={ShieldCheck} title="No governance records" description="Every AI interaction will be logged here for audit and compliance" />
      )}
    </AILayout>
  );
}