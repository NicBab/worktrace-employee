import React, { useState } from "react";
import { Plus, Trash2, Copy, Key, Eye, EyeOff, Shield } from "lucide-react";
import PageHeader from "@/components/shared/PageHeader";
import SectionCard from "@/components/shared/SectionCard";
import EnterpriseNav from "@/components/enterprise/EnterpriseNav";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/shared/States";
import EmptyState from "@/components/shared/EmptyState";
import { useApiKeys, useSaveApiKey, useServiceAccounts, useSaveServiceAccount } from "@/lib/hooks/useEnterprise";
import { useOrg } from "@/lib/org/OrgContext";
import { toast } from "@/components/ui/use-toast";

export default function ApiKeys() {
  const { activeMembership } = useOrg();
  const orgId = activeMembership?.organizationId || "org-1";
  const { data: keys, isLoading: keysLoading } = useApiKeys();
  const { data: accounts } = useServiceAccounts();
  const saveKey = useSaveApiKey();
  const deleteKey = useSaveApiKey();
  const saveAccount = useSaveServiceAccount();
  const [showCreate, setShowCreate] = useState(false);
  const [newKeyName, setNewKeyName] = useState("");
  const [newKeyType, setNewKeyType] = useState("organization");
  const [revealedKey, setRevealedKey] = useState(null);
  const [createdKey, setCreatedKey] = useState(null);

  const generateKey = () => {
    const prefix = "wtk_" + Math.random().toString(36).substring(2, 10);
    const secret = Math.random().toString(36).substring(2, 42);
    return { prefix, secret: prefix + secret };
  };

  const handleCreate = async () => {
    if (!newKeyName) return;
    const { prefix, secret } = generateKey();
    await saveKey.mutateAsync({
      data: {
        organizationId: orgId,
        keyName: newKeyName,
        keyPrefix: prefix,
        keyHash: btoa(secret).substring(0, 40),
        keyType: newKeyType,
        scopes: ["customers:read", "work_orders:read"],
        status: "active",
        totalRequests: 0,
        requestsThisMonth: 0,
        rateLimitPerMinute: 600,
      },
    });
    setCreatedKey(secret);
    setNewKeyName("");
    setShowCreate(false);
    toast({ title: "API Key created", description: "Copy your key now — it won't be shown again." });
  };

  const handleCreateServiceAccount = async () => {
    const clientId = "sa_" + Math.random().toString(36).substring(2, 12);
    await saveAccount.mutateAsync({
      data: {
        organizationId: orgId,
        name: `Service Account ${clientId.slice(-4)}`,
        clientId,
        clientSecretHash: btoa(Math.random().toString()).substring(0, 32),
        accountType: "api_only",
        status: "active",
        scopes: ["customers:read", "work_orders:read", "invoices:read"],
        totalApiCalls: 0,
        rateLimitPerMinute: 1000,
      },
    });
    toast({ title: "Service account created" });
  };

  return (
    <div className="flex h-full">
      <EnterpriseNav />
      <div className="flex-1 overflow-y-auto p-6 space-y-6">
        <PageHeader
          icon={Key}
          title="API Keys & Service Accounts"
          description="Manage machine credentials for API access and integrations"
          actions={
            <div className="flex gap-2">
              <Button size="sm" variant="outline" onClick={handleCreateServiceAccount}>
                <Shield className="w-3.5 h-3.5" /> New Service Account
              </Button>
              <Button size="sm" onClick={() => setShowCreate(!showCreate)}>
                <Plus className="w-3.5 h-3.5" /> New API Key
              </Button>
            </div>
          }
        />

        {createdKey && (
          <SectionCard title="API Key Created" description="Copy this key now — it will not be shown again">
            <div className="flex items-center gap-2 p-3 rounded-lg border border-success/30 bg-success/5">
              <code className="flex-1 text-xs font-mono text-success break-all">{createdKey}</code>
              <Button size="sm" variant="ghost" onClick={() => { navigator.clipboard.writeText(createdKey); toast({ title: "Copied" }); }}>
                <Copy className="w-3.5 h-3.5" />
              </Button>
              <Button size="sm" variant="ghost" onClick={() => setCreatedKey(null)}>
                Dismiss
              </Button>
            </div>
          </SectionCard>
        )}

        {showCreate && (
          <SectionCard title="Create New API Key">
            <div className="space-y-3">
              <div>
                <Label className="text-xs">Key Name</Label>
                <Input value={newKeyName} onChange={(e) => setNewKeyName(e.target.value)} placeholder="e.g., Production Backend" className="mt-1" />
              </div>
              <div>
                <Label className="text-xs">Key Type</Label>
                <select value={newKeyType} onChange={(e) => setNewKeyType(e.target.value)} className="mt-1 w-full h-9 rounded-md border border-input bg-transparent px-3 text-sm">
                  <option value="organization">Organization Key</option>
                  <option value="personal">Personal Key</option>
                  <option value="service">Service Key</option>
                </select>
              </div>
              <Button size="sm" onClick={handleCreate} disabled={!newKeyName}>Generate Key</Button>
            </div>
          </SectionCard>
        )}

        {/* Service Accounts */}
        <SectionCard title="Service Accounts" description="Machine users for background integrations">
          {!accounts?.length ? (
            <EmptyState icon={Shield} title="No service accounts" description="Create a service account for API-only access" />
          ) : (
            <div className="space-y-2">
              {accounts.map((sa) => (
                <div key={sa.id} className="flex items-center gap-3 p-3 rounded-lg border border-border">
                  <div className="grid place-items-center h-8 w-8 rounded-lg bg-primary/10 text-primary shrink-0">
                    <Shield className="w-3.5 h-3.5" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{sa.name}</p>
                    <p className="text-[10px] text-muted-foreground font-mono">{sa.clientId}</p>
                  </div>
                  <Badge variant="outline" className="text-[9px] capitalize">{sa.accountType}</Badge>
                  <Badge className={sa.status === "active" ? "bg-success/15 text-success text-[9px]" : "text-[9px]"}>
                    {sa.status}
                  </Badge>
                  <span className="text-[10px] text-muted-foreground">{sa.totalApiCalls || 0} calls</span>
                </div>
              ))}
            </div>
          )}
        </SectionCard>

        {/* API Keys */}
        <SectionCard title="API Keys" description="Active and revoked API keys">
          {keysLoading ? (
            <div className="space-y-2">{[1, 2, 3].map((i) => <Skeleton key={i} className="h-14" />)}</div>
          ) : !keys?.length ? (
            <EmptyState icon={Key} title="No API keys" description="Create an API key to authenticate API requests" />
          ) : (
            <div className="space-y-2">
              {keys.map((k) => (
                <div key={k.id} className="flex items-center gap-3 p-3 rounded-lg border border-border">
                  <div className="grid place-items-center h-8 w-8 rounded-lg bg-primary/10 text-primary shrink-0">
                    <Key className="w-3.5 h-3.5" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{k.keyName}</p>
                    <div className="flex items-center gap-2 mt-0.5">
                      <code className="text-[10px] text-muted-foreground font-mono">
                        {revealedKey === k.id ? k.keyHash : k.keyPrefix + "••••••••••••••••"}
                      </code>
                      <button onClick={() => setRevealedKey(revealedKey === k.id ? null : k.id)} className="text-muted-foreground hover:text-foreground">
                        {revealedKey === k.id ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
                      </button>
                    </div>
                  </div>
                  <Badge variant="outline" className="text-[9px] capitalize">{k.keyType}</Badge>
                  <Badge className={k.status === "active" ? "bg-success/15 text-success text-[9px]" : "text-[9px]"}>
                    {k.status}
                  </Badge>
                  <span className="text-[10px] text-muted-foreground">{k.totalRequests || 0} req</span>
                  <Button size="sm" variant="ghost" onClick={() => deleteKey.mutateAsync({ id: k.id, data: { status: "revoked" } })}>
                    <Trash2 className="w-3 h-3 text-destructive" />
                  </Button>
                </div>
              ))}
            </div>
          )}
        </SectionCard>
      </div>
    </div>
  );
}