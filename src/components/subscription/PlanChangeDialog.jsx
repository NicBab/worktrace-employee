import React from "react";
import { AlertTriangle, Users, CreditCard } from "lucide-react";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { formatCurrency } from "@/lib/format";
import { useOrg } from "@/lib/org/OrgContext";
import { toast } from "@/components/ui/use-toast";

function Row({ label, value, strong }) {
  return (
    <div className="flex items-center justify-between text-sm">
      <span className="text-muted-foreground">{label}</span>
      <span className={strong ? "font-semibold" : "font-medium"}>{value}</span>
    </div>
  );
}

export default function PlanChangeDialog({ open, onOpenChange, plan, currentPlan }) {
  const { changePlan, activeUserCount } = useOrg();
  if (!plan) return null;

  const isUpgrade = plan.price > currentPlan.price;
  const extraUsers = Math.max(0, activeUserCount - plan.includedUsers);
  const additionalCost = plan.scalableSeats ? extraUsers * (plan.additionalUserPrice || 0) : 0;
  const blocked = !plan.scalableSeats && extraUsers > 0;
  const monthlyTotal = plan.price + additionalCost;
  const difference = monthlyTotal - currentPlan.price;

  const confirm = () => {
    changePlan(plan.key);
    onOpenChange(false);
    toast({
      title: `Plan changed to ${plan.name}`,
      description: `${formatCurrency(monthlyTotal)}/month · ${plan.includedUsers} users included.`,
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>{isUpgrade ? "Upgrade to" : "Switch to"} {plan.name}</DialogTitle>
          <DialogDescription>
            Review the seat capacity and monthly cost before confirming the plan change.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-3">
          <div className="rounded-lg border border-border bg-muted/20 p-3 space-y-2">
            <Row label="Plan" value={`${plan.name} · ${formatCurrency(plan.price)}/mo`} />
            <Row label="Included users" value={plan.includedUsers} />
            <Row label="Active users" value={activeUserCount} />
            {plan.scalableSeats && extraUsers > 0 && (
              <Row label={`Additional users (${extraUsers} × ${formatCurrency(plan.additionalUserPrice)})`} value={`${formatCurrency(additionalCost)}/mo`} />
            )}
            <div className="border-t border-border pt-2">
              <Row label="Total monthly cost" value={`${formatCurrency(monthlyTotal)}/mo`} strong />
              <Row
                label={difference >= 0 ? "Monthly increase" : "Monthly savings"}
                value={`${difference >= 0 ? "+" : "−"}${formatCurrency(Math.abs(difference))}`}
              />
            </div>
          </div>

          {blocked ? (
            <div className="flex items-start gap-2 rounded-lg border border-destructive/40 bg-destructive/10 p-3">
              <AlertTriangle className="w-4 h-4 text-destructive shrink-0 mt-0.5" />
              <p className="text-xs text-foreground/90">
                {plan.name} includes {plan.includedUsers} users, but this workspace has {activeUserCount} active users.
                Reduce active users first, or choose Enterprise for scalable capacity.
              </p>
            </div>
          ) : (
            <div className="flex items-start gap-2 rounded-lg border border-border bg-muted/20 p-3">
              <Users className="w-4 h-4 text-primary shrink-0 mt-0.5" />
              <p className="text-xs text-foreground/90">
                {plan.scalableSeats
                  ? `Enterprise seats scale automatically — ${activeUserCount <= plan.includedUsers ? `no additional user charges at ${activeUserCount} active users` : `${extraUsers} additional user${extraUsers === 1 ? "" : "s"} billed monthly`}.`
                  : `${Math.max(0, plan.includedUsers - activeUserCount)} seat${Math.max(0, plan.includedUsers - activeUserCount) === 1 ? "" : "s"} will remain available for new users.`}
              </p>
            </div>
          )}

          <p className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
            <CreditCard className="w-3.5 h-3.5" />
            Changes take effect immediately and appear on your next monthly invoice.
          </p>
        </div>

        <DialogFooter>
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button type="button" disabled={blocked} onClick={confirm}>
            {isUpgrade ? "Confirm upgrade" : "Confirm plan change"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}