import React, { useState } from "react";
import { FileCode, Plus, History, Check, Star, Copy } from "lucide-react";
import PageHeader from "@/components/shared/PageHeader";
import SectionCard from "@/components/shared/SectionCard";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import EmptyState from "@/components/shared/EmptyState";
import { AIKpiCard, AILayout, AIStatusBadge } from "@/components/ai/AIShared";
import { useAIPrompts, useSeedAIPrompts } from "@/lib/ai/useAI";
import { AI_PROMPT_TEMPLATES } from "@/lib/ai/aiConfig";

export default function PromptLibrary() {
  const promptsQuery = useAIPrompts();
  const seedPrompts = useSeedAIPrompts();
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [selectedPrompt, setSelectedPrompt] = useState(null);

  React.useEffect(() => {
    if (promptsQuery.data?.length === 0) seedPrompts.mutate();
  }, [promptsQuery.data]);

  const prompts = promptsQuery.data || [];
  const categories = ["all", ...new Set(prompts.map((p) => p.category))];
  const filtered = selectedCategory === "all" ? prompts : prompts.filter((p) => p.category === selectedCategory);

  return (
    <AILayout>
      <PageHeader
        icon={FileCode}
        title="Prompt Library"
        description="Centralized, version-controlled prompt templates — customizable per organization"
      />

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-6">
        <AIKpiCard label="Total Prompts" value={prompts.length} icon={<FileCode className="w-3.5 h-3.5" />} accent="violet" />
        <AIKpiCard label="System Prompts" value={prompts.filter((p) => p.isSystem).length} icon={<Star className="w-3.5 h-3.5" />} accent="blue" />
        <AIKpiCard label="Active" value={prompts.filter((p) => p.status === "active").length} icon={<Check className="w-3.5 h-3.5" />} accent="green" />
        <AIKpiCard label="Categories" value={categories.length - 1} icon={<Plus className="w-3.5 h-3.5" />} accent="cyan" />
      </div>

      {/* Category Filter */}
      <div className="flex flex-wrap gap-1.5 mt-6">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setSelectedCategory(cat)}
            className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-colors capitalize ${
              selectedCategory === cat
                ? "bg-violet-500/15 text-violet-400 border border-violet-500/20"
                : "border border-border text-muted-foreground hover:bg-accent"
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Prompt Grid */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3 mt-4">
        {filtered.map((p) => (
          <div
            key={p.id}
            onClick={() => setSelectedPrompt(p)}
            className="wt-surface p-4 cursor-pointer hover:border-violet-500/20 transition-colors"
          >
            <div className="flex items-start justify-between mb-2">
              <div className="min-w-0">
                <h4 className="text-sm font-medium text-foreground truncate">{p.name}</h4>
                <div className="flex items-center gap-1 mt-0.5">
                  <Badge variant="outline" className="text-[9px]">{p.category}</Badge>
                  {p.isSystem && <Badge variant="secondary" className="text-[9px]">System</Badge>}
                </div>
              </div>
              <AIStatusBadge status={p.status} />
            </div>
            <p className="text-xs text-muted-foreground line-clamp-2">{p.description}</p>
            <div className="flex items-center gap-3 mt-2 text-[10px] text-muted-foreground">
              <span>v{p.version}</span>
              <span>·</span>
              <span>{p.totalUses || 0} uses</span>
              {p.citationRequired && <Badge variant="outline" className="text-[9px]">Cites</Badge>}
              {p.approvalRequired && <Badge variant="outline" className="text-[9px]">Review</Badge>}
            </div>
          </div>
        ))}
      </div>

      {filtered.length === 0 && (
        <EmptyState icon={FileCode} title="No prompts" description="Prompt templates will appear here once seeded" />
      )}

      {/* Prompt Detail Modal */}
      {selectedPrompt && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" onClick={() => setSelectedPrompt(null)}>
          <div className="bg-background border border-border rounded-xl max-w-3xl w-full max-h-[80vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <div className="px-5 py-4 border-b border-border flex items-center justify-between">
              <div>
                <h3 className="text-sm font-semibold text-foreground">{selectedPrompt.name}</h3>
                <div className="flex items-center gap-1.5 mt-0.5">
                  <Badge variant="outline" className="text-[9px]">{selectedPrompt.category}</Badge>
                  <span className="text-[10px] text-muted-foreground">v{selectedPrompt.version}</span>
                  <AIStatusBadge status={selectedPrompt.status} />
                </div>
              </div>
              <Button variant="ghost" size="icon" onClick={() => setSelectedPrompt(null)}>✕</Button>
            </div>
            <div className="p-5 space-y-4">
              <div>
                <h4 className="text-xs font-medium text-muted-foreground mb-1.5">System Prompt</h4>
                <pre className="text-xs text-foreground bg-muted/30 rounded-lg p-3 whitespace-pre-wrap max-h-48 overflow-y-auto">{selectedPrompt.systemPrompt}</pre>
              </div>
              {selectedPrompt.userPromptTemplate && (
                <div>
                  <h4 className="text-xs font-medium text-muted-foreground mb-1.5">User Prompt Template</h4>
                  <pre className="text-xs text-foreground bg-muted/30 rounded-lg p-3 whitespace-pre-wrap max-h-32 overflow-y-auto">{selectedPrompt.userPromptTemplate}</pre>
                </div>
              )}
              <div className="grid grid-cols-3 gap-3 text-xs">
                <div>
                  <span className="text-muted-foreground">Model</span>
                  <div className="text-foreground mt-0.5">{selectedPrompt.defaultModelId || "automatic"}</div>
                </div>
                <div>
                  <span className="text-muted-foreground">Temperature</span>
                  <div className="text-foreground mt-0.5">{selectedPrompt.temperature}</div>
                </div>
                <div>
                  <span className="text-muted-foreground">Max Tokens</span>
                  <div className="text-foreground mt-0.5">{selectedPrompt.maxTokens}</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </AILayout>
  );
}