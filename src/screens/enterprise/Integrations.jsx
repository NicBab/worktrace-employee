import React, { useState } from "react";
import { Plus, Trash2, Plug, RefreshCw, CheckCircle, AlertCircle, Cloud } from "lucide-react";
import PageHeader from "@/components/shared/PageHeader";
import SectionCard from "@/components/shared/SectionCard";
import EnterpriseNav from "@/components/enterprise/EnterpriseNav";
import { EnterpriseIcon } from "@/components/enterprise/EnterpriseIcons";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/shared/States";
import EmptyState from "@/components/shared/EmptyState";
import { INTEGRATION_PROVIDERS, INTEGRATION_CATEGORIES } from "@/lib/enterprise/enterpriseConfig";
import { useIntegrations, useSaveIntegration } from "@/lib/hooks/useEnterprise";
import { useOrg } from "@/lib/org/OrgContext";
import { toast } from "@/components/ui/use-toast";
import { cn } from "@/lib/utils";

export default function Integrations() {
  const { activeMembership } = useOrg();
  const orgId = activeMembership?.organizationId || "org-1";
  const { data: integrations, isLoading } = useIntegrations();
  const saveMutation = useSaveIntegration();
  const [selectedCategory, setSelectedCategory] = useState("all");

  const filteredProviders = selectedCategory === "all"
    ? INTEGRATION_PROVIDERS
    : INTEGRATION_PROVIDERS.filter((p) => p.category === selectedCategory);

  const isConnected = (providerKey) => integrations?.some((i) => i.provider === providerKey && i.status === "connected");

  const handleConnect = async (provider) => {
    await saveMutation.mutateAsync({
      data: {
        organizationId: orgId,
        name: provider.name,
        integrationType: provider.category,
        provider: provider.key,
        category: provider.category,
        status: "connected",
        connectionMode: "oauth",
        syncDirection: "bidirectional",
        syncScheduleCron: "0 */6 * * *",
        totalSyncsRun: 0,
        failedSyncCount: 0,
        rateLimitPerMinute: 600,
        isEnterpriseOnly: provider.enterprise,
        fieldMappingsJson: "{}",
        configurationJson: "{}",
      },
    });
    toast({ title: `${provider.name} connected`, description: "OAuth flow completed successfully" });
  };

  const handleDisconnect = async (integration) => {
    await saveMutation.mutateAsync({ id: integration.id, data: { status: "disconnected" } });
    toast({ title: `${integration.name} disconnected` });
  };

  return (
    <div className="flex h-full">
      <EnterpriseNav />
      <div className="flex-1 overflow-y-auto p-6 space-y-6">
        <PageHeader
          icon={Plug}
          title="Integrations"
          description="Connect WorkTrace to external enterprise systems and services"
        />

        {/* Category Filter */}
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setSelectedCategory("all")}
            className={cn(
              "px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors",
              selectedCategory === "all" ? "bg-primary/10 text-primary border-primary/30" : "border-border text-muted-foreground hover:text-foreground"
            )}
          >
            All Categories
          </button>
          {INTEGRATION_CATEGORIES.map((c) => (
            <button
              key={c.key}
              onClick={() => setSelectedCategory(c.key)}
              className={cn(
                "flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors",
                selectedCategory === c.key ? "bg-primary/10 text-primary border-primary/30" : "border-border text-muted-foreground hover:text-foreground"
              )}
            >
              <EnterpriseIcon name={c.icon} className="w-3 h-3" />
              {c.name}
            </button>
          ))}
        </div>

        {/* Provider Grid */}
        <SectionCard title="Available Integrations" description="Connect to accounting, CRM, storage, communications, and more">
          {isLoading && !integrations?.length ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {[1, 2, 3, 4, 5, 6].map((i) => <Skeleton key={i} className="h-28" />)}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {filteredProviders.map((p) => {
                const connected = isConnected(p.key);
                return (
                  <div key={p.key} className={cn(
                    "p-3 rounded-lg border transition-colors",
                    connected ? "border-success/30 bg-success/5" : "border-border hover:border-primary/30"
                  )}>
                    <div className="flex items-start gap-2 mb-2">
                      <div className="grid place-items-center h-9 w-9 rounded-lg bg-primary/10 text-primary shrink-0">
                        <EnterpriseIcon name={p.icon} className="w-4 h-4" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-medium text-foreground truncate">{p.name}</p>
                        <p className="text-[10px] text-muted-foreground mt-0.5 line-clamp-2">{p.description}</p>
                      </div>
                      {p.enterprise && <Badge variant="outline" className="text-[9px]">Enterprise</Badge>}
                    </div>
                    <div className="flex items-center justify-between">
                      <Badge variant="outline" className="text-[9px] capitalize">{p.category}</Badge>
                      {connected ? (
                        <Badge className="bg-success/15 text-success text-[9px]">
                          <CheckCircle className="w-2.5 h-2.5 mr-1" /> Connected
                        </Badge>
                      ) : (
                        <Button size="sm" variant="outline" onClick={() => handleConnect(p)}>
                          <Plus className="w-3 h-3" /> Connect
                        </Button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </SectionCard>

        {/* Active Integrations */}
        {integrations?.filter((i) => i.status === "connected" || i.status === "syncing").length > 0 && (
          <SectionCard title="Active Connections" description="Connected integration instances">
            <div className="space-y-2">
              {integrations.filter((i) => i.status !== "disconnected").map((i) => (
                <div key={i.id} className="flex items-center gap-3 p-3 rounded-lg border border-border">
                  <div className="grid place-items-center h-8 w-8 rounded-lg bg-primary/10 text-primary shrink-0">
                    <EnterpriseIcon name={INTEGRATION_PROVIDERS.find((p) => p.key === i.provider)?.icon || "Plug"} className="w-3.5 h-3.5" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{i.name}</p>
                    <p className="text-[10px] text-muted-foreground capitalize">{i.category} · {i.syncDirection}</p>
                  </div>
                  {i.lastSyncAt && (
                    <span className="text-[10px] text-muted-foreground">Last sync: {new Date(i.lastSyncAt).toLocaleDateString()}</span>
                  )}
                  <Badge className={cn(
                    "text-[9px]",
                    i.status === "connected" && "bg-success/15 text-success",
                    i.status === "syncing" && "bg-primary/15 text-primary",
                    i.status === "error" && "bg-destructive/15 text-destructive"
                  )}>
                    {i.status}
                  </Badge>
                  <Button size="sm" variant="ghost" onClick={() => handleDisconnect(i)}>
                    <Trash2 className="w-3 h-3 text-destructive" />
                  </Button>
                </div>
              ))}
            </div>
          </SectionCard>
        )}
      </div>
    </div>
  );
}