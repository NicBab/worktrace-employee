import React, { useState } from "react";
import { Plus, Trash2, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectTrigger, SelectContent, SelectItem, SelectValue } from "@/components/ui/select";
import SectionCard from "@/components/shared/SectionCard";
import EmptyState from "@/components/shared/EmptyState";
import { useCreateDelayEntry, useDeleteDelayEntry } from "@/lib/hooks/useField";
import { DELAY_CATEGORIES } from "@/lib/ops/fieldConfig";
import { formatTime } from "@/lib/format";
import { toast } from "@/components/ui/use-toast";

const RESPONSIBLE_PARTIES = [
  { key: "contractor", label: "Contractor" },
  { key: "customer", label: "Customer" },
  { key: "third_party", label: "Third Party" },
  { key: "weather", label: "Weather" },
  { key: "unknown", label: "Unknown" },
];

export default function DelaysSection({ dlrId, entries, editable, orgId }) {
  const createMut = useCreateDelayEntry();
  const deleteMut = useDeleteDelayEntry();
  const [adding, setAdding] = useState(false);
  const [form, setForm] = useState({ category: "weather", startedAt: "", endedAt: "", description: "", responsibleParty: "weather", customerNotified: false });

  const handleAdd = () => {
    if (!form.startedAt || !form.endedAt) { toast({ title: "Start and end time required", variant: "destructive" }); return; }
    createMut.mutate({
      dlrId,
      organizationId: orgId,
      ...form,
      startedAt: new Date(form.startedAt).toISOString(),
      endedAt: new Date(form.endedAt).toISOString(),
      customerNotified: form.customerNotified,
    }, {
      onSuccess: () => { toast({ title: "Delay added" }); setAdding(false); setForm({ category: "weather", startedAt: "", endedAt: "", description: "", responsibleParty: "weather", customerNotified: false }); },
      onError: (e) => toast({ title: "Error", description: e.message, variant: "destructive" }),
    });
  };

  return (
    <SectionCard title="Delays & Downtime" description={`${entries.length} delay(s)`}>
      {entries.length === 0 && !adding ? (
        <EmptyState icon={Clock} title="No delays" description="Record delays and downtime." />
      ) : (
        <div className="space-y-2">
          {entries.map((e) => (
            <div key={e.id} className="flex items-center gap-3 rounded-lg border border-border p-3">
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium">{DELAY_CATEGORIES.find((c) => c.key === e.category)?.label || e.category}</p>
                <p className="text-xs text-muted-foreground">
                  {formatTime(e.startedAt)} – {formatTime(e.endedAt)} · {e.durationMinutes} min
                  {e.description && ` · ${e.description}`}
                  {e.responsibleParty && ` · ${RESPONSIBLE_PARTIES.find((r) => r.key === e.responsibleParty)?.label || e.responsibleParty}`}
                </p>
              </div>
              {e.customerNotified && <span className="text-xs text-emerald-400">Customer notified</span>}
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
              <Label>Category *</Label>
              <Select value={form.category} onValueChange={(v) => setForm({ ...form, category: v })}>
                <SelectTrigger className="h-8 mt-1"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {DELAY_CATEGORIES.map((c) => <SelectItem key={c.key} value={c.key}>{c.label}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Responsible Party</Label>
              <Select value={form.responsibleParty} onValueChange={(v) => setForm({ ...form, responsibleParty: v })}>
                <SelectTrigger className="h-8 mt-1"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {RESPONSIBLE_PARTIES.map((r) => <SelectItem key={r.key} value={r.key}>{r.label}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Start Time *</Label>
              <Input type="datetime-local" value={form.startedAt} onChange={(e) => setForm({ ...form, startedAt: e.target.value })} className="mt-1" />
            </div>
            <div>
              <Label>End Time *</Label>
              <Input type="datetime-local" value={form.endedAt} onChange={(e) => setForm({ ...form, endedAt: e.target.value })} className="mt-1" />
            </div>
          </div>
          <div>
            <Label>Description</Label>
            <Textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={2} className="mt-1" />
          </div>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={form.customerNotified} onChange={(e) => setForm({ ...form, customerNotified: e.target.checked })} className="rounded" />
            Customer notified
          </label>
          <div className="flex justify-end gap-2">
            <Button size="sm" variant="outline" onClick={() => setAdding(false)}>Cancel</Button>
            <Button size="sm" onClick={handleAdd} disabled={createMut.isPending}>Add Delay</Button>
          </div>
        </div>
      )}

      {editable && !adding && (
        <Button size="sm" variant="outline" onClick={() => setAdding(true)} className="mt-3">
          <Plus className="w-3.5 h-3.5" /> Add Delay
        </Button>
      )}
    </SectionCard>
  );
}