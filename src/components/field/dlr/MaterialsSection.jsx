import React, { useState } from "react";
import { Plus, Trash2, Package } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectTrigger, SelectContent, SelectItem, SelectValue } from "@/components/ui/select";
import SectionCard from "@/components/shared/SectionCard";
import EmptyState from "@/components/shared/EmptyState";
import { useCreateMaterialEntry, useDeleteMaterialEntry } from "@/lib/hooks/useField";
import { MATERIAL_SOURCES } from "@/lib/ops/fieldConfig";
import { toast } from "@/components/ui/use-toast";

export default function MaterialsSection({ dlrId, entries, editable, orgId }) {
  const createMut = useCreateMaterialEntry();
  const deleteMut = useDeleteMaterialEntry();
  const [adding, setAdding] = useState(false);
  const [form, setForm] = useState({ description: "", partNumber: "", quantity: 1, unitOfMeasure: "ea", source: "company_inventory" });

  const handleAdd = () => {
    if (!form.description.trim()) { toast({ title: "Description required", variant: "destructive" }); return; }
    createMut.mutate({
      dlrId,
      organizationId: orgId,
      ...form,
      quantity: Number(form.quantity) || 1,
      customerSupplied: form.source === "customer_supplied",
    }, {
      onSuccess: () => { toast({ title: "Material added" }); setAdding(false); setForm({ description: "", partNumber: "", quantity: 1, unitOfMeasure: "ea", source: "company_inventory" }); },
      onError: (e) => toast({ title: "Error", description: e.message, variant: "destructive" }),
    });
  };

  return (
    <SectionCard title="Materials" description={`${entries.length} item(s)`}>
      {entries.length === 0 && !adding ? (
        <EmptyState icon={Package} title="No materials" description="Record materials used on this job." />
      ) : (
        <div className="space-y-2">
          {entries.map((e) => (
            <div key={e.id} className="flex items-center gap-3 rounded-lg border border-border p-3">
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium">{e.description}</p>
                <p className="text-xs text-muted-foreground">
                  {e.quantity} {e.unitOfMeasure}
                  {e.partNumber && ` · P/N: ${e.partNumber}`}
                  {e.source && ` · ${MATERIAL_SOURCES.find((s) => s.key === e.source)?.label || e.source}`}
                </p>
              </div>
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
            <div className="md:col-span-2">
              <Label>Description *</Label>
              <Input value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="mt-1" />
            </div>
            <div>
              <Label>Part Number</Label>
              <Input value={form.partNumber} onChange={(e) => setForm({ ...form, partNumber: e.target.value })} className="mt-1" />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <Label>Qty</Label>
                <Input type="number" value={form.quantity} onChange={(e) => setForm({ ...form, quantity: e.target.value })} className="mt-1" />
              </div>
              <div>
                <Label>UoM</Label>
                <Input value={form.unitOfMeasure} onChange={(e) => setForm({ ...form, unitOfMeasure: e.target.value })} className="mt-1" />
              </div>
            </div>
            <div>
              <Label>Source</Label>
              <Select value={form.source} onValueChange={(v) => setForm({ ...form, source: v })}>
                <SelectTrigger className="h-8 mt-1"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {MATERIAL_SOURCES.map((s) => <SelectItem key={s.key} value={s.key}>{s.label}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <Button size="sm" variant="outline" onClick={() => setAdding(false)}>Cancel</Button>
            <Button size="sm" onClick={handleAdd} disabled={createMut.isPending}>Add Material</Button>
          </div>
        </div>
      )}

      {editable && !adding && (
        <Button size="sm" variant="outline" onClick={() => setAdding(true)} className="mt-3">
          <Plus className="w-3.5 h-3.5" /> Add Material
        </Button>
      )}
    </SectionCard>
  );
}