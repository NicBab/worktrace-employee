import React, { useState } from "react";
import { Plus, MapPin } from "lucide-react";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { useCreateSite } from "@/lib/hooks/useOps";
import { useOrg } from "@/lib/org/OrgContext";
import { toast } from "@/components/ui/use-toast";

const EMPTY = { name: "", siteCode: "", addressLine1: "", addressLine2: "", city: "", stateRegion: "", postalCode: "", country: "US", latitude: null, longitude: null, timeZone: "America/Chicago", phone: "", email: "", accessInstructions: "", parkingInstructions: "", safetyRequirements: "", requiredPpe: "", operatingHours: "", emergencyContact: "", internalNotes: "", isActive: true };

function Field({ label, htmlFor, children }) {
  return (<div className="space-y-1.5"><Label htmlFor={htmlFor} className="text-xs">{label}</Label>{children}</div>);
}

export default function SiteFormDialog({ open, onOpenChange, customerId }) {
  const [form, setForm] = useState(EMPTY);
  const createMut = useCreateSite();
  const { activeOrg } = useOrg();
  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const submit = (e) => {
    e.preventDefault();
    if (!form.name) { toast({ title: "Site name is required", variant: "destructive" }); return; }
    createMut.mutate({ customerId, data: { ...form, timeZone: form.timeZone || activeOrg.timeZone } }, {
      onSuccess: () => { toast({ title: "Site added" }); onOpenChange(false); setForm(EMPTY); },
      onError: (err) => toast({ title: "Error", description: err.message, variant: "destructive" }),
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2"><Plus className="w-4 h-4" /> Add Site</DialogTitle>
          <DialogDescription>Add a service location for this customer.</DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <Field label="Site name *" htmlFor="sn"><Input id="sn" value={form.name} onChange={(e) => set("name", e.target.value)} required /></Field>
            <Field label="Site code" htmlFor="sc"><Input id="sc" value={form.siteCode} onChange={(e) => set("siteCode", e.target.value)} /></Field>
          </div>
          <Field label="Address line 1" htmlFor="a1"><Input id="a1" value={form.addressLine1} onChange={(e) => set("addressLine1", e.target.value)} /></Field>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <Field label="City" htmlFor="city"><Input id="city" value={form.city} onChange={(e) => set("city", e.target.value)} /></Field>
            <Field label="State" htmlFor="st"><Input id="st" value={form.stateRegion} onChange={(e) => set("stateRegion", e.target.value)} /></Field>
            <Field label="Postal" htmlFor="zip"><Input id="zip" value={form.postalCode} onChange={(e) => set("postalCode", e.target.value)} /></Field>
            <Field label="Country" htmlFor="ctry"><Input id="ctry" value={form.country} onChange={(e) => set("country", e.target.value)} /></Field>
          </div>
          <Field label="Access instructions" htmlFor="ai"><Textarea id="ai" rows={2} value={form.accessInstructions} onChange={(e) => set("accessInstructions", e.target.value)} /></Field>
          <Field label="Safety requirements" htmlFor="sr"><Textarea id="sr" rows={2} value={form.safetyRequirements} onChange={(e) => set("safetyRequirements", e.target.value)} /></Field>
          <div className="grid grid-cols-2 gap-4">
            <Field label="Operating hours" htmlFor="oh"><Input id="oh" value={form.operatingHours} onChange={(e) => set("operatingHours", e.target.value)} /></Field>
            <Field label="Emergency contact" htmlFor="ec"><Input id="ec" value={form.emergencyContact} onChange={(e) => set("emergencyContact", e.target.value)} /></Field>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
            <Button type="submit" disabled={createMut.isPending}>{createMut.isPending ? "Saving…" : "Add site"}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}