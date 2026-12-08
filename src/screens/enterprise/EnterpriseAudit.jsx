import React from "react";
import { ScrollText, Globe, Key, Zap, Plug, Shield, Activity } from "lucide-react";
import PageHeader from "@/components/shared/PageHeader";
import SectionCard from "@/components/shared/SectionCard";
import EnterpriseNav from "@/components/enterprise/EnterpriseNav";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/shared/States";
import EmptyState from "@/components/shared/EmptyState";
import { useApiRequestLogs, useDomainEvents } from "@/lib/hooks/useEnterprise";
import { cn } from "@/lib/utils";

export default function EnterpriseAudit() {
  const { data: logs, isLoading } = useApiRequestLogs(100);
  const { data: events } = useDomainEvents();

  const auditCategories = [
    { icon: Key, label: "API Usage", desc: "API key and service account requests" },
    { icon: Zap, label: "Webhook Deliveries", desc: "Outbound webhook delivery attempts" },
    { icon: Activity, label: "Automation Execution", desc: "Automation workflow runs and outcomes" },
    { icon: Plug, label: "Plugin Installation", desc: "Plugin install, update, and removal" },
    { icon: Shield, label: "SSO Events", desc: "SSO login, provisioning, and errors" },
    { icon: Key, label: "API Key Changes", desc: "Key creation, rotation, and revocation" },
    { icon: Activity, label: "Service Account Usage", desc: "Service account authentication events" },
    { icon: Plug, label: "Feature Flag Changes", desc: "Flag creation, updates, and toggles" },
    { icon: Globe, label: "Integration Syncs", desc: "Integration sync jobs and results" },
  ];

  return (
    <div className="flex h-full">
      <EnterpriseNav />
      <div className="flex-1 overflow-y-auto p-6 space-y-6">
        <PageHeader
          icon={ScrollText}
          title="Enterprise Audit Log"
          description="Comprehensive audit trail for API usage, integrations, and platform events"
        />

        <SectionCard title="Audit Categories" description="Tracked event categories across the platform">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
            {auditCategories.map((cat) => (
              <div key={cat.label} className="flex items-start gap-2.5 p-2.5 rounded-lg border border-border">
                <div className="grid place-items-center h-7 w-7 rounded-lg bg-primary/10 text-primary shrink-0">
                  <cat.icon className="w-3.5 h-3.5" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-medium">{cat.label}</p>
                  <p className="text-[9px] text-muted-foreground">{cat.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </SectionCard>

        <SectionCard title="API Request Log" description="Recent API calls authenticated via API keys and OAuth">
          {isLoading ? (
            <div className="space-y-2">{[1, 2, 3, 4, 5].map((i) => <Skeleton key={i} className="h-10" />)}</div>
          ) : !logs?.length ? (
            <EmptyState icon={Activity} title="No API requests logged" description="API requests will appear here when keys are used" />
          ) : (
            <div className="space-y-1">
              {logs.slice(0, 30).map((log) => (
                <div key={log.id} className="flex items-center gap-2 p-2 rounded border border-border text-[10px]">
                  <Badge variant="outline" className={cn(
                    "text-[9px] font-mono",
                    log.statusCode >= 200 && log.statusCode < 300 ? "text-success" : "",
                    log.statusCode >= 400 && log.statusCode < 500 ? "text-warning" : "",
                    log.statusCode >= 500 ? "text-destructive" : ""
                  )}>
                    {log.method} {log.statusCode}
                  </Badge>
                  <code className="flex-1 truncate text-muted-foreground">{log.endpoint}</code>
                  {log.apiKeyPrefix && <span className="text-muted-foreground font-mono">{log.apiKeyPrefix}••••</span>}
                  {log.responseTimeMs && <span className="text-muted-foreground">{log.responseTimeMs}ms</span>}
                  {log.ipAddress && <span className="text-muted-foreground">{log.ipAddress}</span>}
                </div>
              ))}
            </div>
          )}
        </SectionCard>

        <SectionCard title="Platform Events" description="Domain events published across the platform">
          {!events?.length ? (
            <EmptyState icon={Globe} title="No platform events" description="Domain events will appear here as the platform operates" />
          ) : (
            <div className="space-y-1">
              {events.slice(0, 20).map((ev) => (
                <div key={ev.id} className="flex items-center gap-2 p-2 rounded border border-border text-[10px]">
                  <Badge variant="outline" className="text-[9px] capitalize">{ev.eventCategory}</Badge>
                  <code className="flex-1 truncate text-primary">{ev.eventType}</code>
                  <span className="text-muted-foreground truncate max-w-[150px]">{ev.aggregateName || ev.aggregateId}</span>
                  {ev.publishedAt && <span className="text-muted-foreground">{new Date(ev.publishedAt).toLocaleString()}</span>}
                </div>
              ))}
            </div>
          )}
        </SectionCard>
      </div>
    </div>
  );
}