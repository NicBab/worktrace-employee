import React from "react";
import { AlertTriangle, CheckCircle2 } from "lucide-react";
import { formatCurrency } from "@/lib/format";
import { cn } from "@/lib/utils";

function Stat({ label, value, hint, highlight }) {
  return (
    <div className={cn("rounded-lg border border-border bg-muted/20 p-3", highlight && "border-primary/40 bg-primary/5")}>
      <p className="text-[11px] uppercase tracking-wide text-muted-foreground">{label}</p>
      <p className="text-sm font-semibold mt-1 truncate">{value}</p>
      {hint && <p className="text-[11px] text-muted-foreground mt-0.5">{hint}</p>}
    </div>
  );
}

export default function SubscriptionSummary({ seats }) {
  const {
    plan,
    includedUsers,
    activeUsers,
    availableSeats,
    additionalUsers,
    additionalUserCost,
    monthlyTotal,
    atCapacity,
    overage,
  } = seats;

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-3">
        <Stat label="Current subscription" value={plan.name} hint={`${formatCurrency(plan.price)}/mo base`} highlight />
        <Stat label="Included users" value={includedUsers} hint="covered by plan price" />
        <Stat
          label="Active users"
          value={activeUsers}
          hint={overage ? `${activeUsers - includedUsers} over included` : `${includedUsers - activeUsers} seat${includedUsers - activeUsers === 1 ? "" : "s"} open`}
        />
        <Stat
          label="Available seats"
          value={plan.scalableSeats ? "Scalable" : availableSeats}
          hint={plan.scalableSeats ? "add users anytime" : availableSeats === 0 ? "at capacity" : "seats remaining"}
        />
        <Stat
          label="Additional user charges"
          value={additionalUsers ? `${additionalUsers} × ${formatCurrency(plan.additionalUserPrice)}` : "None"}
          hint={
            additionalUsers
              ? `${formatCurrency(additionalUserCost)}/month`
              : plan.scalableSeats
              ? `Only above ${includedUsers} users`
              : "Not available on this plan"
          }
        />
        <Stat label="Total monthly cost" value={`${formatCurrency(monthlyTotal)}/mo`} hint="billed monthly" highlight />
      </div>

      {!plan.scalableSeats && atCapacity && (
        <div className="flex items-start gap-2 rounded-lg border border-warning/40 bg-warning/5 p-3">
          <AlertTriangle className="w-4 h-4 text-warning shrink-0 mt-0.5" />
          <p className="text-xs text-foreground/90">
            All {includedUsers} included seats on {plan.name} are in use. A plan upgrade is required to add more users.
          </p>
        </div>
      )}

      {plan.scalableSeats && (
        <div className="flex items-start gap-2 rounded-lg border border-border bg-muted/20 p-3">
          <CheckCircle2 className="w-4 h-4 text-success shrink-0 mt-0.5" />
          <p className="text-xs text-foreground/90">
            {plan.name} scales with your team: {includedUsers} users included, each additional user billed at{" "}
            {formatCurrency(plan.additionalUserPrice)}/user/month.
          </p>
        </div>
      )}
    </div>
  );
}