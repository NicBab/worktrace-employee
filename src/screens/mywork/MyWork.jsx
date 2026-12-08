import React, { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  HardHat, ClipboardList, MapPin, Clock, Phone, Navigation, ShieldCheck,
  CheckCircle2, XCircle, Calendar, FileText,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import PageHeader from "@/components/shared/PageHeader";
import SectionCard from "@/components/shared/SectionCard";
import EmptyState from "@/components/shared/EmptyState";
import { TableSkeleton } from "@/components/shared/States";
import { WOStatusBadge, WOPriorityBadge } from "@/components/ops/StatusBadges";
import { useCurrentMember, useMemberAssignments, useWorkOrders, useAcknowledgeAssignment, useDeclineAssignment, useChangeWorkOrderStatus } from "@/lib/hooks/useOps";
import { formatTime } from "@/lib/format";
import { toast } from "@/components/ui/use-toast";

const isToday = (d) => {
  if (!d) return false;
  return new Date(d).toDateString() === new Date().toDateString();
};

export default function MyWork() {
  const { data: me } = useCurrentMember();
  const { data: assignments } = useMemberAssignments(me?.id);
  const { data: workOrders, isLoading } = useWorkOrders();
  const ackMut = useAcknowledgeAssignment();
  const declineMut = useDeclineAssignment();
  const statusMut = useChangeWorkOrderStatus();
  const [declineOpen, setDeclineOpen] = useState(null);
  const [declineReason, setDeclineReason] = useState("");

  const myWOs = useMemo(() => {
    if (!workOrders || !me) return [];
    return workOrders.filter((w) => (w.assignedMemberIds || []).includes(me.id) || w.fieldSupervisorMembershipId === me.id);
  }, [workOrders, me]);

  const today = myWOs.filter((w) => isToday(w.scheduledStartAt));
  const upcoming = myWOs.filter((w) => !isToday(w.scheduledStartAt) && !["completed", "cancelled"].includes(w.status));
  const past = myWOs.filter((w) => ["completed", "cancelled"].includes(w.status)).slice(0, 5);

  const assignmentByWO = useMemo(() => {
    const map = {};
    (assignments || []).forEach((a) => { map[a.workOrderId] = a; });
    return map;
  }, [assignments]);

  const acknowledge = (wo) => {
    const a = assignmentByWO[wo.id];
    if (!a) { toast({ title: "Assignment not found", variant: "destructive" }); return; }
    ackMut.mutate({ id: a.id, workOrderId: wo.id }, {
      onSuccess: () => toast({ title: "Assignment acknowledged" }),
      onError: (err) => toast({ title: "Error", description: err.message, variant: "destructive" }),
    });
  };

  const changeStatus = (wo, toStatus) => {
    statusMut.mutate({ workOrder: wo, toStatus, changedByMembershipId: me?.id, changedByName: me ? `${me.firstName} ${me.lastName}` : "User" }, {
      onSuccess: () => toast({ title: `Status changed to ${toStatus.replace("_", " ")}` }),
      onError: (err) => toast({ title: "Cannot change status", description: err.message, variant: "destructive" }),
    });
  };

  const submitDecline = () => {
    if (!declineReason.trim()) { toast({ title: "Reason required", variant: "destructive" }); return; }
    const wo = myWOs.find((w) => assignmentByWO[w.id]?.id === declineOpen);
    declineMut.mutate({ id: declineOpen, reason: declineReason, workOrderId: wo?.id }, {
      onSuccess: () => { toast({ title: "Assignment declined" }); setDeclineOpen(null); setDeclineReason(""); },
      onError: (err) => toast({ title: "Error", description: err.message, variant: "destructive" }),
    });
  };

  if (isLoading || !me) return <TableSkeleton />;

  return (
    <div className="space-y-6 wt-animate-in">
      <PageHeader
        breadcrumbs={[{ label: "My Work" }]}
        title="My Work"
        description={`Today's assignments and upcoming work for ${me.firstName} ${me.lastName}.`}
        icon={HardHat}
      />

      {today.length === 0 && upcoming.length === 0 ? (
        <SectionCard>
          <EmptyState icon={ClipboardList} title="No assignments" description="You have no active work assignments. Check back later or contact your dispatcher." />
        </SectionCard>
      ) : (
        <>
          {today.length > 0 && (
            <div>
              <h2 className="text-sm font-medium mb-3 flex items-center gap-2"><Calendar className="w-4 h-4 text-primary" /> Today</h2>
              <div className="space-y-3">
                {today.map((wo) => (
                  <WorkAssignmentCard key={wo.id} wo={wo} assignment={assignmentByWO[wo.id]} onAck={() => acknowledge(wo)} onDecline={() => setDeclineOpen(assignmentByWO[wo.id]?.id)} onStatus={(s) => changeStatus(wo, s)} busy={statusMut.isPending || ackMut.isPending} />
                ))}
              </div>
            </div>
          )}

          {upcoming.length > 0 && (
            <div>
              <h2 className="text-sm font-medium mb-3 flex items-center gap-2"><Clock className="w-4 h-4 text-muted-foreground" /> Upcoming</h2>
              <div className="space-y-3">
                {upcoming.map((wo) => (
                  <WorkAssignmentCard key={wo.id} wo={wo} assignment={assignmentByWO[wo.id]} onAck={() => acknowledge(wo)} onDecline={() => setDeclineOpen(assignmentByWO[wo.id]?.id)} onStatus={(s) => changeStatus(wo, s)} busy={statusMut.isPending || ackMut.isPending} />
                ))}
              </div>
            </div>
          )}

          {past.length > 0 && (
            <div>
              <h2 className="text-sm font-medium mb-3 text-muted-foreground">Recent</h2>
              <div className="space-y-2">
                {past.map((wo) => (
                  <div key={wo.id} className="flex items-center justify-between rounded-lg border border-border p-3 opacity-70">
                    <div className="min-w-0"><p className="text-sm font-medium truncate">{wo.title}</p><p className="text-xs text-muted-foreground font-mono">{wo.workOrderNumber}</p></div>
                    <WOStatusBadge status={wo.status} />
                  </div>
                ))}
              </div>
            </div>
          )}
        </>
      )}

      {declineOpen && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-black/50" onClick={() => setDeclineOpen(null)}>
          <div className="wt-elevated p-6 max-w-md w-full mx-4" onClick={(e) => e.stopPropagation()}>
            <h3 className="text-sm font-semibold mb-1">Decline assignment</h3>
            <p className="text-xs text-muted-foreground mb-3">A reason is required.</p>
            <textarea value={declineReason} onChange={(e) => setDeclineReason(e.target.value)} rows={3} placeholder="Reason…" className="w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm" autoFocus />
            <div className="flex justify-end gap-2 mt-3">
              <Button variant="outline" size="sm" onClick={() => setDeclineOpen(null)}>Cancel</Button>
              <Button size="sm" onClick={submitDecline} disabled={declineMut.isPending}>{declineMut.isPending ? "Saving…" : "Decline"}</Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function WorkAssignmentCard({ wo, assignment, onAck, onDecline, onStatus, busy }) {
  const navigate = useNavigate();
  const mapUrl = wo.siteName ? `https://maps.google.com/?q=${encodeURIComponent(wo.siteName)}` : "#";

  return (
    <SectionCard>
      <div className="flex items-start justify-between gap-3 mb-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs font-mono font-medium text-primary">{wo.workOrderNumber}</span>
            <WOPriorityBadge priority={wo.priority} />
          </div>
          <h3 className="text-sm font-medium">{wo.title}</h3>
        </div>
        <WOStatusBadge status={wo.status} />
      </div>

      <div className="grid grid-cols-2 gap-3 text-xs text-muted-foreground mb-3">
        <div className="flex items-center gap-1.5"><MapPin className="w-3 h-3 shrink-0" /> {wo.siteName || wo.customerName}</div>
        <div className="flex items-center gap-1.5"><Clock className="w-3 h-3 shrink-0" /> {wo.scheduledStartAt ? `${formatTime(wo.scheduledStartAt)} – ${formatTime(wo.scheduledEndAt)}` : "Unscheduled"}</div>
        <div className="flex items-center gap-1.5"><HardHat className="w-3 h-3 shrink-0" /> {wo.assignedCrewName || "—"}</div>
        <div className="flex items-center gap-1.5"><ShieldCheck className="w-3 h-3 shrink-0" /> {wo.fieldSupervisorName || "—"}</div>
      </div>

      {wo.jsaRequired && wo.status === "on_site" && (
        <div className="flex items-center gap-2 rounded-lg border border-amber-500/30 bg-amber-500/10 px-3 py-2 mb-3">
          <ShieldCheck className="w-4 h-4 text-amber-400 shrink-0" />
          <p className="text-xs text-amber-200">Job Safety Analysis is required before work may begin.</p>
        </div>
      )}

      {wo.description && <p className="text-xs text-foreground/80 mb-3 leading-relaxed">{wo.description}</p>}

      <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-border">
        {assignment && (assignment.status === "assigned" || assignment.status === "notified") && (
          <>
            <Button size="sm" variant="outline" className="h-8 gap-1" onClick={onAck} disabled={busy}><CheckCircle2 className="w-3.5 h-3.5" /> Acknowledge</Button>
            <Button size="sm" variant="ghost" className="h-8 gap-1 text-destructive" onClick={onDecline}><XCircle className="w-3.5 h-3.5" /> Decline</Button>
          </>
        )}
        {wo.status === "dispatched" && <Button size="sm" className="h-8 gap-1" onClick={() => onStatus("en_route")} disabled={busy}><Navigation className="w-3.5 h-3.5" /> Mark En Route</Button>}
        {wo.status === "en_route" && <Button size="sm" className="h-8 gap-1" onClick={() => onStatus("on_site")} disabled={busy}><MapPin className="w-3.5 h-3.5" /> Mark On Site</Button>}
        {wo.status === "on_site" && !wo.jsaRequired && <Button size="sm" className="h-8 gap-1" onClick={() => onStatus("in_progress")} disabled={busy}><HardHat className="w-3.5 h-3.5" /> Start Work</Button>}
        {wo.jsaRequired && wo.status === "on_site" && (
          <Button size="sm" variant="outline" className="h-8 gap-1" onClick={() => navigate(`/work-orders/${wo.id}`)}><ShieldCheck className="w-3.5 h-3.5" /> Begin JSA</Button>
        )}
        {["in_progress", "work_complete", "pending_review", "pending_signature"].includes(wo.status) && (
          <Button size="sm" variant="outline" className="h-8 gap-1" onClick={() => navigate(`/work-orders/${wo.id}`)}><FileText className="w-3.5 h-3.5" /> Daily Report</Button>
        )}
        <Button size="sm" variant="ghost" className="h-8 ml-auto" onClick={() => navigate(`/work-orders/${wo.id}`)}>Details</Button>
        <Button size="sm" variant="ghost" className="h-8 gap-1" asChild><a href={mapUrl} target="_blank" rel="noreferrer"><Navigation className="w-3.5 h-3.5" /> Navigate</a></Button>
      </div>
    </SectionCard>
  );
}