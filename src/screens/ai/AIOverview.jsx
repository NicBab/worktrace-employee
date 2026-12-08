import React from "react";
import { Link } from "react-router-dom";
import { Sparkles, MessageSquare, Cpu, BookOpen, Search, Lightbulb, TrendingUp, ShieldCheck, Activity, DollarSign, Brain, Eye, Zap, Network } from "lucide-react";
import PageHeader from "@/components/shared/PageHeader";
import { AIKpiCard, AILayout } from "@/components/ai/AIShared";
import { useAIUsageSummary, useRecommendations, useGovernanceRecords, useAIConfig, useSeedAIPrompts, useSeedAIModels, useSeedAIPermissions } from "@/lib/ai/useAI";
import { AI_NAV_ITEMS, AI_ASSISTANT_TYPES } from "@/lib/ai/aiConfig";
import { useAuth } from "@/lib/AuthContext";

export default function AIOverview() {
  const { user } = useAuth();
  const usageQuery = useAIUsageSummary();
  const recsQuery = useRecommendations();
  const governanceQuery = useGovernanceRecords();
  const configQuery = useAIConfig();
  const seedPrompts = useSeedAIPrompts();
  const seedModels = useSeedAIModels();
  const seedPerms = useSeedAIPermissions();

  React.useEffect(() => {
    seedPrompts.mutate();
    seedModels.mutate();
    seedPerms.mutate();
  }, []);

  const usage = usageQuery.data || { totalCost: 0, totalTokens: 0, totalRequests: 0 };
  const pendingRecs = (recsQuery.data || []).filter((r) => r.status === "pending").length;
  const governanceCount = (governanceQuery.data || []).length;
  const aiEnabled = configQuery.data?.aiEnabled !== false;

  return (
    <AILayout>
      <PageHeader
        icon={Sparkles}
        title="AI Platform"
        description="Intelligent operations layer — AI assists every user, workflow, and decision"
      />

      {/* Architecture Diagram */}
      <div className="mt-6 wt-surface p-5">
        <div className="flex items-center gap-2 mb-4">
          <Network className="w-4 h-4 text-violet-400" />
          <h3 className="text-sm font-medium text-foreground">AI Orchestration Pipeline</h3>
        </div>
        <div className="flex flex-wrap items-center gap-2 text-xs">
          {["Users", "AI Copilot", "Orchestrator", "Prompt Manager", "Knowledge Retrieval", "Workflow Context", "Model Router", "LLM", "Validation", "Human Approval", "Audit", "Platform"].map((step, i, arr) => (
            <React.Fragment key={step}>
              <div className="px-3 py-1.5 rounded-lg bg-violet-500/10 text-violet-400 border border-violet-500/20 font-medium">
                {step}
              </div>
              {i < arr.length - 1 && <span className="text-muted-foreground">→</span>}
            </React.Fragment>
          ))}
        </div>
        <p className="text-xs text-muted-foreground mt-3">
          Every AI request flows through a centralized orchestrator that assembles context, filters by permissions,
          selects the appropriate prompt and model, validates responses, and logs everything for governance and audit.
        </p>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-6">
        <AIKpiCard label="Monthly Cost" value={`$${usage.totalCost?.toFixed(2) || "0.00"}`} icon={<DollarSign className="w-3.5 h-3.5" />} accent="green" />
        <AIKpiCard label="Total Requests" value={usage.totalRequests || 0} icon={<Zap className="w-3.5 h-3.5" />} accent="violet" />
        <AIKpiCard label="Pending Recommendations" value={pendingRecs} icon={<Lightbulb className="w-3.5 h-3.5" />} accent="amber" />
        <AIKpiCard label="Governance Records" value={governanceCount} icon={<ShieldCheck className="w-3.5 h-3.5" />} accent="blue" />
      </div>

      {/* AI Status & Assistants */}
      <div className="grid lg:grid-cols-3 gap-4 mt-6">
        <div className="wt-surface p-4 lg:col-span-1">
          <h3 className="text-sm font-medium text-foreground mb-3">Platform Status</h3>
          <div className="space-y-2.5 text-xs">
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">AI Enabled</span>
              <span className={aiEnabled ? "text-green-500" : "text-red-500"}>{aiEnabled ? "Active" : "Disabled"}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Default Provider</span>
              <span className="text-foreground">{configQuery.data?.defaultProviderName || "Platform Default"}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Copilot</span>
              <span className={configQuery.data?.copilotEnabled !== false ? "text-green-500" : "text-muted-foreground"}>{configQuery.data?.copilotEnabled !== false ? "Enabled" : "Disabled"}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">RAG / Knowledge</span>
              <span className={configQuery.data?.ragEnabled !== false ? "text-green-500" : "text-muted-foreground"}>{configQuery.data?.ragEnabled !== false ? "Active" : "Disabled"}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Human Review</span>
              <span className={configQuery.data?.humanReviewRequired !== false ? "text-green-500" : "text-muted-foreground"}>{configQuery.data?.humanReviewRequired !== false ? "Required" : "Optional"}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Semantic Search</span>
              <span className={configQuery.data?.semanticSearchEnabled !== false ? "text-green-500" : "text-muted-foreground"}>{configQuery.data?.semanticSearchEnabled !== false ? "Active" : "Disabled"}</span>
            </div>
          </div>
        </div>

        <div className="wt-surface p-4 lg:col-span-2">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-medium text-foreground">AI Assistants</h3>
            <span className="text-xs text-muted-foreground">{AI_ASSISTANT_TYPES.length} available</span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {AI_ASSISTANT_TYPES.map((a) => (
              <div key={a.value} className="p-2.5 rounded-lg border border-border bg-muted/20 hover:border-violet-500/20 transition-colors">
                <div className="flex items-center gap-1.5 mb-1">
                  <Brain className="w-3 h-3 text-violet-400" />
                  <span className="text-xs font-medium text-foreground">{a.label}</span>
                </div>
                <p className="text-[10px] text-muted-foreground line-clamp-2">{a.description}</p>
                {a.humanReviewRequired && (
                  <div className="mt-1 inline-flex items-center gap-0.5 text-[9px] text-amber-500">
                    <ShieldCheck className="w-2.5 h-2.5" /> Review required
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Navigation Grid */}
      <div className="mt-6">
        <h3 className="text-sm font-medium text-foreground mb-3">Platform Modules</h3>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2">
          {AI_NAV_ITEMS.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              className="wt-surface p-3 hover:border-violet-500/20 transition-colors group"
            >
              <div className="flex items-center gap-2">
                <div className="grid place-items-center h-7 w-7 rounded-lg bg-violet-500/10 text-violet-400 group-hover:bg-violet-500/20 transition-colors">
                  {item.icon === "Sparkles" && <Sparkles className="w-3.5 h-3.5" />}
                  {item.icon === "MessageSquare" && <MessageSquare className="w-3.5 h-3.5" />}
                  {item.icon === "Cpu" && <Cpu className="w-3.5 h-3.5" />}
                  {item.icon === "BookOpen" && <BookOpen className="w-3.5 h-3.5" />}
                  {item.icon === "Search" && <Search className="w-3.5 h-3.5" />}
                  {item.icon === "FileCode" && <Search className="w-3.5 h-3.5" />}
                  {item.icon === "Lightbulb" && <Lightbulb className="w-3.5 h-3.5" />}
                  {item.icon === "TrendingUp" && <TrendingUp className="w-3.5 h-3.5" />}
                  {item.icon === "FileText" && <Search className="w-3.5 h-3.5" />}
                  {item.icon === "ShieldCheck" && <ShieldCheck className="w-3.5 h-3.5" />}
                  {item.icon === "Activity" && <Activity className="w-3.5 h-3.5" />}
                  {item.icon === "DollarSign" && <DollarSign className="w-3.5 h-3.5" />}
                  {item.icon === "ClipboardCheck" && <Eye className="w-3.5 h-3.5" />}
                  {item.icon === "CheckSquare" && <Search className="w-3.5 h-3.5" />}
                  {item.icon === "Lock" && <Search className="w-3.5 h-3.5" />}
                  {item.icon === "Settings" && <Search className="w-3.5 h-3.5" />}
                </div>
                <span className="text-xs font-medium text-foreground">{item.label}</span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </AILayout>
  );
}