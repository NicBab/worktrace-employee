import React, { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useBins, useReceivePoLine } from "@/lib/hooks/useResources";

export default function ReceivingDialog({ open, onOpenChange, po, poLine, onSuccess }) {
  const receiveMut = useReceivePoLine();

  const [form, setForm] = useState({
    quantityReceived: poLine?.remainingQuantity || 0,
    quantityDamaged: 0,
    quantityRejected: 0,
    lotNumber: "",
    binId: "",
    condition: "good",
    notes: "",
  });

  const { data: bins } = useBins(po?.warehouseId);

  const set = (field, value) => setForm((p) => ({ ...p, [field]: value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!po || !poLine) return;
    await receiveMut.mutateAsync({
      organizationId: po.organizationId,
      receivingSessionId: form._sessionId, // optional — the service handles it
      poId: po.id, poNumber: po.poNumber,
      poLineId: poLine.id,
      itemId: poLine.itemId, itemNumber: poLine.itemNumber, itemName: poLine.itemName,
      quantityOrdered: poLine.quantity,
      quantityReceived: Number(form.quantityReceived),
      quantityDamaged: Number(form.quantityDamaged),
      quantityRejected: Number(form.quantityRejected),
      lotNumber: form.lotNumber || undefined,
      binId: form.binId || undefined,
      binCode: bins?.find((b) => b.id === form.binId)?.fullBinCode,
      condition: form.condition,
      unitCost: poLine.unitCost,
      membershipId: null, memberName: null,
      notes: form.notes,
    });
    onSuccess?.();
    onOpenChange(false);
  };

  if (!poLine) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Receive — {poLine.itemName}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="rounded-lg bg-muted/30 p-3 text-sm space-y-1">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Ordered</span>
              <span className="font-medium">{poLine.quantity} {poLine.unitOfMeasure}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Already Received</span>
              <span className="font-medium">{poLine.receivedQuantity || 0}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Remaining</span>
              <span className="font-medium text-primary">{poLine.remainingQuantity || 0}</span>
            </div>
          </div>

          {receiveMut.error && (
            <div className="rounded-lg border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive">
              {receiveMut.error.message}
            </div>
          )}

          <div className="grid grid-cols-3 gap-3">
            <div className="space-y-1.5">
              <Label>Received</Label>
              <Input type="number" step="0.01" min="0" value={form.quantityReceived} onChange={(e) => set("quantityReceived", e.target.value)} required />
            </div>
            <div className="space-y-1.5">
              <Label>Damaged</Label>
              <Input type="number" step="0.01" min="0" value={form.quantityDamaged} onChange={(e) => set("quantityDamaged", e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label>Rejected</Label>
              <Input type="number" step="0.01" min="0" value={form.quantityRejected} onChange={(e) => set("quantityRejected", e.target.value)} />
            </div>
          </div>

          {bins?.length > 0 && (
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

          <div className="space-y-1.5">
            <Label>Lot Number</Label>
            <Input value={form.lotNumber} onChange={(e) => set("lotNumber", e.target.value)} placeholder="Optional" />
          </div>

          <div className="space-y-1.5">
            <Label>Condition</Label>
            <Select value={form.condition} onValueChange={(v) => set("condition", v)}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="good">Good</SelectItem>
                <SelectItem value="damaged">Damaged</SelectItem>
                <SelectItem value="rejected">Rejected</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1.5">
            <Label>Notes</Label>
            <Textarea value={form.notes} onChange={(e) => set("notes", e.target.value)} rows={2} />
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
            <Button type="submit" disabled={receiveMut.isPending}>Receive</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}