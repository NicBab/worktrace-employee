import React, { useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import {
  ClipboardList, Clock, MapPin, Users, ShieldCheck, AlertTriangle, ArrowLeft,
  Pencil, Phone, Mail, Navigation, HardHat, FileText,
  Activity as ActivityIcon, MessageSquare, CheckCircle2, XCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import PageHeader from "@/components/shared/PageHeader";
import SectionCard from "@/components/shared/SectionCard";
import EmptyState from "@/components/shared/EmptyState";
import { TableSkeleton } from "@/components/shared/States";
import ActivityTimeline from "@/components/shared/ActivityTimeline";
import { WOStatusBadge, WOPriorityBadge, AssignmentStatusBadge } from "@/components/ops/StatusBadges";
import StatusTransitionMenu from "@/components/ops/StatusTransitionMenu";
import ConflictItem from "@/components/ops/ConflictItem";
import { useWorkOrder, useAssignments, useStatusEvents, useConflicts, useCurrentMember, useAcknowledgeAssignment, useDeclineAssignment, useUpdateWorkOrder } from "@/lib/hooks/useOps";
import { useJsas, useDlrs, useCreateJsa, useCreateDlr } from "@/lib/hooks/useField";
import { useOrg } from "@/lib/org/OrgContext";
import { jsaGateBlocksInProgress, woStatusByKey } from "@/lib/ops/workOrderConfig";
import { JsaStatusBadge, DlrStatusBadge } from "@/components/field/FieldStatusBadges";
import JobExpensesTab from "@/components/finance/JobExpensesTab";
import { formatDate, formatTime, relativeTime, formatNumber } from "@/lib/format";
import { toast } from "@/components/ui/use-toast";
import { cn } from "@/lib/utils";



export default function WorkOrderDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { can } = useOrg();
  const { data: wo, isLoading } = useWorkOrder(id);
  const { data: assignments } = useAssignments(id);
  const { data: events } = useStatusEvents(id);
  const { data: conflicts } = useConflicts(id);
  const { data: me } = useCurrentMember();
  const { data: jsas } = useJsas(id);
  const { data: dlrs } = useDlrs(id);
  const ackMut = useAcknowledgeAssignment();
  const declineMut = useDeclineAssignment();
  const jsaCreateMut = useCreateJsa();
  const dlrCreateMut = useCreateDlr();
  const [declineOpen, setDeclineOpen] = useState(null);
  const [declineReason, setDeclineReason] = useState("");

  const handleCreateJsa = () => {
    if (!wo) return;
    jsaCreateMut.mutate({
      workOrderId: wo.id,
      workOrderNumber: wo.workOrderNumber,
      projectId: wo.projectId,
      projectName: wo.projectName,
      customerId: wo.customerId,
      customerName: wo.customerName,
      siteId: wo.siteId,
      siteName: wo.siteName,
      crewId: wo.assignedCrewId,
      crewName: wo.assignedCrewName,
      fieldSupervisorMembershipId: wo.fieldSupervisorMembershipId,
      fieldSupervisorName: wo.fieldSupervisorName,
      foremanMembershipId: wo.foremanMembershipId,
      foremanName: wo.foremanName,
      jobDescription: wo.title,
      scope: wo.scope || wo.description || "",
      workDate: new Date().toISOString().split("T")[0],
      createdByMembershipId: me?.id,
      createdByName: me ? `${me.firstName} ${me.lastName}` : "User",
    }, {
      onSuccess: (jsa) => { toast({ title: `JSA ${jsa.jsaNumber} created` }); navigate(`/safety/jsa/${jsa.id}`); },
      onError: (e) => toast({ title: "Error", description: e.message, variant: "destructive" }),
    });
  };

  const handleCreateDlr = () => {
    if (!wo) return;
    const today = new Date().toISOString().split("T")[0];
    const existingSeq = (dlrs || []).filter((d) => d.workDate === today).length + 1;
    dlrCreateMut.mutate({
      workOrderId: wo.id,
      workOrderNumber: wo.workOrderNumber,
      projectId: wo.projectId,
      projectName: wo.projectName,
      customerId: wo.customerId,
      customerName: wo.customerName,
      siteId: wo.siteId,
      siteName: wo.siteName,
      workDate: today,
      reportSequence: existingSeq,
      crewId: wo.assignedCrewId,
      crewName: wo.assignedCrewName,
      fieldSupervisorMembershipId: wo.fieldSupervisorMembershipId,
      fieldSupervisorName: wo.fieldSupervisorName,
      foremanMembershipId: wo.foremanMembershipId,
      foremanName: wo.foremanName,
      customerPoNumber: wo.customerPoNumber,
      customerReference: wo.customerReference,
      relatedJsaId: (jsas || []).find((j) => j.status === "approved")?.id,
      relatedJsaNumber: (jsas || []).find((j) => j.status === "approved")?.jsaNumber,
      createdByMembershipId: me?.id,
      createdByName: me ? `${me.firstName} ${me.lastName}` : "User",
    }, {
      onSuccess: (dlr) => { toast({ title: `DLR ${dlr.dlrNumber} created` }); navigate(`/dlr/${dlr.id}`); },
      onError: (e) => toast({ title: "Error", description: e.message, variant: "destructive" }),
    });
  };

  if (isLoading) return <TableSkeleton />;
  if (!wo) return <EmptyState icon={ClipboardList} title="Work order not found" action={<Button variant="outline" size="sm" onClick={() => navigate("/work-orders")}>Back to work orders</Button>} />;

  const activeConflicts = (conflicts || []).filter((c) => c.resolution === "open" || !c.resolution);
  const jsaBlocks = jsaGateBlocksInProgress(wo);
  const myAssignment = (assignments || []).find((a) => a.membershipId === me?.id);

  const acknowledge = () => {
    if (!myAssignment) return;
    ackMut.mutate({ id: myAssignment.id, workOrderId: id }, {
      onSuccess: () => toast({ title: "Assignment acknowledged" }),
      onError: (err) => toast({ title: "Error", description: err.message, variant: "destructive" }),
    });
  };

  const submitDecline = () => {
    if (!declineReason.trim()) { toast({ title: "Reason required", variant: "destructive" }); return; }
    declineMut.mutate({ id: declineOpen, reason: declineReason, workOrderId: id }, {
      onSuccess: () => { toast({ title: "Assignment declined" }); setDeclineOpen(null); setDeclineReason(""); },
      onError: (err) => toast({ title: "Error", description: err.message, variant: "destructive" }),
    });
  };

  return (
    <div className="space-y-6 wt-animate-in">
      <PageHeader
        breadcrumbs={[{ label: "Work Orders", to: "/work-orders" }, { label: wo.workOrderNumber }]}
        title={wo.title}
        description={`${wo.workOrderNumber} · ${wo.customerName || "—"}`}
        icon={ClipboardList}
        actions={
          <div className="flex items-center gap-2">
            <WOPriorityBadge priority={wo.priority} />
            {can("work_orders", "changeStatus") ? (
              <StatusTransitionMenu workOrder={wo} />
            ) : (
              <WOStatusBadge status={wo.status} />
            )}
            {can("work_orders", "edit") && <Button variant="outline" size="sm" className="gap-1"><Pencil className="w-3.5 h-3.5" /> Edit</Button>}
          </div>
        }
      />

      {/* JSA Safety Gate Banner */}
      {wo.jsaRequired && wo.status === "on_site" && (
        <div className="flex items-start gap-3 rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3">
          <ShieldCheck className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-medium text-amber-200">Job Safety Analysis is required before work may begin.</p>
            <p className="text-xs text-amber-300/80 mt-0.5">A completed and signed JSA must exist before transitioning to In Progress when safety enforcement is enabled.</p>
          </div>
        </div>
      )}

      {/* Conflict warnings */}
      {activeConflicts.length > 0 && (
        <SectionCard title="Scheduling Conflicts & Warnings" noBodyPadding>
          <div className="p-4 space-y-2">
            {activeConflicts.map((c) => <ConflictItem key={c.id} conflict={c} workOrderId={id} />)}
          </div>
        </SectionCard>
      )}

      <Tabs defaultValue="overview">
        <TabsList className="bg-muted/40 h-9 flex-wrap">
          <TabsTrigger value="overview" className="text-xs">Overview</TabsTrigger>
          <TabsTrigger value="dispatch" className="text-xs">Schedule & Dispatch</TabsTrigger>
          <TabsTrigger value="activity" className="text-xs">Activity</TabsTrigger>
          <TabsTrigger value="notes" className="text-xs">Notes</TabsTrigger>
          <TabsTrigger value="jsa" className="text-xs">Safety</TabsTrigger>
          <TabsTrigger value="dlr" className="text-xs">DLR</TabsTrigger>
          <TabsTrigger value="expenses" className="text-xs">Expenses</TabsTrigger>
        </TabsList>

        {/* Overview */}
        <TabsContent value="overview" className="mt-4">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            <div className="lg:col-span-2 space-y-4">
              <SectionCard title="Work details">
                <div className="space-y-3 text-sm">
                  {wo.description && <div><p className="text-xs text-muted-foreground mb-1">Problem / Request</p><p className="text-foreground/90 leading-relaxed">{wo.description}</p></div>}
                  {wo.scope && <div><p className="text-xs text-muted-foreground mb-1">Scope of work</p><p className="text-foreground/90 leading-relaxed">{wo.scope}</p></div>}
                  {wo.internalInstructions && <div><p className="text-xs text-muted-foreground mb-1">Internal instructions</p><p className="text-foreground/90 leading-relaxed">{wo.internalInstructions}</p></div>}
                  {wo.customerInstructions && <div><p className="text-xs text-muted-foreground mb-1">Customer-visible instructions</p><p className="text-foreground/90 leading-relaxed">{wo.customerInstructions}</p></div>}
                </div>
              </SectionCard>

              <SectionCard title="Customer & Site">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-xs text-muted-foreground mb-0.5">Customer</p>
                    {wo.customerId ? <Link to={`/customers/${wo.customerId}`} className="font-medium text-primary hover:underline">{wo.customerName}</Link> : <span>—</span>}
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground mb-0.5">Project</p>
                    {wo.projectId ? <Link to={`/projects/${wo.projectId}`} className="font-medium text-primary hover:underline">{wo.projectName}</Link> : <span className="text-muted-foreground">Standalone</span>}
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground mb-0.5">Site</p>
                    <p>{wo.siteName || "—"}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground mb-0.5">Type</p>
                    <p>{wo.workOrderTypeName || "—"}</p>
                  </div>
                </div>
              </SectionCard>

              {wo.tags && wo.tags.length > 0 && (
                <SectionCard title="Tags">
                  <div className="flex flex-wrap gap-1.5">{wo.tags.map((t) => <span key={t} className="rounded-md border border-border bg-muted/40 px-2 py-0.5 text-xs text-muted-foreground">{t}</span>)}</div>
                </SectionCard>
              )}
            </div>

            <div className="space-y-4">
              <SectionCard title="Schedule">
                <div className="space-y-2 text-sm">
                  {wo.scheduledStartAt ? (
                    <>
                      <div className="flex items-center gap-2"><Clock className="w-3.5 h-3.5 text-muted-foreground" /><span>{formatDate(wo.scheduledStartAt)}</span></div>
                      <p className="text-xs text-muted-foreground pl-5.5">{formatTime(wo.scheduledStartAt)} – {formatTime(wo.scheduledEndAt)}</p>
                    </>
                  ) : <p className="text-muted-foreground">Unscheduled</p>}
                  {wo.estimatedDurationMinutes && <p className="text-xs text-muted-foreground">Est. {Math.floor(wo.estimatedDurationMinutes/60)}h {wo.estimatedDurationMinutes%60}m</p>}
                </div>
              </SectionCard>

              <SectionCard title="Assignment">
                <div className="space-y-2 text-sm">
                  <div className="flex items-center justify-between"><span className="text-muted-foreground">Crew</span><span>{wo.assignedCrewName || "—"}</span></div>
                  <div className="flex items-center justify-between"><span className="text-muted-foreground">Supervisor</span><span>{wo.fieldSupervisorName || "—"}</span></div>
                  <div className="flex items-center justify-between"><span className="text-muted-foreground">Foreman</span><span>{wo.foremanName || "—"}</span></div>
                  {wo.assignedMemberNames && wo.assignedMemberNames.length > 0 && (
                    <div><p className="text-xs text-muted-foreground mb-1">Technicians</p><div className="flex flex-wrap gap-1">{wo.assignedMemberNames.map((n) => <span key={n} className="rounded border border-border px-1.5 py-0.5 text-xs">{n}</span>)}</div></div>
                  )}
                </div>
              </SectionCard>

              <SectionCard title="Requirements">
                <div className="space-y-2 text-sm">
                  {wo.jsaRequired && <p className="flex items-center gap-1.5 text-amber-300"><ShieldCheck className="w-3.5 h-3.5" /> JSA required</p>}
                  {wo.customerSignatureRequired && <p className="flex items-center gap-1.5 text-muted-foreground"><CheckCircle2 className="w-3.5 h-3.5" /> Customer signature required</p>}
                  {wo.supervisorApprovalRequired && <p className="flex items-center gap-1.5 text-muted-foreground"><ShieldCheck className="w-3.5 h-3.5" /> Supervisor approval required</p>}
                  {wo.requiredSkills && wo.requiredSkills.length > 0 && <div><p className="text-xs text-muted-foreground mb-1">Required skills</p><div className="flex flex-wrap gap-1">{wo.requiredSkills.map((s) => <span key={s} className="rounded border border-border px-1.5 py-0.5 text-xs">{s}</span>)}</div></div>}
                  {wo.requiredCertifications && wo.requiredCertifications.length > 0 && <div><p className="text-xs text-muted-foreground mb-1">Required certifications</p><div className="flex flex-wrap gap-1">{wo.requiredCertifications.map((c) => <span key={c} className="rounded border border-border px-1.5 py-0.5 text-xs">{c}</span>)}</div></div>}
                </div>
              </SectionCard>
            </div>
          </div>
        </TabsContent>

        {/* Schedule & Dispatch */}
        <TabsContent value="dispatch" className="mt-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <SectionCard title="Dispatch details">
              <div className="space-y-3 text-sm">
                <div className="flex items-center justify-between"><span className="text-muted-foreground">Dispatched at</span><span>{wo.dispatchedAt ? `${formatDate(wo.dispatchedAt)} ${formatTime(wo.dispatchedAt)}` : "—"}</span></div>
                <div className="flex items-center justify-between"><span className="text-muted-foreground">Started at</span><span>{wo.startedAt ? `${formatDate(wo.startedAt)} ${formatTime(wo.startedAt)}` : "—"}</span></div>
                <div className="flex items-center justify-between"><span className="text-muted-foreground">Request source</span><span className="capitalize">{wo.requestSource?.replace("_", " ") || "—"}</span></div>
                <div className="flex items-center justify-between"><span className="text-muted-foreground">Time zone</span><span>{wo.timeZone || "—"}</span></div>
              </div>
            </SectionCard>

            <SectionCard title="Assignments">
              {(assignments || []).length === 0 ? (
                <EmptyState icon={Users} title="No assignments" description="No personnel assigned to this work order." className="py-6" />
              ) : (
                <div className="space-y-3">
                  {(assignments || []).map((a) => (
                    <div key={a.id} className="flex items-center justify-between rounded-lg border border-border p-3">
                      <div>
                        <p className="text-sm font-medium">{a.memberName}</p>
                        <p className="text-xs text-muted-foreground capitalize">{a.assignmentRole}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <AssignmentStatusBadge status={a.status} />
                        {a.membershipId === me?.id && (a.status === "assigned" || a.status === "notified") && can("work_orders", "changeStatus") && (
                          <div className="flex gap-1">
                            <Button size="sm" variant="outline" className="h-7 gap-1" onClick={acknowledge} disabled={ackMut.isPending}><CheckCircle2 className="w-3 h-3" /> Ack</Button>
                            <Button size="sm" variant="outline" className="h-7 gap-1 text-destructive" onClick={() => setDeclineOpen(a.id)}><XCircle className="w-3 h-3" /> Decline</Button>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </SectionCard>
          </div>
        </TabsContent>

        {/* Activity */}
        <TabsContent value="activity" className="mt-4">
          <SectionCard title="Activity timeline">
            <ActivityTimeline items={(events || []).map((e) => ({
              id: e.id,
              icon: "Radio",
              text: `${e.changedByName || "System"}: ${e.fromStatus ? `${e.fromStatus} → ` : ""}${e.toStatus}${e.reason ? ` — ${e.reason}` : ""}`,
              time: e.created_date,
            }))} />
          </SectionCard>
        </TabsContent>

        {/* Notes */}
        <TabsContent value="notes" className="mt-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <SectionCard title="Internal notes">
              {can("work_orders", "viewInternalNotes") ? (
                <div className="space-y-3">
                  <Textarea placeholder="Add an internal note…" rows={3} />
                  <Button size="sm" variant="outline" onClick={() => toast({ title: "Note saved (demo)" })}>Add note</Button>
                </div>
              ) : (
                <EmptyState icon={MessageSquare} title="No access" description="You don't have permission to view internal notes." />
              )}
            </SectionCard>
            <SectionCard title="Customer-visible notes">
              <div className="space-y-3">
                <Textarea placeholder="Add a customer-visible note…" rows={3} />
                <Button size="sm" variant="outline" onClick={() => toast({ title: "Note saved (demo)" })}>Add note</Button>
              </div>
            </SectionCard>
          </div>
        </TabsContent>

        {/* JSA Tab */}
        <TabsContent value="jsa" className="mt-4">
          <SectionCard
            title="Job Safety Analysis"
            description={`${jsas?.length || 0} JSA(s)`}
            actions={can("safety", "create") && (
              <Button size="sm" onClick={handleCreateJsa} disabled={jsaCreateMut.isPending}>
                <ShieldCheck className="w-3.5 h-3.5" /> New JSA
              </Button>
            )}
            noBodyPadding
          >
            {(!jsas || jsas.length === 0) ? (
              <EmptyState icon={ShieldCheck} title="No JSAs" description="Create a JSA to document hazards and controls before work begins." />
            ) : (
              <div className="divide-y divide-border">
                {jsas.map((j) => (
                  <button key={j.id} onClick={() => navigate(`/safety/jsa/${j.id}`)} className="w-full flex items-center gap-3 px-4 py-3 hover:bg-accent/50 transition-colors text-left">
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-mono font-medium text-primary">{j.jsaNumber}</span>
                        <JsaStatusBadge status={j.status} />
                        {j.version > 1 && <span className="text-xs text-muted-foreground">v{j.version}</span>}
                      </div>
                      <p className="text-xs text-muted-foreground mt-0.5">{formatDate(j.workDate)} · {j.highestRiskBand || "no risk assessed"}</p>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </SectionCard>
        </TabsContent>

        {/* DLR Tab */}
        <TabsContent value="dlr" className="mt-4">
          <SectionCard
            title="Daily Labor Reports"
            description={`${dlrs?.length || 0} report(s)`}
            actions={can("dlr", "create") && (
              <Button size="sm" onClick={handleCreateDlr} disabled={dlrCreateMut.isPending}>
                <FileText className="w-3.5 h-3.5" /> New DLR
              </Button>
            )}
            noBodyPadding
          >
            {(!dlrs || dlrs.length === 0) ? (
              <EmptyState icon={FileText} title="No reports" description="Create a daily labor report to record work, labor, materials, and equipment." />
            ) : (
              <div className="divide-y divide-border">
                {dlrs.map((d) => (
                  <button key={d.id} onClick={() => navigate(`/dlr/${d.id}`)} className="w-full flex items-center gap-3 px-4 py-3 hover:bg-accent/50 transition-colors text-left">
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-mono font-medium text-primary">{d.dlrNumber}</span>
                        <DlrStatusBadge status={d.status} />
                        {d.version > 1 && <span className="text-xs text-muted-foreground">v{d.version}</span>}
                      </div>
                      <p className="text-xs text-muted-foreground mt-0.5">{formatDate(d.workDate)} · {formatNumber(d.totalLaborHours || 0)} hrs · {d.headcount || 0} crew</p>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </SectionCard>
        </TabsContent>

        {/* Expenses Tab */}
        <TabsContent value="expenses" className="mt-4">
          <JobExpensesTab workOrder={wo} />
        </TabsContent>
      </Tabs>

      {/* Decline dialog */}
      {declineOpen && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-black/50" onClick={() => setDeclineOpen(null)}>
          <div className="wt-elevated p-6 max-w-md w-full mx-4" onClick={(e) => e.stopPropagation()}>
            <h3 className="text-sm font-semibold mb-1">Decline assignment</h3>
            <p className="text-xs text-muted-foreground mb-3">A reason is required to decline this assignment.</p>
            <Textarea value={declineReason} onChange={(e) => setDeclineReason(e.target.value)} rows={3} placeholder="Reason for declining…" autoFocus />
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