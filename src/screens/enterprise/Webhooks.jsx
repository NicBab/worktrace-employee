import React, { useState } from "react";
import { Plus, Trash2, Webhook, RefreshCw, CheckCircle, AlertCircle, RotateCw } from "lucide-react";
import PageHeader from "@/components/shared/PageHeader";
import SectionCard from "@/components/shared/SectionCard";
import EnterpriseNav from "@/components/enterprise/EnterpriseNav";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/shared/States";
import EmptyState from "@/components/shared/EmptyState";
import { WEBHOOK_EVENTS } from "@/lib/enterprise/enterpriseConfig";
import { useWebhookEndpoints, useSaveWebhookEndpoint, useWebhookDeliveries } from "@/lib/hooks/useEnterprise";
import { useOrg } from "@/lib/org/OrgContext";
import { toast } from "@/components/ui/use-toast";

export default function Webhooks() {
  const { activeMembership } = useOrg();
  const orgId = activeMembership?.organizationId || "org-1";
  const { data: endpoints, isLoading } = useWebhookEndpoints();
  const { data: deliveries } = useWebhookDeliveries();
  const saveMutation = useSaveWebhookEndpoint();
  const [showCreate, setShowCreate] = useState(false);
  const [form, setForm] = useState({ name: "", url: "", events: [] });

  const handleCreate = async () => {
    if (!form.name || !form.url) return;
    const secret = "whsec_" + Math.random().toString(36).substring(2, 20);
    await saveMutation.mutateAsync({
      data: {
        organizationId: orgId,
        name: form.name,
        url: form.url,
        events: form.events,
        isActive: true,
        signingSecret: secret,
        secretHash: btoa(secret).substring(0, 24),
        authenticationType: "hmac_signature",
        retryPolicy: "exponential",
        maxRetries: 5,
        retryDelaySeconds: 30,
        timeoutSeconds: 30,
        totalDeliveries: 0,
        successfulDeliveries: 0,
        failedDeliveries: 0,
      },
    });
    setForm({ name: "", url: "", events: [] });
    setShowCreate(false);
    toast({ title: "Webhook endpoint created" });
  };

  const toggleEvent = (eventKey) => {
    setForm((f) => ({
      ...f,
      events: f.events.includes(eventKey)
        ? f.events.filter((e) => e !== eventKey)
        : [...f.events, eventKey],
    }));
  };

  return (
    <div className="flex h-full">
      <EnterpriseNav />
      <div className="flex-1 overflow-y-auto p-6 space-y-6">
        <PageHeader
          icon={Webhook}
          title="Webhook Engine"
          description="Deliver signed event notifications to external systems"
          actions={
            <Button size="sm" onClick={() => setShowCreate(!showCreate)}>
              <Plus className="w-3.5 h-3.5" /> Add Endpoint
            </Button>
          }
        />

        {showCreate && (
          <SectionCard title="Create Webhook Endpoint">
            <div className="space-y-3">
              <div>
                <Label className="text-xs">Endpoint Name</Label>
                <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="e.g., Slack Notifications" className="mt-1" />
              </div>
              <div>
                <Label className="text-xs">URL</Label>
                <Input value={form.url} onChange={(e) => setForm({ ...form, url: e.target.value })} placeholder="https://example.com/webhooks" className="mt-1" />
              </div>
              <div>
                <Label className="text-xs">Events to Subscribe</Label>
                <div className="flex flex-wrap gap-1.5 mt-1">
                  {WEBHOOK_EVENTS.map((e) => (
                    <button
                      key={e.key}
                      onClick={() => toggleEvent(e.key)}
                      className={`px-2 py-1 rounded-md text-[10px] font-medium border transition-colors ${
                        form.events.includes(e.key)
                          ? "bg-primary/10 text-primary border-primary/30"
                          : "bg-card text-muted-foreground border-border hover:border-primary/20"
                      }`}
                    >
                      {e.name}
                    </button>
                  ))}
                </div>
              </div>
              <Button size="sm" onClick={handleCreate} disabled={!form.name || !form.url}>Create Endpoint</Button>
            </div>
          </SectionCard>
        )}

        <SectionCard title="Webhook Endpoints" description="Registered webhook delivery targets">
          {isLoading ? (
            <div className="space-y-2">{[1, 2].map((i) => <Skeleton key={i} className="h-16" />)}</div>
          ) : !endpoints?.length ? (
            <EmptyState icon={Webhook} title="No webhook endpoints" description="Add an endpoint to start receiving event notifications" />
          ) : (
            <div className="space-y-2">
              {endpoints.map((ep) => (
                <div key={ep.id} className="p-3 rounded-lg border border-border">
                  <div className="flex items-center gap-3">
                    <div className="grid place-items-center h-8 w-8 rounded-lg bg-primary/10 text-primary shrink-0">
                      <Webhook className="w-3.5 h-3.5" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{ep.name}</p>
                      <p className="text-[10px] text-muted-foreground font-mono truncate">{ep.url}</p>
                    </div>
                    <Badge className={ep.isActive ? "bg-success/15 text-success text-[9px]" : "text-[9px]"}>
                      {ep.isActive ? "Active" : "Disabled"}
                    </Badge>
                    <Button size="sm" variant="ghost" onClick={() => saveMutation.mutateAsync({ id: ep.id, data: { isActive: !ep.isActive } })}>
                      <RotateCw className="w-3 h-3" />
                    </Button>
                    <Button size="sm" variant="ghost" onClick={() => saveMutation.mutateAsync({ id: ep.id })}>
                      <Trash2 className="w-3 h-3 text-destructive" />
                    </Button>
                  </div>
                  {ep.events?.length > 0 && (
                    <div className="flex flex-wrap gap-1 mt-2">
                      {ep.events.slice(0, 6).map((ev) => (
                        <Badge key={ev} variant="outline" className="text-[9px]">{ev}</Badge>
                      ))}
                      {ep.events.length > 6 && <Badge variant="outline" className="text-[9px]">+{ep.events.length - 6}</Badge>}
                    </div>
                  )}
                  <div className="flex items-center gap-4 mt-2 text-[10px] text-muted-foreground">
                    <span>{ep.totalDeliveries || 0} total</span>
                    <span className="text-success">{ep.successfulDeliveries || 0} success</span>
                    <span className="text-destructive">{ep.failedDeliveries || 0} failed</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </SectionCard>

        {deliveries?.length > 0 && (
          <SectionCard title="Recent Deliveries" description="Latest webhook delivery attempts">
            <div className="space-y-2">
              {deliveries.slice(0, 10).map((d) => (
                <div key={d.id} className="flex items-center gap-3 p-2 rounded-lg border border-border">
                  {d.status === "delivered" ? <CheckCircle className="w-3.5 h-3.5 text-success" /> : <AlertCircle className="w-3.5 h-3.5 text-destructive" />}
                  <code className="text-[10px] font-mono text-muted-foreground flex-1 truncate">{d.eventType}</code>
                  <Badge variant="outline" className="text-[9px]">{d.responseStatusCode || "—"}</Badge>
                  <span className="text-[10px] text-muted-foreground">attempt {d.attemptNumber}</span>
                </div>
              ))}
            </div>
          </SectionCard>
        )}
      </div>
    </div>
  );
}