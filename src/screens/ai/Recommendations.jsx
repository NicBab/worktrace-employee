import React from "react";
import { Lightbulb, TrendingUp, TrendingDown, AlertCircle, Check, X, Clock, ArrowRight } from "lucide-react";
import PageHeader from "@/components/shared/PageHeader";
import SectionCard from "@/components/shared/SectionCard";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import EmptyState from "@/components/shared/EmptyState";
import { AIKpiCard, AILayout, AIStatusBadge, ConfidenceBar } from "@/components/ai/AIShared";
import { useRecommendations, useUpdateRecommendation } from "@/lib/ai/useAI";
import { AI_RECOMMENDATION_TYPES } from "@/lib/ai/aiConfig";

export default function Recommendations() {
  const recsQuery = useRecommendations();
  const updateMutation = useUpdateRecommendation();
  const [filter, setFilter] = React.useState("pending");

  const recs = (recsQuery.data || []).filter((r) => filter === "all" || r.status === filter);

  const pending = (recsQuery.data || []).filter((r) => r.status === "pending");
  const accepted = (recsQuery.data || []).filter((r) => r.status === "accepted" || r.status === "applied");
  const critical = pending.filter((r) => r.priority === "critical" || r.priority === "high");

  return (
    <AILayout>
      <PageHeader
        icon={Lightbulb}
        title="AI Recommendations"
        description="Actionable insights with confidence scores, reasoning, and supporting evidence"
      />

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-6">
        <AIKpiCard label="Pending" value={pending.length} icon={<Clock className="w-3.5 h-3.5" />} accent="amber" />
        <AIKpiCard label="Accepted" value={accepted.length} icon={<Check className="w-3.5 h-3.5" />} accent="green" />
        <AIKpiCard label="Critical Priority" value={critical.length} icon={<AlertCircle className="w-3.5 h-3.5" />} accent="red" />
        <AIKpiCard label="Total" value={recsQuery.data?.length || 0} icon={<Lightbulb className="w-3.5 h-3.5" />} accent="violet" />
      </div>

      {/* Filter */}
      <div className="flex gap-1.5 mt-6">
        {["pending", "accepted", "dismissed", "all"].map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-2.5 py-1 rounded-lg text-xs font-medium capitalize transition-colors ${
              filter === f
                ? "bg-violet-500/15 text-violet-400 border border-violet-500/20"
                : "border border-border text-muted-foreground hover:bg-accent"
            }`}
          >
            {f}
          </button>
        ))}
      </div>

      {/* Recommendations */}
      <div className="space-y-2 mt-4">
        {recs.map((r) => {
          const recType = AI_RECOMMENDATION_TYPES.find((t) => t.value === r.recommendationType);
          return (
            <SectionCard key={r.id}>
              <div className="flex items-start gap-3">
                <div className={`grid place-items-center h-8 w-8 rounded-lg shrink-0 ${
                  r.priority === "critical" ? "bg-red-500/10 text-red-400" :
                  r.priority === "high" ? "bg-amber-500/10 text-amber-400" :
                  "bg-violet-500/10 text-violet-400"
                }`}>
                  <Lightbulb className="w-4 h-4" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h4 className="text-sm font-medium text-foreground">{r.title}</h4>
                    <Badge variant="outline" className="text-[9px] capitalize">{r.priority}</Badge>
                    <AIStatusBadge status={r.status} />
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">{r.description}</p>
                  {r.reasoningJson && (
                    <div className="mt-2 text-[10px] text-muted-foreground bg-muted/20 rounded p-2">
                      <span className="font-medium">Reasoning: </span>
                      {typeof r.reasoningJson === "string" ? r.reasoningJson.slice(0, 200) : JSON.stringify(r.reasoningJson).slice(0, 200)}
                    </div>
                  )}
                  <div className="flex items-center gap-4 mt-2">
                    <div className="flex-1 max-w-[200px]">
                      <span className="text-[10px] text-muted-foreground block mb-1">Confidence</span>
                      <ConfidenceBar score={r.confidenceScore} />
                    </div>
                    {r.assistantType && <Badge variant="outline" className="text-[9px] capitalize">{r.assistantType}</Badge>}
                  </div>
                </div>
                {r.status === "pending" && (
                  <div className="flex items-center gap-1 shrink-0">
                    <Button size="sm" variant="outline" onClick={() => updateMutation.mutate({ id: r.id, action: "accept" })}>
                      <Check className="w-3.5 h-3.5 mr-0.5" />Accept
                    </Button>
                    <Button size="sm" variant="ghost" onClick={() => updateMutation.mutate({ id: r.id, action: "dismiss" })}>
                      <X className="w-3.5 h-3.5" />
                    </Button>
                  </div>
                )}
                {r.actionUrl && r.status !== "pending" && (
                  <Button size="sm" variant="ghost" asChild>
                    <a href={r.actionUrl}><ArrowRight className="w-3.5 h-3.5" /></a>
                  </Button>
                )}
              </div>
            </SectionCard>
          );
        })}
      </div>

      {recs.length === 0 && (
        <EmptyState icon={Lightbulb} title="No recommendations" description="AI recommendations will appear here as the system analyzes your operations" />
      )}
    </AILayout>
  );
}