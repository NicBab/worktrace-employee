import React, { useState, useMemo } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  ShieldCheck, Plus, Trash2, AlertTriangle, CheckCircle2, XCircle,
  ChevronLeft, FileText, Flag, Clock,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectTrigger, SelectContent, SelectItem } from "@/components/ui/select";
import PageHeader from "@/components/shared/PageHeader";
import SectionCard from "@/components/shared/SectionCard";
import EmptyState from "@/components/shared/EmptyState";
import { FullPageLoader, ErrorState } from "@/components/shared/States";
import { useJsa, useWorkSteps, useHazards, useAcknowledgments, useUpdateJsa, useSubmitJsa, useApproveJsa, useRequestJsaRevision, useRejectJsa, useCreateWorkStep, useDeleteWorkStep, useCreateHazard, useDeleteHazard, useCreateAcknowledgment, useCreateSignature } from "@/lib/hooks/useField";
import { useCurrentMember } from "@/lib/hooks/useOps";
import { useOrg } from "@/lib/org/OrgContext";
import { JsaStatusBadge, RiskBandBadge } from "@/components/field/FieldStatusBadges";
import SignoffBadge from "@/components/portal/SignoffBadge";
import { signoffStatusOf } from "@/lib/portal/reportSignoff";
import SignaturePad from "@/components/field/SignaturePad";
import WorkStepsSection from "@/components/field/jsa/WorkStepsSection";
import HazardsSection from "@/components/field/jsa/HazardsSection";
import { RISK_LEVELS, CONTROL_CATEGORIES, PERMIT_TYPES, DEFAULT_SAFETY_CHECKS, SIGNATURE_STATEMENTS, isJsaEditable, riskBand, riskScore } from "@/lib/ops/fieldConfig";
import { formatDate, formatTime } from "@/lib/format";
import { toast } from "@/components/ui/use-toast";
import { base44 } from "@/api/base44Client";

export default function JsaDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { can, activeOrgId } = useOrg();
  const { data: jsa, isLoading, isError } = useJsa(id);
  const { data: steps } = useWorkSteps(id);
  const { data: hazards } = useHazards(id);
  const { data: acks } = useAcknowledgments(id);
  const { data: me } = useCurrentMember();

  const [reviewMode, setReviewMode] = useState(null);
  const [reviewComments, setReviewComments] = useState("");
  const [sigData, setSigData] = useState(null);

  const updateMut = useUpdateJsa();
  const submitMut = useSubmitJsa();
  const approveMut = useApproveJsa();
  const revisionMut = useRequestJsaRevision();
  const rejectMut = useRejectJsa();
  const sigMut = useCreateSignature();

  const editable = jsa ? isJsaEditable(jsa.status) : false;
  const memberName = me ? `${me.firstName} ${me.lastName}` : "User";

  if (isLoading) return <FullPageLoader label="Loading JSA…" />;
  if (isError || !jsa) return <ErrorState message="JSA not found" onRetry={() => navigate("/safety")} />;

  const saveField = (field, value) => {
    updateMut.mutate({ id, data: { [field]: value, updatedByName: memberName } });
  };

  const handleSubmit = () => {
    submitMut.mutate({ id, updatedByName: memberName, updatedByMembershipId: me?.id }, {
      onSuccess: () => toast({ title: "JSA submitted for review" }),
      onError: (e) => toast({ title: "Error", description: e.message, variant: "destructive" }),
    });
  };

  const handleApprove = async () => {
    if (!sigData) { toast({ title: "Signature required", variant: "destructive" }); return; }
    try {
      const { file_url } = await base44.integrations.Core.UploadFile({ file: dataUrlToFile(sigData, `jsa-${jsa.jsaNumber}-approval.png`) });
      const sig = await sigMut.mutateAsync({
        entityType: "JobSafetyAnalysis",
        entityId: id,
        entityVersion: jsa.version,
        signerType: "supervisor",
        membershipId: me?.id,
        internalSignerName: memberName,
        signatureImageFileUrl: file_url,
        statementText: SIGNATURE_STATEMENTS.supervisor_jsa_approval.text,
        statementVersion: SIGNATURE_STATEMENTS.supervisor_jsa_approval.version,
        captureMethod: "drawn",
      });
      approveMut.mutate({ id, approverMembershipId: me?.id, approverName: memberName, signatureId: sig.id, reviewComments }, {
        onSuccess: () => { toast({ title: "JSA approved" }); setReviewMode(null); setSigData(null); },
        onError: (e) => toast({ title: "Error", description: e.message, variant: "destructive" }),
      });
    } catch (e) {
      toast({ title: "Signature upload failed", description: e.message, variant: "destructive" });
    }
  };

  const handleRevision = () => {
    revisionMut.mutate({ id, reviewerMembershipId: me?.id, reviewerName: memberName, comments: reviewComments }, {
      onSuccess: () => { toast({ title: "Revision requested" }); setReviewMode(null); setReviewComments(""); },
      onError: (e) => toast({ title: "Error", description: e.message, variant: "destructive" }),
    });
  };

  const handleReject = () => {
    rejectMut.mutate({ id, reviewerName: memberName, comments: reviewComments }, {
      onSuccess: () => { toast({ title: "JSA rejected" }); setReviewMode(null); setReviewComments(""); },
      onError: (e) => toast({ title: "Error", description: e.message, variant: "destructive" }),
    });
  };

  const hasCritical = (hazards || []).some((h) => h.residualRiskBand === "critical" || h.initialRiskBand === "critical");
  const allAcks = (acks || []).length > 0;

  return (
    <div className="space-y-6 wt-animate-in pb-24 md:pb-6">
      <PageHeader
        breadcrumbs={[{ label: "Safety", to: "/safety" }, { label: jsa.jsaNumber }]}
        title={jsa.jobDescription || `${jsa.jsaNumber} — JSA`}
        description={`${jsa.workOrderNumber || jsa.projectNumber || jsa.projectName || "—"} · ${jsa.customerName || "—"} · ${jsa.siteName || "—"} · ${formatDate(jsa.workDate)}`}
        icon={ShieldCheck}
        actions={
          <div className="flex items-center gap-2">
            <JsaStatusBadge status={jsa.status} />
            {jsa.customerSignoffStatus && <SignoffBadge status={signoffStatusOf(jsa)} />}
            {jsa.version > 1 && <span className="text-xs text-muted-foreground">v{jsa.version}</span>}
          </div>
        }
      />

      {hasCritical && (
        <div className="flex items-center gap-3 rounded-lg border border-rose-500/30 bg-rose-500/10 px-4 py-3">
          <Flag className="w-5 h-5 text-rose-400 shrink-0" />
          <div>
            <p className="text-sm font-medium text-rose-200">Critical hazard identified</p>
            <p className="text-xs text-rose-300/80">This JSA contains a critical-risk hazard. Ensure controls are verified before approval.</p>
          </div>
        </div>
      )}

      <SectionCard title="Job Information">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Field label="Job Description" value={jsa.jobDescription} editable={editable} onSave={(v) => saveField("jobDescription", v)} />
          <Field label="Scope of Work" value={jsa.scope} editable={editable} onSave={(v) => saveField("scope", v)} textarea />
          <Field label="Weather Summary" value={jsa.weatherSummary} editable={editable} onSave={(v) => saveField("weatherSummary", v)} />
          <Field label="Temperature" value={jsa.temperature} editable={editable} onSave={(v) => saveField("temperature", v)} />
          <Field label="Wind" value={jsa.wind} editable={editable} onSave={(v) => saveField("wind", v)} />
          <Field label="Site Conditions" value={jsa.siteConditions} editable={editable} onSave={(v) => saveField("siteConditions", v)} />
        </div>
      </SectionCard>

      <WorkStepsSection jsaId={id} steps={steps || []} editable={editable} orgId={activeOrgId} />

      <HazardsSection jsaId={id} hazards={hazards || []} editable={editable} orgId={activeOrgId} />

      <SectionCard title="Crew Acknowledgments" description={`${acks?.length || 0} acknowledgment(s)`}>
        {(!acks || acks.length === 0) ? (
          <EmptyState icon={CheckCircle2} title="No acknowledgments yet" description="Crew members must acknowledge the JSA before supervisor review." />
        ) : (
          <div className="space-y-2">
            {acks.map((a) => (
              <div key={a.id} className="flex items-center justify-between rounded-lg border border-border p-3">
                <div>
                  <p className="text-sm font-medium">{a.memberName}</p>
                  <p className="text-xs text-muted-foreground">v{a.jsaVersion} · {formatDate(a.acknowledgedAt)} {formatTime(a.acknowledgedAt)}</p>
                </div>
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              </div>
            ))}
          </div>
        )}
      </SectionCard>

      {/* Supervisor Review Actions */}
      {can("safety", "approve") && jsa.status === "awaiting_supervisor_review" && !reviewMode && (
        <SectionCard title="Supervisor Review">
          <div className="flex flex-wrap gap-2">
            <Button size="sm" onClick={() => setReviewMode("approve")}><CheckCircle2 className="w-4 h-4" /> Approve & Sign</Button>
            <Button size="sm" variant="outline" onClick={() => setReviewMode("revision")}><AlertTriangle className="w-4 h-4" /> Request Revision</Button>
            <Button size="sm" variant="destructive" onClick={() => setReviewMode("reject")}><XCircle className="w-4 h-4" /> Reject</Button>
          </div>
        </SectionCard>
      )}

      {reviewMode === "approve" && (
        <SectionCard title="Approve JSA" description="Your signature binds to JSA version {jsa.version}">
          <SignaturePad
            statementText={SIGNATURE_STATEMENTS.supervisor_jsa_approval.text}
            onCapture={setSigData}
            disabled={sigMut.isPending || approveMut.isPending}
          />
          <div className="mt-3">
            <Label>Review Comments (optional)</Label>
            <Textarea value={reviewComments} onChange={(e) => setReviewComments(e.target.value)} rows={2} className="mt-1" />
          </div>
          <div className="flex justify-end gap-2 mt-3">
            <Button variant="outline" size="sm" onClick={() => { setReviewMode(null); setSigData(null); }}>Cancel</Button>
            <Button size="sm" onClick={handleApprove} disabled={approveMut.isPending || sigMut.isPending || !sigData}>
              {approveMut.isPending || sigMut.isPending ? "Processing…" : "Confirm Approval"}
            </Button>
          </div>
        </SectionCard>
      )}

      {reviewMode === "revision" && (
        <SectionCard title="Request Revision">
          <Textarea value={reviewComments} onChange={(e) => setReviewComments(e.target.value)} rows={3} placeholder="Describe what needs revision…" />
          <div className="flex justify-end gap-2 mt-3">
            <Button variant="outline" size="sm" onClick={() => setReviewMode(null)}>Cancel</Button>
            <Button size="sm" onClick={handleRevision} disabled={revisionMut.isPending || !reviewComments.trim()}>Submit</Button>
          </div>
        </SectionCard>
      )}

      {reviewMode === "reject" && (
        <SectionCard title="Reject JSA">
          <Textarea value={reviewComments} onChange={(e) => setReviewComments(e.target.value)} rows={3} placeholder="Reason for rejection…" />
          <div className="flex justify-end gap-2 mt-3">
            <Button variant="outline" size="sm" onClick={() => setReviewMode(null)}>Cancel</Button>
            <Button variant="destructive" size="sm" onClick={handleReject} disabled={rejectMut.isPending || !reviewComments.trim()}>Reject</Button>
          </div>
        </SectionCard>
      )}

      {/* Submit for review */}
      {editable && can("safety", "submit") && jsa.status !== "awaiting_supervisor_review" && (
        <div className="flex justify-end gap-2">
          <Button size="sm" onClick={handleSubmit} disabled={submitMut.isPending}>
            {submitMut.isPending ? "Submitting…" : "Submit for Review"}
          </Button>
        </div>
      )}
    </div>
  );
}

function Field({ label, value, editable, onSave, textarea }) {
  const [editing, setEditing] = useState(false);
  const [val, setVal] = useState(value || "");

  if (editing) {
    const save = () => { onSave(val); setEditing(false); };
    return (
      <div>
        <Label>{label}</Label>
        {textarea ? (
          <Textarea value={val} onChange={(e) => setVal(e.target.value)} rows={2} className="mt-1" />
        ) : (
          <Input value={val} onChange={(e) => setVal(e.target.value)} className="mt-1" />
        )}
        <div className="flex gap-1 mt-1">
          <Button size="sm" variant="outline" onClick={save}>Save</Button>
          <Button size="sm" variant="ghost" onClick={() => setEditing(false)}>Cancel</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="group">
      <Label className="text-xs text-muted-foreground">{label}</Label>
      <div className="flex items-start justify-between gap-2 mt-0.5">
        <p className="text-sm">{value || "—"}</p>
        {editable && (
          <button onClick={() => { setVal(value || ""); setEditing(true); }} className="opacity-0 group-hover:opacity-100 text-xs text-primary hover:underline transition-opacity">
            Edit
          </button>
        )}
      </div>
    </div>
  );
}

// Helper: convert data URL to File for upload
function dataUrlToFile(dataUrl, filename) {
  const arr = dataUrl.split(",");
  const mime = arr[0].match(/:(.*?);/)[1];
  const bstr = atob(arr[1]);
  const u8 = new Uint8Array(bstr.length);
  for (let i = 0; i < bstr.length; i++) u8[i] = bstr.charCodeAt(i);
  return new File([u8], filename, { type: mime });
}