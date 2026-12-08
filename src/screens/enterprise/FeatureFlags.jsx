import React, { useState } from "react";
import { Plus, Trash2, ToggleRight, Users, Globe, Percent, Shield } from "lucide-react";
import PageHeader from "@/components/shared/PageHeader";
import SectionCard from "@/components/shared/SectionCard";
import EnterpriseNav from "@/components/enterprise/EnterpriseNav";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/shared/States";
import EmptyState from "@/components/shared/EmptyState";
import { FEATURE_FLAG_CATALOG } from "@/lib/enterprise/enterpriseConfig";
import { useFeatureFlags, useSaveFeatureFlag } from "@/lib/hooks/useEnterprise";
import { useOrg } from "@/lib/org/OrgContext";
import { toast } from "@/components/ui/use-toast";
import { cn } from "@/lib/utils";

export default function FeatureFlags() {
  const { activeMembership } = useOrg();
  const orgId = activeMembership?.organizationId || "org-1";
  const { data: flags, isLoading } = useFeatureFlags();
  const saveMutation = useSaveFeatureFlag();
  const [showCatalog, setShowCatalog] = useState(false);

  const handleCreate = async (catalogItem) => {
    await saveMutation.mutateAsync({
      data: {
        organizationId: orgId,
        flagKey: catalogItem.key,
        name: catalogItem.name,
        description: catalogItem.description || "",
        flagType: catalogItem.type,
        scope: catalogItem.scope,
        defaultValue: false,
        percentageValue: catalogItem.type === "percentage" ? 0 : undefined,
        category: catalogItem.category,
        entitlementKey: catalogItem.entitlement,
        status: "active",
        evaluationCount: 0,
        trueCount: 0,
        falseCount: 0,
        isBeta: catalogItem.category === "beta",
        betaEnrollmentCount: 0,
      },
    });
    toast({ title: "Feature flag created", description: catalogItem.name });
  };

  const handleToggle = async (flag) => {
    await saveMutation.mutateAsync({
      id: flag.id,
      data: { defaultValue: !flag.defaultValue, status: flag.status === "active" ? "disabled" : "active" },
    });
  };

  const handlePercentageChange = async (flag, value) => {
    await saveMutation.mutateAsync({ id: flag.id, data: { percentageValue: value } });
  };

  const scopeIcon = { global: Globe, organization: Shield, role: Users, user: Users, percentage: Percent };

  return (
    <div className="flex h-full">
      <EnterpriseNav />
      <div className="flex-1 overflow-y-auto p-6 space-y-6">
        <PageHeader
          icon={ToggleRight}
          title="Feature Flags"
          description="Control feature rollouts, experiments, and kill switches"
          actions={
            <Button size="sm" onClick={() => setShowCatalog(!showCatalog)}>
              <Plus className="w-3.5 h-3.5" /> Add Flag
            </Button>
          }
        />

        {showCatalog && (
          <SectionCard title="Flag Catalog" description="Available feature flags to activate">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {FEATURE_FLAG_CATALOG.filter((f) => !flags?.some((ef) => ef.flagKey === f.key)).map((f) => {
                const ScopeIcon = scopeIcon[f.scope] || Globe;
                return (
                  <div key={f.key} className="flex items-center gap-2 p-2.5 rounded-lg border border-border">
                    <ScopeIcon className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-medium truncate">{f.name}</p>
                      <p className="text-[9px] text-muted-foreground truncate">{f.description}</p>
                    </div>
                    <Button size="sm" variant="outline" onClick={() => handleCreate(f)}>Add</Button>
                  </div>
                );
              })}
            </div>
          </SectionCard>
        )}

        <SectionCard title="Active Feature Flags" description="Configured flags and their rollout status">
          {isLoading ? (
            <div className="space-y-2">{[1, 2, 3].map((i) => <Skeleton key={i} className="h-16" />)}</div>
          ) : !flags?.length ? (
            <EmptyState icon={ToggleRight} title="No feature flags" description="Add flags to control feature visibility" />
          ) : (
            <div className="space-y-2">
              {flags.map((flag) => {
                const catalog = FEATURE_FLAG_CATALOG.find((c) => c.key === flag.flagKey);
                const ScopeIcon = scopeIcon[flag.scope] || Globe;
                return (
                  <div key={flag.id} className="p-3 rounded-lg border border-border">
                    <div className="flex items-center gap-3">
                      <div className={cn(
                        "grid place-items-center h-8 w-8 rounded-lg shrink-0",
                        flag.status === "active" && flag.defaultValue ? "bg-success/10 text-success" : "bg-muted text-muted-foreground"
                      )}>
                        <ToggleRight className="w-3.5 h-3.5" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium truncate">{flag.name}</p>
                        <p className="text-[10px] text-muted-foreground truncate">{flag.description}</p>
                      </div>
                      <Badge variant="outline" className="text-[9px] capitalize">
                        <ScopeIcon className="w-2.5 h-2.5 mr-1" />{flag.scope}
                      </Badge>
                      {flag.isBeta && <Badge className="bg-warning/15 text-warning text-[9px]">Beta</Badge>}
                      <Badge className={cn(
                        "text-[9px]",
                        flag.status === "active" ? "bg-success/15 text-success" : ""
                      )}>
                        {flag.status}
                      </Badge>
                      <Button size="sm" variant="ghost" onClick={() => handleToggle(flag)}>
                        <ToggleRight className={cn("w-4 h-4", flag.defaultValue ? "text-success" : "text-muted-foreground")} />
                      </Button>
                    </div>
                    {flag.flagType === "percentage" && (
                      <div className="mt-2 flex items-center gap-2">
                        <span className="text-[10px] text-muted-foreground">Rollout:</span>
                        <input
                          type="range"
                          min="0"
                          max="100"
                          value={flag.percentageValue || 0}
                          onChange={(e) => handlePercentageChange(flag, parseInt(e.target.value))}
                          className="flex-1 h-1.5 rounded-full bg-muted accent-primary"
                        />
                        <span className="text-[10px] font-mono text-foreground w-8">{flag.percentageValue || 0}%</span>
                      </div>
                    )}
                    <div className="flex items-center gap-3 mt-1 text-[10px] text-muted-foreground">
                      <span>{flag.evaluationCount || 0} evaluations</span>
                      <span className="text-success">{flag.trueCount || 0} true</span>
                      <span>{flag.falseCount || 0} false</span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </SectionCard>
      </div>
    </div>
  );
}