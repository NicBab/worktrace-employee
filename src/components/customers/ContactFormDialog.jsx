import React, { useState } from "react";
import { Plus } from "lucide-react";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { useCreateContact } from "@/lib/hooks/useOps";
import { toast } from "@/components/ui/use-toast";

const EMPTY = { firstName: "", lastName: "", jobTitle: "", department: "", email: "", mobilePhone: "", officePhone: "", preferredCommunication: "email", isPrimary: false, isBilling: false, isDispatch: false, isSiteContact: false, isAuthorizedSigner: false, notes: "" };

function Field({ label, htmlFor, children }) {
  return (<div className="space-y-1.5"><Label htmlFor={htmlFor} className="text-xs">{label}</Label>{children}</div>);
}

export default function ContactFormDialog({ open, onOpenChange, customerId }) {
  const [form, setForm] = useState(EMPTY);
  const createMut = useCreateContact();
  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const submit = (e) => {
    e.preventDefault();
    if (!form.firstName || !form.lastName) { toast({ title: "Name is required", variant: "destructive" }); return; }
    createMut.mutate({ customerId, data: form }, {
      onSuccess: () => { toast({ title: "Contact added" }); onOpenChange(false); setForm(EMPTY); },
      onError: (err) => toast({ title: "Error", description: err.message, variant: "destructive" }),
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2"><Plus className="w-4 h-4" /> Add Contact</DialogTitle>
          <DialogDescription>Add a contact for this customer.</DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <Field label="First name *" htmlFor="fn"><Input id="fn" value={form.firstName} onChange={(e) => set("firstName", e.target.value)} required /></Field>
            <Field label="Last name *" htmlFor="ln"><Input id="ln" value={form.lastName} onChange={(e) => set("lastName", e.target.value)} required /></Field>
            <Field label="Job title" htmlFor="jt"><Input id="jt" value={form.jobTitle} onChange={(e) => set("jobTitle", e.target.value)} /></Field>
            <Field label="Department" htmlFor="dep"><Input id="dep" value={form.department} onChange={(e) => set("department", e.target.value)} /></Field>
            <Field label="Email" htmlFor="em"><Input id="em" type="email" value={form.email} onChange={(e) => set("email", e.target.value)} /></Field>
            <Field label="Mobile phone" htmlFor="mp"><Input id="mp" value={form.mobilePhone} onChange={(e) => set("mobilePhone", e.target.value)} /></Field>
            <Field label="Office phone" htmlFor="op"><Input id="op" value={form.officePhone} onChange={(e) => set("officePhone", e.target.value)} /></Field>
            <Field label="Preferred contact" htmlFor="pc">
              <Select value={form.preferredCommunication} onValueChange={(v) => set("preferredCommunication", v)}>
                <SelectTrigger id="pc"><SelectValue /></SelectTrigger>
                <SelectContent><SelectItem value="email">Email</SelectItem><SelectItem value="phone">Phone</SelectItem><SelectItem value="sms">SMS</SelectItem></SelectContent>
              </Select>
            </Field>
          </div>
          <div className="grid grid-cols-2 gap-2">
            {[["isPrimary","Primary contact"],["isBilling","Billing contact"],["isDispatch","Dispatch contact"],["isSiteContact","Site contact"],["isAuthorizedSigner","Authorized signer"]].map(([k,label]) => (
              <div key={k} className="flex items-center justify-between rounded-lg border border-border p-2.5">
                <span className="text-xs">{label}</span>
                <Switch checked={form[k]} onCheckedChange={(v) => set(k, v)} />
              </div>
            ))}
          </div>
          <Field label="Notes" htmlFor="notes"><Textarea id="notes" rows={2} value={form.notes} onChange={(e) => set("notes", e.target.value)} /></Field>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
            <Button type="submit" disabled={createMut.isPending}>{createMut.isPending ? "Saving…" : "Add contact"}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}