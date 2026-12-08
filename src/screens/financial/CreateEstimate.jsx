import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { FileText, Save, X } from "lucide-react";
import PageHeader from "@/components/shared/PageHeader";
import SectionCard from "@/components/shared/SectionCard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useCreateEstimate } from "@/lib/hooks/useFinance";
import { useOrg } from "@/lib/org/OrgContext";
import { useToast } from "@/components/ui/use-toast";

export default function CreateEstimate() {
  const navigate = useNavigate();
  const { activeOrgId } = useOrg();
  const createMut = useCreateEstimate();
  const { toast } = useToast();
  const [form, setForm] = useState({
    customerId: "", customerName: "", title: "", billingMethod: "time_and_material",
    issueDate: new Date().toISOString().split("T")[0], expirationDate: "",
    summary: "", scope: "", assumptions: "", exclusions: "",
    preparedByName: "", salespersonName: "",
  });

  function update(field, value) {
    setForm((f) => ({ ...f, [field]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!form.customerName || !form.title) {
      toast({ title: "Missing required fields", description: "Customer and title are required.", variant: "destructive" });
      return;
    }
    try {
      const created = await createMut.mutateAsync({
        ...form,
        organizationId: activeOrgId,
        status: "draft",
        version: 1,
        isImmutable: false,
      });
      toast({ title: "Estimate created", description: created.estimateNumber });
      navigate(`/financial/estimates/${created.id}`);
    } catch (err) {
      toast({ title: "Failed to create estimate", description: err.message, variant: "destructive" });
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader title="New Estimate" description="Create a quote for customer approval." icon={FileText} />

      <form onSubmit={handleSubmit} className="space-y-4">
        <SectionCard title="Estimate Header">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label>Customer *</Label>
              <Input value={form.customerName} onChange={(e) => update("customerName", e.target.value)} placeholder="Customer name" required />
            </div>
            <div>
              <Label>Title *</Label>
              <Input value={form.title} onChange={(e) => update("title", e.target.value)} placeholder="Project / opportunity title" required />
            </div>
            <div>
              <Label>Billing Method</Label>
              <select value={form.billingMethod} onChange={(e) => update("billingMethod", e.target.value)} className="h-9 w-full rounded-md border border-input bg-transparent px-3 text-sm">
                <option value="time_and_material">Time & Material</option>
                <option value="fixed_price">Fixed Price</option>
                <option value="milestone">Milestone</option>
                <option value="progress">Progress Billing</option>
                <option value="cost_plus">Cost Plus</option>
                <option value="not_to_exceed">Not to Exceed</option>
                <option value="unit_price">Unit Price</option>
                <option value="no_charge">No Charge</option>
                <option value="internal">Internal</option>
              </select>
            </div>
            <div>
              <Label>Prepared By</Label>
              <Input value={form.preparedByName} onChange={(e) => update("preparedByName", e.target.value)} placeholder="Your name" />
            </div>
            <div>
              <Label>Issue Date</Label>
              <Input type="date" value={form.issueDate} onChange={(e) => update("issueDate", e.target.value)} />
            </div>
            <div>
              <Label>Expiration Date</Label>
              <Input type="date" value={form.expirationDate} onChange={(e) => update("expirationDate", e.target.value)} />
            </div>
          </div>
        </SectionCard>

        <SectionCard title="Scope & Terms">
          <div className="space-y-4">
            <div>
              <Label>Summary</Label>
              <Textarea value={form.summary} onChange={(e) => update("summary", e.target.value)} placeholder="Brief summary of the work..." rows={2} />
            </div>
            <div>
              <Label>Scope</Label>
              <Textarea value={form.scope} onChange={(e) => update("scope", e.target.value)} placeholder="Detailed scope of work..." rows={4} />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label>Assumptions</Label>
                <Textarea value={form.assumptions} onChange={(e) => update("assumptions", e.target.value)} placeholder="Assumptions..." rows={3} />
              </div>
              <div>
                <Label>Exclusions</Label>
                <Textarea value={form.exclusions} onChange={(e) => update("exclusions", e.target.value)} placeholder="Exclusions..." rows={3} />
              </div>
            </div>
          </div>
        </SectionCard>

        <div className="flex justify-end gap-2">
          <Button type="button" variant="outline" onClick={() => navigate("/financial/estimates")}>
            <X className="w-4 h-4" /> Cancel
          </Button>
          <Button type="submit" disabled={createMut.isPending}>
            <Save className="w-4 h-4" /> {createMut.isPending ? "Saving..." : "Create Estimate"}
          </Button>
        </div>
      </form>
    </div>
  );
}