import React, { useState } from "react";
import { CheckCircle2, XCircle, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { useOrg } from "@/lib/org/OrgContext";
import { useCurrentMember } from "@/lib/hooks/useOps";
import { useApproveExpense, useRejectExpense } from "@/lib/hooks/useFinance";
import { toast } from "@/components/ui/use-toast";

// Approve / reject controls for a single submitted expense.
// Renders nothing unless the signed-in role may approve expenses.
export default function ExpenseApprovalActions({ expense, organizationId, onDone }) {
  const { can } = useOrg();
  const { data: me } = useCurrentMember();
  const approveMut = useApproveExpense();
  const rejectMut = useRejectExpense();
  const [rejectOpen, setRejectOpen] = useState(false);
  const [reason, setReason] = useState("");

  if (!can("expenses", "approve") || expense?.approvalStatus !== "submitted") return null;

  const actor = {
    approvedByMembershipId: me?.id || null,
    approvedByName: me ? `${me.firstName || ""} ${me.lastName || ""}`.trim() : "User",
  };

  const approve = async () => {
    try {
      await approveMut.mutateAsync({ id: expense.id, data: { organizationId, ...actor } });
      toast({ title: "Expense approved", description: expense.expenseNumber });
      onDone?.();
    } catch (err) {
      toast({ title: "Could not approve expense", description: err?.message, variant: "destructive" });
    }
  };

  const reject = async () => {
    try {
      await rejectMut.mutateAsync({
        id: expense.id,
        data: { organizationId, ...actor, rejectionReason: reason.trim() },
      });
      toast({ title: "Expense rejected", description: expense.expenseNumber });
      setRejectOpen(false);
      setReason("");
      onDone?.();
    } catch (err) {
      toast({ title: "Could not reject expense", description: err?.message, variant: "destructive" });
    }
  };

  return (
    <>
      <div className="flex items-center gap-1">
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="h-8 gap-1 px-2 text-xs text-emerald-500 hover:text-emerald-400"
          onClick={approve}
          disabled={approveMut.isPending}
        >
          {approveMut.isPending ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <CheckCircle2 className="w-3.5 h-3.5" />}
          Approve
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="h-8 gap-1 px-2 text-xs text-rose-500 hover:text-rose-400"
          onClick={() => setRejectOpen(true)}
        >
          <XCircle className="w-3.5 h-3.5" />
          Reject
        </Button>
      </div>

      <Dialog open={rejectOpen} onOpenChange={setRejectOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Reject expense</DialogTitle>
          </DialogHeader>
          <div className="space-y-2">
            <p className="text-xs text-muted-foreground">
              {expense.expenseNumber} · {expense.memberName}
            </p>
            <Label htmlFor="reject-reason">Reason</Label>
            <Textarea
              id="reject-reason"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              rows={3}
              placeholder="Why is this expense being rejected?"
            />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setRejectOpen(false)}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={reject} disabled={rejectMut.isPending}>
              {rejectMut.isPending && <Loader2 className="w-4 h-4 animate-spin" />}
              Reject Expense
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}