import React, { useState } from "react";
import { FileText, Plus, Loader2, Briefcase, FolderKanban, ShieldCheck, CalendarDays, Users, Video, ClipboardList, DollarSign, FileCheck, Settings } from "lucide-react";
import PageHeader from "@/components/shared/PageHeader";
import SectionCard from "@/components/shared/SectionCard";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import EmptyState from "@/components/shared/EmptyState";
import { AIKpiCard, AILayout, AIStatusBadge } from "@/components/ai/AIShared";
import { useSummaries, useGenerateSummary } from "@/lib/ai/useAI";
import { AI_SUMMARY_TYPES } from "@/lib/ai/aiConfig";

const SUMMARY_ICONS = {
  executive: Briefcase, project: FolderKanban, safety: ShieldCheck, weekly: CalendarDays,
  customer_update: Users, meeting: Video, work_order: ClipboardList, financial: DollarSign,
  compliance: FileCheck, operations: Settings,
};

export default function Summaries() {
  const [filter, setFilter] = useState("all");
  const [showGen, setShowGen] = useState(false);
  const [genType, setGenType] = useState("executive");
  const [genContext, setGenContext] = useState("");
  const summariesQuery = useSummaries();
  const generateMutation = useGenerateSummary();

  const summaries = (summariesQuery.data || []).filter((s) => filter === "all" || s.summaryType === filter);

  const handleGenerate = async () => {
    await generateMutation.mutateAsync({
      summaryType: genType,
      context: genContext,
      userId: "current-user",
      userFullName: "Current User",
    });
    setShowGen(false);
    setGenContext("");
  };

  return (
    <AILayout>
      <PageHeader
        icon={FileText}
        title="AI Summaries"
        description="Generated reports with citations — executive, project, safety, and operational summaries"
        actions={<Button size="sm" onClick={() => setShowGen(!showGen)}><Plus className="w-3.5 h-3.5 mr-1" />Generate</Button>}
      />

      {/* Generate Panel */}
      {showGen && (
        <SectionCard title="Generate New Summary" className="mt-6">
          <div className="space-y-3">
            <div>
              <label className="text-xs text-muted-foreground mb-1.5 block">Summary Type</label>
              <div className="flex flex-wrap gap-1.5">
                {AI_SUMMARY_TYPES.map((t) => (
                  <button key={t.value} onClick={() => setGenType(t.value)} className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-colors ${genType === t.value ? "bg-violet-500/15 text-violet-400 border border-violet-500/20" : "border border-border text-muted-foreground hover:bg-accent"}`}>{t.label}</button>
                ))}
              </div>
            </div>
            <div>
              <label className="text-xs text-muted-foreground mb-1.5 block">Context / Data</label>
              <Textarea value={genContext} onChange={(e) => setGenContext(e.target.value)} placeholder="Paste data or describe what to summarize..." rows={4} className="text-xs" />
            </div>
            <Button onClick={handleGenerate} disabled={generateMutation.isPending}>
              {generateMutation.isPending ? <Loader2 className="w-3.5 h-3.5 mr-1 animate-spin" /> : "Generate Summary"}
            </Button>
          </div>
        </SectionCard>
      )}

      {/* Filter */}
      <div className="flex flex-wrap gap-1.5 mt-6">
        <button onClick={() => setFilter("all")} className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-colors ${filter === "all" ? "bg-violet-500/15 text-violet-400 border border-violet-500/20" : "border border-border text-muted-foreground hover:bg-accent"}`}>All</button>
        {AI_SUMMARY_TYPES.map((t) => (
          <button key={t.value} onClick={() => setFilter(t.value)} className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-colors ${filter === t.value ? "bg-violet-500/15 text-violet-400 border border-violet-500/20" : "border border-border text-muted-foreground hover:bg-accent"}`}>{t.label}</button>
        ))}
      </div>

      {/* Summaries */}
      <div className="space-y-2 mt-4">
        {summaries.map((s) => {
          const Icon = SUMMARY_ICONS[s.summaryType] || FileText;
          return (
            <SectionCard key={s.id}>
              <div className="flex items-start gap-3">
                <div className="grid place-items-center h-8 w-8 rounded-lg bg-violet-500/10 text-violet-400 shrink-0">
                  <Icon className="w-4 h-4" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h4 className="text-sm font-medium text-foreground">{s.title}</h4>
                    <Badge variant="outline" className="text-[9px]">{s.summaryType}</Badge>
                    <AIStatusBadge status={s.status} />
                  </div>
                  <p className="text-xs text-muted-foreground mt-1 line-clamp-2">{s.content?.slice(0, 200)}</p>
                  <div className="flex items-center gap-3 mt-2 text-[10px] text-muted-foreground">
                    <span>{s.modelUsed || "automatic"}</span>
                    {s.generatedByName && <span>· by {s.generatedByName}</span>}
                    {s.citationsJson && <Badge variant="outline" className="text-[9px]">Cited</Badge>}
                  </div>
                </div>
              </div>
            </SectionCard>
          );
        })}
      </div>

      {summaries.length === 0 && (
        <EmptyState icon={FileText} title="No summaries" description="Generate AI-powered summaries with citations for executive, project, and operational reporting" />
      )}
    </AILayout>
  );
}