import React, { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useOrg } from "@/lib/org/OrgContext";
import { useCreateAsset, useUpdateAsset } from "@/lib/hooks/useResources";
import { ASSET_CATEGORIES, ASSET_STATUSES } from "@/lib/ops/resourceConfig";

export default function AssetFormDialog({ open, onOpenChange, asset, onSuccess }) {
  const { activeOrgId } = useOrg();
  const createMut = useCreateAsset();
  const updateMut = useUpdateAsset();

  const [form, setForm] = useState({
    assetNumber: "", assetTag: "", name: "", description: "",
    category: "tool", subcategory: "",
    manufacturer: "", model: "", year: "",
    serialNumber: "", vin: "",
    status: "available", currentLocation: "",
    purchaseDate: "", purchaseCost: "", currentValue: "",
    warrantyExpiry: "", notes: "",
  });

  useEffect(() => {
    if (asset) {
      setForm({
        assetNumber: asset.assetNumber || "", assetTag: asset.assetTag || "",
        name: asset.name || "", description: asset.description || "",
        category: asset.category || "tool", subcategory: asset.subcategory || "",
        manufacturer: asset.manufacturer || "", model: asset.model || "",
        year: asset.year || "", serialNumber: asset.serialNumber || "", vin: asset.vin || "",
        status: asset.status || "available", currentLocation: asset.currentLocation || "",
        purchaseDate: asset.purchaseDate || "", purchaseCost: asset.purchaseCost || "",
        currentValue: asset.currentValue || "", warrantyExpiry: asset.warrantyExpiry || "",
        notes: asset.notes || "",
      });
    } else {
      setForm({
        assetNumber: `AST-${Date.now().toString(36).toUpperCase().slice(-6)}`,
        assetTag: "", name: "", description: "",
        category: "tool", subcategory: "",
        manufacturer: "", model: "", year: "",
        serialNumber: "", vin: "",
        status: "available", currentLocation: "",
        purchaseDate: "", purchaseCost: "", currentValue: "",
        warrantyExpiry: "", notes: "",
      });
    }
  }, [asset, open]);

  const set = (field, value) => setForm((p) => ({ ...p, [field]: value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    const payload = {
      ...form,
      organizationId: activeOrgId,
      year: form.year ? Number(form.year) : undefined,
      purchaseCost: form.purchaseCost ? Number(form.purchaseCost) : 0,
      currentValue: form.currentValue ? Number(form.currentValue) : 0,
    };
    if (asset) {
      await updateMut.mutateAsync({ id: asset.id, data: payload });
    } else {
      await createMut.mutateAsync(payload);
    }
    onSuccess?.();
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{asset ? "Edit Asset" : "New Asset"}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label>Asset Number *</Label>
              <Input value={form.assetNumber} onChange={(e) => set("assetNumber", e.target.value)} required />
            </div>
            <div className="space-y-1.5">
              <Label>Asset Tag</Label>
              <Input value={form.assetTag} onChange={(e) => set("assetTag", e.target.value)} placeholder="Barcode/QR tag" />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label>Name *</Label>
            <Input value={form.name} onChange={(e) => set("name", e.target.value)} required placeholder="e.g., Ford F-250, Milwaukee M18 Drill" />
          </div>

          <div className="space-y-1.5">
            <Label>Description</Label>
            <Textarea value={form.description} onChange={(e) => set("description", e.target.value)} rows={2} />
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div className="space-y-1.5">
              <Label>Category</Label>
              <Select value={form.category} onValueChange={(v) => set("category", v)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {Object.entries(ASSET_CATEGORIES).map(([k, v]) => <SelectItem key={k} value={k}>{v.label}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Subcategory</Label>
              <Input value={form.subcategory} onChange={(e) => set("subcategory", e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label>Status</Label>
              <Select value={form.status} onValueChange={(v) => set("status", v)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {Object.entries(ASSET_STATUSES).map(([k, v]) => <SelectItem key={k} value={k}>{v.label}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div className="space-y-1.5">
              <Label>Manufacturer</Label>
              <Input value={form.manufacturer} onChange={(e) => set("manufacturer", e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label>Model</Label>
              <Input value={form.model} onChange={(e) => set("model", e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label>Year</Label>
              <Input type="number" value={form.year} onChange={(e) => set("year", e.target.value)} />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label>Serial Number</Label>
              <Input value={form.serialNumber} onChange={(e) => set("serialNumber", e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label>VIN (if vehicle)</Label>
              <Input value={form.vin} onChange={(e) => set("vin", e.target.value)} />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label>Current Location</Label>
            <Input value={form.currentLocation} onChange={(e) => set("currentLocation", e.target.value)} placeholder="Shop, Truck 7, Job site…" />
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div className="space-y-1.5">
              <Label>Purchase Date</Label>
              <Input type="date" value={form.purchaseDate} onChange={(e) => set("purchaseDate", e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label>Purchase Cost ($)</Label>
              <Input type="number" step="0.01" value={form.purchaseCost} onChange={(e) => set("purchaseCost", e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label>Warranty Expiry</Label>
              <Input type="date" value={form.warrantyExpiry} onChange={(e) => set("warrantyExpiry", e.target.value)} />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label>Notes</Label>
            <Textarea value={form.notes} onChange={(e) => set("notes", e.target.value)} rows={2} />
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
            <Button type="submit" disabled={createMut.isPending || updateMut.isPending}>
              {asset ? "Save Changes" : "Create Asset"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}