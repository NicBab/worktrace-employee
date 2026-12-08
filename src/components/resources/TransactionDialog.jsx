import React, { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useOrg } from "@/lib/org/OrgContext";
import { useWarehouses, useBins, useReceiveInventory, useIssueInventory, useTransferInventory, useAdjustInventory } from "@/lib/hooks/useResources";
import { INVENTORY_TX_TYPES } from "@/lib/ops/resourceConfig";

const ADJUST_REASONS = ["Cycle Count", "Correction", "Found Stock", "Damage", "Theft/Loss", "Other"];

export default function TransactionDialog({ open, onOpenChange, item, mode = "receive", onSuccess }) {
  const { activeOrgId } = useOrg();
  const { data: warehouses } = useWarehouses();
  const receiveMut = useReceiveInventory();
  const issueMut = useIssueInventory();
  const transferMut = useTransferInventory();
  const adjustMut = useAdjustInventory();

  const [form, setForm] = useState({
    quantity: 1, unitCost: 0, warehouseId: "", binId: "",
    toWarehouseId: "", toBinId: "",
    lotNumber: "", reason: "", notes: "",
    newQuantity: 0,
  });

  useEffect(() => {
    if (item) {
      setForm((p) => ({
        ...p,
        unitCost: item.standardCost || 0,
        warehouseId: item.defaultWarehouseId || warehouses?.[0]?.id || "",
        newQuantity: item.onHand || 0,
      }));
    }
  }, [item, warehouses]);

  const { data: bins } = useBins(form.warehouseId);
  const { data: toBins } = useBins(form.toWarehouseId);

  const set = (field, value) => setForm((p) => ({ ...p, [field]: value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    const wh = warehouses?.find((w) => w.id === form.warehouseId);
    const bin = bins?.find((b) => b.id === form.binId);
    const toWh = warehouses?.find((w) => w.id === form.toWarehouseId);
    const toBin = toBins?.find((b) => b.id === form.toBinId);

    const common = {
      organizationId: activeOrgId,
      itemId: item.id, itemNumber: item.itemNumber, itemName: item.name,
      membershipId: null, memberName: null,
      notes: form.notes,
    };

    try {
      if (mode === "receive") {
        await receiveMut.mutateAsync({
          ...common,
          warehouseId: form.warehouseId, warehouseName: wh?.name,
          binId: form.binId, binCode: bin?.fullBinCode,
          quantity: Number(form.quantity), unitCost: Number(form.unitCost),
          lotNumber: form.lotNumber,
        });
      } else if (mode === "issue") {
        await issueMut.mutateAsync({
          ...common,
          warehouseId: form.warehouseId, warehouseName: wh?.name,
          binId: form.binId, binCode: bin?.fullBinCode,
          quantity: Number(form.quantity), unitCost: Number(form.unitCost),
          reason: form.reason,
        });
      } else if (mode === "transfer") {
        await transferMut.mutateAsync({
          ...common,
          fromWarehouseId: form.warehouseId, fromWarehouseName: wh?.name,
          fromBinId: form.binId, fromBinCode: bin?.fullBinCode,
          toWarehouseId: form.toWarehouseId, toWarehouseName: toWh?.name,
          toBinId: form.toBinId, toBinCode: toBin?.fullBinCode,
          quantity: Number(form.quantity),
        });
      } else if (mode === "adjustment") {
        await adjustMut.mutateAsync({
          ...common,
          warehouseId: form.warehouseId, warehouseName: wh?.name,
          binId: form.binId, binCode: bin?.fullBinCode,
          newQuantity: Number(form.newQuantity), currentQuantity: item.onHand,
          reason: form.reason,
        });
      }
      onSuccess?.();
      onOpenChange(false);
    } catch (err) {
      // error bubbles up to the mutation's onError
    }
  };

  const titleMap = {
    receive: "Receive Inventory",
    issue: "Issue Inventory",
    transfer: "Transfer Inventory",
    adjustment: "Adjust / Cycle Count",
  };

  const submitLabel = titleMap[mode];
  const isPending = receiveMut.isPending || issueMut.isPending || transferMut.isPending || adjustMut.isPending;
  const errorMsg = receiveMut.error?.message || issueMut.error?.message || transferMut.error?.message || adjustMut.error?.message;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>{submitLabel}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="rounded-lg bg-muted/30 p-3 text-sm">
            <span className="text-muted-foreground">{item?.itemNumber}</span>
            <p className="font-medium">{item?.name}</p>
            <p className="text-xs text-muted-foreground mt-1">On Hand: {item?.onHand || 0} {item?.unitOfMeasure} · Available: {item?.available || 0}</p>
          </div>

          {errorMsg && (
            <div className="rounded-lg border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive">
              {errorMsg}
            </div>
          )}

          {mode !== "adjustment" && (
            <div className="space-y-1.5">
              <Label>Quantity *</Label>
              <Input type="number" step="0.01" min="0" value={form.quantity} onChange={(e) => set("quantity", e.target.value)} required />
            </div>
          )}

          {(mode === "receive" || mode === "issue" || mode === "adjustment") && (
            <div className="space-y-1.5">
              <Label>Warehouse</Label>
              <Select value={form.warehouseId} onValueChange={(v) => set("warehouseId", v)}>
                <SelectTrigger><SelectValue placeholder="Select warehouse" /></SelectTrigger>
                <SelectContent>
                  {warehouses?.map((w) => <SelectItem key={w.id} value={w.id}>{w.name}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
          )}

          {(mode === "receive" || mode === "issue" || mode === "adjustment") && bins?.length > 0 && (
            <div className="space-y-1.5">
              <Label>Bin Location</Label>
              <Select value={form.binId} onValueChange={(v) => set("binId", v)}>
                <SelectTrigger><SelectValue placeholder="Select bin" /></SelectTrigger>
                <SelectContent>
                  {bins?.map((b) => <SelectItem key={b.id} value={b.id}>{b.fullBinCode}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
          )}

          {mode === "transfer" && (
            <>
              <div className="space-y-1.5">
                <Label>From Warehouse</Label>
                <Select value={form.warehouseId} onValueChange={(v) => set("warehouseId", v)}>
                  <SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger>
                  <SelectContent>
                    {warehouses?.map((w) => <SelectItem key={w.id} value={w.id}>{w.name}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label>To Warehouse</Label>
                <Select value={form.toWarehouseId} onValueChange={(v) => set("toWarehouseId", v)}>
                  <SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger>
                  <SelectContent>
                    {warehouses?.filter((w) => w.id !== form.warehouseId).map((w) => <SelectItem key={w.id} value={w.id}>{w.name}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
            </>
          )}

          {mode === "adjustment" && (
            <div className="space-y-1.5">
              <Label>New Quantity On Hand</Label>
              <Input type="number" step="0.01" value={form.newQuantity} onChange={(e) => set("newQuantity", e.target.value)} required />
            </div>
          )}

          {(mode === "receive" || mode === "issue") && (
            <div className="space-y-1.5">
              <Label>Unit Cost ($)</Label>
              <Input type="number" step="0.01" min="0" value={form.unitCost} onChange={(e) => set("unitCost", e.target.value)} />
            </div>
          )}

          {mode === "receive" && item?.trackLot && (
            <div className="space-y-1.5">
              <Label>Lot Number</Label>
              <Input value={form.lotNumber} onChange={(e) => set("lotNumber", e.target.value)} />
            </div>
          )}

          {(mode === "issue" || mode === "adjustment") && (
            <div className="space-y-1.5">
              <Label>Reason</Label>
              <Select value={form.reason} onValueChange={(v) => set("reason", v)}>
                <SelectTrigger><SelectValue placeholder="Select reason" /></SelectTrigger>
                <SelectContent>
                  {(mode === "adjustment" ? ADJUST_REASONS : ["Field Issue", "Work Order", "Damage", "Scrap", "Other"]).map((r) => <SelectItem key={r} value={r}>{r}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
          )}

          <div className="space-y-1.5">
            <Label>Notes</Label>
            <Textarea value={form.notes} onChange={(e) => set("notes", e.target.value)} rows={2} />
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
            <Button type="submit" disabled={isPending}>{submitLabel}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}