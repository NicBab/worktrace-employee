import React from "react";
import { Check, ArrowUpRight, ArrowDownRight, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { formatCurrency } from "@/lib/format";
import { cn } from "@/lib/utils";

export default function PlanCard({ plan, current, activeUserCount, onSelect }) {
  const isCurrent = plan.key === current.key;
  const isUpgrade = plan.price > current.price;
  const fitsHeadcount = plan.scalableSeats || activeUserCount <= plan.includedUsers;

  return (
    <div className={cn("wt-surface p-5 flex flex-col", isCurrent && "ring-1 ring-primary")}>
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold">{plan.name}</h3>
        {isCurrent && <Badge className="bg-primary/15 text-primary">Current</Badge>}
      </div>
      <div className="mt-3 flex items-baseline gap-1">
        <span className="text-2xl font-semibold tracking-tight">{formatCurrency(plan.price)}</span>
        <span className="text-xs text-muted-foreground">/mo</span>
      </div>
      <p className="mt-2 flex items-center gap-1.5 text-xs text-foreground/90">
        <Users className="w-3.5 h-3.5 text-primary shrink-0" />
        {plan.includedUsers} users included
      </p>
      {plan.scalableSeats && (
        <p className="mt-1 text-[11px] text-muted-foreground">
          + {formatCurrency(plan.additionalUserPrice)}/user/mo beyond {plan.includedUsers}
        </p>
      )}
      <p className="text-xs text-muted-foreground mt-2 min-h-[32px]">{plan.description}</p>
      <ul className="mt-4 space-y-2 flex-1">
        {plan.features.map((f) => (
          <li key={f} className="flex items-start gap-2 text-xs text-foreground/90">
            <Check className="w-3.5 h-3.5 text-primary mt-0.5 shrink-0" /> {f}
          </li>
        ))}
      </ul>
      {!fitsHeadcount && (
        <p className="mt-3 text-[11px] text-warning">
          Includes fewer users than your {activeUserCount} active users.
        </p>
      )}
      <Button
        variant={isCurrent ? "outline" : "default"}
        size="sm"
        className="mt-4 w-full gap-1"
        disabled={isCurrent}
        onClick={() => onSelect(plan)}
      >
        {isCurrent ? (
          "Current plan"
        ) : isUpgrade ? (
          <>Upgrade <ArrowUpRight className="w-3.5 h-3.5" /></>
        ) : (
          <>Downgrade <ArrowDownRight className="w-3.5 h-3.5" /></>
        )}
      </Button>
    </div>
  );
}