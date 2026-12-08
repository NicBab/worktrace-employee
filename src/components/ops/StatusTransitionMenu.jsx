import React, { useState } from "react";
import { ChevronDown, ArrowRight } from "lucide-react";
import {
  DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuLabel,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { WOStatusBadge } from "@/components/ops/StatusBadges";
import { WORK_ORDER_STATUSES, canTransition, REASON_REQUIRED_STATUSES, woStatusByKey } from "@/lib/ops/workOrderConfig";
import { useChangeWorkOrderStatus } from "@/lib/hooks/useOps";
import { useCurrentMember } from "@/lib/hooks/useOps";
import { toast } from "@/components/ui/use-toast";
import { cn } from "@/lib/utils";

// Status transition dropdown — shows only valid transitions from the current status.
export default function StatusTransitionMenu({ workOrder, className }) {
  const [reasonOpen, setReasonOpen] = useState(false);
  const [pendingStatus, setPendingStatus] = useState(null);
  const [reason, setReason] = useState("");
  const changeMut = useChangeWorkOrderStatus();
  const { data: me } = useCurrentMember();

  const current = woStatusByKey(workOrder.status);
  const validTransitions = current ? current.transitions.map((t) => woStatusByKey(t)).filter(Boolean) : [];

  const handleChange = (toStatus) => {
    if (REASON_REQUIRED_STATUSES.includes(toStatus)) {
      setPendingStatus(toStatus);
      setReasonOpen(true);
      return;
    }
    doChange(toStatus);
  };

  const doChange = (toStatus, reasonText) => {
    changeMut.mutate(
      { workOrder, toStatus, reason: reasonText, changedByMembershipId: me?.id, changedByName: me ? `${me.firstName} ${me.lastName}` : "User" },
      {
        onSuccess: () => toast({ title: `Status changed to ${woStatusByKey(toStatus)?.label}` }),
        onError: (err) => toast({ title: "Cannot change status", description: err.message, variant: "destructive" }),
      }
    );
  };

  const submitReason = () => {
    if (!reason.trim()) { toast({ title: "Reason is required", variant: "destructive" }); return; }
    doChange(pendingStatus, reason);
    setReasonOpen(false); setReason(""); setPendingStatus(null);
  };

  if (validTransitions.length === 0) {
    return <WOStatusBadge status={workOrder.status} className={className} />;
  }

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="outline" size="sm" className={cn("gap-1.5 h-8", className)}>
            <WOStatusBadge status={workOrder.status} className="border-0 p-0 bg-transparent" />
            <ChevronDown className="w-3 h-3 text-muted-foreground" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-52">
          <DropdownMenuLabel className="text-xs text-muted-foreground">Change status</DropdownMenuLabel>
          <DropdownMenuSeparator />
          {validTransitions.map((s) => (
            <DropdownMenuItem key={s.key} onClick={() => handleChange(s.key)} className="gap-2 text-sm">
              <ArrowRight className="w-3 h-3 text-muted-foreground" />
              <WOStatusBadge status={s.key} className="border-0 p-0 bg-transparent" />
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>

      <Dialog open={reasonOpen} onOpenChange={setReasonOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Reason required</DialogTitle>
            <DialogDescription>A reason is required to change the status to {woStatusByKey(pendingStatus)?.label}.</DialogDescription>
          </DialogHeader>
          <Textarea value={reason} onChange={(e) => setReason(e.target.value)} rows={3} placeholder="Enter the reason…" autoFocus />
          <DialogFooter>
            <Button variant="outline" onClick={() => { setReasonOpen(false); setReason(""); setPendingStatus(null); }}>Cancel</Button>
            <Button onClick={submitReason} disabled={changeMut.isPending}>{changeMut.isPending ? "Saving…" : "Confirm"}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}