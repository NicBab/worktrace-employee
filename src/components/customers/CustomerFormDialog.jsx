import React, { useState } from "react";
import { Building2, Plus, Pencil } from "lucide-react";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { useCreateCustomer, useUpdateCustomer } from "@/lib/hooks/useOps";
import { DEFAULT_CUSTOMER_TYPES } from "@/lib/ops/customerConfig";
import { useOrg } from "@/lib/org/OrgContext";
import { toast } from "@/components/ui/use-toast";

const INDUSTRIES = ["Healthcare", "Manufacturing", "Public Works", "Power Generation", "Education", "Oil & Gas", "Commercial Real Estate", "Data Center", "Other"];

const EMPTY = {
  name: "", legalName: "", customerNumber: "", customerTypeName: "Commercial", industry: "", website: "",
  mainPhone: "", mainEmail: "", billingEmail: "", dispatchEmail: "",
  addressLine1: "", addressLine2: "", city: "", stateRegion: "", postalCode: "", country: "US",
  status: "prospect", defaultPriority: "normal", preferredServiceWindow: "",
  operationalInstructions: "", siteAccessNotes: "", safetyRequirementsSummary: "",
  purchaseOrderRequired: false, customerSignatureRequired: false,
};

function Field({ label, htmlFor, children, className }) {
  return (
    <div className={className ? `space-y-1.5 ${className}` : "space-y-1.5"}>
      <Label htmlFor={htmlFor} className="text-xs">{label}</Label>
      {children}
    </div>
  );
}

export default function CustomerFormDialog({ open, onOpenChange, customer }) {
  const isEdit = !!customer;
  const [form, setForm] = useState({ ...EMPTY, ...(customer || {}) });
  const [tab, setTab] = useState("company");
  const createMut = useCreateCustomer();
  const updateMut = useUpdateCustomer();
  const { membershipRoleName } = useOrg();

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const submit = (e) => {
    e.preventDefault();
    if (!form.name) { toast({ title: "Customer name is required", variant: "destructive" }); return; }
    const payload = { ...form, updatedByName: membershipRoleName };
    if (isEdit) {
      updateMut.mutate({ id: customer.id, data: payload }, {
        onSuccess: () => { toast({ title: "Customer updated" }); onOpenChange(false); },
        onError: (err) => toast({ title: "Error", description: err.message, variant: "destructive" }),
      });
    } else {
      createMut.mutate(payload, {
        onSuccess: () => { toast({ title: "Customer created" }); onOpenChange(false); setForm(EMPTY); },
        onError: (err) => toast({ title: "Error", description: err.message, variant: "destructive" }),
      });
    }
  };

  const saving = createMut.isPending || updateMut.isPending;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            {isEdit ? <Pencil className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
            {isEdit ? "Edit Customer" : "New Customer"}
          </DialogTitle>
          <DialogDescription>{isEdit ? "Update customer information." : "Create a new customer account."}</DialogDescription>
        </DialogHeader>
        <form onSubmit={submit}>
          <Tabs value={tab} onValueChange={setTab}>
            <TabsList className="bg-muted/40 h-9 w-full mb-4">
              <TabsTrigger value="company" className="text-xs flex-1">Company</TabsTrigger>
              <TabsTrigger value="contact" className="text-xs flex-1">Contact</TabsTrigger>
              <TabsTrigger value="address" className="text-xs flex-1">Address</TabsTrigger>
              <TabsTrigger value="ops" className="text-xs flex-1">Operational</TabsTrigger>
            </TabsList>

            <TabsContent value="company" className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Field label="Customer name *" htmlFor="name"><Input id="name" value={form.name} onChange={(e) => set("name", e.target.value)} required /></Field>
                <Field label="Legal name" htmlFor="legal"><Input id="legal" value={form.legalName} onChange={(e) => set("legalName", e.target.value)} /></Field>
                <Field label="Customer number" htmlFor="cnum"><Input id="cnum" value={form.customerNumber} onChange={(e) => set("customerNumber", e.target.value)} placeholder="Auto-assigned if blank" /></Field>
                <Field label="Customer type" htmlFor="ctype">
                  <Select value={form.customerTypeName} onValueChange={(v) => set("customerTypeName", v)}>
                    <SelectTrigger id="ctype"><SelectValue /></SelectTrigger>
                    <SelectContent>{DEFAULT_CUSTOMER_TYPES.map((t) => <SelectItem key={t.name} value={t.name}>{t.name}</SelectItem>)}</SelectContent>
                  </Select>
                </Field>
                <Field label="Industry" htmlFor="ind">
                  <Select value={form.industry} onValueChange={(v) => set("industry", v)}>
                    <SelectTrigger id="ind"><SelectValue placeholder="Select industry" /></SelectTrigger>
                    <SelectContent>{INDUSTRIES.map((i) => <SelectItem key={i} value={i}>{i}</SelectItem>)}</SelectContent>
                  </Select>
                </Field>
                <Field label="Website" htmlFor="web"><Input id="web" value={form.website} onChange={(e) => set("website", e.target.value)} /></Field>
                <Field label="Account status" htmlFor="status">
                  <Select value={form.status} onValueChange={(v) => set("status", v)}>
                    <SelectTrigger id="status"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="prospect">Prospect</SelectItem>
                      <SelectItem value="active">Active</SelectItem>
                      <SelectItem value="on_hold">On Hold</SelectItem>
                      <SelectItem value="inactive">Inactive</SelectItem>
                    </SelectContent>
                  </Select>
                </Field>
              </div>
            </TabsContent>

            <TabsContent value="contact" className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Field label="Main phone" htmlFor="phone"><Input id="phone" value={form.mainPhone} onChange={(e) => set("mainPhone", e.target.value)} /></Field>
                <Field label="Main email" htmlFor="email"><Input id="email" type="email" value={form.mainEmail} onChange={(e) => set("mainEmail", e.target.value)} /></Field>
                <Field label="Billing email" htmlFor="bemail"><Input id="bemail" type="email" value={form.billingEmail} onChange={(e) => set("billingEmail", e.target.value)} /></Field>
                <Field label="Dispatch email" htmlFor="demail"><Input id="demail" type="email" value={form.dispatchEmail} onChange={(e) => set("dispatchEmail", e.target.value)} /></Field>
              </div>
            </TabsContent>

            <TabsContent value="address" className="space-y-4">
              <Field label="Address line 1" htmlFor="a1"><Input id="a1" value={form.addressLine1} onChange={(e) => set("addressLine1", e.target.value)} /></Field>
              <Field label="Address line 2" htmlFor="a2"><Input id="a2" value={form.addressLine2} onChange={(e) => set("addressLine2", e.target.value)} /></Field>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <Field label="City" htmlFor="city"><Input id="city" value={form.city} onChange={(e) => set("city", e.target.value)} /></Field>
                <Field label="State" htmlFor="state"><Input id="state" value={form.stateRegion} onChange={(e) => set("stateRegion", e.target.value)} /></Field>
                <Field label="Postal code" htmlFor="zip"><Input id="zip" value={form.postalCode} onChange={(e) => set("postalCode", e.target.value)} /></Field>
                <Field label="Country" htmlFor="country"><Input id="country" value={form.country} onChange={(e) => set("country", e.target.value)} /></Field>
              </div>
            </TabsContent>

            <TabsContent value="ops" className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Field label="Default priority" htmlFor="dprio">
                  <Select value={form.defaultPriority} onValueChange={(v) => set("defaultPriority", v)}>
                    <SelectTrigger id="dprio"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="low">Low</SelectItem>
                      <SelectItem value="normal">Normal</SelectItem>
                      <SelectItem value="high">High</SelectItem>
                      <SelectItem value="urgent">Urgent</SelectItem>
                      <SelectItem value="emergency">Emergency</SelectItem>
                    </SelectContent>
                  </Select>
                </Field>
                <Field label="Preferred service window" htmlFor="psw"><Input id="psw" value={form.preferredServiceWindow} onChange={(e) => set("preferredServiceWindow", e.target.value)} placeholder="e.g. 8 AM – 4 PM weekdays" /></Field>
              </div>
              <Field label="Operational instructions" htmlFor="oi"><Textarea id="oi" rows={2} value={form.operationalInstructions} onChange={(e) => set("operationalInstructions", e.target.value)} /></Field>
              <Field label="Site access notes" htmlFor="sa"><Textarea id="sa" rows={2} value={form.siteAccessNotes} onChange={(e) => set("siteAccessNotes", e.target.value)} /></Field>
              <Field label="Safety requirements summary" htmlFor="sr"><Textarea id="sr" rows={2} value={form.safetyRequirementsSummary} onChange={(e) => set("safetyRequirementsSummary", e.target.value)} /></Field>
              <div className="flex items-center justify-between rounded-lg border border-border p-3">
                <div><p className="text-sm font-medium">Purchase order required</p><p className="text-xs text-muted-foreground">Require a PO number on work orders.</p></div>
                <Switch checked={form.purchaseOrderRequired} onCheckedChange={(v) => set("purchaseOrderRequired", v)} />
              </div>
              <div className="flex items-center justify-between rounded-lg border border-border p-3">
                <div><p className="text-sm font-medium">Customer signature required</p><p className="text-xs text-muted-foreground">Require customer signature on completion.</p></div>
                <Switch checked={form.customerSignatureRequired} onCheckedChange={(v) => set("customerSignatureRequired", v)} />
              </div>
            </TabsContent>
          </Tabs>

          <DialogFooter className="mt-4">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
            <Button type="submit" disabled={saving}>{saving ? "Saving…" : isEdit ? "Save changes" : "Create customer"}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}