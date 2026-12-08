"use client";
import React, { useEffect, useState, useMemo } from "react";
import { useNavigate } from "@/lib/navigation";
import {
  HardHat, MapPin, Clock, Navigation, Phone, ShieldCheck, FileText,
  AlertTriangle, Calendar, ChevronRight, RefreshCw,
} from "lucide-react";
import { useCurrentMember, useWorkOrders, useMemberAssignments, useChangeWorkOrderStatus } from "@/lib/hooks/useOps";
import { useConnectivity } from "@/lib/offline/useConnectivity";
import { prefetchAssignments, getCachedWorkOrders } from "@/lib/offline/prefetchService";
import { enqueueOperation } from "@/lib/offline/syncQueue";
import { processSyncQueue } from "@/lib/offline/syncEngine";
import { SYNC_STATUS } from "@/lib/offline/fieldDB";
import { WOStatusBadge, WOPriorityBadge } from "@/components/ops/StatusBadges";
import { formatTime, formatDate } from "@/lib/format";
import { toast } from "@/components/ui/use-toast";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const isToday = (d) => d && new Date(d).toDateString() === new Date().toDateString();
const isTomorrow = (d) => {
  if (!d) return false;
  const tom = new Date(); tom.setDate(tom.getDate() + 1);
  return new Date(d).toDateString() === tom.toDateString();
};

export default function MobileHome() {
  const navigate = useNavigate();
  const conn = useConnectivity();
  const { data: me } = useCurrentMember();
  const { data: serverWOs, isLoading } = useWorkOrders();
  const { data: assignments } = useMemberAssignments(me?.id);
  const statusMut = useChangeWorkOrderStatus();
  const [cachedWOs, setCachedWOs] = useState([]);
  const [prefetching, setPrefetching] = useState(false);

  // Use server data when online, cached data when offline
  const workOrders = useMemo(() => {
    if (conn.state !== "offline" && serverWOs) return serverWOs;
    return cachedWOs;
  }, [conn.state, serverWOs, cachedWOs]);

  const myWOs = useMemo(() => {
    if (!workOrders || !me) return [];
    return workOrders.filter(
      (w) => (w.assignedMemberIds || []).includes(me.id) || w.fieldSupervisorMembershipId === me.id
    );
  }, [workOrders, me]);

  const today = myWOs.filter((w) => isToday(w.scheduledStartAt));
  const tomorrow = myWOs.filter((w) => isTomorrow(w.scheduledStartAt));
  const unscheduled = myWOs.filter((w) => !w.scheduledStartAt && !["completed", "cancelled"].includes(w.status));
  const needsAck = myWOs.filter((w) => {
    const a = (assignments || []).find((x) => x.workOrderId === w.id);
    return a && (a.status === "assigned" || a.status === "notified");
  });
  const jsaRequired = myWOs.filter((w) => w.jsaRequired && w.status === "on_site");
  const inProgress = myWOs.filter((w) => ["on_site", "in_progress"].includes(w.status));

  // Load cached data and prefetch when online
  useEffect(() => {
    if (me?.id) {
      getCachedWorkOrders(me.id).then(setCachedWOs);
      if (conn.state !== "offline") {
        setPrefetching(true);
        prefetchAssignments(me.id).finally(() => setPrefetching(false));
      }
    }
  }, [me?.id, conn.state]);

  // Auto-sync when connectivity returns
  useEffect(() => {
    if (conn.state !== "offline") processSyncQueue();
  }, [conn.state]);

  const currentJob = inProgress[0] || today[0];

  const changeStatus = (wo, toStatus) => {
    if (conn.state === "offline") {
      enqueueOperation({
        entityType: "work_order_status",
        serverEntityId: wo.id,
        operationType: "status_change",
        payload: { workOrderId: wo.id, toStatus, changedByMembershipId: me?.id, changedByName: me ? `${me.firstName} ${me.lastName}` : "User" },
        priority: 1,
      });
      toast({ title: `Status change queued (offline)`, description: `Will sync when online` });
    } else {
      statusMut.mutate(
        { workOrder: wo, toStatus, changedByMembershipId: me?.id, changedByName: me ? `${me.firstName} ${me.lastName}` : "User" },
        { onSuccess: () => toast({ title: `Marked ${toStatus.replace("_", " ")}` }) }
      );
    }
  };

  if (isLoading && !me) {
    return <div className="flex items-center justify-center h-full"><RefreshCw className="w-5 h-5 animate-spin text-primary" /></div>;
  }

  return (
    <div className="px-4 py-3 space-y-4">
      {/* Sync/prefetch status */}
      <div className="flex items-center justify-between text-[11px] text-muted-foreground">
        <span>{prefetching ? "Caching today's jobs…" : `${today.length} job${today.length !== 1 ? "s" : ""} today`}</span>
        <button onClick={() => conn.state !== "offline" && processSyncQueue()} className="flex items-center gap-1 hover:text-foreground">
          <RefreshCw className="w-3 h-3" /> Sync
        </button>
      </div>

      {/* Current Job — visually dominant */}
      {currentJob ? (
        <CurrentJobCard wo={currentJob} onStatus={changeStatus} onOpen={() => navigate(`/mobile/work-orders/${currentJob.id}`)} />
      ) : (
        <div className="rounded-xl border border-border bg-card p-6 text-center">
          <HardHat className="w-8 h-8 text-muted-foreground mx-auto mb-2" />
          <p className="text-sm font-medium">No active job</p>
          <p className="text-xs text-muted-foreground mt-1">Check Jobs for upcoming assignments</p>
        </div>
      )}

      {/* Alerts */}
      {(needsAck.length > 0 || jsaRequired.length > 0) && (
        <div className="space-y-2">
          {needsAck.length > 0 && (
            <AlertRow icon={AlertTriangle} color="text-warning" label={`${needsAck.length} awaiting acknowledgment`} onClick={() => navigate("/mobile/jobs")} />
          )}
          {jsaRequired.length > 0 && (
            <AlertRow icon={ShieldCheck} color="text-warning" label={`${jsaRequired.length} JSA required`} onClick={() => navigate("/mobile/jobs")} />
          )}
        </div>
      )}

      {/* Today's jobs list */}
      {today.length > 1 && (
        <div>
          <h2 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2 px-1">Today</h2>
          <div className="space-y-2">
            {today.filter((w) => w.id !== currentJob?.id).map((wo) => (
              <JobRow key={wo.id} wo={wo} onClick={() => navigate(`/mobile/work-orders/${wo.id}`)} />
            ))}
          </div>
        </div>
      )}

      {/* Tomorrow */}
      {tomorrow.length > 0 && (
        <div>
          <h2 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2 px-1">Tomorrow</h2>
          <div className="space-y-2">
            {tomorrow.map((wo) => (
              <JobRow key={wo.id} wo={wo} onClick={() => navigate(`/mobile/work-orders/${wo.id}`)} />
            ))}
          </div>
        </div>
      )}

      {/* Unscheduled */}
      {unscheduled.length > 0 && (
        <div>
          <h2 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2 px-1">Unscheduled</h2>
          <div className="space-y-2">
            {unscheduled.map((wo) => (
              <JobRow key={wo.id} wo={wo} onClick={() => navigate(`/mobile/work-orders/${wo.id}`)} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function CurrentJobCard({ wo, onStatus, onOpen }) {
  const mapUrl = wo.siteName ? `https://maps.apple.com/?q=${encodeURIComponent(wo.siteName)}` : null;
  const phone = wo.customerPhone || wo.contactPhone;

  return (
    <div className="rounded-xl border-2 border-primary/30 bg-card p-4 shadow-lg">
      <div className="flex items-start justify-between gap-2 mb-2">
        <div className="min-w-0">
          <span className="text-xs font-mono font-medium text-primary">{wo.workOrderNumber}</span>
          <h2 className="text-base font-semibold leading-tight mt-0.5">{wo.title}</h2>
        </div>
        <WOStatusBadge status={wo.status} />
      </div>

      <div className="space-y-1.5 mb-3 text-sm">
        <div className="flex items-center gap-2 text-muted-foreground">
          <MapPin className="w-4 h-4 shrink-0" />
          <span className="truncate">{wo.siteName || wo.customerName}</span>
        </div>
        <div className="flex items-center gap-2 text-muted-foreground">
          <Clock className="w-4 h-4 shrink-0" />
          <span>{wo.scheduledStartAt ? `${formatTime(wo.scheduledStartAt)} – ${formatTime(wo.scheduledEndAt)}` : "Unscheduled"}</span>
        </div>
      </div>

      {wo.jsaRequired && (
        <div className="flex items-center gap-2 rounded-lg bg-warning/10 border border-warning/30 px-3 py-2 mb-3">
          <ShieldCheck className="w-4 h-4 text-warning shrink-0" />
          <span className="text-xs text-warning-foreground">JSA Required</span>
        </div>
      )}

      {/* Large touch-friendly action buttons */}
      <div className="grid grid-cols-3 gap-2">
        <Button size="lg" className="h-12 text-xs gap-1" onClick={onOpen}>
          <FileText className="w-4 h-4" /> Open
        </Button>
        {mapUrl && (
          <Button size="lg" variant="outline" className="h-12 text-xs gap-1" asChild>
            <a href={mapUrl} target="_blank" rel="noreferrer"><Navigation className="w-4 h-4" /> Navigate</a>
          </Button>
        )}
        {phone && (
          <Button size="lg" variant="outline" className="h-12 text-xs gap-1" asChild>
            <a href={`tel:${phone}`}><Phone className="w-4 h-4" /> Call</a>
          </Button>
        )}
      </div>

      {/* Status quick actions */}
      <div className="flex flex-wrap gap-2 mt-2">
        {wo.status === "dispatched" && (
          <Button size="sm" className="h-10 flex-1" onClick={() => onStatus(wo, "en_route")}>En Route</Button>
        )}
        {wo.status === "en_route" && (
          <Button size="sm" className="h-10 flex-1" onClick={() => onStatus(wo, "on_site")}>Arrived</Button>
        )}
        {wo.status === "on_site" && !wo.jsaRequired && (
          <Button size="sm" className="h-10 flex-1" onClick={() => onStatus(wo, "in_progress")}>Start Work</Button>
        )}
        {wo.status === "on_site" && wo.jsaRequired && (
          <Button size="sm" variant="outline" className="h-10 flex-1" onClick={onOpen}>Start JSA</Button>
        )}
        {wo.status === "in_progress" && (
          <Button size="sm" variant="outline" className="h-10 flex-1" onClick={() => onStatus(wo, "work_complete")}>Complete</Button>
        )}
      </div>
    </div>
  );
}

function JobRow({ wo, onClick }) {
  return (
    <button
      onClick={onClick}
      className="w-full flex items-center gap-3 rounded-lg border border-border bg-card p-3 text-left active:bg-accent transition-colors min-h-[56px]"
    >
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2 mb-0.5">
          <span className="text-[10px] font-mono text-primary">{wo.workOrderNumber}</span>
          <WOPriorityBadge priority={wo.priority} />
        </div>
        <p className="text-sm font-medium truncate">{wo.title}</p>
        <p className="text-xs text-muted-foreground truncate">{wo.customerName} · {wo.scheduledStartAt ? formatTime(wo.scheduledStartAt) : "Unscheduled"}</p>
      </div>
      <WOStatusBadge status={wo.status} />
      <ChevronRight className="w-4 h-4 text-muted-foreground shrink-0" />
    </button>
  );
}

function AlertRow({ icon: Icon, color, label, onClick }) {
  return (
    <button onClick={onClick} className="w-full flex items-center gap-2 rounded-lg border border-border bg-card p-3 active:bg-accent transition-colors">
      <Icon className={cn("w-4 h-4 shrink-0", color)} />
      <span className="text-xs font-medium flex-1 text-left">{label}</span>
      <ChevronRight className="w-4 h-4 text-muted-foreground" />
    </button>
  );
}