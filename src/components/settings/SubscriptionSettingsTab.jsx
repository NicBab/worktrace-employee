import React from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import SectionCard from "@/components/shared/SectionCard";
import SubscriptionSummary from "@/components/subscription/SubscriptionSummary";
import { useOrg } from "@/lib/org/OrgContext";
import { PLANS } from "@/lib/entitlements";
import { formatCurrency } from "@/lib/format";
import { cn } from "@/lib/utils";

export default function SubscriptionSettingsTab() {
  const { seats } = useOrg();

  return (
    <div className="space-y-4">
      <SectionCard
        title="Subscription & seats"
        description="Your current plan, seat capacity, and monthly subscription cost."
        actions={
          <Button asChild size="sm" variant="outline">
            <Link to="/admin/subscription">Manage subscription <ArrowUpRight className="w-3.5 h-3.5 ml-1" /></Link>
          </Button>
        }
      >
        <SubscriptionSummary seats={seats} />
      </SectionCard>

      <SectionCard title="Plan capacity" description="Users included in each WorkTraceOS plan.">
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3">
          {PLANS.map((plan) => {
            const isCurrent = plan.key === seats.plan.key;
            return (
              <div
                key={plan.key}
                className={cn("rounded-lg border border-border bg-muted/20 p-3", isCurrent && "border-primary/40 bg-primary/5")}
              >
                <div className="flex items-center justify-between">
                  <p className="text-sm font-medium">{plan.name}</p>
                  {isCurrent && <span className="text-[10px] uppercase tracking-wide text-primary">Current</span>}
                </div>
                <p className="text-lg font-semibold mt-1">
                  {formatCurrency(plan.price)}
                  <span className="text-[11px] text-muted-foreground font-normal">/mo</span>
                </p>
                <p className="text-xs text-muted-foreground mt-1">{plan.includedUsers} users included</p>
                {plan.scalableSeats && (
                  <p className="text-[11px] text-muted-foreground mt-0.5">
                    + {formatCurrency(plan.additionalUserPrice)}/user/mo additional
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </SectionCard>
    </div>
  );
}