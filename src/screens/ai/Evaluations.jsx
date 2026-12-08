import React from "react";
import { ClipboardCheck, Play, CheckCircle, XCircle, Clock, AlertTriangle, Brain } from "lucide-react";
import PageHeader from "@/components/shared/PageHeader";
import SectionCard from "@/components/shared/SectionCard";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import EmptyState from "@/components/shared/EmptyState";
import { AIKpiCard, AILayout, AIStatusBadge } from "@/components/ai/AIShared";
import { useEvaluations } from "@/lib/ai/useAI";

export default function Evaluations() {
  const evalsQuery = useEvaluations();
  const evaluations = evalsQuery.data || [];

  const total = evaluations.length;
  const completed = evaluations.filter((e) => e.status === "completed");
  const passed = completed.reduce((s, e) => s + (e.passedTests || 0), 0);
  const failed = completed.reduce((s, e) => s + (e.failedTests || 0), 0);

  return (
    <AILayout>
      <PageHeader
        icon={ClipboardCheck}
        title="AI Evaluation Platform"
        description="Test prompts against test cases — measure accuracy, hallucination rate, and citation quality"
      />

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-6">
        <AIKpiCard label="Total Evaluations" value={total} icon={<ClipboardCheck className="w-3.5 h-3.5" />} accent="violet" />
        <AIKpiCard label="Completed" value={completed.length} icon={<CheckCircle className="w-3.5 h-3.5" />} accent="green" />
        <AIKpiCard label="Tests Passed" value={passed} icon={<CheckCircle className="w-3.5 h-3.5" />} accent="blue" />
        <AIKpiCard label="Tests Failed" value={failed} icon={<XCircle className="w-3.5 h-3.5" />} accent="red" />
      </div>

      {/* Evaluation Types Info */}
      <div className="mt-6">
        <SectionCard title="What Gets Evaluated">
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {[
              { label: "Permission Filtering", desc: "AI never retrieves unauthorized data", icon: ShieldIcon },
              { label: "Prompt Assembly", desc: "Context is correctly assembled per user role", icon: BrainIcon },
              { label: "RAG Accuracy", desc: "Retrieved context is relevant and correct", icon: SearchIcon },
              { label: "Citation Accuracy", desc: "Sources cited actually support the response", icon: QuoteIcon },
              { label: "Hallucination Detection", desc: "AI doesn't fabricate company procedures", icon: AlertIcon },
              { label: "Latency & Cost", desc: "Response time and token usage within limits", icon: ClockIcon },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.label} className="p-3 rounded-lg border border-border bg-muted/20">
                  <Icon className="w-4 h-4 text-violet-400 mb-1.5" />
                  <h4 className="text-xs font-medium text-foreground">{item.label}</h4>
                  <p className="text-[10px] text-muted-foreground mt-0.5">{item.desc}</p>
                </div>
              );
            })}
          </div>
        </SectionCard>
      </div>

      {/* Evaluations */}
      <div className="mt-6">
        <h3 className="text-sm font-medium text-foreground mb-3">Evaluation Runs</h3>
        <div className="space-y-2">
          {evaluations.map((e) => (
            <SectionCard key={e.id}>
              <div className="flex items-start gap-3">
                <div className="grid place-items-center h-8 w-8 rounded-lg bg-violet-500/10 text-violet-400 shrink-0">
                  <ClipboardCheck className="w-4 h-4" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h4 className="text-sm font-medium text-foreground">{e.name}</h4>
                    <AIStatusBadge status={e.status} />
                    {e.hallucinationDetected && <Badge variant="outline" className="text-[9px] text-red-500">Hallucination</Badge>}
                    {e.permissionFilteringPassed && <Badge variant="outline" className="text-[9px] text-green-500">Perms OK</Badge>}
                  </div>
                  <div className="flex items-center gap-4 mt-1 text-[10px] text-muted-foreground">
                    <span>{e.totalTests || 0} tests</span>
                    <span className="text-green-500">{e.passedTests || 0} passed</span>
                    <span className="text-red-500">{e.failedTests || 0} failed</span>
                    {e.avgLatencyMs > 0 && <span>avg {(e.avgLatencyMs / 1000).toFixed(1)}s</span>}
                    {e.avgAccuracyScore > 0 && <span>accuracy: {(e.avgAccuracyScore * 100).toFixed(0)}%</span>}
                  </div>
                </div>
                {e.status === "pending" && (
                  <Button size="sm" variant="outline"><Play className="w-3.5 h-3.5 mr-1" />Run</Button>
                )}
              </div>
            </SectionCard>
          ))}
        </div>
      </div>

      {evaluations.length === 0 && (
        <EmptyState icon={ClipboardCheck} title="No evaluations" description="Create evaluation runs to test prompt accuracy, RAG quality, and permission filtering" />
      )}
    </AILayout>
  );
}

// Inline icon components to avoid import clutter
function ShieldIcon() { return <ClipboardCheck className="w-4 h-4 text-violet-400 mb-1.5" />; }
function BrainIcon() { return <Brain className="w-4 h-4 text-violet-400 mb-1.5" />; }
function SearchIcon() { return <ClipboardCheck className="w-4 h-4 text-violet-400 mb-1.5" />; }
function QuoteIcon() { return <ClipboardCheck className="w-4 h-4 text-violet-400 mb-1.5" />; }
function AlertIcon() { return <AlertTriangle className="w-4 h-4 text-violet-400 mb-1.5" />; }
function ClockIcon() { return <Clock className="w-4 h-4 text-violet-400 mb-1.5" />; }