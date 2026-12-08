import React, { useState, useMemo } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import {
  ClipboardList, ChevronLeft, ChevronRight, Check, MapPin, Users, Clock,
  ShieldCheck, AlertTriangle, Building2, Wrench,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";
import PageHeader from "@/components/shared/PageHeader";
import SectionCard from "@/components/shared/SectionCard";
import { useCustomers, useProjects, useCrews, useTeam, useCreateWorkOrder, useWorkOrderTypes, useCurrentMember } from "@/lib/hooks/useOps";
import { WORK_ORDER_PRIORITIES, REQUEST_SOURCES, woPriorityByKey } from "@/lib/ops/workOrderConfig";
import { toast } from "@/components/ui/use-toast";

const STEPS = [
  { key: "customer", label: "Customer & Location", icon: Building2 },
  { key: "details", label: "Work Details", icon: ClipboardList },
  { key: "schedule", label: "Scheduling", icon: Clock },
  { key: "assignment", label: "Assignment", icon: Users },
  { key: "requirements", label: "Requirements", icon: ShieldCheck },
  { key: "review", label: "Review", icon: Check },
];

const EMPTY = {
  customerId: "", customerName: "", customerContactId: "", siteId: "", siteName: "", projectId: "", projectName: "",
  workOrderTypeId: "", workOrderTypeName: "", title: "", description: "", scope: "", internalInstructions: "", customerInstructions: "",
  priority: "normal", requestSource: "phone", tags: [], estimatedDurationMinutes: 240,
  isUnscheduled: false, scheduledStartAt: "", scheduledEndAt: "", isAllDay: false, timeZone: "America/Chicago",
  assignedCrewId: "", assignedCrewName: "", fieldSupervisorMembershipId: "", fieldSupervisorName: "", foremanMembershipId: "", foremanName: "",
  assignedMemberIds: [], assignedMemberNames: [],
  requiredSkills: [], requiredCertifications: [], jsaRequired: false, customerSignatureRequired: false, supervisorApprovalRequired: false,
  ppeNotes: "", permitRequired: false, siteAccessRequirements: "",
};

function Field({ label, htmlFor, children, className }) {
  return (<div className={className ? `space-y-1.5 ${className}` : "space-y-1.5"}><Label htmlFor={htmlFor} className="text-xs">{label}</Label>{children}</div>);
}

export default function CreateWorkOrder() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const { data: customers } = useCustomers();
  const { data: projects } = useProjects();
  const { data: crews } = useCrews();
  const { data: team } = useTeam();
  const { data: woTypes } = useWorkOrderTypes();
  const { data: me } = useCurrentMember();
  const createMut = useCreateWorkOrder();

  const [step, setStep] = useState(0);
  const [form, setForm] = useState(() => {
    const custId = params.get("customerId");
    const cust = customers?.find((c) => c.id === custId);
    return { ...EMPTY, customerId: custId || "", customerName: cust?.name || "" };
  });

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const customerProjects = useMemo(() => (projects || []).filter((p) => p.customerId === form.customerId), [projects, form.customerId]);
  const selectedCustomer = (customers || []).find((c) => c.id === form.customerId);
  const selectedCrew = (crews || []).find((c) => c.id === form.assignedCrewId);

  // When customer changes, reset dependent fields
  const onCustomerChange = (custId) => {
    const cust = (customers || []).find((c) => c.id === custId);
    setForm((f) => ({ ...f, customerId: custId, customerName: cust?.name || "", siteId: "", siteName: "", projectId: "", projectName: "", customerContactId: "" }));
  };

  const onCrewChange = (crewId) => {
    const crew = (crews || []).find((c) => c.id === crewId);
    setForm((f) => ({ ...f, assignedCrewId: crewId, assignedCrewName: crew?.name || "", fieldSupervisorMembershipId: crew?.fieldSupervisorMembershipId || "", fieldSupervisorName: crew?.fieldSupervisorName || "", foremanMembershipId: crew?.foremanMembershipId || "", foremanName: crew?.foremanName || "" }));
  };

  const toggleTech = (member) => {
    setForm((f) => {
      const exists = f.assignedMemberIds.includes(member.id);
      return {
        ...f,
        assignedMemberIds: exists ? f.assignedMemberIds.filter((id) => id !== member.id) : [...f.assignedMemberIds, member.id],
        assignedMemberNames: exists ? f.assignedMemberNames.filter((n, i) => f.assignedMemberIds[i] !== member.id) : [...f.assignedMemberNames, `${member.firstName} ${member.lastName}`],
      };
    });
  };

  const toISO = (dateStr, timeStr) => {
    if (!dateStr) return null;
    const time = timeStr || "08:00";
    return new Date(`${dateStr}T${time}:00`).toISOString();
  };

  const submit = (createMode) => {
    if (!form.customerId || !form.title) { toast({ title: "Customer and title are required", variant: "destructive" }); return; }
    const payload = {
      ...form,
      status: createMode === "draft" ? "draft" : createMode === "schedule" ? "scheduled" : "unscheduled",
      scheduledStartAt: form.isUnscheduled ? null : toISO(form.scheduledDate, form.scheduledStartTime),
      scheduledEndAt: form.isUnscheduled ? null : toISO(form.scheduledDate, form.scheduledEndTime),
      requestedAt: new Date().toISOString(),
      createdByName: me ? `${me.firstName} ${me.lastName}` : "User",
      createdByMembershipId: me?.id,
    };
    delete payload.scheduledDate; delete payload.scheduledStartTime; delete payload.scheduledEndTime; delete payload.isUnscheduled;
    createMut.mutate(payload, {
      onSuccess: (wo) => { toast({ title: `Work order ${wo.workOrderNumber} created` }); navigate(`/work-orders/${wo.id}`); },
      onError: (err) => toast({ title: "Error", description: err.message, variant: "destructive" }),
    });
  };

  const canNext = () => {
    if (step === 0) return !!form.customerId;
    if (step === 1) return !!form.title;
    return true;
  };

  return (
    <div className="space-y-6 wt-animate-in">
      <PageHeader
        breadcrumbs={[{ label: "Work Orders", to: "/work-orders" }, { label: "New" }]}
        title="Create Work Order"
        description="Create a new work order — standalone or project-related."
        icon={ClipboardList}
      />

      {/* Stepper */}
      <div className="flex items-center gap-1 overflow-x-auto pb-1">
        {STEPS.map((s, i) => (
          <React.Fragment key={s.key}>
            <button onClick={() => i < step && setStep(i)} disabled={i > step} className={cn("flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-colors whitespace-nowrap", i === step ? "bg-primary/10 text-primary" : i < step ? "text-muted-foreground hover:text-foreground" : "text-muted-foreground/40")}>
              <span className={cn("grid place-items-center h-5 w-5 rounded-full text-[10px]", i === step ? "bg-primary text-primary-foreground" : i < step ? "bg-primary/20 text-primary" : "bg-muted text-muted-foreground")}>{i < step ? <Check className="w-3 h-3" /> : i + 1}</span>
              {s.label}
            </button>
            {i < STEPS.length - 1 && <div className={cn("h-px w-4 shrink-0", i < step ? "bg-primary/30" : "bg-border")} />}
          </React.Fragment>
        ))}
      </div>

      <SectionCard>
        {/* Step 1: Customer & Location */}
        {step === 0 && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Field label="Customer *" htmlFor="cust">
                <Select value={form.customerId} onValueChange={onCustomerChange}>
                  <SelectTrigger id="cust"><SelectValue placeholder="Select customer" /></SelectTrigger>
                  <SelectContent>{(customers || []).map((c) => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}</SelectContent>
                </Select>
              </Field>
              <Field label="Project (optional)" htmlFor="proj">
                <Select value={form.projectId} onValueChange={(v) => { const p = customerProjects.find((x) => x.id === v); set("projectId", v); set("projectName", p?.name || ""); }}>
                  <SelectTrigger id="proj"><SelectValue placeholder="Standalone (no project)" /></SelectTrigger>
                  <SelectContent>{customerProjects.map((p) => <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>)}</SelectContent>
                </Select>
              </Field>
              <Field label="Site" htmlFor="site">
                <Select value={form.siteId} onValueChange={(v) => { const s = selectedCustomer?.sites?.find((x) => x.id === v); set("siteId", v); set("siteName", s?.name || ""); }}>
                  <SelectTrigger id="site"><SelectValue placeholder="Select site" /></SelectTrigger>
                  <SelectContent>
                    {/* Sites are loaded via useSites in detail; here we just allow text entry */}
                  </SelectContent>
                </Select>
              </Field>
              <Field label="Customer PO number" htmlFor="po"><Input id="po" value={form.customerPoNumber || ""} onChange={(e) => set("customerPoNumber", e.target.value)} /></Field>
              <Field label="Customer reference" htmlFor="cref"><Input id="cref" value={form.customerReference || ""} onChange={(e) => set("customerReference", e.target.value)} /></Field>
            </div>
          </div>
        )}

        {/* Step 2: Work Details */}
        {step === 1 && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Field label="Work Order type" htmlFor="wot">
                <Select value={form.workOrderTypeId} onValueChange={(v) => { const t = (woTypes || []).find((x) => x.id === v); set("workOrderTypeId", v); set("workOrderTypeName", t?.name || ""); if (t) set("priority", t.defaultPriority); }}>
                  <SelectTrigger id="wot"><SelectValue placeholder="Select type" /></SelectTrigger>
                  <SelectContent>{(woTypes || []).map((t) => <SelectItem key={t.id} value={t.id}>{t.name}</SelectItem>)}</SelectContent>
                </Select>
              </Field>
              <Field label="Priority" htmlFor="prio">
                <Select value={form.priority} onValueChange={(v) => set("priority", v)}>
                  <SelectTrigger id="prio"><SelectValue /></SelectTrigger>
                  <SelectContent>{WORK_ORDER_PRIORITIES.map((p) => <SelectItem key={p.key} value={p.key}>{p.label}</SelectItem>)}</SelectContent>
                </Select>
              </Field>
            </div>
            <Field label="Title *" htmlFor="title"><Input id="title" value={form.title} onChange={(e) => set("title", e.target.value)} placeholder="Brief summary of the work" /></Field>
            <Field label="Problem / Request description" htmlFor="desc"><Textarea id="desc" rows={3} value={form.description} onChange={(e) => set("description", e.target.value)} /></Field>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Field label="Scope of work" htmlFor="scope"><Textarea id="scope" rows={2} value={form.scope} onChange={(e) => set("scope", e.target.value)} /></Field>
              <Field label="Internal instructions" htmlFor="int"><Textarea id="int" rows={2} value={form.internalInstructions} onChange={(e) => set("internalInstructions", e.target.value)} /></Field>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Field label="Request source" htmlFor="src">
                <Select value={form.requestSource} onValueChange={(v) => set("requestSource", v)}>
                  <SelectTrigger id="src"><SelectValue /></SelectTrigger>
                  <SelectContent>{REQUEST_SOURCES.map((s) => <SelectItem key={s.key} value={s.key}>{s.label}</SelectItem>)}</SelectContent>
                </Select>
              </Field>
              <Field label="Estimated duration (minutes)" htmlFor="dur"><Input id="dur" type="number" value={form.estimatedDurationMinutes} onChange={(e) => set("estimatedDurationMinutes", parseInt(e.target.value) || 0)} /></Field>
            </div>
          </div>
        )}

        {/* Step 3: Scheduling */}
        {step === 2 && (
          <div className="space-y-4">
            <div className="flex items-center justify-between rounded-lg border border-border p-3">
              <div><p className="text-sm font-medium">Unscheduled</p><p className="text-xs text-muted-foreground">Create without a schedule and dispatch later.</p></div>
              <Switch checked={form.isUnscheduled} onCheckedChange={(v) => set("isUnscheduled", v)} />
            </div>
            {!form.isUnscheduled && (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <Field label="Date" htmlFor="date"><Input id="date" type="date" value={form.scheduledDate || ""} onChange={(e) => set("scheduledDate", e.target.value)} /></Field>
                <Field label="Start time" htmlFor="st"><Input id="st" type="time" value={form.scheduledStartTime || ""} onChange={(e) => set("scheduledStartTime", e.target.value)} /></Field>
                <Field label="End time" htmlFor="et"><Input id="et" type="time" value={form.scheduledEndTime || ""} onChange={(e) => set("scheduledEndTime", e.target.value)} /></Field>
              </div>
            )}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Field label="Time zone" htmlFor="tz">
                <Select value={form.timeZone} onValueChange={(v) => set("timeZone", v)}>
                  <SelectTrigger id="tz"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="America/Chicago">America/Chicago</SelectItem>
                    <SelectItem value="America/New_York">America/New_York</SelectItem>
                    <SelectItem value="America/Denver">America/Denver</SelectItem>
                    <SelectItem value="America/Los_Angeles">America/Los_Angeles</SelectItem>
                  </SelectContent>
                </Select>
              </Field>
              <Field label="All-day" htmlFor="allday">
                <div className="flex items-center h-9"><Switch id="allday" checked={form.isAllDay} onCheckedChange={(v) => set("isAllDay", v)} /></div>
              </Field>
            </div>
          </div>
        )}

        {/* Step 4: Assignment */}
        {step === 3 && (
          <div className="space-y-4">
            <Field label="Crew" htmlFor="crew">
              <Select value={form.assignedCrewId} onValueChange={onCrewChange}>
                <SelectTrigger id="crew"><SelectValue placeholder="Select crew" /></SelectTrigger>
                <SelectContent>{(crews || []).map((c) => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}</SelectContent>
              </Select>
            </Field>
            {form.assignedCrewId && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Field label="Field Supervisor" htmlFor="sup"><Input id="sup" value={form.fieldSupervisorName || ""} readOnly className="bg-muted/30" /></Field>
                <Field label="Foreman" htmlFor="form"><Input id="form" value={form.foremanName || ""} readOnly className="bg-muted/30" /></Field>
              </div>
            )}
            <Field label="Assigned technicians" htmlFor="techs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {(team || []).filter((m) => ["Technician", "Foreman", "Field Supervisor"].includes(m.role) && m.status === "active").map((m) => (
                  <button key={m.id} type="button" onClick={() => toggleTech(m)} className={cn("flex items-center gap-2 rounded-lg border p-2.5 text-left transition-colors", form.assignedMemberIds.includes(m.id) ? "border-primary bg-primary/5" : "border-border hover:border-primary/40")}>
                    <span className={cn("grid place-items-center h-4 w-4 rounded border shrink-0", form.assignedMemberIds.includes(m.id) ? "bg-primary border-primary text-primary-foreground" : "border-border")}>{form.assignedMemberIds.includes(m.id) && <Check className="w-3 h-3" />}</span>
                    <div className="min-w-0"><p className="text-xs font-medium truncate">{m.firstName} {m.lastName}</p><p className="text-[10px] text-muted-foreground">{m.role}</p></div>
                  </button>
                ))}
              </div>
            </Field>
          </div>
        )}

        {/* Step 5: Requirements */}
        {step === 4 && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {[["jsaRequired","JSA required","Require a Job Safety Analysis before work begins."],["customerSignatureRequired","Customer signature","Require customer signature on completion."],["supervisorApprovalRequired","Supervisor approval","Require supervisor approval before closeout."]].map(([k,label,desc]) => (
                <div key={k} className="flex flex-col justify-between rounded-lg border border-border p-3 gap-2">
                  <div><p className="text-sm font-medium">{label}</p><p className="text-xs text-muted-foreground mt-0.5">{desc}</p></div>
                  <Switch checked={form[k]} onCheckedChange={(v) => set(k, v)} />
                </div>
              ))}
            </div>
            <Field label="Special PPE notes" htmlFor="ppe"><Textarea id="ppe" rows={2} value={form.ppeNotes} onChange={(e) => set("ppeNotes", e.target.value)} /></Field>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Field label="Permit required" htmlFor="perm"><div className="flex items-center h-9"><Switch id="perm" checked={form.permitRequired} onCheckedChange={(v) => set("permitRequired", v)} /></div></Field>
              <Field label="Site access requirements" htmlFor="sar"><Input id="sar" value={form.siteAccessRequirements} onChange={(e) => set("siteAccessRequirements", e.target.value)} /></Field>
            </div>
          </div>
        )}

        {/* Step 6: Review */}
        {step === 5 && (
          <div className="space-y-4">
            <div className="rounded-lg border border-border divide-y divide-border">
              <ReviewRow label="Customer" value={form.customerName} />
              <ReviewRow label="Site" value={form.siteName} />
              <ReviewRow label="Project" value={form.projectName || "Standalone"} />
              <ReviewRow label="Title" value={form.title} />
              <ReviewRow label="Type" value={form.workOrderTypeName} />
              <ReviewRow label="Priority" value={woPriorityByKey(form.priority)?.label} />
              <ReviewRow label="Schedule" value={form.isUnscheduled ? "Unscheduled" : (form.scheduledDate ? `${form.scheduledDate} ${form.scheduledStartTime || ""}` : "Not set")} />
              <ReviewRow label="Crew" value={form.assignedCrewName} />
              <ReviewRow label="Supervisor" value={form.fieldSupervisorName} />
              <ReviewRow label="Technicians" value={form.assignedMemberNames.join(", ")} />
              <ReviewRow label="JSA required" value={form.jsaRequired ? "Yes" : "No"} />
              <ReviewRow label="Customer signature" value={form.customerSignatureRequired ? "Yes" : "No"} />
            </div>
            <div className="flex flex-wrap gap-2 pt-2">
              <Button variant="outline" size="sm" onClick={() => submit("draft")} disabled={createMut.isPending}>Save as Draft</Button>
              <Button variant="outline" size="sm" onClick={() => submit("unscheduled")} disabled={createMut.isPending}>Create Unscheduled</Button>
              <Button size="sm" onClick={() => submit("schedule")} disabled={createMut.isPending || form.isUnscheduled}>{createMut.isPending ? "Creating…" : "Create & Schedule"}</Button>
            </div>
          </div>
        )}

        {/* Step nav */}
        {step < 5 && (
          <div className="flex justify-between pt-4 border-t border-border mt-4">
            <Button variant="outline" size="sm" onClick={() => step === 0 ? navigate("/work-orders") : setStep(step - 1)} className="gap-1"><ChevronLeft className="w-4 h-4" /> {step === 0 ? "Cancel" : "Back"}</Button>
            <Button size="sm" onClick={() => canNext() ? setStep(step + 1) : toast({ title: "Please complete required fields", variant: "destructive" })} className="gap-1">Next <ChevronRight className="w-4 h-4" /></Button>
          </div>
        )}
      </SectionCard>
    </div>
  );
}

function ReviewRow({ label, value }) {
  return (
    <div className="flex items-center justify-between px-4 py-2.5">
      <span className="text-xs text-muted-foreground">{label}</span>
      <span className="text-sm font-medium text-right">{value || "—"}</span>
    </div>
  );
}