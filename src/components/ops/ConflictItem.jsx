import React, { useState } from "react";
import { AlertTriangle, ShieldAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { useOverrideConflict } from "@/lib/hooks/useOps";
import { useCurrentMember } from "@/lib/hooks/useOps";
import { toast } from "@/components/ui/use-toast";
import { cn } from "@/lib/utils";

// Displays a conflict and allows an authorized user to override it with a reason.
export default function ConflictItem({ conflict, workOrderId }) {
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState("");
  const overrideMut = useOverrideConflict();
  const { data: me } = useCurrentMember();

  const submit = () => {
    if (!reason.trim()) { toast({ title: "Override reason is required", variant: "destructive" }); return; }
    overrideMut.mutate(
      { id: conflict.id, reason, workOrderId, overriddenBy: me ? `${me.firstName} ${me.lastName}` : "User", overriddenByMembershipId: me?.id },
      {
        onSuccess: () => { toast({ title: "Conflict overridden", description: "The override has been recorded in the audit trail." }); setOpen(false); setReason(""); },
        onError: (err) => toast({ title: "Error", description: err.message, variant: "destructive" }),
      }
    );
  };

  const isResolved = conflict.resolution && conflict.resolution !== "open";

  return (
    <div className={cn("flex items-start gap-2.5 rounded-lg border p-3", conflict.severity === "error" ? "border-rose-500/30 bg-rose-500/5" : "border-amber-500/30 bg-amber-500/5", isResolved && "opacity-60")}>
      <AlertTriangle className={cn("w-4 h-4 mt-0.5 shrink-0", conflict.severity === "error" ? "text-rose-400" : "text-amber-400")} />
      <div className="flex-1 min-w-0">
        <p className="text-sm text-foreground">{conflict.message}</p>
        {isResolved ? (
          <p className="text-xs text-muted-foreground mt-1">Overridden by {conflict.overriddenBy} — {conflict.overrideReason}</p>
        ) : (
          <button onClick={() => setOpen(true)} className="text-xs text-primary hover:underline mt-1">Override with reason →</button>
        )}
      </div>
      {!isResolved && <ShieldAlert className="w-3.5 h-3.5 text-muted-foreground/50 mt-0.5" />}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2"><AlertTriangle className="w-4 h-4 text-amber-400" /> Override Conflict</DialogTitle>
            <DialogDescription>This override will be recorded in the audit trail with your name, timestamp, and reason.</DialogDescription>
          </DialogHeader>
          <div className="rounded-lg border border-border p-3 text-sm">
            <p className="text-xs text-muted-foreground mb-1">Conflict</p>
            <p>{conflict.message}</p>
          </div>
          <Textarea value={reason} onChange={(e) => setReason(e.target.value)} rows={3} placeholder="Explain why this conflict is being overridden…" autoFocus />
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
            <Button onClick={submit} disabled={overrideMut.isPending}>{overrideMut.isPending ? "Saving…" : "Override & record"}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}