import React, { useState } from "react";
import { Plus, Trash2, Plug, Copy, Eye, EyeOff, ExternalLink } from "lucide-react";
import PageHeader from "@/components/shared/PageHeader";
import SectionCard from "@/components/shared/SectionCard";
import EnterpriseNav from "@/components/enterprise/EnterpriseNav";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/shared/States";
import EmptyState from "@/components/shared/EmptyState";
import { API_SCOPES } from "@/lib/enterprise/enterpriseConfig";
import { useOAuthClients, useSaveOAuthClient } from "@/lib/hooks/useEnterprise";
import { useOrg } from "@/lib/org/OrgContext";
import { toast } from "@/components/ui/use-toast";

export default function OAuthApps() {
  const { activeMembership } = useOrg();
  const orgId = activeMembership?.organizationId || "org-1";
  const { data: clients, isLoading } = useOAuthClients();
  const saveMutation = useSaveOAuthClient();
  const [showCreate, setShowCreate] = useState(false);
  const [form, setForm] = useState({ appName: "", description: "", redirectUri: "" });
  const [revealedSecret, setRevealedSecret] = useState(null);
  const [createdClient, setCreatedClient] = useState(null);

  const handleCreate = async () => {
    if (!form.appName || !form.redirectUri) return;
    const clientId = "wto_" + Math.random().toString(36).substring(2, 14);
    const clientSecret = "wts_" + Math.random().toString(36).substring(2, 30);
    await saveMutation.mutateAsync({
      data: {
        organizationId: orgId,
        appName: form.appName,
        description: form.description,
        clientId,
        clientSecretHash: btoa(clientSecret).substring(0, 32),
        clientType: "confidential",
        grantTypes: ["authorization_code", "refresh_token"],
        redirectUris: [form.redirectUri],
        postLogoutRedirectUris: [],
        scopes: ["customers:read", "work_orders:read", "invoices:read"],
        tokenLifetimeSeconds: 3600,
        refreshTokenLifetimeDays: 30,
        status: "active",
        totalTokensIssued: 0,
        activeTokens: 0,
      },
    });
    setCreatedClient({ clientId, clientSecret });
    setForm({ appName: "", description: "", redirectUri: "" });
    setShowCreate(false);
    toast({ title: "OAuth application registered" });
  };

  return (
    <div className="flex h-full">
      <EnterpriseNav />
      <div className="flex-1 overflow-y-auto p-6 space-y-6">
        <PageHeader
          icon={Plug}
          title="OAuth Applications"
          description="Register third-party applications for OAuth 2.0 authentication"
          actions={
            <Button size="sm" onClick={() => setShowCreate(!showCreate)}>
              <Plus className="w-3.5 h-3.5" /> Register App
            </Button>
          }
        />

        {createdClient && (
          <SectionCard title="OAuth App Created" description="Save your client credentials now">
            <div className="space-y-2 p-3 rounded-lg border border-success/30 bg-success/5">
              <div className="flex items-center gap-2">
                <Label className="text-xs w-20">Client ID</Label>
                <code className="text-xs font-mono text-success flex-1 break-all">{createdClient.clientId}</code>
                <Button size="sm" variant="ghost" onClick={() => { navigator.clipboard.writeText(createdClient.clientId); toast({ title: "Copied" }); }}>
                  <Copy className="w-3.5 h-3.5" />
                </Button>
              </div>
              <div className="flex items-center gap-2">
                <Label className="text-xs w-20">Client Secret</Label>
                <code className="text-xs font-mono text-success flex-1 break-all">
                  {revealedSecret === createdClient.clientId ? createdClient.clientSecret : "••••••••••••••••••••••••"}
                </code>
                <Button size="sm" variant="ghost" onClick={() => setRevealedSecret(revealedSecret ? null : createdClient.clientId)}>
                  {revealedSecret ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                </Button>
                <Button size="sm" variant="ghost" onClick={() => { navigator.clipboard.writeText(createdClient.clientSecret); toast({ title: "Copied" }); }}>
                  <Copy className="w-3.5 h-3.5" />
                </Button>
              </div>
              <Button size="sm" variant="ghost" onClick={() => setCreatedClient(null)}>Dismiss</Button>
            </div>
          </SectionCard>
        )}

        {showCreate && (
          <SectionCard title="Register OAuth Application">
            <div className="space-y-3">
              <div>
                <Label className="text-xs">Application Name</Label>
                <Input value={form.appName} onChange={(e) => setForm({ ...form, appName: e.target.value })} placeholder="e.g., My Integration App" className="mt-1" />
              </div>
              <div>
                <Label className="text-xs">Description</Label>
                <Input value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="mt-1" />
              </div>
              <div>
                <Label className="text-xs">Redirect URI</Label>
                <Input value={form.redirectUri} onChange={(e) => setForm({ ...form, redirectUri: e.target.value })} placeholder="https://yourapp.com/callback" className="mt-1" />
              </div>
              <Button size="sm" onClick={handleCreate} disabled={!form.appName || !form.redirectUri}>Register Application</Button>
            </div>
          </SectionCard>
        )}

        <SectionCard title="Registered Applications" description="OAuth client applications">
          {isLoading ? (
            <div className="space-y-2">{[1, 2].map((i) => <Skeleton key={i} className="h-20" />)}</div>
          ) : !clients?.length ? (
            <EmptyState icon={Plug} title="No OAuth applications" description="Register an app to enable OAuth 2.0 authentication" />
          ) : (
            <div className="space-y-2">
              {clients.map((client) => (
                <div key={client.id} className="p-3 rounded-lg border border-border">
                  <div className="flex items-center gap-3">
                    <div className="grid place-items-center h-9 w-9 rounded-lg bg-primary/10 text-primary shrink-0">
                      <Plug className="w-4 h-4" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{client.appName}</p>
                      <p className="text-[10px] text-muted-foreground font-mono truncate">{client.clientId}</p>
                    </div>
                    <Badge variant="outline" className="text-[9px] capitalize">{client.clientType}</Badge>
                    <Badge className={client.status === "active" ? "bg-success/15 text-success text-[9px]" : "text-[9px]"}>
                      {client.status}
                    </Badge>
                    <Button size="sm" variant="ghost" onClick={() => saveMutation.mutateAsync({ id: client.id, data: { status: client.status === "active" ? "suspended" : "active" } })}>
                      {client.status === "active" ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    </Button>
                    <Button size="sm" variant="ghost" onClick={() => saveMutation.mutateAsync({ id: client.id })}>
                      <Trash2 className="w-3.5 h-3.5 text-destructive" />
                    </Button>
                  </div>
                  <div className="flex items-center gap-2 mt-2">
                    {client.redirectUris?.map((uri) => (
                      <Badge key={uri} variant="secondary" className="text-[9px] font-mono truncate max-w-[200px]">{uri}</Badge>
                    ))}
                    {client.scopes?.length > 0 && (
                      <span className="text-[10px] text-muted-foreground">{client.scopes.length} scopes</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </SectionCard>

        <SectionCard title="Available Scopes" description="OAuth scopes that can be granted to applications">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {API_SCOPES.map((s) => (
              <div key={s.key} className="flex items-center gap-2 p-2 rounded border border-border">
                <code className="text-[10px] font-mono text-primary">{s.key}</code>
                <span className="text-[10px] text-muted-foreground flex-1 truncate">{s.name}</span>
                <Badge variant="outline" className="text-[8px] capitalize">{s.category}</Badge>
              </div>
            ))}
          </div>
        </SectionCard>
      </div>
    </div>
  );
}