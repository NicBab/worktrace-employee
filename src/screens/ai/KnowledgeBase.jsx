import React, { useState } from "react";
import { BookOpen, Plus, FileText, Search, Database, Network, FileSearch } from "lucide-react";
import PageHeader from "@/components/shared/PageHeader";
import SectionCard from "@/components/shared/SectionCard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import EmptyState from "@/components/shared/EmptyState";
import { AIKpiCard, AILayout } from "@/components/ai/AIShared";
import { useKnowledgeChunks, useKnowledgeArticles, useContextSources } from "@/lib/ai/useAI";

export default function KnowledgeBase() {
  const chunksQuery = useKnowledgeChunks();
  const articlesQuery = useKnowledgeArticles();
  const sourcesQuery = useContextSources();
  const [search, setSearch] = useState("");

  const chunks = (chunksQuery.data || []).filter((c) =>
    !search || c.sourceName?.toLowerCase().includes(search.toLowerCase()) || c.chunkText?.toLowerCase().includes(search.toLowerCase())
  );
  const articles = articlesQuery.data || [];
  const sources = sourcesQuery.data || [];

  return (
    <AILayout>
      <PageHeader
        icon={BookOpen}
        title="Knowledge Base"
        description="RAG knowledge chunks, articles, and enterprise knowledge graph"
      />

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-6">
        <AIKpiCard label="Indexed Chunks" value={chunks.length} icon={<Database className="w-3.5 h-3.5" />} accent="violet" />
        <AIKpiCard label="Knowledge Articles" value={articles.length} icon={<FileText className="w-3.5 h-3.5" />} accent="blue" />
        <AIKpiCard label="Graph Edges" value={sources.length} icon={<Network className="w-3.5 h-3.5" />} accent="cyan" />
        <AIKpiCard label="Source Types" value={new Set(chunks.map((c) => c.sourceType)).size} icon={<FileSearch className="w-3.5 h-3.5" />} accent="green" />
      </div>

      {/* Knowledge Graph Visualization */}
      <div className="mt-6">
        <SectionCard title="Enterprise Knowledge Graph" description="Relationships between entities for contextual AI retrieval">
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2 text-xs">
            {["Customers", "Projects", "Work Orders", "Assets", "Employees", "Documents", "Invoices", "Inventory", "Equipment", "Incidents", "Procedures", "SOPs", "Safety", "Training", "Permits"].map((node) => (
              <div key={node} className="px-3 py-2 rounded-lg border border-violet-500/15 bg-violet-500/5 text-violet-400 text-center font-medium">
                {node}
              </div>
            ))}
          </div>
          <p className="text-xs text-muted-foreground mt-3">
            The knowledge graph links entities across the platform, enabling AI to retrieve contextual relationships
            (e.g., "all JSAs for pump station work at this customer's sites").
          </p>
        </SectionCard>
      </div>

      {/* Articles */}
      <div className="mt-6">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-medium text-foreground">Knowledge Articles</h3>
          <Button size="sm" variant="outline"><Plus className="w-3.5 h-3.5 mr-1" />New Article</Button>
        </div>
        {articles.length === 0 ? (
          <EmptyState icon={FileText} title="No articles yet" description="Create SOPs, policies, and reference articles for AI to use in RAG retrieval" />
        ) : (
          <div className="space-y-2">
            {articles.map((a) => (
              <div key={a.id} className="wt-surface p-3 flex items-center gap-3">
                <FileText className="w-4 h-4 text-violet-400 shrink-0" />
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-medium text-foreground truncate">{a.title}</div>
                  <div className="text-xs text-muted-foreground">{a.articleType} · v{a.version}</div>
                </div>
                <Badge variant="outline" className="text-[9px] capitalize">{a.status}</Badge>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Indexed Chunks */}
      <div className="mt-6">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-medium text-foreground">Indexed Knowledge Chunks (RAG)</h3>
          <Input
            placeholder="Search chunks..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="max-w-xs h-8 text-xs"
          />
        </div>
        {chunks.length === 0 ? (
          <EmptyState icon={Database} title="No indexed chunks" description="Documents, SOPs, and records will appear here once indexed for RAG retrieval" />
        ) : (
          <div className="space-y-2">
            {chunks.slice(0, 20).map((c) => (
              <div key={c.id} className="wt-surface p-3">
                <div className="flex items-center gap-2 mb-1">
                  <Badge variant="outline" className="text-[9px]">{c.sourceType}</Badge>
                  <span className="text-sm font-medium text-foreground truncate flex-1">{c.sourceName}</span>
                  <span className="text-[10px] text-muted-foreground">{c.tokenCount} tokens</span>
                </div>
                <p className="text-xs text-muted-foreground line-clamp-2">{c.chunkText}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </AILayout>
  );
}