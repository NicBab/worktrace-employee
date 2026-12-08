import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Receipt, Save, X } from "lucide-react";
import PageHeader from "@/components/shared/PageHeader";
import SectionCard from "@/components/shared/SectionCard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useCreateInvoice } from "@/lib/hooks/useFinance";
import { useOrg } from "@/lib/org/OrgContext";
import { useToast } from "@/components/ui/use-toast";

export default function CreateInvoice() {
  const navigate = useNavigate();
  const { activeOrgId } = useOrg();
  const createMut = useCreateInvoice();
  const { toast } = useToast();
  const [form, setForm] = useState({
    customerName: "", invoiceDate: new Date().toISOString().split("T")[0],
    dueDate: "", billingMethod: "time_and_material", customerPoNumber: "",
    customerMessage: "", internalNotes: "",
  });

  function update(field, value) { setForm((f) => ({ ...f, [field]: value })); }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!form.customerName) { toast({ title: "Customer is required", variant: "destructive" }); return; }
    try {
      const created = await createMut.mutateAsync({ ...form, organizationId: activeOrgId, status: "draft", subtotal: 0, total: 0, balanceDue: 0 });
      toast({ title: "Invoice created", description: created.invoiceNumber });
      navigate(`/financial/invoices/${created.id}`);
    } catch (err) { toast({ title: "Failed to create invoice", description: err.message, variant: "destructive" }); }
  }

  return (
    <div className="space-y-6">
      <PageHeader title="New Invoice" description="Create a draft invoice for review." icon={Receipt} />
      <form onSubmit={handleSubmit} className="space-y-4">
        <SectionCard title="Invoice Header">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div><Label>Customer *</Label><Input value={form.customerName} onChange={(e) => update("customerName", e.target.value)} required /></div>
            <div><Label>Billing Method</Label><select className="h-9 w-full rounded-md border border-input bg-transparent px-3 text-sm" value={form.billingMethod} onChange={(e) => update("billingMethod", e.target.value)}>
              <option value="time_and_material">Time & Material</option><option value="fixed_price">Fixed Price</option><option value="milestone">Milestone</option><option value="progress">Progress</option><option value="cost_plus">Cost Plus</option><option value="not_to_exceed">Not to Exceed</option>
            </select></div>
            <div><Label>Invoice Date</Label><Input type="date" value={form.invoiceDate} onChange={(e) => update("invoiceDate", e.target.value)} /></div>
            <div><Label>Due Date</Label><Input type="date" value={form.dueDate} onChange={(e) => update("dueDate", e.target.value)} /></div>
            <div><Label>Customer PO</Label><Input value={form.customerPoNumber} onChange={(e) => update("customerPoNumber", e.target.value)} /></div>
          </div>
        </SectionCard>
        <SectionCard title="Messages">
          <div className="space-y-4">
            <div><Label>Customer Message</Label><Textarea value={form.customerMessage} onChange={(e) => update("customerMessage", e.target.value)} rows={2} /></div>
            <div><Label>Internal Notes</Label><Textarea value={form.internalNotes} onChange={(e) => update("internalNotes", e.target.value)} rows={2} /></div>
          </div>
        </SectionCard>
        <div className="flex justify-end gap-2">
          <Button type="button" variant="outline" onClick={() => navigate("/financial/invoices")}><X className="w-4 h-4" /> Cancel</Button>
          <Button type="submit" disabled={createMut.isPending}><Save className="w-4 h-4" /> {createMut.isPending ? "Saving..." : "Create Invoice"}</Button>
        </div>
      </form>
    </div>
  );
}