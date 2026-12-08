import React from "react";
import { Radio, Activity, ArrowRight, Bell } from "lucide-react";
import PageHeader from "@/components/shared/PageHeader";
import SectionCard from "@/components/shared/SectionCard";
import EnterpriseNav from "@/components/enterprise/EnterpriseNav";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/shared/States";
import EmptyState from "@/components/shared/EmptyState";
import { WEBHOOK_EVENTS } from "@/lib/enterprise/enterpriseConfig";
import { useDomainEvents, useEventSubscriptions } from "@/lib/hooks/useEnterprise";
import { cn } from "@/lib/utils";

export default function EventBus() {
  const { data: events, isLoading } = useDomainEvents();
  const { data: subscriptions } = useEventSubscriptions();

  const categories = [...new Set(WEBHOOK_EVENTS.map((e) => e.category))];

  return (
    <div className="flex h-full">
      <EnterpriseNav />
      <div className="flex-1 overflow-y-auto p-6 space-y-6">
        <PageHeader
          icon={Radio}
          title="Event Bus"
          description="Internal event stream for cross-module communication and subscribers"
        />

        <SectionCard title="Event Categories" description="Standardized domain event categories published by modules">
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2">
            {categories.map((cat) => {
              const count = WEBHOOK_EVENTS.filter((e) => e.category === cat).length;
              return (
                <div key={cat} className="p-2.5 rounded-lg border border-border">
                  <p className="text-xs font-medium capitalize">{cat}</p>
                  <p className="text-[10px] text-muted-foreground">{count} event types</p>
                </div>
              );
            })}
          </div>
        </SectionCard>

        <SectionCard title="Event Catalog" description="All publishable domain events in the system">
          <div className="space-y-1">
            {WEBHOOK_EVENTS.map((e) => (
              <div key={e.key} className="flex items-center gap-2 p-2 rounded border border-border">
                <Badge variant="outline" className="text-[9px] capitalize">{e.category}</Badge>
                <code className="text-[10px] font-mono text-primary flex-1 truncate">{e.key}</code>
                <p className="text-[10px] text-muted-foreground truncate max-w-[300px]">{e.description}</p>
              </div>
            ))}
          </div>
        </SectionCard>

        <SectionCard title="Recent Events" description="Latest published domain events">
          {isLoading ? (
            <div className="space-y-2">{[1, 2, 3].map((i) => <Skeleton key={i} className="h-12" />)}</div>
          ) : !events?.length ? (
            <EmptyState icon={Activity} title="No events published" description="Domain events will appear here as modules publish them" />
          ) : (
            <div className="space-y-1">
              {events.slice(0, 20).map((ev) => (
                <div key={ev.id} className="flex items-center gap-2 p-2 rounded border border-border">
                  <div className="grid place-items-center h-6 w-6 rounded bg-primary/10 text-primary shrink-0">
                    <ArrowRight className="w-3 h-3" />
                  </div>
                  <code className="text-[10px] font-mono text-primary flex-1 truncate">{ev.eventType}</code>
                  <span className="text-[10px] text-muted-foreground truncate max-w-[150px]">{ev.aggregateName || ev.aggregateId}</span>
                  <Badge variant="outline" className="text-[9px]">{ev.subscriberCount || 0} subs</Badge>
                  {ev.publishedAt && <span className="text-[10px] text-muted-foreground">{new Date(ev.publishedAt).toLocaleTimeString()}</span>}
                </div>
              ))}
            </div>
          )}
        </SectionCard>

        <SectionCard title="Subscribers" description="Active event subscriptions from internal modules and integrations">
          {!subscriptions?.length ? (
            <EmptyState icon={Bell} title="No event subscribers" description="Subscriptions from automations, webhooks, and plugins will appear here" />
          ) : (
            <div className="space-y-1">
              {subscriptions.map((sub) => (
                <div key={sub.id} className="flex items-center gap-2 p-2 rounded border border-border">
                  <div className={cn("grid place-items-center h-6 w-6 rounded shrink-0", sub.isActive ? "bg-success/10 text-success" : "bg-muted text-muted-foreground")}>
                    <Bell className="w-3 h-3" />
                  </div>
                  <p className="text-xs font-medium flex-1 truncate">{sub.subscriberName}</p>
                  <Badge variant="outline" className="text-[9px] capitalize">{sub.subscriberType}</Badge>
                  <span className="text-[10px] text-muted-foreground">{sub.totalEventsReceived || 0} received</span>
                </div>
              ))}
            </div>
          )}
        </SectionCard>
      </div>
    </div>
  );
}