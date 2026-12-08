import React, { useState } from "react";
import { Plus, Trash2, AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectTrigger, SelectContent, SelectItem, SelectValue } from "@/components/ui/select";
import SectionCard from "@/components/shared/SectionCard";
import EmptyState from "@/components/shared/EmptyState";
import { RiskBandBadge } from "@/components/field/FieldStatusBadges";
import { useCreateHazard, useDeleteHazard } from "@/lib/hooks/useField";
import { RISK_LEVELS, CONTROL_CATEGORIES, riskBand, riskScore } from "@/lib/ops/fieldConfig";
import { toast } from "@/components/ui/use-toast";

const HAZARD_SUGGESTIONS = [
  "Electrical Energy", "Arc Flash", "Lockout/Tagout", "Stored Energy",
  "Pressurized Systems", "Rotating Equipment", "Pinch Points", "Heavy Equipment",
  "Working at Height", "Falling Objects", "Confined Space", "Hot Work",
  "Chemical Exposure", "Noise", "Heat Stress", "Slips, Trips and Falls",
  "Traffic", "Fire", "Manual Lifting", "Sharp Surfaces",
];

export default function HazardsSection({ jsaId, hazards, editable, orgId }) {
  const createMut = useCreateHazard();
  const deleteMut = useDeleteHazard();
  const [adding, setAdding] = useState(false);
  const [form, setForm] = useState({
    hazardTypeName: "", description: "", sourceOrWorkStep: "",
    initialLikelihood: 3, initialSeverity: 3,
    residualLikelihood: 2, residualSeverity: 2,
  });

  const handleAdd = () => {
    if (!form.hazardTypeName.trim()) { toast({ title: "Hazard type required", variant: "destructive" }); return; }
    createMut.mutate({
      jsaId,
      organizationId: orgId,
      ...form,
      initialLikelihood: Number(form.initialLikelihood),
      initialSeverity: Number(form.initialSeverity),
      residualLikelihood: Number(form.residualLikelihood),
      residualSeverity: Number(form.residualSeverity),
    }, {
      onSuccess: () => { toast({ title: "Hazard added" }); setAdding(false); setForm({ hazardTypeName: "", description: "", sourceOrWorkStep: "", initialLikelihood: 3, initialSeverity: 3, residualLikelihood: 2, residualSeverity: 2 }); },
      onError: (e) => toast({ title: "Error", description: e.message, variant: "destructive" }),
    });
  };

  return (
    <SectionCard title="Hazard Identification" description={`${hazards.length} hazard(s)`}>
      {hazards.length === 0 && !adding ? (
        <EmptyState icon={AlertTriangle} title="No hazards identified" description="Identify hazards before work begins." />
      ) : (
        <div className="space-y-2">
          {hazards.map((h) => {
            const initScore = riskScore(h.initialLikelihood, h.initialSeverity);
            const resScore = riskScore(h.residualLikelihood, h.residualSeverity);
            return (
              <div key={h.id} className="rounded-lg border border-border p-3">
                <div className="flex items-start justify-between gap-2 mb-1">
                  <div className="min-w-0">
                    <p className="text-sm font-medium">{h.hazardTypeName}</p>
                    {h.description && <p className="text-xs text-muted-foreground">{h.description}</p>}
                  </div>
                  {editable && (
                    <button onClick={() => deleteMut.mutate({ id: h.id, jsaId })} className="text-muted-foreground hover:text-destructive transition-colors shrink-0">
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
                <div className="flex flex-wrap items-center gap-3 text-xs mt-2">
                  <div className="flex items-center gap-1.5">
                    <span className="text-muted-foreground">Initial:</span>
                    <span className="font-mono">{initScore}</span>
                    {h.initialRiskBand && <RiskBandBadge band={h.initialRiskBand} />}
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="text-muted-foreground">Residual:</span>
                    <span className="font-mono">{resScore}</span>
                    {h.residualRiskBand && <RiskBandBadge band={h.residualRiskBand} />}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {adding && (
        <div className="space-y-3 rounded-lg border border-primary/30 bg-primary/5 p-4 mt-3">
          <div>
            <Label>Hazard Type *</Label>
            <Input list="hazard-suggestions" value={form.hazardTypeName} onChange={(e) => setForm({ ...form, hazardTypeName: e.target.value })} className="mt-1" placeholder="Select or type a hazard" />
            <datalist id="hazard-suggestions">
              {HAZARD_SUGGESTIONS.map((h) => <option key={h} value={h} />)}
            </datalist>
          </div>
          <div>
            <Label>Description</Label>
            <Textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={2} className="mt-1" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <RiskSelect label="Initial Likelihood" value={form.initialLikelihood} onChange={(v) => setForm({ ...form, initialLikelihood: v })} />
            <RiskSelect label="Initial Severity" value={form.initialSeverity} onChange={(v) => setForm({ ...form, initialSeverity: v })} />
            <RiskSelect label="Residual Likelihood" value={form.residualLikelihood} onChange={(v) => setForm({ ...form, residualLikelihood: v })} />
            <RiskSelect label="Residual Severity" value={form.residualSeverity} onChange={(v) => setForm({ ...form, residualSeverity: v })} />
          </div>
          <div className="flex items-center gap-2 text-sm">
            <span className="text-muted-foreground">Residual Risk:</span>
            <span className="font-mono font-medium">{riskScore(Number(form.residualLikelihood), Number(form.residualSeverity))}</span>
            <RiskBandBadge band={riskBand(riskScore(Number(form.residualLikelihood), Number(form.residualSeverity)))?.key} />
          </div>
          <div className="flex justify-end gap-2">
            <Button size="sm" variant="outline" onClick={() => setAdding(false)}>Cancel</Button>
            <Button size="sm" onClick={handleAdd} disabled={createMut.isPending}>Add Hazard</Button>
          </div>
        </div>
      )}

      {editable && !adding && (
        <Button size="sm" variant="outline" onClick={() => setAdding(true)} className="mt-3">
          <Plus className="w-3.5 h-3.5" /> Add Hazard
        </Button>
      )}
    </SectionCard>
  );
}

function RiskSelect({ label, value, onChange }) {
  return (
    <div>
      <Label className="text-xs">{label}</Label>
      <Select value={String(value)} onValueChange={(v) => onChange(Number(v))}>
        <SelectTrigger className="h-8 mt-1"><SelectValue /></SelectTrigger>
        <SelectContent>
          {RISK_LEVELS.likelihood.map((l) => (
            <SelectItem key={l.value} value={String(l.value)}>{l.value} — {l.label}</SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}