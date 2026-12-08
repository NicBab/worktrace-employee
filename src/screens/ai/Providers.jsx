import React, { useState } from "react";
import { Cpu, Plus, Check, X, Zap, Eye, Brain, Globe, Server } from "lucide-react";
import PageHeader from "@/components/shared/PageHeader";
import SectionCard from "@/components/shared/SectionCard";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { AIKpiCard, AILayout, AIStatusBadge } from "@/components/ai/AIShared";
import { useAIProviders, useAIModels, useSeedAIModels } from "@/lib/ai/useAI";
import { AI_PROVIDER_CATALOG, AI_MODEL_CATALOG } from "@/lib/ai/aiConfig";

export default function AIProviders() {
  const providersQuery = useAIProviders();
  const modelsQuery = useAIModels();
  const seedModels = useSeedAIModels();
  const [showModelList, setShowModelList] = useState(false);

  React.useEffect(() => {
    if (modelsQuery.data?.length === 0) seedModels.mutate();
  }, []);

  const providers = providersQuery.data || [];
  const models = modelsQuery.data || [];

  return (
    <AILayout>
      <PageHeader
        icon={Cpu}
        title="Providers & Models"
        description="Configure AI providers and manage available models"
      />

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-6">
        <AIKpiCard label="Active Providers" value={providers.filter((p) => p.status === "active").length} icon={<Server className="w-3.5 h-3.5" />} accent="violet" />
        <AIKpiCard label="Available Models" value={models.length} icon={<Brain className="w-3.5 h-3.5" />} accent="blue" />
        <AIKpiCard label="Vision Capable" value={models.filter((m) => m.supportsVision).length} icon={<Eye className="w-3.5 h-3.5" />} accent="cyan" />
        <AIKpiCard label="Web Search" value={models.filter((m) => m.supportsWebSearch).length} icon={<Globe className="w-3.5 h-3.5" />} accent="green" />
      </div>

      {/* Provider Catalog */}
      <div className="mt-6">
        <h3 className="text-sm font-medium text-foreground mb-3">Supported Providers</h3>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {AI_PROVIDER_CATALOG.map((p) => {
            const configured = providers.find((x) => x.providerName === p.value);
            return (
              <div key={p.value} className="wt-surface p-4">
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <h4 className="text-sm font-medium text-foreground">{p.label}</h4>
                    {p.isDefault && <Badge variant="secondary" className="text-[9px] mt-0.5">Default</Badge>}
                  </div>
                  {configured ? (
                    <AIStatusBadge status={configured.status} />
                  ) : (
                    <span className="text-[10px] text-muted-foreground">Not configured</span>
                  )}
                </div>
                <p className="text-xs text-muted-foreground mb-3">{p.description}</p>
                <div className="flex flex-wrap gap-1">
                  {p.supportsVision && <Badge variant="outline" className="text-[9px]"><Eye className="w-2.5 h-2.5 mr-0.5" />Vision</Badge>}
                  {p.supportsFunctionCalling && <Badge variant="outline" className="text-[9px]"><Zap className="w-2.5 h-2.5 mr-0.5" />Functions</Badge>}
                  {p.supportsStreaming && <Badge variant="outline" className="text-[9px]">Streaming</Badge>}
                  {p.supportsWebSearch && <Badge variant="outline" className="text-[9px]"><Globe className="w-2.5 h-2.5 mr-0.5" />Web</Badge>}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Model Catalog */}
      <div className="mt-6">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-medium text-foreground">Model Catalog</h3>
          <Button variant="outline" size="sm" onClick={() => setShowModelList(!showModelList)}>
            {showModelList ? "Hide" : "Show"} all {AI_MODEL_CATALOG.length} models
          </Button>
        </div>
        {showModelList && (
          <SectionCard>
            <div className="space-y-1.5">
              {models.map((m) => (
                <div key={m.id} className="flex items-center gap-3 px-3 py-2 rounded-lg border border-border bg-muted/20 hover:bg-accent transition-colors">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium text-foreground">{m.displayName}</span>
                      {m.isRecommended && <Badge variant="secondary" className="text-[9px]">Recommended</Badge>}
                      <Badge variant="outline" className="text-[9px] capitalize">{m.qualityTier}</Badge>
                    </div>
                    <div className="text-[10px] text-muted-foreground mt-0.5">
                      {m.providerType} · {m.contextWindow.toLocaleString()} ctx · {m.maxOutputTokens.toLocaleString()} out
                    </div>
                  </div>
                  <div className="flex items-center gap-2 text-[10px]">
                    {m.supportsVision && <Eye className="w-3 h-3 text-cyan-400" />}
                    {m.supportsWebSearch && <Globe className="w-3 h-3 text-green-400" />}
                    {m.supportsFunctionCalling && <Zap className="w-3 h-3 text-amber-400" />}
                  </div>
                  <div className="text-right text-xs text-muted-foreground tabular-nums">
                    ${m.costPer1kInputTokens.toFixed(4)}/1k in
                  </div>
                </div>
              ))}
            </div>
          </SectionCard>
        )}
      </div>
    </AILayout>
  );
}