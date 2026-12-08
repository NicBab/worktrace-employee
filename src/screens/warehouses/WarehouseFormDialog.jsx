import React, { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { useOrg } from "@/lib/org/OrgContext";
import { useCreateWarehouse, useUpdateWarehouse } from "@/lib/hooks/useResources";
import { WAREHOUSE_TYPES } from "@/lib/ops/resourceConfig";

export default function WarehouseFormDialog({ open, onOpenChange, warehouse, onSuccess }) {
  const { activeOrgId } = useOrg();
  const createMut = useCreateWarehouse();
  const updateMut = useUpdateWarehouse();

  const [form, setForm] = useState({
    code: "", name: "", warehouseType: "main",
    managerName: "", address: "", city: "", state: "", zip: "",
    phone: "", hours: "", isDefault: false, status: "active", notes: "",
  });

  useEffect(() => {
    if (warehouse) {
      setForm({
        code: warehouse.code || "", name: warehouse.name || "",
        warehouseType: warehouse.warehouseType || "main",
        managerName: warehouse.managerName || "",
        address: warehouse.address || "", city: warehouse.city || "",
        state: warehouse.state || "", zip: warehouse.zip || "",
        phone: warehouse.phone || "", hours: warehouse.hours || "",
        isDefault: warehouse.isDefault ?? false, status: warehouse.status || "active",
        notes: warehouse.notes || "",
      });
    } else {
      setForm({ code: "", name: "", warehouseType: "main", managerName: "", address: "", city: "", state: "", zip: "", phone: "", hours: "", isDefault: false, status: "active", notes: "" });
    }
  }, [warehouse, open]);

  const set = (field, value) => setForm((p) => ({ ...p, [field]: value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    const payload = { ...form, organizationId: activeOrgId };
    if (warehouse) {
      await updateMut.mutateAsync({ id: warehouse.id, data: payload });
    } else {
      await createMut.mutateAsync(payload);
    }
    onSuccess?.();
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>{warehouse ? "Edit Warehouse" : "New Warehouse"}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label>Code *</Label>
              <Input value={form.code} onChange={(e) => set("code", e.target.value)} required placeholder="WH-01" />
            </div>
            <div className="space-y-1.5">
              <Label>Name *</Label>
              <Input value={form.name} onChange={(e) => set("name", e.target.value)} required placeholder="Main Warehouse" />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label>Type</Label>
            <Select value={form.warehouseType} onValueChange={(v) => set("warehouseType", v)}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                {Object.entries(WAREHOUSE_TYPES).map(([k, v]) => <SelectItem key={k} value={k}>{v.label}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1.5">
            <Label>Manager</Label>
            <Input value={form.managerName} onChange={(e) => set("managerName", e.target.value)} />
          </div>

          <div className="space-y-1.5">
            <Label>Address</Label>
            <Input value={form.address} onChange={(e) => set("address", e.target.value)} placeholder="Street address" />
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div className="space-y-1.5">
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

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label>Phone</Label>
              <Input value={form.phone} onChange={(e) => set("phone", e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label>Hours</Label>
              <Input value={form.hours} onChange={(e) => set("hours", e.target.value)} placeholder="M-F 7am-5pm" />
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Switch checked={form.isDefault} onCheckedChange={(v) => set("isDefault", v)} id="wh-default" />
            <Label htmlFor="wh-default" className="cursor-pointer">Default warehouse</Label>
          </div>

          <div className="space-y-1.5">
            <Label>Notes</Label>
            <Textarea value={form.notes} onChange={(e) => set("notes", e.target.value)} rows={2} />
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
            <Button type="submit" disabled={createMut.isPending || updateMut.isPending}>
              {warehouse ? "Save Changes" : "Create Warehouse"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}