import React, { useState } from "react";
import { Plus, Trash2, RefreshCw, CheckCircle, AlertCircle, Building2 } from "lucide-react";
import PageHeader from "@/components/shared/PageHeader";
import SectionCard from "@/components/shared/SectionCard";
import EnterpriseNav from "@/components/enterprise/EnterpriseNav";
import { EnterpriseIcon } from "@/components/enterprise/EnterpriseIcons";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/shared/States";
import EmptyState from "@/components/shared/EmptyState";
import { IDENTITY_PROVIDERS } from "@/lib/enterprise/enterpriseConfig";
import { useIdentityProviders, useSaveProvider, useDeleteProvider } from "@/lib/hooks/useEnterprise";
import { useOrg } from "@/lib/org/OrgContext";

export default function IdentityProviders() {
  const { activeMembership } = useOrg();
  const orgId = activeMembership?.organizationId || "org-1";
  const { data: providers, isLoading } = useIdentityProviders();
  const saveMutation = useSaveProvider();
  const deleteMutation = useDeleteProvider();
  const [showAdd, setShowAdd] = useState(false);

  const handleAdd = async (providerKey) => {
    const config = IDENTITY_PROVIDERS.find((p) => p.key === providerKey);
    if (!config) return;
    await saveMutation.mutateAsync({
      data: {
        organizationId: orgId,
        providerName: config.name,
        providerType: config.type,
        status: "draft",
        autoProvisionUsers: true,
        jitEnabled: true,
        domainMapping: [],
        roleMappingJson: JSON.stringify({ "admin": "admin", "user": "user" }),
        groupMappingJson: "{}",
        userCount: 0,
        groupCount: 0,
      },
    });
    setShowAdd(false);
  };

  const handleToggle = async (provider) => {
    await saveMutation.mutateAsync({
      id: provider.id,
      data: { status: provider.status === "active" ? "disabled" : "active" },
    });
  };

  return (
    <div className="flex h-full">
      <EnterpriseNav />
      <div className="flex-1 overflow-y-auto p-6 space-y-6">
        <PageHeader
          icon={Building2}
          title="Identity & SSO"
          description="Configure SAML 2.0 and OpenID Connect identity providers"
          actions={
            <Button size="sm" onClick={() => setShowAdd(!showAdd)}>
              <Plus className="w-3.5 h-3.5" /> Add Provider
            </Button>
          }
        />

        {showAdd && (
          <SectionCard title="Available Identity Providers" description="Select a provider to configure">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {IDENTITY_PROVIDERS.map((p) => (
                <button
                  key={p.key}
                  onClick={() => handleAdd(p.key)}
                  className="flex items-start gap-3 p-3 rounded-lg border border-border hover:border-primary/30 hover:bg-primary/5 transition-colors text-left"
                >
                  <div className="grid place-items-center h-8 w-8 rounded-lg bg-primary/10 text-primary shrink-0">
                    <EnterpriseIcon name={p.icon} className="w-3.5 h-3.5" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-foreground">{p.name}</p>
                    <p className="text-[10px] text-muted-foreground mt-0.5">{p.description}</p>
                    <Badge variant="outline" className="mt-1 text-[9px] uppercase">{p.type}</Badge>
                  </div>
                </button>
              ))}
            </div>
          </SectionCard>
        )}

        <SectionCard title="Configured Providers" description="Active and draft identity provider connections">
          {isLoading ? (
            <div className="space-y-2">{[1, 2, 3].map((i) => <Skeleton key={i} className="h-16" />)}</div>
          ) : !providers?.length ? (
            <EmptyState icon={Building2} title="No identity providers" description="Add an SSO provider to enable enterprise authentication" />
          ) : (
            <div className="space-y-2">
              {providers.map((p) => (
                <div key={p.id} className="flex items-center gap-3 p-3 rounded-lg border border-border">
                  <div className="grid place-items-center h-9 w-9 rounded-lg bg-primary/10 text-primary shrink-0">
                    <EnterpriseIcon name="Shield" className="w-4 h-4" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-foreground truncate">{p.providerName}</p>
                    <div className="flex items-center gap-2 mt-0.5">
                      <Badge variant="outline" className="text-[9px] uppercase">{p.providerType}</Badge>
                      <span className="text-[10px] text-muted-foreground">{p.userCount || 0} users synced</span>
                      {p.domainMapping?.length > 0 && (
                        <span className="text-[10px] text-muted-foreground">· {p.domainMapping.join(", ")}</span>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {p.status === "active" ? (
                      <Badge className="bg-success/15 text-success text-[9px]">
                        <CheckCircle className="w-2.5 h-2.5 mr-1" /> Active
                      </Badge>
                    ) : p.status === "error" ? (
                      <Badge variant="destructive" className="text-[9px]">
                        <AlertCircle className="w-2.5 h-2.5 mr-1" /> Error
                      </Badge>
                    ) : (
                      <Badge variant="outline" className="text-[9px] capitalize">{p.status}</Badge>
                    )}
                    <Button size="sm" variant="ghost" onClick={() => handleToggle(p)}>
                      <RefreshCw className="w-3 h-3" />
                    </Button>
                    <Button size="sm" variant="ghost" onClick={() => deleteMutation.mutate(p.id)}>
                      <Trash2 className="w-3 h-3 text-destructive" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </SectionCard>
      </div>
    </div>
  );
}