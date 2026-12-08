"use client";
import React, { useState, useEffect, useMemo } from "react";
import { useParams, useNavigate } from "@/lib/navigation";
import {
  ArrowLeft, MapPin, Clock, Phone, Navigation, FileText, ShieldCheck,
  HardHat, Package, Camera, ChevronRight, AlertTriangle, User,
} from "lucide-react";
import { useWorkOrder, useChangeWorkOrderStatus, useCurrentMember } from "@/lib/hooks/useOps";
import { useConnectivity } from "@/lib/offline/useConnectivity";
import { getCachedWorkOrder } from "@/lib/offline/prefetchService";
import { enqueueOperation } from "@/lib/offline/syncQueue";
import { processSyncQueue } from "@/lib/offline/syncEngine";
import { WOStatusBadge, WOPriorityBadge } from "@/components/ops/StatusBadges";
import { formatTime, formatDate } from "@/lib/format";
import { toast } from "@/components/ui/use-toast";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import MobileJsaForm from "@/components/mobile/MobileJsaForm";
import MobileDlrForm from "@/components/mobile/MobileDlrForm";
import MobilePhotoCapture from "@/components/mobile/MobilePhotoCapture";

const TABS = [
  { key: "overview", label: "Overview", icon: FileText },
  { key: "safety", label: "Safety", icon: ShieldCheck },
  { key: "work", label: "Work", icon: HardHat },
  { key: "photos", label: "Photos", icon: Camera },
  { key: "dlr", label: "DLR", icon: FileText },
];

const STATUS_ACTIONS = [
  { from: "dispatched", to: "en_route", label: "En Route" },
  { from: "en_route", to: "on_site", label: "Arrived" },
  { from: "on_site", to: "in_progress", label: "Start Work", requiresNoJsa: true },
  { from: "in_progress", to: "work_complete", label: "Complete" },
  { from: "work_complete", to: "pending_review", label: "Submit" },
];

export default function MobileWorkOrderDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const conn = useConnectivity();
  const { data: me } = useCurrentMember();
  const { data: serverWO, isLoading } = useWorkOrder(id);
  const statusMut = useChangeWorkOrderStatus();
  const [cachedWO, setCachedWO] = useState(null);
  const [tab, setTab] = useState("overview");

  useEffect(() => {
    getCachedWorkOrder(id).then(setCachedWO);
  }, [id]);

  const wo = conn.state !== "offline" && serverWO ? serverWO : (serverWO || cachedWO);

  const changeStatus = (toStatus) => {
    if (conn.state === "offline") {
      enqueueOperation({
        entityType: "work_order_status",
        serverEntityId: wo.id,
        operationType: "status_change",
        payload: { workOrderId: wo.id, toStatus, changedByMembershipId: me?.id, changedByName: me ? `${me.firstName} ${me.lastName}` : "User" },
        priority: 1,
      });
      toast({ title: "Status change queued", description: "Will sync when online" });
    } else {
      statusMut.mutate(
        { workOrder: wo, toStatus, changedByMembershipId: me?.id, changedByName: me ? `${me.firstName} ${me.lastName}` : "User" },
        { onSuccess: () => toast({ title: `Marked ${toStatus.replace("_", " ")}` }) }
      );
    }
  };

  if (isLoading && !wo) {
    return <div className="flex items-center justify-center h-full"><div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin" /></div>;
  }

  if (!wo) {
    return (
      <div className="flex flex-col items-center justify-center h-full gap-3 p-6 text-center">
        <AlertTriangle className="w-8 h-8 text-muted-foreground" />
        <p className="text-sm font-medium">Work order not found</p>
        <p className="text-xs text-muted-foreground">This job may not be cached for offline access.</p>
        <Button variant="outline" size="sm" onClick={() => navigate("/mobile/jobs")}>Back to Jobs</Button>
      </div>
    );
  }

  const mapUrl = wo.siteName ? `https://maps.apple.com/?q=${encodeURIComponent(wo.siteName)}` : null;
  const phone = wo.customerPhone || wo.contactPhone;
  const availableActions = STATUS_ACTIONS.filter((a) => a.from === wo.status && (!a.requiresNoJsa || !wo.jsaRequired));

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="px-4 py-3 border-b border-border bg-card/50">
        <button onClick={() => navigate(-1)} className="flex items-center gap-1 text-xs text-muted-foreground mb-2">
          <ArrowLeft className="w-3.5 h-3.5" /> Back
        </button>
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <span className="text-xs font-mono text-primary">{wo.workOrderNumber}</span>
            <h1 className="text-base font-semibold leading-tight">{wo.title}</h1>
          </div>
          <WOPriorityBadge priority={wo.priority} />
        </div>
        <div className="mt-2"><WOStatusBadge status={wo.status} /></div>
      </div>

      {/* Status quick actions — large touch targets */}
      {availableActions.length > 0 && (
        <div className="px-4 py-3 border-b border-border bg-card/30">
          <div className="grid grid-cols-2 gap-2">
            {availableActions.map((a) => (
              <Button key={a.to} size="lg" className="h-12" onClick={() => changeStatus(a.to)}>
                {a.label}
              </Button>
            ))}
          </div>
        </div>
      )}

      {/* Quick action row — navigate, call, JSA */}
      <div className="px-4 py-2 flex gap-2 border-b border-border">
        {mapUrl && (
          <Button variant="outline" size="sm" className="h-10 flex-1 gap-1.5" asChild>
            <a href={mapUrl} target="_blank" rel="noreferrer"><Navigation className="w-4 h-4" /> Navigate</a>
          </Button>
        )}
        {phone && (
          <Button variant="outline" size="sm" className="h-10 flex-1 gap-1.5" asChild>
            <a href={`tel:${phone}`}><Phone className="w-4 h-4" /> Call</a>
          </Button>
        )}
        {wo.jsaRequired && (
          <Button variant="outline" size="sm" className="h-10 flex-1 gap-1.5" onClick={() => navigate(`/safety/jsa/new?wo=${wo.id}`)}>
            <ShieldCheck className="w-4 h-4" /> JSA
          </Button>
        )}
      </div>

      {/* Tabs — scrollable, large touch targets */}
      <div className="flex gap-1 px-2 py-2 overflow-x-auto border-b border-border bg-card/30">
        {TABS.map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.key}
              onClick={() => setTab(t.key)}
              className={cn(
                "flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium whitespace-nowrap transition-colors min-h-[40px]",
                tab === t.key ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-accent"
              )}
            >
              <Icon className="w-3.5 h-3.5" /> {t.label}
            </button>
          );
        })}
      </div>

      {/* Tab content */}
      <div className="flex-1 overflow-y-auto px-4 py-4">
        {tab === "overview" && <OverviewTab wo={wo} />}
        {tab === "safety" && <SafetyTab wo={wo} me={me} />}
        {tab === "work" && <WorkTab wo={wo} me={me} />}
        {tab === "photos" && <PhotosTab wo={wo} me={me} />}
        {tab === "dlr" && <DLRTab wo={wo} me={me} />}
      </div>
    </div>
  );
}

function InfoRow({ icon: Icon, label, value }) {
  return (
    <div className="flex items-start gap-3 py-2">
      <Icon className="w-4 h-4 text-muted-foreground shrink-0 mt-0.5" />
      <div className="min-w-0">
        <p className="text-[10px] text-muted-foreground uppercase tracking-wider">{label}</p>
        <p className="text-sm">{value || "—"}</p>
      </div>
    </div>
  );
}

function OverviewTab({ wo }) {
  return (
    <div className="space-y-4">
      <div className="rounded-lg border border-border bg-card p-3">
        <InfoRow icon={MapPin} label="Location" value={wo.siteName || wo.customerName} />
        <InfoRow icon={Clock} label="Schedule" value={wo.scheduledStartAt ? `${formatDate(wo.scheduledStartAt)} ${formatTime(wo.scheduledStartAt)} – ${formatTime(wo.scheduledEndAt)}` : "Unscheduled"} />
        <InfoRow icon={HardHat} label="Crew" value={wo.assignedCrewName} />
        <InfoRow icon={User} label="Supervisor" value={wo.fieldSupervisorName} />
      </div>
      {wo.description && (
        <div className="rounded-lg border border-border bg-card p-3">
          <p className="text-[10px] text-muted-foreground uppercase tracking-wider mb-1">Scope</p>
          <p className="text-sm leading-relaxed">{wo.description}</p>
        </div>
      )}
    </div>
  );
}

function SafetyTab({ wo, me }) {
  if (!wo.jsaRequired) {
    return <div className="text-center py-8 text-sm text-muted-foreground">No safety requirements for this job.</div>;
  }
  return (
    <div className="space-y-3">
      <div className="rounded-lg border border-warning/30 bg-warning/10 p-3">
        <div className="flex items-center gap-2 mb-1">
          <ShieldCheck className="w-4 h-4 text-warning" />
          <span className="text-sm font-medium">JSA Required</span>
        </div>
        <p className="text-xs text-muted-foreground">Complete Job Safety Analysis before starting work.</p>
      </div>
      <MobileJsaForm workOrder={wo} member={me} onSaved={() => toast({ title: "JSA submitted" })} />
    </div>
  );
}

function WorkTab({ wo, me }) {
  return (
    <div className="space-y-3">
      <p className="text-xs font-medium text-muted-foreground">Daily Labor Report</p>
      <MobileDlrForm workOrder={wo} member={me} onSaved={() => toast({ title: "DLR submitted" })} />
    </div>
  );
}

function PhotosTab({ wo, me }) {
  return <MobilePhotoCapture workOrder={wo} member={me} />;
}

function DLRTab({ wo, me }) {
  return (
    <div className="space-y-3">
      <MobileDlrForm workOrder={wo} member={me} onSaved={() => toast({ title: "DLR submitted" })} />
    </div>
  );
}