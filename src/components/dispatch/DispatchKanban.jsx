import React, { useState } from "react";
import { DragDropContext, Droppable, Draggable } from "@hello-pangea/dnd";
import WorkOrderCard from "@/components/ops/WorkOrderCard";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { WOStatusBadge } from "@/components/ops/StatusBadges";
import { WORK_ORDER_STATUSES, woStatusByKey, canTransition } from "@/lib/ops/workOrderConfig";
import { useChangeWorkOrderStatus, useCurrentMember } from "@/lib/hooks/useOps";
import { cn } from "@/lib/utils";
import { toast } from "@/components/ui/use-toast";

// Kanban board — columns by dispatch-visible status. Drag only across valid transitions.
const KANBAN_COLUMNS = WORK_ORDER_STATUSES.filter((s) => s.dispatchVisible && !["draft"].includes(s.key));

export default function DispatchKanban({ workOrders, conflicts, onOpen }) {
  const [confirm, setConfirm] = useState(null);
  const [reason, setReason] = useState("");
  const changeMut = useChangeWorkOrderStatus();
  const { data: me } = useCurrentMember();

  const onDragEnd = (result) => {
    const { destination, source, draggableId } = result;
    if (!destination) return;
    const fromCol = source.droppableId;
    const toCol = destination.droppableId;
    if (fromCol === toCol) return;
    const wo = workOrders.find((w) => w.id === draggableId);
    if (!wo) return;

    // Validate transition
    if (!canTransition(wo.status, toCol)) {
      toast({ title: "Invalid transition", description: `Cannot move from ${woStatusByKey(wo.status)?.label} to ${woStatusByKey(toCol)?.label}.`, variant: "destructive" });
      return;
    }

    // Cancelled requires a reason
    if (toCol === "cancelled") {
      setConfirm({ wo, toStatus: toCol });
      return;
    }

    // Emergency reschedule or removing required supervisor — require confirmation
    if (wo.priority === "emergency" || ["on_site", "in_progress"].includes(wo.status)) {
      setConfirm({ wo, toStatus: toCol });
      return;
    }

    doChange(wo, toCol);
  };

  const doChange = (wo, toStatus, reasonText) => {
    changeMut.mutate(
      { workOrder: wo, toStatus, reason: reasonText, changedByMembershipId: me?.id, changedByName: me ? `${me.firstName} ${me.lastName}` : "User" },
      {
        onSuccess: () => toast({ title: `Moved to ${woStatusByKey(toStatus)?.label}` }),
        onError: (err) => toast({ title: "Cannot move", description: err.message, variant: "destructive" }),
      }
    );
  };

  const submitConfirm = () => {
    if (confirm.toStatus === "cancelled" && !reason.trim()) { toast({ title: "Reason required", variant: "destructive" }); return; }
    doChange(confirm.wo, confirm.toStatus, reason);
    setConfirm(null); setReason("");
  };

  return (
    <>
      <DragDropContext onDragEnd={onDragEnd}>
        <div className="flex gap-3 overflow-x-auto pb-2">
          {KANBAN_COLUMNS.map((col) => {
            const items = workOrders.filter((w) => w.status === col.key);
            return (
              <div key={col.key} className="flex flex-col w-72 shrink-0">
                <div className="flex items-center justify-between px-3 py-2 rounded-t-lg bg-muted/30 border border-border border-b-0">
                  <WOStatusBadge status={col.key} />
                  <span className="text-xs text-muted-foreground">{items.length}</span>
                </div>
                <Droppable droppableId={col.key}>
                  {(provided, snapshot) => (
                    <div ref={provided.innerRef} {...provided.droppableProps} className={cn("flex-1 min-h-[200px] p-2 space-y-2 rounded-b-lg border border-border bg-muted/10", snapshot.isDraggingOver && "bg-primary/5 border-primary/30")}>
                      {items.map((w, i) => (
                        <Draggable key={w.id} draggableId={w.id} index={i}>
                          {(p, s) => (
                            <div ref={p.innerRef} {...p.draggableProps} {...p.dragHandleProps} className={cn(s.isDragging && "opacity-80 rotate-1")}>
                              <WorkOrderCard wo={w} conflicts={conflicts} onClick={() => onOpen(w.id)} compact />
                            </div>
                          )}
                        </Draggable>
                      ))}
                      {provided.placeholder}
                      {items.length === 0 && <p className="text-xs text-muted-foreground/50 text-center py-4">Drop here</p>}
                    </div>
                  )}
                </Droppable>
              </div>
            );
          })}
        </div>
      </DragDropContext>

      <Dialog open={!!confirm} onOpenChange={(o) => !o && setConfirm(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Confirm status change</DialogTitle>
            <DialogDescription>
              {confirm?.toStatus === "cancelled"
                ? "A reason is required to cancel this work order."
                : `Moving ${confirm?.wo?.workOrderNumber} to ${woStatusByKey(confirm?.toStatus)?.label}. Please confirm.`}
            </DialogDescription>
          </DialogHeader>
          {confirm?.toStatus === "cancelled" && <Textarea value={reason} onChange={(e) => setReason(e.target.value)} rows={3} placeholder="Cancellation reason…" autoFocus />}
          <DialogFooter>
            <Button variant="outline" onClick={() => setConfirm(null)}>Cancel</Button>
            <Button onClick={submitConfirm} disabled={changeMut.isPending}>{changeMut.isPending ? "Saving…" : "Confirm"}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}