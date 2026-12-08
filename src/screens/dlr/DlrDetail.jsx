import React, { useState, useMemo } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  FileText, Plus, Trash2, ChevronLeft, CheckCircle2, XCircle, AlertTriangle,
  Clock, Package, Wrench, CloudRain, Send,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectTrigger, SelectContent, SelectItem, SelectValue } from "@/components/ui/select";
import PageHeader from "@/components/shared/PageHeader";
import SectionCard from "@/components/shared/SectionCard";
import EmptyState from "@/components/shared/EmptyState";
import { FullPageLoader, ErrorState } from "@/components/shared/States";
import {
  useDlr, useLaborEntries, useMaterialEntries, useEquipmentEntries, useDelayEntries,
  useUpdateDlr, useSubmitDlr, useApproveDlr, useRequestDlrRevision, useCreateLaborEntry, useDeleteLaborEntry,
  useCreateMaterialEntry, useDeleteMaterialEntry, useCreateEquipmentEntry, useDeleteEquipmentEntry,
  useCreateDelayEntry, useDeleteDelayEntry, useCreateSignature,
} from "@/lib/hooks/useField";
import { useCurrentMember, useTeam } from "@/lib/hooks/useOps";
import { useOrg } from "@/lib/org/OrgContext";
import { DlrStatusBadge } from "@/components/field/FieldStatusBadges";
import SignoffBadge from "@/components/portal/SignoffBadge";
import { signoffStatusOf } from "@/lib/portal/reportSignoff";
import SignaturePad from "@/components/field/SignaturePad";
import LaborSection from "@/components/field/dlr/LaborSection";
import MaterialsSection from "@/components/field/dlr/MaterialsSection";
import EquipmentSection from "@/components/field/dlr/EquipmentSection";
import DelaysSection from "@/components/field/dlr/DelaysSection";
import { DELAY_CATEGORIES, MATERIAL_SOURCES, EQUIPMENT_OWNERSHIP, SIGNATURE_STATEMENTS, isDlrEditable, calculateHours, findOverlappingEntries } from "@/lib/ops/fieldConfig";
import { formatDate, formatTime, formatNumber } from "@/lib/format";
import { toast } from "@/components/ui/use-toast";
import { base44 } from "@/api/base44Client";

export default function DlrDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { can, activeOrgId } = useOrg();
  const { data: dlr, isLoading, isError } = useDlr(id);
  const { data: labor } = useLaborEntries(id);
  const { data: materials } = useMaterialEntries(id);
  const { data: equipment } = useEquipmentEntries(id);
  const { data: delays } = useDelayEntries(id);
  const { data: me } = useCurrentMember();
  const { data: team } = useTeam();

  const [reviewMode, setReviewMode] = useState(null);
  const [reviewComments, setReviewComments] = useState("");
  const [sigData, setSigData] = useState(null);
  const [customerMode, setCustomerMode] = useState(false);
  const [customerName, setCustomerName] = useState("");
  const [customerTitle, setCustomerTitle] = useState("");
  const [customerCompany, setCustomerCompany] = useState("");
  const [customerSig, setCustomerSig] = useState(null);

  const updateMut = useUpdateDlr();
  const submitMut = useSubmitDlr();
  const approveMut = useApproveDlr();
  const revisionMut = useRequestDlrRevision();
  const sigMut = useCreateSignature();

  const editable = dlr ? isDlrEditable(dlr.status) : false;
  const memberName = me ? `${me.firstName} ${me.lastName}` : "User";

  const overlaps = useMemo(() => findOverlappingEntries(labor || []), [labor]);

  if (isLoading) return <FullPageLoader label="Loading DLR…" />;
  if (isError || !dlr) return <ErrorState message="DLR not found" onRetry={() => navigate("/daily-labor-reports")} />;

  const saveField = (field, value) => {
    updateMut.mutate({ id, data: { [field]: value, updatedByName: memberName } });
  };

  const handleSubmit = () => {
    submitMut.mutate({ id, updatedByName: memberName }, {
      onSuccess: () => toast({ title: "DLR submitted for review" }),
      onError: (e) => toast({ title: "Error", description: e.message, variant: "destructive" }),
    });
  };

  const handleApprove = async () => {
    if (!sigData) { toast({ title: "Signature required", variant: "destructive" }); return; }
    try {
      const { file_url } = await base44.integrations.Core.UploadFile({ file: dataUrlToFile(sigData, `dlr-${dlr.dlrNumber}-supervisor.png`) });
      const sig = await sigMut.mutateAsync({
        entityType: "DailyLaborReport",
        entityId: id,
        entityVersion: dlr.version,
        signerType: "supervisor",
        membershipId: me?.id,
        internalSignerName: memberName,
        signatureImageFileUrl: file_url,
        statementText: SIGNATURE_STATEMENTS.supervisor_dlr_approval.text,
        statementVersion: SIGNATURE_STATEMENTS.supervisor_dlr_approval.version,
        captureMethod: "drawn",
      });
      approveMut.mutate({ id, approverMembershipId: me?.id, approverName: memberName, signatureId: sig.id, reviewComments }, {
        onSuccess: () => { toast({ title: "DLR approved — ready for customer signature" }); setReviewMode(null); setSigData(null); },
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

  const handleCustomerSign = async () => {
    if (!customerSig) { toast({ title: "Signature required", variant: "destructive" }); return; }
    if (!customerName.trim()) { toast({ title: "Signer name required", variant: "destructive" }); return; }
    try {
      const { file_url } = await base44.integrations.Core.UploadFile({ file: dataUrlToFile(customerSig, `dlr-${dlr.dlrNumber}-customer.png`) });
      await sigMut.mutateAsync({
        entityType: "DailyLaborReport",
        entityId: id,
        entityVersion: dlr.version,
        signerType: "customer_representative",
        externalSignerName: customerName,
        externalSignerTitle: customerTitle,
        externalSignerCompany: customerCompany || dlr.customerName,
        signatureImageFileUrl: file_url,
        statementText: SIGNATURE_STATEMENTS.customer_dlr.text,
        statementVersion: SIGNATURE_STATEMENTS.customer_dlr.version,
        captureMethod: "drawn",
      });
      await updateMut.mutateAsync({ id, data: {
        status: "customer_signed",
        customerSignoffStatus: "signed",
        customerSignedAt: new Date().toISOString(),
        customerSignerName: customerName,
        customerSignerTitle: customerTitle,
        customerSignerCompany: customerCompany || dlr.customerName,
      }});
      toast({ title: "Customer signature captured" });
      setCustomerMode(false);
      setCustomerSig(null);
      setCustomerName("");
    } catch (e) {
      toast({ title: "Error", description: e.message, variant: "destructive" });
    }
  };

  return (
    <div className="space-y-6 wt-animate-in pb-24 md:pb-6">
      <PageHeader
        breadcrumbs={[{ label: "Daily Labor Reports", to: "/daily-labor-reports" }, { label: dlr.dlrNumber }]}
        title={dlr.workSummary || `${dlr.dlrNumber} — Daily Labor Report`}
        description={`${dlr.workOrderNumber || dlr.projectNumber || dlr.projectName || "—"} · ${dlr.customerName || "—"} · ${dlr.siteName || "—"} · ${formatDate(dlr.workDate)}`}
        icon={FileText}
        actions={
          <div className="flex items-center gap-2">
            <DlrStatusBadge status={dlr.status} />
            {(dlr.customerSignoffStatus || dlr.status === "customer_signed") && (
              <SignoffBadge status={signoffStatusOf(dlr)} />
            )}
            {dlr.version > 1 && <span className="text-xs text-muted-foreground">v{dlr.version}</span>}
          </div>
        }
      />

      {/* KPIs */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <div className="wt-surface p-4">
          <p className="text-xs text-muted-foreground">Total Labor Hours</p>
          <p className="text-2xl font-semibold mt-1">{formatNumber(dlr.totalLaborHours || 0)}</p>
        </div>
        <div className="wt-surface p-4">
          <p className="text-xs text-muted-foreground">Headcount</p>
          <p className="text-2xl font-semibold mt-1">{dlr.headcount || 0}</p>
        </div>
        <div className="wt-surface p-4">
          <p className="text-xs text-muted-foreground">Materials</p>
          <p className="text-2xl font-semibold mt-1">{materials?.length || 0}</p>
        </div>
        <div className="wt-surface p-4">
          <p className="text-xs text-muted-foreground">Equipment</p>
          <p className="text-2xl font-semibold mt-1">{equipment?.length || 0}</p>
        </div>
      </div>

      {overlaps.length > 0 && (
        <div className="flex items-center gap-3 rounded-lg border border-amber-500/30 bg-amber-500/10 px-4 py-3">
          <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0" />
          <div>
            <p className="text-sm font-medium text-amber-200">Overlapping labor entries detected</p>
            <p className="text-xs text-amber-300/80">{overlaps.length} overlapping pair(s) for the same worker. Review time entries.</p>
          </div>
        </div>
      )}

      <SectionCard title="Work Performed">
        <div className="space-y-3">
          <InlineField label="Work Summary" value={dlr.workSummary} editable={editable} onSave={(v) => saveField("workSummary", v)} textarea />
          <InlineField label="Progress Notes" value={dlr.progressNotes} editable={editable} onSave={(v) => saveField("progressNotes", v)} textarea />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <InlineField label="Tasks Completed" value={dlr.tasksCompleted} editable={editable} onSave={(v) => saveField("tasksCompleted", v)} textarea />
            <InlineField label="Tasks Remaining" value={dlr.tasksRemaining} editable={editable} onSave={(v) => saveField("tasksRemaining", v)} textarea />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <InlineField label="Issues Discovered" value={dlr.issuesDiscovered} editable={editable} onSave={(v) => saveField("issuesDiscovered", v)} textarea />
            <InlineField label="Next Planned Activity" value={dlr.nextPlannedActivity} editable={editable} onSave={(v) => saveField("nextPlannedActivity", v)} textarea />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <InlineField label="Customer-Visible Notes" value={dlr.customerVisibleNotes} editable={editable} onSave={(v) => saveField("customerVisibleNotes", v)} textarea />
            {can("dlr", "viewInternalNotes") && (
              <InlineField label="Internal Notes" value={dlr.internalNotes} editable={editable} onSave={(v) => saveField("internalNotes", v)} textarea />
            )}
          </div>
        </div>
      </SectionCard>

      <LaborSection dlrId={id} entries={labor || []} team={team || []} editable={editable} orgId={activeOrgId} me={me} />

      <MaterialsSection dlrId={id} entries={materials || []} editable={editable} orgId={activeOrgId} />

      <EquipmentSection dlrId={id} entries={equipment || []} editable={editable} orgId={activeOrgId} />

      <DelaysSection dlrId={id} entries={delays || []} editable={editable} orgId={activeOrgId} />

      <SectionCard title="Weather & Site Conditions">
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
          <InlineField label="Condition" value={dlr.weatherCondition} editable={editable} onSave={(v) => saveField("weatherCondition", v)} />
          <InlineField label="Temperature" value={dlr.weatherTemperature} editable={editable} onSave={(v) => saveField("weatherTemperature", v)} />
          <InlineField label="Wind" value={`${dlr.weatherWindSpeed || ""} ${dlr.weatherWindDirection || ""}`.trim()} editable={editable} onSave={(v) => saveField("weatherWindSpeed", v)} />
          <InlineField label="Precipitation" value={dlr.weatherPrecipitation} editable={editable} onSave={(v) => saveField("weatherPrecipitation", v)} />
          <InlineField label="Ground Conditions" value={dlr.weatherGroundConditions} editable={editable} onSave={(v) => saveField("weatherGroundConditions", v)} />
          <InlineField label="Visibility" value={dlr.weatherVisibility} editable={editable} onSave={(v) => saveField("weatherVisibility", v)} />
        </div>
        <div className="flex items-center gap-2 mt-3">
          <CloudRain className="w-4 h-4 text-muted-foreground" />
          <p className="text-xs text-muted-foreground">Source: {dlr.weatherSource || "manual"}</p>
        </div>
      </SectionCard>

      {/* Supervisor Review */}
      {can("dlr", "approve") && dlr.status === "awaiting_supervisor_review" && !reviewMode && (
        <SectionCard title="Supervisor Review">
          <div className="flex flex-wrap gap-2">
            <Button size="sm" onClick={() => setReviewMode("approve")}><CheckCircle2 className="w-4 h-4" /> Approve & Sign</Button>
            <Button size="sm" variant="outline" onClick={() => setReviewMode("revision")}><AlertTriangle className="w-4 h-4" /> Request Revision</Button>
          </div>
        </SectionCard>
      )}

      {reviewMode === "approve" && (
        <SectionCard title="Approve DLR" description={`Signature binds to DLR version ${dlr.version}`}>
          <SignaturePad
            statementText={SIGNATURE_STATEMENTS.supervisor_dlr_approval.text}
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

      {/* Customer Signature */}
      {dlr.status === "awaiting_customer_signature" && (
        <SectionCard title="Customer Signature" description="Capture the customer representative's signature.">
          {!customerMode ? (
            <Button size="sm" onClick={() => setCustomerMode(true)}><Send className="w-4 h-4" /> Begin Customer Signing</Button>
          ) : (
            <div className="space-y-4">
              <div className="rounded-lg border border-primary/30 bg-primary/5 p-4">
                <p className="text-xs text-muted-foreground mb-2">Customer-visible summary:</p>
                <p className="text-sm">{dlr.workSummary || dlr.dlrNumber}</p>
                <p className="text-xs text-muted-foreground mt-2">Customer notes: {dlr.customerVisibleNotes || "—"}</p>
                <p className="text-xs text-muted-foreground mt-1">Labor: {formatNumber(dlr.totalLaborHours || 0)} hours · {dlr.headcount} crew</p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div>
                  <Label>Signer Name *</Label>
                  <Input value={customerName} onChange={(e) => setCustomerName(e.target.value)} className="mt-1" />
                </div>
                <div>
                  <Label>Title</Label>
                  <Input value={customerTitle} onChange={(e) => setCustomerTitle(e.target.value)} className="mt-1" />
                </div>
                <div>
                  <Label>Company</Label>
                  <Input value={customerCompany} onChange={(e) => setCustomerCompany(e.target.value)} className="mt-1" placeholder={dlr.customerName} />
                </div>
              </div>
              <SignaturePad
                statementText={SIGNATURE_STATEMENTS.customer_dlr.text}
                onCapture={setCustomerSig}
                disabled={sigMut.isPending || updateMut.isPending}
              />
              <div className="flex justify-end gap-2">
                <Button variant="outline" size="sm" onClick={() => setCustomerMode(false)}>Cancel</Button>
                <Button size="sm" onClick={handleCustomerSign} disabled={!customerSig || !customerName.trim() || sigMut.isPending || updateMut.isPending}>
                  {sigMut.isPending || updateMut.isPending ? "Processing…" : "Sign & Accept"}
                </Button>
              </div>
            </div>
          )}
        </SectionCard>
      )}

      {/* Submit for review */}
      {editable && can("dlr", "submit") && dlr.status !== "awaiting_supervisor_review" && (
        <div className="flex justify-end gap-2">
          <Button size="sm" onClick={handleSubmit} disabled={submitMut.isPending}>
            {submitMut.isPending ? "Submitting…" : "Submit for Review"}
          </Button>
        </div>
      )}
    </div>
  );
}

function InlineField({ label, value, editable, onSave, textarea }) {
  const [editing, setEditing] = useState(false);
  const [val, setVal] = useState(value || "");

  if (editing) {
    const save = () => { onSave(val); setEditing(false); };
    return (
      <div>
        <Label className="text-xs text-muted-foreground">{label}</Label>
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

function dataUrlToFile(dataUrl, filename) {
  const arr = dataUrl.split(",");
  const mime = arr[0].match(/:(.*?);/)[1];
  const bstr = atob(arr[1]);
  const u8 = new Uint8Array(bstr.length);
  for (let i = 0; i < bstr.length; i++) u8[i] = bstr.charCodeAt(i);
  return new File([u8], filename, { type: mime });
}