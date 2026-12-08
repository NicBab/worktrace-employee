import React from "react";
import { Activity, Gauge, Coins, DollarSign, XCircle, ThumbsUp, Edit, Star, Ghost, Database, Filter, CheckCircle, Search } from "lucide-react";
import PageHeader from "@/components/shared/PageHeader";
import SectionCard from "@/components/shared/SectionCard";
import { Badge } from "@/components/ui/badge";
import EmptyState from "@/components/shared/EmptyState";
import { AIKpiCard, AILayout } from "@/components/ai/AIShared";
import { useObservability, useAIUsageSummary } from "@/lib/ai/useAI";
import { AI_OBSERVABILITY_METRICS } from "@/lib/ai/aiConfig";

const METRIC_ICONS = {
  latency: Gauge, token_usage: Coins, cost: DollarSign, failure_rate: XCircle,
  feedback_acceptance: ThumbsUp, feedback_override: Edit, model_quality: Star,
  hallucination_rate: Ghost, cache_hit_rate: Database, permission_filter_rate: Filter,
  approval_rate: CheckCircle, retrieval_accuracy: Search,
};

export default function Observability() {
  const metricsQuery = useObservability();
  const usageQuery = useAIUsageSummary();
  const metrics = metricsQuery.data || [];
  const usage = usageQuery.data || { totalCost: 0, totalTokens: 0, totalRequests: 0 };

  return (
    <AILayout>
      <PageHeader
        icon={Activity}
        title="AI Observability"
        description="Track quality, performance, costs, and user feedback across all AI interactions"
      />

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-6">
        <AIKpiCard label="Monthly Cost" value={`$${usage.totalCost?.toFixed(2) || "0.00"}`} icon={<DollarSign className="w-3.5 h-3.5" />} accent="green" />
        <AIKpiCard label="Total Tokens" value={(usage.totalTokens || 0).toLocaleString()} icon={<Coins className="w-3.5 h-3.5" />} accent="violet" />
        <AIKpiCard label="Total Requests" value={usage.totalRequests || 0} icon={<Activity className="w-3.5 h-3.5" />} accent="blue" />
        <AIKpiCard label="Avg Latency" value="—" icon={<Gauge className="w-3.5 h-3.5" />} accent="cyan" />
      </div>

      {/* Cost by Assistant */}
      {usage.byAssistant && Object.keys(usage.byAssistant).length > 0 && (
        <div className="mt-6">
          <SectionCard title="Cost by Assistant">
            <div className="space-y-2">
              {Object.entries(usage.byAssistant).map(([type, cost]) => (
                <div key={type} className="flex items-center gap-3">
                  <span className="text-xs text-muted-foreground capitalize w-24">{type}</span>
                  <div className="flex-1 h-2 rounded-full bg-muted overflow-hidden">
                    <div className="h-full bg-violet-500 rounded-full" style={{ width: `${Math.min(100, (cost / (usage.totalCost || 1)) * 100)}%` }} />
                  </div>
                  <span className="text-xs text-foreground tabular-nums">${cost.toFixed(2)}</span>
                </div>
              ))}
            </div>
          </SectionCard>
        </div>
      )}

      {/* Metric Cards */}
      <div className="mt-6">
        <h3 className="text-sm font-medium text-foreground mb-3">Tracked Metrics</h3>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {AI_OBSERVABILITY_METRICS.map((m) => {
            const Icon = METRIC_ICONS[m.value] || Activity;
            const metricRecords = metrics.filter((r) => r.metricType === m.value);
            const latest = metricRecords[0];
            return (
              <div key={m.value} className="wt-surface p-4">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <div className="grid place-items-center h-7 w-7 rounded-lg bg-violet-500/10 text-violet-400">
                      <Icon className="w-3.5 h-3.5" />
                    </div>
                    <span className="text-xs font-medium text-foreground">{m.label}</span>
                  </div>
                  {latest?.alertTriggered && <Badge variant="outline" className="text-[9px] text-amber-500">Alert</Badge>}
                </div>
                <div className="text-xl font-semibold text-foreground tabular-nums">
                  {latest ? latest.metricValue.toFixed(2) : "—"}
                  <span className="text-xs text-muted-foreground ml-1">{m.unit}</span>
                </div>
                <div className="flex items-center gap-2 mt-1 text-[10px] text-muted-foreground">
                  <span>{metricRecords.length} samples</span>
                  {latest?.trendDirection && (
                    <span className={latest.trendDirection === "up" ? "text-green-500" : latest.trendDirection === "down" ? "text-red-500" : ""}>
                      {latest.trendDirection === "up" ? "↑" : latest.trendDirection === "down" ? "↓" : "→"}
                      {latest.trendPercent > 0 && ` ${latest.trendPercent.toFixed(1)}%`}
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Feedback Summary */}
      <div className="mt-6">
        <SectionCard title="User Feedback Summary" description="Users rate AI responses — feedback improves prompts, not automatic retraining">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="text-center p-3 rounded-lg bg-green-500/5 border border-green-500/10">
              <ThumbsUp className="w-4 h-4 text-green-500 mx-auto mb-1" />
              <div className="text-lg font-semibold text-foreground">—</div>
              <div className="text-[10px] text-muted-foreground">Helpful</div>
            </div>
            <div className="text-center p-3 rounded-lg bg-red-500/5 border border-red-500/10">
              <XCircle className="w-4 h-4 text-red-500 mx-auto mb-1" />
              <div className="text-lg font-semibold text-foreground">—</div>
              <div className="text-[10px] text-muted-foreground">Incorrect</div>
            </div>
            <div className="text-center p-3 rounded-lg bg-amber-500/5 border border-amber-500/10">
              <Edit className="w-4 h-4 text-amber-500 mx-auto mb-1" />
              <div className="text-lg font-semibold text-foreground">—</div>
              <div className="text-[10px] text-muted-foreground">Incomplete</div>
            </div>
            <div className="text-center p-3 rounded-lg bg-red-500/5 border border-red-500/10">
              <Ghost className="w-4 h-4 text-red-500 mx-auto mb-1" />
              <div className="text-lg font-semibold text-foreground">—</div>
              <div className="text-[10px] text-muted-foreground">Unsafe</div>
            </div>
          </div>
        </SectionCard>
      </div>

      {metrics.length === 0 && (
        <div className="mt-4"><EmptyState icon={Activity} title="No metrics yet" description="Observability metrics will populate as AI requests are processed" /></div>
      )}
    </AILayout>
  );
}