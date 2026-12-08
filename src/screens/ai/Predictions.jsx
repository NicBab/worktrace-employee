import React from "react";
import { TrendingUp, CalendarClock, AlertTriangle, TrendingDown, Clock, UserMinus, Truck, DollarSign, PackageSearch, ShoppingCart } from "lucide-react";
import PageHeader from "@/components/shared/PageHeader";
import SectionCard from "@/components/shared/SectionCard";
import { Badge } from "@/components/ui/badge";
import EmptyState from "@/components/shared/EmptyState";
import { AIKpiCard, AILayout, AIStatusBadge, ConfidenceBar } from "@/components/ai/AIShared";
import { usePredictions } from "@/lib/ai/useAI";
import { AI_PREDICTION_TYPES } from "@/lib/ai/aiConfig";

const PREDICTION_ICONS = {
  completion_date: CalendarClock,
  margin_risk: TrendingDown,
  inventory_demand: PackageSearch,
  purchase_timing: ShoppingCart,
  equipment_failure: AlertTriangle,
  late_invoice: Clock,
  customer_churn: UserMinus,
  safety_incident: AlertTriangle,
  cost_overrun: TrendingDown,
  revenue_forecast: TrendingUp,
  labor_demand: TrendingUp,
  fleet_downtime: Truck,
};

export default function Predictions() {
  const [filter, setFilter] = React.useState("all");
  const predictionsQuery = usePredictions();
  const predictions = (predictionsQuery.data || []).filter((p) => filter === "all" || p.predictionType === filter);

  const active = (predictionsQuery.data || []).filter((p) => p.status === "active");
  const verified = (predictionsQuery.data || []).filter((p) => p.status === "verified");
  const highConfidence = active.filter((p) => p.confidenceScore >= 0.7);

  return (
    <AILayout>
      <PageHeader
        icon={TrendingUp}
        title="Predictive Models"
        description="AI predictions with disclosed methodology, inputs, assumptions, and confidence levels"
      />

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-6">
        <AIKpiCard label="Active Predictions" value={active.length} icon={<TrendingUp className="w-3.5 h-3.5" />} accent="violet" />
        <AIKpiCard label="Verified" value={verified.length} icon={<TrendingUp className="w-3.5 h-3.5" />} accent="green" />
        <AIKpiCard label="High Confidence" value={highConfidence.length} icon={<TrendingUp className="w-3.5 h-3.5" />} accent="blue" />
        <AIKpiCard label="Prediction Types" value={new Set((predictionsQuery.data || []).map((p) => p.predictionType)).size} icon={<TrendingUp className="w-3.5 h-3.5" />} accent="cyan" />
      </div>

      {/* Filter */}
      <div className="flex flex-wrap gap-1.5 mt-6">
        <button onClick={() => setFilter("all")} className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-colors ${filter === "all" ? "bg-violet-500/15 text-violet-400 border border-violet-500/20" : "border border-border text-muted-foreground hover:bg-accent"}`}>All Types</button>
        {AI_PREDICTION_TYPES.map((t) => (
          <button key={t.value} onClick={() => setFilter(t.value)} className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-colors capitalize ${filter === t.value ? "bg-violet-500/15 text-violet-400 border border-violet-500/20" : "border border-border text-muted-foreground hover:bg-accent"}`}>{t.label}</button>
        ))}
      </div>

      {/* Predictions */}
      <div className="space-y-2 mt-4">
        {predictions.map((p) => {
          const predType = AI_PREDICTION_TYPES.find((t) => t.value === p.predictionType);
          const Icon = PREDICTION_ICONS[p.predictionType] || TrendingUp;
          return (
            <SectionCard key={p.id}>
              <div className="flex items-start gap-3">
                <div className="grid place-items-center h-8 w-8 rounded-lg bg-violet-500/10 text-violet-400 shrink-0">
                  <Icon className="w-4 h-4" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h4 className="text-sm font-medium text-foreground">{p.predictedValue}</h4>
                    <AIStatusBadge status={p.status} />
                    {predType && <Badge variant="outline" className="text-[9px]">{predType.label}</Badge>}
                  </div>
                  {p.targetEntityName && <p className="text-xs text-muted-foreground mt-0.5">{p.targetEntityName}</p>}
                  <div className="flex items-center gap-4 mt-2">
                    <div className="flex-1 max-w-[200px]">
                      <span className="text-[10px] text-muted-foreground block mb-1">Confidence</span>
                      <ConfidenceBar score={p.confidenceScore} />
                    </div>
                    {p.confidenceIntervalLow !== undefined && p.confidenceIntervalHigh !== undefined && (
                      <div className="text-[10px] text-muted-foreground">
                        Range: {p.confidenceIntervalLow?.toFixed(2)} - {p.confidenceIntervalHigh?.toFixed(2)}
                      </div>
                    )}
                  </div>
                  {p.methodology && (
                    <div className="mt-2 text-[10px] text-muted-foreground bg-muted/20 rounded p-2">
                      <span className="font-medium">Methodology: </span>{p.methodology}
                    </div>
                  )}
                  {p.assumptionsJson && (
                    <div className="mt-1 text-[10px] text-muted-foreground">
                      <span className="font-medium">Assumptions: </span>
                      {typeof p.assumptionsJson === "string" ? p.assumptionsJson.slice(0, 200) : JSON.stringify(p.assumptionsJson).slice(0, 200)}
                    </div>
                  )}
                  <div className="flex items-center gap-3 mt-2 text-[10px] text-muted-foreground">
                    <span>Model: {p.modelVersion || "—"}</span>
                    {p.actualValue && <span className="text-green-500">Actual: {p.actualValue}</span>}
                  </div>
                </div>
              </div>
            </SectionCard>
          );
        })}
      </div>

      {predictions.length === 0 && (
        <EmptyState icon={TrendingUp} title="No predictions" description="AI predictions will appear here as models analyze your operational data" />
      )}
    </AILayout>
  );
}