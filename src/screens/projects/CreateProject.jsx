import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { FolderKanban, Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import PageHeader from "@/components/shared/PageHeader";
import SectionCard from "@/components/shared/SectionCard";
import { useCustomers, useCreateProject } from "@/lib/hooks/useOps";
import { PROJECT_STATUSES } from "@/lib/ops/customerConfig";
import { toast } from "@/components/ui/use-toast";

export default function CreateProject() {
  const navigate = useNavigate();
  const { data: customers } = useCustomers();
  const createMut = useCreateProject();

  const [form, setForm] = useState({
    name: "",
    description: "",
    customerId: "",
    status: "draft",
    projectManagerName: "",
    fieldSupervisorName: "",
    plannedStartAt: "",
    plannedEndAt: "",
    contractValue: "",
    customerPoNumber: "",
    defaultPriority: "normal",
    siteSafetyNotes: "",
    defaultWorkInstructions: "",
  });

  const set = (field) => (e) => setForm((p) => ({ ...p, [field]: e.target.value }));

  const handleSubmit = async () => {
    if (!form.name || !form.customerId) {
      toast({ title: "Missing fields", description: "Project name and customer are required.", variant: "destructive" });
      return;
    }
    const customer = (customers || []).find((c) => c.id === form.customerId);
    const payload = {
      ...form,
      customerName: customer?.name,
      contractValue: form.contractValue ? Number(form.contractValue) : undefined,
      progressPercent: 0,
    };
    try {
      const created = await createMut.mutateAsync(payload);
      toast({ title: "Project created", description: `${form.name} has been created.` });
      navigate(`/projects/${created.id}`);
    } catch (err) {
      toast({ title: "Failed to create project", description: err.message, variant: "destructive" });
    }
  };

  return (
    <div className="space-y-4 max-w-3xl">
      <PageHeader
        breadcrumbs={[{ label: "Projects", to: "/projects" }, { label: "New Project" }]}
        title="New Project"
        description="Create a new project to group related work orders, schedules, and costs."
        icon={FolderKanban}
        actions={
          <>
            <Button variant="outline" onClick={() => navigate("/projects")}>Cancel</Button>
            <Button onClick={handleSubmit} disabled={createMut.isPending}>
              {createMut.isPending ? <Save className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
              Create Project
            </Button>
          </>
        }
      />

      <SectionCard title="Project Details">
        <div className="space-y-4">
          <div className="space-y-1.5">
            <Label>Project Name *</Label>
            <Input value={form.name} onChange={set("name")} placeholder="e.g. Downtown Office Renovation" />
          </div>
          <div className="space-y-1.5">
            <Label>Description</Label>
            <Textarea value={form.description} onChange={set("description")} rows={2} placeholder="Brief project description" />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label>Customer *</Label>
              <Select value={form.customerId} onValueChange={(v) => setForm((p) => ({ ...p, customerId: v }))}>
                <SelectTrigger><SelectValue placeholder="Select customer..." /></SelectTrigger>
                <SelectContent>
                  {(customers || []).map((c) => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Status</Label>
              <Select value={form.status} onValueChange={(v) => setForm((p) => ({ ...p, status: v }))}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {PROJECT_STATUSES.map((s) => <SelectItem key={s.key} value={s.key}>{s.label}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label>Project Manager</Label>
              <Input value={form.projectManagerName} onChange={set("projectManagerName")} placeholder="Name" />
            </div>
            <div className="space-y-1.5">
              <Label>Field Supervisor</Label>
              <Input value={form.fieldSupervisorName} onChange={set("fieldSupervisorName")} placeholder="Name" />
            </div>
          </div>
        </div>
      </SectionCard>

      <SectionCard title="Schedule & Budget">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <Label>Planned Start</Label>
            <Input type="date" value={form.plannedStartAt?.split("T")[0] || ""} onChange={(e) => setForm((p) => ({ ...p, plannedStartAt: e.target.value ? new Date(e.target.value).toISOString() : "" }))} />
          </div>
          <div className="space-y-1.5">
            <Label>Planned End</Label>
            <Input type="date" value={form.plannedEndAt?.split("T")[0] || ""} onChange={(e) => setForm((p) => ({ ...p, plannedEndAt: e.target.value ? new Date(e.target.value).toISOString() : "" }))} />
          </div>
          <div className="space-y-1.5">
            <Label>Contract Value</Label>
            <Input type="number" value={form.contractValue} onChange={set("contractValue")} placeholder="0.00" />
          </div>
          <div className="space-y-1.5">
            <Label>Customer PO #</Label>
            <Input value={form.customerPoNumber} onChange={set("customerPoNumber")} placeholder="PO number" />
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
      </SectionCard>

      <SectionCard title="Notes">
        <div className="space-y-4">
          <div className="space-y-1.5">
            <Label>Default Work Instructions</Label>
            <Textarea value={form.defaultWorkInstructions} onChange={set("defaultWorkInstructions")} rows={2} placeholder="Instructions applied to all work orders in this project" />
          </div>
          <div className="space-y-1.5">
            <Label>Site Safety Notes</Label>
            <Textarea value={form.siteSafetyNotes} onChange={set("siteSafetyNotes")} rows={2} placeholder="Safety notes for this project" />
          </div>
        </div>
      </SectionCard>
    </div>
  );
}