import React, { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { useOrg } from "@/lib/org/OrgContext";
import { useCreateItem, useUpdateItem, useCategories, useVendors } from "@/lib/hooks/useResources";
import { ABC_CLASSIFICATIONS, DEFAULT_INVENTORY_CATEGORIES } from "@/lib/ops/resourceConfig";

const UOM_OPTIONS = ["each", "ft", "in", "yd", "lb", "oz", "gal", "qt", "pt", "box", "case", "pack", "roll", "set", "pair", "box of 10", "box of 50", "box of 100"];

export default function ItemFormDialog({ open, onOpenChange, item, onSuccess }) {
  const { activeOrgId } = useOrg();
  const { data: categories } = useCategories();
  const { data: vendors } = useVendors();
  const createMut = useCreateItem();
  const updateMut = useUpdateItem();

  const [form, setForm] = useState({
    itemNumber: "", name: "", description: "", longDescription: "",
    categoryName: "", subcategory: "", brand: "", model: "",
    manufacturer: "", manufacturerPartNumber: "", vendorPartNumber: "",
    upc: "", barcode: "", unitOfMeasure: "each",
    weight: "", weightUnit: "lb", dimensions: "",
    trackQuantity: true, trackSerial: false, trackLot: false, hasExpiration: false,
    reorderPoint: 0, minimumStock: 0, maximumStock: 0,
    abcClassification: "C", hazmat: false,
    preferredVendorId: "", preferredVendorName: "",
    leadTimeDays: 0, standardCost: 0, isActive: true,
  });

  useEffect(() => {
    if (item) {
      setForm({
        itemNumber: item.itemNumber || "",
        name: item.name || "",
        description: item.description || "",
        longDescription: item.longDescription || "",
        categoryName: item.categoryName || "",
        subcategory: item.subcategory || "",
        brand: item.brand || "",
        model: item.model || "",
        manufacturer: item.manufacturer || "",
        manufacturerPartNumber: item.manufacturerPartNumber || "",
        vendorPartNumber: item.vendorPartNumber || "",
        upc: item.upc || "",
        barcode: item.barcode || "",
        unitOfMeasure: item.unitOfMeasure || "each",
        weight: item.weight || "",
        weightUnit: item.weightUnit || "lb",
        dimensions: item.dimensions || "",
        trackQuantity: item.trackQuantity ?? true,
        trackSerial: item.trackSerial ?? false,
        trackLot: item.trackLot ?? false,
        hasExpiration: item.hasExpiration ?? false,
        reorderPoint: item.reorderPoint || 0,
        minimumStock: item.minimumStock || 0,
        maximumStock: item.maximumStock || 0,
        abcClassification: item.abcClassification || "C",
        hazmat: item.hazmat ?? false,
        preferredVendorId: item.preferredVendorId || "",
        preferredVendorName: item.preferredVendorName || "",
        leadTimeDays: item.leadTimeDays || 0,
        standardCost: item.standardCost || 0,
        isActive: item.isActive ?? true,
      });
    } else {
      setForm({
        itemNumber: `ITEM-${Date.now().toString(36).toUpperCase().slice(-6)}`,
        name: "", description: "", longDescription: "",
        categoryName: "", subcategory: "", brand: "", model: "",
        manufacturer: "", manufacturerPartNumber: "", vendorPartNumber: "",
        upc: "", barcode: "", unitOfMeasure: "each",
        weight: "", weightUnit: "lb", dimensions: "",
        trackQuantity: true, trackSerial: false, trackLot: false, hasExpiration: false,
        reorderPoint: 0, minimumStock: 0, maximumStock: 0,
        abcClassification: "C", hazmat: false,
        preferredVendorId: "", preferredVendorName: "",
        leadTimeDays: 0, standardCost: 0, isActive: true,
      });
    }
  }, [item, open]);

  const set = (field, value) => setForm((p) => ({ ...p, [field]: value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    const payload = {
      ...form,
      organizationId: activeOrgId,
      weight: form.weight ? Number(form.weight) : undefined,
      reorderPoint: Number(form.reorderPoint) || 0,
      minimumStock: Number(form.minimumStock) || 0,
      maximumStock: Number(form.maximumStock) || 0,
      leadTimeDays: Number(form.leadTimeDays) || 0,
      standardCost: Number(form.standardCost) || 0,
    };
    if (item) {
      await updateMut.mutateAsync({ id: item.id, data: payload });
    } else {
      await createMut.mutateAsync(payload);
    }
    onSuccess?.();
    onOpenChange(false);
  };

  const catOptions = categories?.length > 0
    ? categories.map((c) => c.name)
    : DEFAULT_INVENTORY_CATEGORIES;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{item ? "Edit Item" : "New Inventory Item"}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label>Item Number *</Label>
              <Input value={form.itemNumber} onChange={(e) => set("itemNumber", e.target.value)} required />
            </div>
            <div className="space-y-1.5">
              <Label>Name *</Label>
              <Input value={form.name} onChange={(e) => set("name", e.target.value)} required />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label>Description</Label>
            <Input value={form.description} onChange={(e) => set("description", e.target.value)} placeholder="Short description" />
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div className="space-y-1.5">
              <Label>Category</Label>
              <Select value={form.categoryName} onValueChange={(v) => set("categoryName", v)}>
                <SelectTrigger><SelectValue placeholder="Select…" /></SelectTrigger>
                <SelectContent>
                  {catOptions.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Subcategory</Label>
              <Input value={form.subcategory} onChange={(e) => set("subcategory", e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label>ABC Class</Label>
              <Select value={form.abcClassification} onValueChange={(v) => set("abcClassification", v)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {Object.entries(ABC_CLASSIFICATIONS).map(([k, v]) => <SelectItem key={k} value={k}>{v.label}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div className="space-y-1.5">
              <Label>Brand</Label>
              <Input value={form.brand} onChange={(e) => set("brand", e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label>Model</Label>
              <Input value={form.model} onChange={(e) => set("model", e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label>Manufacturer</Label>
              <Input value={form.manufacturer} onChange={(e) => set("manufacturer", e.target.value)} />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div className="space-y-1.5">
              <Label>Mfr Part #</Label>
              <Input value={form.manufacturerPartNumber} onChange={(e) => set("manufacturerPartNumber", e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label>Vendor Part #</Label>
              <Input value={form.vendorPartNumber} onChange={(e) => set("vendorPartNumber", e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label>UPC</Label>
              <Input value={form.upc} onChange={(e) => set("upc", e.target.value)} />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div className="space-y-1.5">
              <Label>UoM</Label>
              <Select value={form.unitOfMeasure} onValueChange={(v) => set("unitOfMeasure", v)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {UOM_OPTIONS.map((u) => <SelectItem key={u} value={u}>{u}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Std Cost ($)</Label>
              <Input type="number" step="0.01" value={form.standardCost} onChange={(e) => set("standardCost", e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label>Preferred Vendor</Label>
              <Select value={form.preferredVendorId} onValueChange={(v) => {
                const vendor = vendors?.find((vd) => vd.id === v);
                set("preferredVendorId", v);
                set("preferredVendorName", vendor?.name || "");
              }}>
                <SelectTrigger><SelectValue placeholder="None" /></SelectTrigger>
                <SelectContent>
                  {vendors?.map((v) => <SelectItem key={v.id} value={v.id}>{v.name}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-4 gap-3">
            <div className="space-y-1.5">
              <Label>Reorder Pt</Label>
              <Input type="number" value={form.reorderPoint} onChange={(e) => set("reorderPoint", e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label>Min Stock</Label>
              <Input type="number" value={form.minimumStock} onChange={(e) => set("minimumStock", e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label>Max Stock</Label>
              <Input type="number" value={form.maximumStock} onChange={(e) => set("maximumStock", e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label>Lead Time (days)</Label>
              <Input type="number" value={form.leadTimeDays} onChange={(e) => set("leadTimeDays", e.target.value)} />
            </div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-5 gap-3 rounded-lg border border-border p-3">
            <label className="flex items-center gap-2 text-xs cursor-pointer">
              <Switch checked={form.trackQuantity} onCheckedChange={(v) => set("trackQuantity", v)} />
              Track Qty
            </label>
            <label className="flex items-center gap-2 text-xs cursor-pointer">
              <Switch checked={form.trackSerial} onCheckedChange={(v) => set("trackSerial", v)} />
              Track Serial
            </label>
            <label className="flex items-center gap-2 text-xs cursor-pointer">
              <Switch checked={form.trackLot} onCheckedChange={(v) => set("trackLot", v)} />
              Track Lot
            </label>
            <label className="flex items-center gap-2 text-xs cursor-pointer">
              <Switch checked={form.hasExpiration} onCheckedChange={(v) => set("hasExpiration", v)} />
              Expiration
            </label>
            <label className="flex items-center gap-2 text-xs cursor-pointer">
              <Switch checked={form.hazmat} onCheckedChange={(v) => set("hazmat", v)} />
              Hazmat
            </label>
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
            <Button type="submit" disabled={createMut.isPending || updateMut.isPending}>
              {item ? "Save Changes" : "Create Item"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}