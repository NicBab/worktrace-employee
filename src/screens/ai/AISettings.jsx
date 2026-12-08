import React, { useState } from "react";
import { Settings, Sparkles, Mic, ScanEye, FileSearch, Search, Brain, TrendingUp, Video, DollarSign, ShieldCheck, MessageSquare, Eye, Save } from "lucide-react";
import PageHeader from "@/components/shared/PageHeader";
import SectionCard from "@/components/shared/SectionCard";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { useToast } from "@/components/ui/use-toast";
import { AILayout } from "@/components/ai/AIShared";
import { useAIConfig, useUpdateAIConfig } from "@/lib/ai/useAI";

function ToggleRow({ icon: Icon, label, description, checked, onChange }) {
  return (
    <div className="flex items-center gap-3 py-2.5 border-b border-border last:border-0">
      <div className="grid place-items-center h-8 w-8 rounded-lg bg-violet-500/10 text-violet-400 shrink-0">
        <Icon className="w-4 h-4" />
      </div>
      <div className="flex-1 min-w-0">
        <Label className="text-sm text-foreground cursor-pointer">{label}</Label>
        <p className="text-[10px] text-muted-foreground">{description}</p>
      </div>
      <Switch checked={checked} onCheckedChange={onChange} />
    </div>
  );
}

export default function AISettings() {
  const configQuery = useAIConfig();
  const updateMutation = useUpdateAIConfig();
  const { toast } = useToast();
  const [local, setLocal] = useState(null);

  const config = local || configQuery.data || {};

  const update = (key, value) => {
    const newConfig = { ...config, [key]: value };
    setLocal(newConfig);
  };

  const save = () => {
    updateMutation.mutate(config, {
      onSuccess: () => {
        toast({ title: "AI settings saved" });
        setLocal(null);
      },
    });
  };

  return (
    <AILayout>
      <PageHeader
        icon={Settings}
        title="AI Settings"
        description="Configure AI platform capabilities, defaults, and guardrails"
        actions={
          <Button size="sm" onClick={save} disabled={updateMutation.isPending || !local}>
            <Save className="w-3.5 h-3.5 mr-1" />Save Changes
          </Button>
        }
      />

      <div className="grid lg:grid-cols-2 gap-4 mt-6">
        {/* Core AI */}
        <SectionCard title="Core AI">
          <ToggleRow icon={Sparkles} label="AI Enabled" description="Master switch for all AI capabilities" checked={config.aiEnabled !== false} onChange={(v) => update("aiEnabled", v)} />
          <ToggleRow icon={MessageSquare} label="AI Copilot" description="Persistent assistant available throughout the app" checked={config.copilotEnabled !== false} onChange={(v) => update("copilotEnabled", v)} />
          <ToggleRow icon={Search} label="Semantic Search" description="Natural language search across all platform data" checked={config.semanticSearchEnabled !== false} onChange={(v) => update("semanticSearchEnabled", v)} />
          <ToggleRow icon={Brain} label="RAG / Knowledge Retrieval" description="Ground responses in approved company knowledge" checked={config.ragEnabled !== false} onChange={(v) => update("ragEnabled", v)} />
          <ToggleRow icon={Brain} label="Knowledge Graph" description="Link entities for contextual retrieval" checked={config.knowledgeGraphEnabled !== false} onChange={(v) => update("knowledgeGraphEnabled", v)} />
        </SectionCard>

        {/* Assistants */}
        <SectionCard title="AI Assistants">
          <ToggleRow icon={TrendingUp} label="Recommendation Engine" description="Proactive recommendations with confidence and evidence" checked={config.recommendationEngineEnabled !== false} onChange={(v) => update("recommendationEngineEnabled", v)} />
          <ToggleRow icon={TrendingUp} label="Predictive Models" description="Forecast completion, demand, failures, and churn" checked={config.predictiveModelsEnabled !== false} onChange={(v) => update("predictiveModelsEnabled", v)} />
          <ToggleRow icon={Mic} label="Voice Platform" description="Voice dictation and voice commands" checked={config.voiceEnabled !== false} onChange={(v) => update("voiceEnabled", v)} />
          <ToggleRow icon={ScanEye} label="Image Analysis" description="Analyze equipment, damage, and inspection photos" checked={config.imageAnalysisEnabled !== false} onChange={(v) => update("imageAnalysisEnabled", v)} />
          <ToggleRow icon={FileSearch} label="Document Understanding" description="Extract metadata, classify, and index documents" checked={config.documentUnderstandingEnabled !== false} onChange={(v) => update("documentUnderstandingEnabled", v)} />
          <ToggleRow icon={Video} label="Meeting Assistant" description="Summarize meetings and extract action items" checked={config.meetingAssistantEnabled !== false} onChange={(v) => update("meetingAssistantEnabled", v)} />
        </SectionCard>

        {/* Governance */}
        <SectionCard title="Governance & Safety">
          <ToggleRow icon={ShieldCheck} label="Human Review Required" description="Require approval before AI actions take effect" checked={config.humanReviewRequired !== false} onChange={(v) => update("humanReviewRequired", v)} />
          <ToggleRow icon={ShieldCheck} label="Governance Logging" description="Log every AI interaction for audit" checked={config.governanceEnabled !== false} onChange={(v) => update("governanceEnabled", v)} />
          <ToggleRow icon={MessageSquare} label="Feedback System" description="Allow users to rate AI responses" checked={config.feedbackEnabled !== false} onChange={(v) => update("feedbackEnabled", v)} />
          <ToggleRow icon={Eye} label="Display Confidence Scores" description="Show confidence on all AI outputs" checked={config.confidenceDisplayEnabled !== false} onChange={(v) => update("confidenceDisplayEnabled", v)} />
          <ToggleRow icon={FileSearch} label="Citation Required" description="AI must cite sources for factual claims" checked={config.citationRequired !== false} onChange={(v) => update("citationRequired", v)} />
          <ToggleRow icon={DollarSign} label="Cost Controls" description="Enforce budget limits and cost tracking" checked={config.costControlEnabled !== false} onChange={(v) => update("costControlEnabled", v)} />
        </SectionCard>

        {/* Defaults */}
        <SectionCard title="Model Defaults">
          <div className="space-y-3 py-2">
            <div>
              <Label className="text-xs text-muted-foreground">Default Temperature</Label>
              <div className="flex items-center gap-2 mt-1">
                <input type="range" min="0" max="1" step="0.1" value={config.defaultTemperature ?? 0.3} onChange={(e) => update("defaultTemperature", parseFloat(e.target.value))} className="flex-1" />
                <span className="text-xs text-foreground tabular-nums w-8">{config.defaultTemperature ?? 0.3}</span>
              </div>
              <p className="text-[10px] text-muted-foreground mt-0.5">Lower = more deterministic, higher = more creative</p>
            </div>
            <div>
              <Label className="text-xs text-muted-foreground">Max Output Tokens</Label>
              <div className="flex items-center gap-2 mt-1">
                <input type="range" min="1024" max="16384" step="1024" value={config.defaultMaxTokens ?? 4096} onChange={(e) => update("defaultMaxTokens", parseInt(e.target.value))} className="flex-1" />
                <span className="text-xs text-foreground tabular-nums w-16">{config.defaultMaxTokens ?? 4096}</span>
              </div>
              <p className="text-[10px] text-muted-foreground mt-0.5">Maximum length of AI responses</p>
            </div>
            <div>
              <Label className="text-xs text-muted-foreground">Max Context Chunks (RAG)</Label>
              <div className="flex items-center gap-2 mt-1">
                <input type="range" min="1" max="20" step="1" value={config.maxContextChunks ?? 5} onChange={(e) => update("maxContextChunks", parseInt(e.target.value))} className="flex-1" />
                <span className="text-xs text-foreground tabular-nums w-8">{config.maxContextChunks ?? 5}</span>
              </div>
              <p className="text-[10px] text-muted-foreground mt-0.5">Number of knowledge chunks to retrieve per query</p>
            </div>
          </div>
        </SectionCard>
      </div>
    </AILayout>
  );
}