import React, { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useItems, useCreatePoLine } from "@/lib/hooks/useResources";
import { formatCurrency } from "@/lib/format";

export default function PoLineDialog({ open, onOpenChange, po, onSuccess }) {
  const { data: items } = useItems();
  const createMut = useCreatePoLine();

  const [form, setForm] = useState({ itemId: "", quantity: 1, unitCost: 0, expectedDate: "" });

  useEffect(() => {
    if (open) setForm({ itemId: "", quantity: 1, unitCost: 0, expectedDate: po?.expectedDate || "" });
  }, [open, po]);

  const set = (field, value) => setForm((p) => ({ ...p, [field]: value }));

  const handleItemChange = (itemId) => {
    const item = items?.find((i) => i.id === itemId);
    set("itemId", itemId);
    if (item) {
      set("unitCost", item.standardCost || 0);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const item = items?.find((i) => i.id === form.itemId);
    if (!item || !po) return;
    const qty = Number(form.quantity);
    const unitCost = Number(form.unitCost);
    await createMut.mutateAsync({
      organizationId: po.organizationId,
      poId: po.id, poNumber: po.poNumber,
      lineNumber: 1, // will be sorted by created_date anyway
      itemId: item.id, itemNumber: item.itemNumber, itemName: item.name,
      itemDescription: item.description,
      quantity: qty, unitOfMeasure: item.unitOfMeasure,
      unitCost, lineTotal: qty * unitCost,
      expectedDate: form.expectedDate || undefined,
    });
    onSuccess?.();
    onOpenChange(false);
  };

  const lineTotal = (Number(form.quantity) || 0) * (Number(form.unitCost) || 0);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Add PO Line</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <Label>Item *</Label>
            <Select value={form.itemId} onValueChange={handleItemChange}>
              <SelectTrigger><SelectValue placeholder="Select item" /></SelectTrigger>
              <SelectContent>
                {items?.map((i) => <SelectItem key={i.id} value={i.id}>{i.itemNumber} — {i.name}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label>Quantity *</Label>
              <Input type="number" step="0.01" min="0" value={form.quantity} onChange={(e) => set("quantity", e.target.value)} required />
            </div>
            <div className="space-y-1.5">
              <Label>Unit Cost ($)</Label>
              <Input type="number" step="0.01" min="0" value={form.unitCost} onChange={(e) => set("unitCost", e.target.value)} />
            </div>
          </div>
          <div className="space-y-1.5">
            <Label>Expected Date</Label>
            <Input type="date" value={form.expectedDate} onChange={(e) => set("expectedDate", e.target.value)} />
          </div>
          <div className="rounded-lg bg-muted/30 p-3 flex justify-between text-sm">
            <span className="text-muted-foreground">Line Total</span>
            <span className="font-semibold">{formatCurrency(lineTotal)}</span>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
            <Button type="submit" disabled={createMut.isPending || !form.itemId}>Add Line</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}