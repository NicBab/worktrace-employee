import React, { useState, useMemo } from "react";
import {
  ShieldCheck, Plus, X, AlertTriangle, CheckCircle2, CloudSun,
  HardHat, ChevronRight, Loader2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { useConnectivity } from "@/lib/offline/useConnectivity";
import { enqueueOperation, generateLocalId } from "@/lib/offline/syncQueue";
import { processSyncQueue } from "@/lib/offline/syncEngine";
import { toast } from "@/components/ui/use-toast";

// Common PPE types for quick checklist
const PPE_TYPES = [
  "Hard Hat", "Safety Glasses", "Safety Vest", "Steel Toe Boots",
  "Gloves", "Hearing Protection", "Respirator", "Fall Protection",
  "Face Shield", "Arc Flash Suit", "Cut-Resistant Gloves",
];

// Common hazard categories for quick select
const COMMON_HAZARDS = [
  { name: "Electrical Hazard", category: "electrical", severity: 4 },
  { name: "Fall Hazard", category: "fall", severity: 5 },
  { name: "Arc Flash", category: "electrical", severity: 5 },
  { name: "Confined Space", category: "atmospheric", severity: 4 },
  { name: "Hot Work", category: "fire", severity: 4 },
  { name: "Chemical Exposure", category: "chemical", severity: 4 },
  { name: "Lifting / Material Handling", category: "ergonomic", severity: 2 },
  { name: "Slip / Trip / Fall", category: "environmental", severity: 2 },
  { name: "Pinch Points", category: "mechanical", severity: 3 },
  { name: "Traffic / Vehicle", category: "environmental", severity: 3 },
  { name: "Noise", category: "physical", severity: 2 },
  { name: "Weather / Lightning", category: "environmental", severity: 3 },
];

const RISK_BANDS = [
  { min: 1, max: 4, label: "Low", color: "text-success" },
  { min: 5, max: 9, label: "Medium", color: "text-warning" },
  { min: 10, max: 25, label: "High", color: "text-destructive" },
];

function riskBand(score) {
  return RISK_BANDS.find((b) => score >= b.min && score <= b.max) || RISK_BANDS[0];
}

export default function MobileJsaForm({ workOrder, member, onSaved }) {
  const conn = useConnectivity();
  const [step, setStep] = useState(1); // 1=scope, 2=weather, 3=PPE, 4=hazards, 5=review
  const [saving, setSaving] = useState(false);

  // Form state
  const [jobDescription, setJobDescription] = useState(workOrder?.title || "");
  const [scope, setScope] = useState(workOrder?.description || "");
  const [weather, setWeather] = useState({ summary: "", temp: "", wind: "", precip: "", conditions: "" });
  const [ppe, setPpe] = useState(PPE_TYPES.map((name) => ({ name, required: true, verified: false })));
  const [hazards, setHazards] = useState([]);
  const [hazardSearch, setHazardSearch] = useState("");

  const filteredHazards = useMemo(() => {
    if (!hazardSearch.trim()) return COMMON_HAZARDS;
    const q = hazardSearch.toLowerCase();
    return COMMON_HAZARDS.filter((h) => h.name.toLowerCase().includes(q));
  }, [hazardSearch]);

  const togglePpe = (name) => {
    setPpe((prev) => prev.map((p) => (p.name === name ? { ...p, verified: !p.verified } : p)));
  };

  const addHazard = (hazard) => {
    const id = `hazard_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    const likelihood = 3;
    const severity = hazard.severity;
    const score = likelihood * severity;
    setHazards((prev) => [
      ...prev,
      {
        id,
        hazardTypeName: hazard.name,
        hazardCategory: hazard.category,
        description: "",
        initialLikelihood: likelihood,
        initialSeverity: severity,
        initialRiskScore: score,
        initialRiskBand: riskBand(score).label,
        controlMeasures: [],
        notes: "",
      },
    ]);
  };

  const removeHazard = (id) => {
    setHazards((prev) => prev.filter((h) => h.id !== id));
  };

  const updateHazard = (id, updates) => {
    setHazards((prev) => prev.map((h) => (h.id === id ? { ...h, ...updates } : h)));
  };

  const ppeVerified = ppe.filter((p) => p.verified).length;
  const ppeTotal = ppe.length;
  const hasCriticalHazard = hazards.some((h) => h.initialRiskScore >= 15);
  const canSubmit = jobDescription.trim() && ppeVerified === ppeTotal && hazards.length > 0;

  const handleSubmit = async () => {
    setSaving(true);
    try {
      const localJsaId = generateLocalId();
      const jsaData = {
        localId: localJsaId,
        organizationId: workOrder.organizationId,
        workOrderId: workOrder.id,
        workOrderNumber: workOrder.workOrderNumber,
        projectId: workOrder.projectId,
        projectName: workOrder.projectName,
        customerId: workOrder.customerId,
        customerName: workOrder.customerName,
        siteId: workOrder.siteId,
        siteName: workOrder.siteName,
        crewId: workOrder.assignedCrewId,
        crewName: workOrder.assignedCrewName,
        foremanMembershipId: member?.id,
        foremanName: member ? `${member.firstName} ${member.lastName}` : "",
        fieldSupervisorMembershipId: workOrder.fieldSupervisorMembershipId,
        fieldSupervisorName: workOrder.fieldSupervisorName,
        jobDescription,
        scope,
        weatherSummary: weather.summary,
        temperature: weather.temp,
        wind: weather.wind,
        precipitation: weather.precip,
        siteConditions: weather.conditions,
        ppeChecklist: ppe,
        status: "in_progress",
        version: 1,
        hasCriticalHazard,
        highestRiskBand: hazards.length > 0
          ? riskBand(Math.max(...hazards.map((h) => h.initialRiskScore))).label
          : "Low",
        workDate: new Date().toISOString().split("T")[0],
        createdByMembershipId: member?.id,
        createdByName: member ? `${member.firstName} ${member.lastName}` : "Field User",
      };

      if (conn.state === "offline") {
        // Queue JSA creation + each hazard as dependent operations
        const jsaOp = await enqueueOperation({
          entityType: "jsa",
          localEntityId: localJsaId,
          operationType: "create",
          payload: jsaData,
          priority: 3,
        });

        for (const hazard of hazards) {
          await enqueueOperation({
            entityType: "jsa_hazard",
            localEntityId: hazard.id,
            operationType: "create",
            payload: {
              ...hazard,
              organizationId: workOrder.organizationId,
              jsaId: localJsaId,
            },
            dependencyIds: [jsaOp.id],
            priority: 3,
          });
        }

        toast({ title: "JSA saved offline", description: "Will sync when connection returns" });
      } else {
        // Online — create directly via SDK
        const { base44 } = await import("@/api/base44Client");
        const created = await base44.entities.JobSafetyAnalysis.create(jsaData);
        for (const hazard of hazards) {
          await base44.entities.JsaHazard.create({
            ...hazard,
            organizationId: workOrder.organizationId,
            jsaId: created.id,
          });
        }
        toast({ title: "JSA created", description: `${hazards.length} hazards identified` });
        processSyncQueue(); // sync any pending items
      }

      onSaved?.();
    } catch (err) {
      toast({ title: "Save failed", description: err?.message || "Please try again", variant: "destructive" });
    } finally {
      setSaving(false);
    }
  };

  const STEPS = [
    { num: 1, label: "Scope" },
    { num: 2, label: "Weather" },
    { num: 3, label: "PPE" },
    { num: 4, label: "Hazards" },
    { num: 5, label: "Review" },
  ];

  return (
    <div className="space-y-4">
      {/* Progress steps */}
      <div className="flex items-center gap-1">
        {STEPS.map((s, i) => (
          <React.Fragment key={s.num}>
            <button
              onClick={() => setStep(s.num)}
              className={cn(
                "flex items-center justify-center h-8 px-3 rounded-full text-xs font-medium transition-colors",
                step === s.num ? "bg-primary text-primary-foreground" :
                step > s.num ? "bg-primary/20 text-primary" : "bg-muted text-muted-foreground"
              )}
            >
              {s.label}
            </button>
            {i < STEPS.length - 1 && <div className="h-px flex-1 bg-border" />}
          </React.Fragment>
        ))}
      </div>

      {/* Step 1: Scope */}
      {step === 1 && (
        <div className="space-y-3">
          <div>
            <label className="text-xs font-medium text-muted-foreground mb-1.5 block">Job Description</label>
            <Input
              value={jobDescription}
              onChange={(e) => setJobDescription(e.target.value)}
              placeholder="Describe the work being performed…"
              className="h-12"
            />
          </div>
          <div>
            <label className="text-xs font-medium text-muted-foreground mb-1.5 block">Scope of Work</label>
            <Textarea
              value={scope}
              onChange={(e) => setScope(e.target.value)}
              placeholder="Detailed scope, tools, access requirements…"
              rows={4}
              className="resize-none"
            />
          </div>
          <Button className="w-full h-12" onClick={() => setStep(2)} disabled={!jobDescription.trim()}>
            Continue
          </Button>
        </div>
      )}

      {/* Step 2: Weather */}
      {step === 2 && (
        <div className="space-y-3">
          <div className="flex items-center gap-2 text-sm font-medium mb-1">
            <CloudSun className="w-4 h-4 text-primary" /> Site Conditions
          </div>
          <Input
            value={weather.summary}
            onChange={(e) => setWeather((w) => ({ ...w, summary: e.target.value }))}
            placeholder="Weather summary (e.g. Clear, sunny)"
            className="h-12"
          />
          <div className="grid grid-cols-2 gap-2">
            <Input
              value={weather.temp}
              onChange={(e) => setWeather((w) => ({ ...w, temp: e.target.value }))}
              placeholder="Temp (°F)"
              className="h-12"
            />
            <Input
              value={weather.wind}
              onChange={(e) => setWeather((w) => ({ ...w, wind: e.target.value }))}
              placeholder="Wind (mph)"
              className="h-12"
            />
          </div>
          <Input
            value={weather.precip}
            onChange={(e) => setWeather((w) => ({ ...w, precip: e.target.value }))}
            placeholder="Precipitation"
            className="h-12"
          />
          <Textarea
            value={weather.conditions}
            onChange={(e) => setWeather((w) => ({ ...w, conditions: e.target.value }))}
            placeholder="Ground conditions, visibility, other site factors…"
            rows={3}
            className="resize-none"
          />
          <div className="flex gap-2">
            <Button variant="outline" className="h-12 flex-1" onClick={() => setStep(1)}>Back</Button>
            <Button className="h-12 flex-1" onClick={() => setStep(3)}>Continue</Button>
          </div>
        </div>
      )}

      {/* Step 3: PPE */}
      {step === 3 && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-sm font-medium">
              <HardHat className="w-4 h-4 text-primary" /> PPE Checklist
            </div>
            <span className="text-xs text-muted-foreground">{ppeVerified}/{ppeTotal} verified</span>
          </div>
          <div className="space-y-1.5">
            {ppe.map((item) => (
              <button
                key={item.name}
                onClick={() => togglePpe(item.name)}
                className={cn(
                  "w-full flex items-center gap-3 rounded-lg border p-3 transition-colors min-h-[48px]",
                  item.verified
                    ? "border-success/30 bg-success/10"
                    : "border-border bg-card"
                )}
              >
                <div className={cn(
                  "grid place-items-center w-6 h-6 rounded-full border-2 shrink-0",
                  item.verified ? "border-success bg-success text-success-foreground" : "border-muted-foreground"
                )}>
                  {item.verified && <CheckCircle2 className="w-4 h-4" />}
                </div>
                <span className={cn("text-sm flex-1 text-left", item.verified && "text-muted-foreground line-through")}>
                  {item.name}
                </span>
              </button>
            ))}
          </div>
          <div className="flex gap-2">
            <Button variant="outline" className="h-12 flex-1" onClick={() => setStep(2)}>Back</Button>
            <Button className="h-12 flex-1" onClick={() => setStep(4)}>Continue</Button>
          </div>
        </div>
      )}

      {/* Step 4: Hazards */}
      {step === 4 && (
        <div className="space-y-3">
          <div className="flex items-center gap-2 text-sm font-medium">
            <AlertTriangle className="w-4 h-4 text-warning" /> Hazard Identification
          </div>

          {/* Quick add hazards */}
          <Input
            value={hazardSearch}
            onChange={(e) => setHazardSearch(e.target.value)}
            placeholder="Search common hazards…"
            className="h-10"
          />
          <div className="flex flex-wrap gap-1.5">
            {filteredHazards.map((h) => (
              <button
                key={h.name}
                onClick={() => addHazard(h)}
                className="inline-flex items-center gap-1 rounded-full border border-border bg-card px-3 py-2 text-xs font-medium active:bg-accent transition-colors"
              >
                <Plus className="w-3 h-3" /> {h.name}
              </button>
            ))}
          </div>

          {/* Selected hazards */}
          {hazards.length > 0 && (
            <div className="space-y-2">
              <p className="text-xs font-medium text-muted-foreground pt-2">Identified Hazards ({hazards.length})</p>
              {hazards.map((h) => {
                const band = riskBand(h.initialRiskScore);
                return (
                  <div key={h.id} className="rounded-lg border border-border bg-card p-3 space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-medium">{h.hazardTypeName}</p>
                        <span className={cn("text-xs font-medium", band.color)}>
                          {band.label} Risk · Score {h.initialRiskScore}
                        </span>
                      </div>
                      <button onClick={() => removeHazard(h.id)} className="text-muted-foreground hover:text-destructive shrink-0">
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                    <Textarea
                      value={h.description}
                      onChange={(e) => updateHazard(h.id, { description: e.target.value })}
                      placeholder="Describe the hazard and where it applies…"
                      rows={2}
                      className="resize-none text-sm"
                    />
                  </div>
                );
              })}
            </div>
          )}

          {hazards.length === 0 && (
            <div className="text-center py-6 text-sm text-muted-foreground">
              Tap hazards above to add them. At least one is required.
            </div>
          )}

          <div className="flex gap-2">
            <Button variant="outline" className="h-12 flex-1" onClick={() => setStep(3)}>Back</Button>
            <Button className="h-12 flex-1" onClick={() => setStep(5)} disabled={hazards.length === 0}>
              Review
            </Button>
          </div>
        </div>
      )}

      {/* Step 5: Review */}
      {step === 5 && (
        <div className="space-y-3">
          <div className="flex items-center gap-2 text-sm font-medium">
            <ShieldCheck className="w-4 h-4 text-primary" /> Review & Submit
          </div>

          <div className="rounded-lg border border-border bg-card p-3 space-y-2">
            <div>
              <p className="text-[10px] text-muted-foreground uppercase tracking-wider">Job</p>
              <p className="text-sm font-medium">{jobDescription}</p>
            </div>
            <div>
              <p className="text-[10px] text-muted-foreground uppercase tracking-wider">PPE</p>
              <p className="text-sm">{ppeVerified}/{ppeTotal} verified</p>
            </div>
            <div>
              <p className="text-[10px] text-muted-foreground uppercase tracking-wider">Hazards</p>
              <p className="text-sm">{hazards.length} identified</p>
              {hasCriticalHazard && (
                <p className="text-xs text-destructive font-medium mt-0.5">⚠ Critical hazard detected</p>
              )}
            </div>
            {conn.state === "offline" && (
              <div className="flex items-center gap-1.5 text-xs text-warning bg-warning/10 rounded-md px-2 py-1.5">
                <AlertTriangle className="w-3.5 h-3.5" /> Will be saved offline and synced when connection returns
              </div>
            )}
          </div>

          <div className="flex gap-2">
            <Button variant="outline" className="h-12 flex-1" onClick={() => setStep(4)}>Back</Button>
            <Button className="h-12 flex-1" onClick={handleSubmit} disabled={saving || !canSubmit}>
              {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <ShieldCheck className="w-4 h-4" />}
              {saving ? "Saving…" : "Submit JSA"}
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}