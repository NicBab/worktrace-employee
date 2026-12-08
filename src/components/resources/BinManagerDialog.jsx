import React, { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useBins, useCreateBin, useDeleteBin } from "@/lib/hooks/useResources";
import { Plus, Trash2 } from "lucide-react";

export default function BinManagerDialog({ open, onOpenChange, warehouse }) {
  const { data: bins } = useBins(warehouse?.id);
  const createMut = useCreateBin();
  const deleteMut = useDeleteBin();

  const [form, setForm] = useState({ aisle: "", rack: "", shelf: "", bin: "", capacity: "" });

  useEffect(() => {
    if (open) setForm({ aisle: "", rack: "", shelf: "", bin: "", capacity: "" });
  }, [open]);

  const fullBinCode = [form.aisle, form.rack, form.shelf, form.bin].filter(Boolean).join("-");

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!fullBinCode) return;
    await createMut.mutateAsync({
      organizationId: warehouse.organizationId,
      warehouseId: warehouse.id,
      warehouseName: warehouse.name,
      aisle: form.aisle, rack: form.rack, shelf: form.shelf, bin: form.bin,
      fullBinCode,
      capacity: form.capacity ? Number(form.capacity) : undefined,
    });
    setForm({ aisle: "", rack: "", shelf: "", bin: "", capacity: "" });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>Bin Locations — {warehouse?.name}</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <form onSubmit={handleSubmit} className="space-y-3 rounded-lg border border-border p-3">
            <div className="grid grid-cols-4 gap-2">
              <div className="space-y-1">
                <Label className="text-xs">Aisle</Label>
                <Input value={form.aisle} onChange={(e) => setForm((p) => ({ ...p, aisle: e.target.value }))} />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">Rack</Label>
                <Input value={form.rack} onChange={(e) => setForm((p) => ({ ...p, rack: e.target.value }))} />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">Shelf</Label>
                <Input value={form.shelf} onChange={(e) => setForm((p) => ({ ...p, shelf: e.target.value }))} />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">Bin</Label>
                <Input value={form.bin} onChange={(e) => setForm((p) => ({ ...p, bin: e.target.value }))} />
              </div>
            </div>
            <div className="flex items-end gap-2">
              <div className="flex-1 space-y-1">
                <Label className="text-xs">Capacity</Label>
                <Input type="number" value={form.capacity} onChange={(e) => setForm((p) => ({ ...p, capacity: e.target.value }))} />
              </div>
              <div className="flex-1 px-2 py-1.5 text-xs text-muted-foreground">
                Code: <span className="font-mono font-medium text-foreground">{fullBinCode || "—"}</span>
              </div>
              <Button type="submit" size="sm" disabled={!fullBinCode || createMut.isPending}>
                <Plus className="w-3.5 h-3.5" /> Add
              </Button>
            </div>
          </form>

          <div className="space-y-1.5 max-h-64 overflow-y-auto">
            {bins?.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-6">No bin locations yet.</p>
            ) : (
              bins?.map((b) => (
                <div key={b.id} className="flex items-center justify-between rounded-md border border-border px-3 py-2 text-sm">
                  <div>
                    <span className="font-mono font-medium">{b.fullBinCode}</span>
                    {b.capacity ? <span className="text-xs text-muted-foreground ml-2">Cap: {b.capacity}</span> : null}
                  </div>
                  <button
                    onClick={() => deleteMut.mutate(b.id)}
                    className="text-muted-foreground hover:text-destructive"
                    disabled={deleteMut.isPending}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Done</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}