import React from "react";
import { Puzzle, Plus, CheckCircle, Settings, ExternalLink } from "lucide-react";
import PageHeader from "@/components/shared/PageHeader";
import SectionCard from "@/components/shared/SectionCard";
import EnterpriseNav from "@/components/enterprise/EnterpriseNav";
import { EnterpriseIcon } from "@/components/enterprise/EnterpriseIcons";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/shared/States";
import EmptyState from "@/components/shared/EmptyState";
import { PLUGIN_CAPABILITIES } from "@/lib/enterprise/enterpriseConfig";
import { usePlugins, usePluginInstallations } from "@/lib/hooks/useEnterprise";

export default function Plugins() {
  const { data: plugins, isLoading } = usePlugins();
  const { data: installations } = usePluginInstallations();

  return (
    <div className="flex h-full">
      <EnterpriseNav />
      <div className="flex-1 overflow-y-auto p-6 space-y-6">
        <PageHeader
          icon={Puzzle}
          title="Plugin Framework"
          description="Extend WorkTrace with isolated plugins for pages, widgets, and integrations"
        />

        <SectionCard title="Plugin Capabilities" description="Extension points available to plugins">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
            {PLUGIN_CAPABILITIES.map((cap) => (
              <div key={cap.key} className="flex items-center gap-2.5 p-2.5 rounded-lg border border-border">
                <div className="grid place-items-center h-8 w-8 rounded-lg bg-primary/10 text-primary shrink-0">
                  <EnterpriseIcon name={cap.icon} className="w-3.5 h-3.5" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-medium truncate">{cap.name}</p>
                  <p className="text-[9px] text-muted-foreground truncate">{cap.description}</p>
                </div>
              </div>
            ))}
          </div>
        </SectionCard>

        <SectionCard title="Installed Plugins" description="Plugins currently installed in this organization">
          {isLoading ? (
            <div className="space-y-2">{[1, 2].map((i) => <Skeleton key={i} className="h-20" />)}</div>
          ) : !installations?.length ? (
            <EmptyState icon={Puzzle} title="No plugins installed" description="Browse the marketplace to find plugins" />
          ) : (
            <div className="space-y-2">
              {installations.map((inst) => (
                <div key={inst.id} className="flex items-center gap-3 p-3 rounded-lg border border-border">
                  <div className="grid place-items-center h-9 w-9 rounded-lg bg-primary/10 text-primary shrink-0">
                    <Puzzle className="w-4 h-4" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{inst.pluginName}</p>
                    <div className="flex items-center gap-2 mt-0.5">
                      <Badge variant="outline" className="text-[9px]">v{inst.installedVersion}</Badge>
                      <span className="text-[10px] text-muted-foreground">{inst.enabledCapabilities?.length || 0} capabilities</span>
                    </div>
                  </div>
                  <Badge className={inst.status === "installed" ? "bg-success/15 text-success text-[9px]" : "text-[9px]"}>
                    {inst.status}
                  </Badge>
                  <Button size="sm" variant="ghost"><Settings className="w-3.5 h-3.5" /></Button>
                </div>
              ))}
            </div>
          )}
        </SectionCard>

        {plugins?.length > 0 && (
          <SectionCard title="Registered Plugins" description="Plugins you have developed or published">
            <div className="space-y-2">
              {plugins.map((p) => (
                <div key={p.id} className="flex items-center gap-3 p-3 rounded-lg border border-border">
                  <div className="grid place-items-center h-9 w-9 rounded-lg bg-primary/10 text-primary shrink-0">
                    <Puzzle className="w-4 h-4" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{p.name}</p>
                    <p className="text-[10px] text-muted-foreground truncate">{p.description}</p>
                  </div>
                  <Badge variant="outline" className="text-[9px] capitalize">{p.category}</Badge>
                  {p.isVerified && <Badge className="bg-success/15 text-success text-[9px]"><CheckCircle className="w-2.5 h-2.5 mr-1" />Verified</Badge>}
                  <Badge variant="outline" className="text-[9px]">v{p.version}</Badge>
                  {p.documentationUrl && <Button size="sm" variant="ghost"><ExternalLink className="w-3.5 h-3.5" /></Button>}
                </div>
              ))}
            </div>
          </SectionCard>
        )}
      </div>
    </div>
  );
}