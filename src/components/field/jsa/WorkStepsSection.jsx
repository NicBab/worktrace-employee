import React, { useState } from "react";
import { Plus, Trash2, GripVertical } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import SectionCard from "@/components/shared/SectionCard";
import EmptyState from "@/components/shared/EmptyState";
import { useCreateWorkStep, useDeleteWorkStep } from "@/lib/hooks/useField";
import { toast } from "@/components/ui/use-toast";

export default function WorkStepsSection({ jsaId, steps, editable, orgId }) {
  const createMut = useCreateWorkStep();
  const deleteMut = useDeleteWorkStep();
  const [adding, setAdding] = useState(false);
  const [form, setForm] = useState({ taskDescription: "", responsibleRole: "", equipmentSummary: "", controlMeasures: "", notes: "" });

  const handleAdd = () => {
    if (!form.taskDescription.trim()) { toast({ title: "Task description required", variant: "destructive" }); return; }
    createMut.mutate({
      jsaId,
      organizationId: orgId,
      sequence: steps.length + 1,
      ...form,
    }, {
      onSuccess: () => { toast({ title: "Step added" }); setForm({ taskDescription: "", responsibleRole: "", equipmentSummary: "", controlMeasures: "", notes: "" }); setAdding(false); },
      onError: (e) => toast({ title: "Error", description: e.message, variant: "destructive" }),
    });
  };

  return (
    <SectionCard title="Work Steps" description={`${steps.length} step(s)`}>
      {steps.length === 0 && !adding ? (
        <EmptyState icon={Plus} title="No work steps" description="Break the job into ordered steps." />
      ) : (
        <div className="space-y-2">
          {steps.map((step, i) => (
            <div key={step.id} className="flex items-start gap-3 rounded-lg border border-border p-3">
              <div className="grid place-items-center h-6 w-6 rounded-full bg-primary/10 text-primary text-xs font-medium shrink-0">{step.sequence || i + 1}</div>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium">{step.taskDescription}</p>
                {step.responsibleRole && <p className="text-xs text-muted-foreground">Role: {step.responsibleRole}</p>}
                {step.equipmentSummary && <p className="text-xs text-muted-foreground">Equipment: {step.equipmentSummary}</p>}
                {step.controlMeasures && <p className="text-xs text-muted-foreground">Controls: {step.controlMeasures}</p>}
                {step.notes && <p className="text-xs text-muted-foreground italic">{step.notes}</p>}
              </div>
              {editable && (
                <button onClick={() => deleteMut.mutate({ id: step.id, jsaId })} className="text-muted-foreground hover:text-destructive transition-colors">
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          ))}
        </div>
      )}

      {adding && (
        <div className="space-y-3 rounded-lg border border-primary/30 bg-primary/5 p-4 mt-3">
          <div>
            <Label>Task / Work Step *</Label>
            <Input value={form.taskDescription} onChange={(e) => setForm({ ...form, taskDescription: e.target.value })} className="mt-1" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label>Responsible Role</Label>
              <Input value={form.responsibleRole} onChange={(e) => setForm({ ...form, responsibleRole: e.target.value })} className="mt-1" placeholder="e.g., Foreman" />
            </div>
            <div>
              <Label>Equipment Summary</Label>
              <Input value={form.equipmentSummary} onChange={(e) => setForm({ ...form, equipmentSummary: e.target.value })} className="mt-1" />
            </div>
          </div>
          <div>
            <Label>Control Measures</Label>
            <Textarea value={form.controlMeasures} onChange={(e) => setForm({ ...form, controlMeasures: e.target.value })} rows={2} className="mt-1" />
          </div>
          <div className="flex justify-end gap-2">
            <Button size="sm" variant="outline" onClick={() => setAdding(false)}>Cancel</Button>
            <Button size="sm" onClick={handleAdd} disabled={createMut.isPending}>Add Step</Button>
          </div>
        </div>
      )}

      {editable && !adding && (
        <Button size="sm" variant="outline" onClick={() => setAdding(true)} className="mt-3">
          <Plus className="w-3.5 h-3.5" /> Add Step
        </Button>
      )}
    </SectionCard>
  );
}