import React, { useState } from "react";
import { Search, Loader2, FileText, Quote, Brain, Filter } from "lucide-react";
import PageHeader from "@/components/shared/PageHeader";
import SectionCard from "@/components/shared/SectionCard";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { AIKpiCard, AILayout } from "@/components/ai/AIShared";
import { useAISearch } from "@/lib/ai/useAI";

export default function SemanticSearch() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState(null);
  const [latency, setLatency] = useState(null);
  const searchMutation = useAISearch();

  const handleSearch = async () => {
    if (!query.trim()) return;
    setResults(null);
    const res = await searchMutation.mutateAsync({ query: query.trim(), userId: "current" });
    setResults(res.results);
    setLatency(res.latencyMs);
  };

  return (
    <AILayout>
      <PageHeader
        icon={Search}
        title="Semantic Search"
        description="Natural language search across documents, work orders, notes, DLRs, JSAs, inventory, and knowledge"
      />

      {/* Search Bar */}
      <div className="mt-6">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSearch()}
            placeholder='Try: "pump station safety procedures", "invoices over $50,000", "hydraulic failure reports"...'
            className="pl-10 pr-24 h-11"
          />
          <Button
            onClick={handleSearch}
            disabled={!query.trim() || searchMutation.isPending}
            className="absolute right-1.5 top-1/2 -translate-y-1/2 h-8"
            size="sm"
          >
            {searchMutation.isPending ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : "Search"}
          </Button>
        </div>
        <div className="flex items-center gap-2 mt-2 text-[10px] text-muted-foreground">
          <Filter className="w-3 h-3" />
          Permission-filtered · Cites sources · Searches across all entity types
        </div>
      </div>

      {/* Example Queries */}
      {!results && !searchMutation.isPending && (
        <div className="mt-6">
          <h3 className="text-sm font-medium text-foreground mb-3">Try these searches</h3>
          <div className="grid sm:grid-cols-2 gap-2">
            {[
              "Pump station safety procedures",
              "John's calibration reports",
              "Hydraulic failures last quarter",
              "Invoices over $50,000",
              "Open safety incidents at customer sites",
              "Past JSAs for electrical work",
            ].map((q) => (
              <button
                key={q}
                onClick={() => setQuery(q)}
                className="text-left text-xs px-3 py-2 rounded-lg border border-border bg-muted/20 hover:bg-accent hover:border-violet-500/20 transition-colors text-muted-foreground hover:text-foreground"
              >
                <Search className="w-3 h-3 inline mr-1.5 text-violet-400" />
                {q}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Results */}
      {(results || searchMutation.isPending) && (
        <div className="mt-6">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-medium text-foreground">Results</h3>
            {latency && <span className="text-[10px] text-muted-foreground">{(latency / 1000).toFixed(2)}s</span>}
          </div>
          <SectionCard>
            {searchMutation.isPending ? (
              <div className="flex items-center justify-center py-8 gap-2">
                <Loader2 className="w-5 h-5 animate-spin text-violet-400" />
                <span className="text-sm text-muted-foreground">Searching across all data sources...</span>
              </div>
            ) : (
              <div className="prose prose-sm dark:prose-invert max-w-none">
                <div className="whitespace-pre-wrap text-sm text-foreground">{results}</div>
              </div>
            )}
          </SectionCard>
        </div>
      )}

      {/* Search Capabilities Info */}
      <div className="grid sm:grid-cols-3 gap-3 mt-6">
        <div className="wt-surface p-4">
          <Brain className="w-4 h-4 text-violet-400 mb-2" />
          <h4 className="text-xs font-medium text-foreground">Semantic Retrieval</h4>
          <p className="text-[10px] text-muted-foreground mt-1">Not keyword search — understands meaning and context</p>
        </div>
        <div className="wt-surface p-4">
          <Quote className="w-4 h-4 text-violet-400 mb-2" />
          <h4 className="text-xs font-medium text-foreground">Always Cites Sources</h4>
          <p className="text-[10px] text-muted-foreground mt-1">Every result references the source document or record</p>
        </div>
        <div className="wt-surface p-4">
          <Filter className="w-4 h-4 text-violet-400 mb-2" />
          <h4 className="text-xs font-medium text-foreground">Permission-Aware</h4>
          <p className="text-[10px] text-muted-foreground mt-1">Never retrieves data the user can't access</p>
        </div>
      </div>
    </AILayout>
  );
}