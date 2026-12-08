import React, { useState, useMemo } from "react";
import { Plus, Trash2, Clock, AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectTrigger, SelectContent, SelectItem, SelectValue } from "@/components/ui/select";
import SectionCard from "@/components/shared/SectionCard";
import EmptyState from "@/components/shared/EmptyState";
import { useCreateLaborEntry, useDeleteLaborEntry } from "@/lib/hooks/useField";
import { calculateHours, findOverlappingEntries } from "@/lib/ops/fieldConfig";
import { formatTime, formatNumber } from "@/lib/format";
import { toast } from "@/components/ui/use-toast";

export default function LaborSection({ dlrId, entries, team, editable, orgId, me }) {
  const createMut = useCreateLaborEntry();
  const deleteMut = useDeleteLaborEntry();
  const [adding, setAdding] = useState(false);
  const [form, setForm] = useState({ membershipId: "", memberName: "", startedAt: "", endedAt: "", breakMinutes: 0, taskCategory: "" });

  const overlaps = useMemo(() => findOverlappingEntries(entries), [entries]);
  const overlapIds = new Set(overlaps.flat().map((e) => e.id));

  const totals = useMemo(() => {
    return entries.reduce((acc, e) => {
      acc.regular += e.regularHours || 0;
      acc.overtime += e.overtimeHours || 0;
      acc.total += e.totalHours || 0;
      return acc;
    }, { regular: 0, overtime: 0, total: 0 });
  }, [entries]);

  const handleAdd = () => {
    if (!form.memberName.trim()) { toast({ title: "Member name required", variant: "destructive" }); return; }
    if (!form.startedAt || !form.endedAt) { toast({ title: "Start and end time required", variant: "destructive" }); return; }
    createMut.mutate({
      dlrId,
      organizationId: orgId,
      membershipId: form.membershipId || undefined,
      memberName: form.memberName,
      workDate: new Date().toISOString().split("T")[0],
      startedAt: new Date(form.startedAt).toISOString(),
      endedAt: new Date(form.endedAt).toISOString(),
      breakMinutes: Number(form.breakMinutes) || 0,
      taskCategory: form.taskCategory,
    }, {
      onSuccess: () => { toast({ title: "Labor entry added" }); setAdding(false); setForm({ membershipId: "", memberName: "", startedAt: "", endedAt: "", breakMinutes: 0, taskCategory: "" }); },
      onError: (e) => toast({ title: "Error", description: e.message, variant: "destructive" }),
    });
  };

  return (
    <SectionCard title="Labor Entries" description={`${entries.length} entry(s) · ${formatNumber(totals.total)} total hours`}>
      {entries.length === 0 && !adding ? (
        <EmptyState icon={Clock} title="No labor entries" description="Add labor entries for each worker." />
      ) : (
        <div className="space-y-2">
          {entries.map((e) => (
            <div key={e.id} className={`flex items-center gap-3 rounded-lg border p-3 ${overlapIds.has(e.id) ? "border-amber-500/40 bg-amber-500/5" : "border-border"}`}>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium">{e.memberName}</p>
                <p className="text-xs text-muted-foreground">
                  {formatTime(e.startedAt)} – {formatTime(e.endedAt)}
                  {e.breakMinutes > 0 && ` · ${e.breakMinutes}min break`}
                  {e.taskCategory && ` · ${e.taskCategory}`}
                </p>
                {overlapIds.has(e.id) && (
                  <p className="text-xs text-amber-400 flex items-center gap-1 mt-0.5"><AlertTriangle className="w-3 h-3" /> Overlapping time</p>
                )}
              </div>
              <div className="text-right shrink-0">
                <p className="text-sm font-medium">{formatNumber(e.totalHours || 0)} hrs</p>
                <p className="text-xs text-muted-foreground">{formatNumber(e.regularHours || 0)} reg · {formatNumber(e.overtimeHours || 0)} OT</p>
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
            <div>
              <Label>Worker *</Label>
              <Select value={form.membershipId} onValueChange={(v) => {
                const member = team.find((m) => m.id === v);
                setForm({ ...form, membershipId: v, memberName: member ? `${member.firstName} ${member.lastName}` : form.memberName });
              }}>
                <SelectTrigger className="h-8 mt-1"><SelectValue placeholder="Select team member" /></SelectTrigger>
                <SelectContent>
                  {team.map((m) => <SelectItem key={m.id} value={m.id}>{m.firstName} {m.lastName}</SelectItem>)}
                </SelectContent>
              </Select>
              <Input value={form.memberName} onChange={(e) => setForm({ ...form, memberName: e.target.value, membershipId: "" })} className="mt-1" placeholder="Or type name manually" />
            </div>
            <div>
              <Label>Task Category</Label>
              <Input value={form.taskCategory} onChange={(e) => setForm({ ...form, taskCategory: e.target.value })} className="mt-1" />
            </div>
            <div>
              <Label>Start Time *</Label>
              <Input type="datetime-local" value={form.startedAt} onChange={(e) => setForm({ ...form, startedAt: e.target.value })} className="mt-1" />
            </div>
            <div>
              <Label>End Time *</Label>
              <Input type="datetime-local" value={form.endedAt} onChange={(e) => setForm({ ...form, endedAt: e.target.value })} className="mt-1" />
            </div>
            <div>
              <Label>Break (minutes)</Label>
              <Input type="number" value={form.breakMinutes} onChange={(e) => setForm({ ...form, breakMinutes: e.target.value })} className="mt-1" />
            </div>
            {form.startedAt && form.endedAt && (
              <div className="flex items-end">
                <div className="text-sm">
                  <span className="text-muted-foreground">Calculated: </span>
                  <span className="font-medium">{formatNumber(calculateHours(new Date(form.startedAt).toISOString(), new Date(form.endedAt).toISOString(), Number(form.breakMinutes)).totalHours)} hrs</span>
                </div>
              </div>
            )}
          </div>
          <div className="flex justify-end gap-2">
            <Button size="sm" variant="outline" onClick={() => setAdding(false)}>Cancel</Button>
            <Button size="sm" onClick={handleAdd} disabled={createMut.isPending}>Add Entry</Button>
          </div>
        </div>
      )}

      {editable && !adding && (
        <Button size="sm" variant="outline" onClick={() => setAdding(true)} className="mt-3">
          <Plus className="w-3.5 h-3.5" /> Add Labor Entry
        </Button>
      )}
    </SectionCard>
  );
}