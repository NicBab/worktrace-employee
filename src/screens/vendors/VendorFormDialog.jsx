import React, { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { useOrg } from "@/lib/org/OrgContext";
import { useCreateVendor, useUpdateVendor } from "@/lib/hooks/useResources";

export default function VendorFormDialog({ open, onOpenChange, vendor, onSuccess }) {
  const { activeOrgId } = useOrg();
  const createMut = useCreateVendor();
  const updateMut = useUpdateVendor();

  const [form, setForm] = useState({
    vendorCode: "", name: "", primaryContactName: "", salesRepName: "",
    phone: "", email: "", website: "", address: "", city: "", state: "", zip: "",
    leadTimeDays: 0, paymentTerms: "", preferredCategories: "", rating: 0, isActive: true, notes: "",
  });

  useEffect(() => {
    if (vendor) {
      setForm({
        vendorCode: vendor.vendorCode || "", name: vendor.name || "",
        primaryContactName: vendor.primaryContactName || "", salesRepName: vendor.salesRepName || "",
        phone: vendor.phone || "", email: vendor.email || "", website: vendor.website || "",
        address: vendor.address || "", city: vendor.city || "", state: vendor.state || "", zip: vendor.zip || "",
        leadTimeDays: vendor.leadTimeDays || 0, paymentTerms: vendor.paymentTerms || "",
        preferredCategories: vendor.preferredCategories || "", rating: vendor.rating || 0,
        isActive: vendor.isActive ?? true, notes: vendor.notes || "",
      });
    } else {
      setForm({ vendorCode: "", name: "", primaryContactName: "", salesRepName: "", phone: "", email: "", website: "", address: "", city: "", state: "", zip: "", leadTimeDays: 0, paymentTerms: "", preferredCategories: "", rating: 0, isActive: true, notes: "" });
    }
  }, [vendor, open]);

  const set = (field, value) => setForm((p) => ({ ...p, [field]: value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    const payload = {
      ...form,
      organizationId: activeOrgId,
      leadTimeDays: Number(form.leadTimeDays) || 0,
      rating: Number(form.rating) || 0,
      vendorCode: form.vendorCode || `VEND-${Date.now().toString(36).toUpperCase().slice(-5)}`,
    };
    if (vendor) {
      await updateMut.mutateAsync({ id: vendor.id, data: payload });
    } else {
      await createMut.mutateAsync(payload);
    }
    onSuccess?.();
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{vendor ? "Edit Vendor" : "New Vendor"}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label>Vendor Code</Label>
              <Input value={form.vendorCode} onChange={(e) => set("vendorCode", e.target.value)} placeholder="Auto-generated" />
            </div>
            <div className="space-y-1.5">
              <Label>Name *</Label>
              <Input value={form.name} onChange={(e) => set("name", e.target.value)} required />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label>Primary Contact</Label>
              <Input value={form.primaryContactName} onChange={(e) => set("primaryContactName", e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label>Sales Rep</Label>
              <Input value={form.salesRepName} onChange={(e) => set("salesRepName", e.target.value)} />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div className="space-y-1.5">
              <Label>Phone</Label>
              <Input value={form.phone} onChange={(e) => set("phone", e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label>Email</Label>
              <Input type="email" value={form.email} onChange={(e) => set("email", e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label>Website</Label>
              <Input value={form.website} onChange={(e) => set("website", e.target.value)} />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label>Address</Label>
            <Input value={form.address} onChange={(e) => set("address", e.target.value)} />
          </div>

          <div className="grid grid-cols-4 gap-3">
            <div className="space-y-1.5 col-span-2">
              <Label>City</Label>
              <Input value={form.city} onChange={(e) => set("city", e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label>State</Label>
              <Input value={form.state} onChange={(e) => set("state", e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label>Zip</Label>
              <Input value={form.zip} onChange={(e) => set("zip", e.target.value)} />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div className="space-y-1.5">
              <Label>Lead Time (days)</Label>
              <Input type="number" value={form.leadTimeDays} onChange={(e) => set("leadTimeDays", e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label>Payment Terms</Label>
              <Input value={form.paymentTerms} onChange={(e) => set("paymentTerms", e.target.value)} placeholder="Net 30" />
            </div>
            <div className="space-y-1.5">
              <Label>Rating (0-5)</Label>
              <Input type="number" step="0.1" min="0" max="5" value={form.rating} onChange={(e) => set("rating", e.target.value)} />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label>Preferred Categories</Label>
            <Input value={form.preferredCategories} onChange={(e) => set("preferredCategories", e.target.value)} placeholder="Electrical, Mechanical" />
          </div>

          <div className="flex items-center gap-2">
            <Switch checked={form.isActive} onCheckedChange={(v) => set("isActive", v)} id="vendor-active" />
            <Label htmlFor="vendor-active" className="cursor-pointer">Active</Label>
          </div>

          <div className="space-y-1.5">
            <Label>Notes</Label>
            <Textarea value={form.notes} onChange={(e) => set("notes", e.target.value)} rows={2} />
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
            <Button type="submit" disabled={createMut.isPending || updateMut.isPending}>
              {vendor ? "Save Changes" : "Create Vendor"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}