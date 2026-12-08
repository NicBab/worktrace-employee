import React, { useState } from "react";
import { Plus, Trash2, Wrench } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectTrigger, SelectContent, SelectItem, SelectValue } from "@/components/ui/select";
import SectionCard from "@/components/shared/SectionCard";
import EmptyState from "@/components/shared/EmptyState";
import { useCreateEquipmentEntry, useDeleteEquipmentEntry } from "@/lib/hooks/useField";
import { EQUIPMENT_OWNERSHIP } from "@/lib/ops/fieldConfig";
import { toast } from "@/components/ui/use-toast";

export default function EquipmentSection({ dlrId, entries, editable, orgId }) {
  const createMut = useCreateEquipmentEntry();
  const deleteMut = useDeleteEquipmentEntry();
  const [adding, setAdding] = useState(false);
  const [form, setForm] = useState({ description: "", assetNumber: "", operatorName: "", startMeter: 0, endMeter: 0, meterType: "hours", ownershipType: "owned" });

  const handleAdd = () => {
    if (!form.description.trim()) { toast({ title: "Description required", variant: "destructive" }); return; }
    createMut.mutate({
      dlrId,
      organizationId: orgId,
      ...form,
      startMeter: Number(form.startMeter) || 0,
      endMeter: Number(form.endMeter) || 0,
      usageQuantity: Math.max(0, Number(form.endMeter) - Number(form.startMeter)),
      usageUnit: form.meterType,
    }, {
      onSuccess: () => { toast({ title: "Equipment added" }); setAdding(false); setForm({ description: "", assetNumber: "", operatorName: "", startMeter: 0, endMeter: 0, meterType: "hours", ownershipType: "owned" }); },
      onError: (e) => toast({ title: "Error", description: e.message, variant: "destructive" }),
    });
  };

  return (
    <SectionCard title="Equipment" description={`${entries.length} item(s)`}>
      {entries.length === 0 && !adding ? (
        <EmptyState icon={Wrench} title="No equipment" description="Record equipment used on this job." />
      ) : (
        <div className="space-y-2">
          {entries.map((e) => (
            <div key={e.id} className="flex items-center gap-3 rounded-lg border border-border p-3">
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium">{e.description}</p>
                <p className="text-xs text-muted-foreground">
                  {e.startMeter} → {e.endMeter} {e.meterType || ""}
                  {e.operatorName && ` · Operator: ${e.operatorName}`}
                  {e.ownershipType && ` · ${EQUIPMENT_OWNERSHIP.find((o) => o.key === e.ownershipType)?.label || e.ownershipType}`}
                </p>
              </div>
              {e.damageReported && <span className="text-xs text-rose-400">Damage</span>}
              {editable && (
                <button onClick={() => deleteMut.mutate({ id: e.id, dlrId })} className="text-muted-foreground hover:text-destructive transition-colors shrink-0">
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          ))}
        </div>
      )}

      {adding && (
        <div className="space-y-3 rounded-lg border border-primary/30 bg-primary/5 p-4 mt-3">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div>
              <Label>Description *</Label>
              <Input value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="mt-1" />
            </div>
            <div>
              <Label>Asset Number</Label>
              <Input value={form.assetNumber} onChange={(e) => setForm({ ...form, assetNumber: e.target.value })} className="mt-1" />
            </div>
            <div>
              <Label>Operator</Label>
              <Input value={form.operatorName} onChange={(e) => setForm({ ...form, operatorName: e.target.value })} className="mt-1" />
            </div>
            <div>
              <Label>Ownership</Label>
              <Select value={form.ownershipType} onValueChange={(v) => setForm({ ...form, ownershipType: v })}>
                <SelectTrigger className="h-8 mt-1"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {EQUIPMENT_OWNERSHIP.map((o) => <SelectItem key={o.key} value={o.key}>{o.label}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Start Meter</Label>
              <Input type="number" value={form.startMeter} onChange={(e) => setForm({ ...form, startMeter: e.target.value })} className="mt-1" />
            </div>
            <div>
              <Label>End Meter</Label>
              <Input type="number" value={form.endMeter} onChange={(e) => setForm({ ...form, endMeter: e.target.value })} className="mt-1" />
            </div>
            <div>
              <Label>Meter Type</Label>
              <Select value={form.meterType} onValueChange={(v) => setForm({ ...form, meterType: v })}>
                <SelectTrigger className="h-8 mt-1"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="hours">Hours</SelectItem>
                  <SelectItem value="miles">Miles</SelectItem>
                  <SelectItem value="km">Kilometers</SelectItem>
                  <SelectItem value="cycles">Cycles</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <Button size="sm" variant="outline" onClick={() => setAdding(false)}>Cancel</Button>
            <Button size="sm" onClick={handleAdd} disabled={createMut.isPending}>Add Equipment</Button>
          </div>
        </div>
      )}

      {editable && !adding && (
        <Button size="sm" variant="outline" onClick={() => setAdding(true)} className="mt-3">
          <Plus className="w-3.5 h-3.5" /> Add Equipment
        </Button>
      )}
    </SectionCard>
  );
}