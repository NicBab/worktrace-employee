import React, { useState } from "react";
import { FolderKanban, Pencil } from "lucide-react";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useUpdateProject } from "@/lib/hooks/useOps";
import { PROJECT_STATUSES } from "@/lib/ops/customerConfig";
import { toast } from "@/components/ui/use-toast";

export default function ProjectFormDialog({ open, onOpenChange, project }) {
  const [form, setForm] = useState({
    name: project?.name || "",
    description: project?.description || "",
    status: project?.status || "draft",
    projectManagerName: project?.projectManagerName || "",
    fieldSupervisorName: project?.fieldSupervisorName || "",
    plannedStartAt: project?.plannedStartAt || "",
    plannedEndAt: project?.plannedEndAt || "",
    contractValue: project?.contractValue || "",
    customerPoNumber: project?.customerPoNumber || "",
    defaultPriority: project?.defaultPriority || "normal",
    siteSafetyNotes: project?.siteSafetyNotes || "",
    defaultWorkInstructions: project?.defaultWorkInstructions || "",
    scope: project?.scope || "",
  });
  const updateMut = useUpdateProject();

  const set = (k) => (e) => setForm((p) => ({ ...p, [k]: e.target.value }));

  const submit = (e) => {
    e.preventDefault();
    if (!form.name) { toast({ title: "Project name is required", variant: "destructive" }); return; }
    const payload = {
      ...form,
      contractValue: form.contractValue ? Number(form.contractValue) : undefined,
    };
    updateMut.mutate({ id: project.id, data: payload }, {
      onSuccess: () => { toast({ title: "Project updated" }); onOpenChange(false); },
      onError: (err) => toast({ title: "Error", description: err.message, variant: "destructive" }),
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Pencil className="w-4 h-4" /> Edit Project
          </DialogTitle>
          <DialogDescription>Update project information.</DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="space-y-4">
          <div className="space-y-1.5">
            <Label>Project Name *</Label>
            <Input value={form.name} onChange={set("name")} required />
          </div>
          <div className="space-y-1.5">
            <Label>Description</Label>
            <Textarea value={form.description} onChange={set("description")} rows={2} />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label>Status</Label>
              <Select value={form.status} onValueChange={(v) => setForm((p) => ({ ...p, status: v }))}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {PROJECT_STATUSES.map((s) => <SelectItem key={s.key} value={s.key}>{s.label}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Default Priority</Label>
              <Select value={form.defaultPriority} onValueChange={(v) => setForm((p) => ({ ...p, defaultPriority: v }))}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="low">Low</SelectItem>
                  <SelectItem value="normal">Normal</SelectItem>
                  <SelectItem value="high">High</SelectItem>
                  <SelectItem value="urgent">Urgent</SelectItem>
                  <SelectItem value="emergency">Emergency</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label>Project Manager</Label>
              <Input value={form.projectManagerName} onChange={set("projectManagerName")} />
            </div>
            <div className="space-y-1.5">
              <Label>Field Supervisor</Label>
              <Input value={form.fieldSupervisorName} onChange={set("fieldSupervisorName")} />
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label>Planned Start</Label>
              <Input type="date" value={form.plannedStartAt?.split("T")[0] || ""} onChange={(e) => setForm((p) => ({ ...p, plannedStartAt: e.target.value ? new Date(e.target.value).toISOString() : "" }))} />
            </div>
            <div className="space-y-1.5">
              <Label>Planned End</Label>
              <Input type="date" value={form.plannedEndAt?.split("T")[0] || ""} onChange={(e) => setForm((p) => ({ ...p, plannedEndAt: e.target.value ? new Date(e.target.value).toISOString() : "" }))} />
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label>Contract Value</Label>
              <Input type="number" value={form.contractValue || ""} onChange={set("contractValue")} />
            </div>
            <div className="space-y-1.5">
              <Label>Customer PO #</Label>
              <Input value={form.customerPoNumber} onChange={set("customerPoNumber")} />
            </div>
          </div>
          <div className="space-y-1.5">
            <Label>Scope</Label>
            <Textarea value={form.scope} onChange={set("scope")} rows={2} />
          </div>
          <div className="space-y-1.5">
            <Label>Default Work Instructions</Label>
            <Textarea value={form.defaultWorkInstructions} onChange={set("defaultWorkInstructions")} rows={2} />
          </div>
          <div className="space-y-1.5">
            <Label>Site Safety Notes</Label>
            <Textarea value={form.siteSafetyNotes} onChange={set("siteSafetyNotes")} rows={2} />
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
            <Button type="submit" disabled={updateMut.isPending}>{updateMut.isPending ? "Saving…" : "Save changes"}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}