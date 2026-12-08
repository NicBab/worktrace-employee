import React, { useState } from "react";
import { CreditCard, Download, Sparkles, ArrowUpRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import PageHeader from "@/components/shared/PageHeader";
import SectionCard from "@/components/shared/SectionCard";
import SubscriptionSummary from "@/components/subscription/SubscriptionSummary";
import PlanCard from "@/components/subscription/PlanCard";
import PlanChangeDialog from "@/components/subscription/PlanChangeDialog";
import { useOrg } from "@/lib/org/OrgContext";
import { PLANS } from "@/lib/entitlements";
import { formatCurrency } from "@/lib/format";
import { toast } from "@/components/ui/use-toast";

export default function Subscription() {
  const { activeOrg, seats, activeUserCount } = useOrg();
  const [selectedPlan, setSelectedPlan] = useState(null);
  const current = seats.plan;
  const isTrialing = activeOrg.status === "trialing";

  return (
    <div className="space-y-6 wt-animate-in">
      <PageHeader
        breadcrumbs={[{ label: "Administration" }, { label: "Subscription" }]}
        title="Subscription"
        description="Manage your plan, seats, billing, and feature entitlements."
        icon={CreditCard}
      />

      {/* Current plan */}
      <SectionCard>
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="grid place-items-center h-12 w-12 rounded-xl bg-primary/10 text-primary ring-1 ring-primary/20">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-semibold">{current.name}</h3>
                {isTrialing && <Badge className="bg-violet-500/15 text-violet-300 border-violet-500/30">Trial</Badge>}
                <Badge variant="outline" className="capitalize">{activeOrg.status}</Badge>
              </div>
              <p className="text-sm text-muted-foreground mt-0.5">
                {formatCurrency(current.price)}/month · {current.includedUsers} users included · {current.description}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {isTrialing && (
              <div className="text-right">
                <p className="text-xs text-muted-foreground">Trial ends</p>
                <p className="text-sm font-medium">{new Date(activeOrg.trialEndsAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}</p>
              </div>
            )}
            <Button variant="outline" size="sm" onClick={() => toast({ title: "Contact support", description: "To cancel your subscription, please contact Base44 support." })}>Cancel</Button>
            <Button size="sm" className="gap-1" onClick={() => document.getElementById("available-plans")?.scrollIntoView({ behavior: "smooth" })}>Change plan <ArrowUpRight className="w-3.5 h-3.5" /></Button>
          </div>
        </div>
      </SectionCard>

      {/* Seats and cost */}
      <SectionCard title="Subscription & seats" description="Included users, active users, additional charges, and total monthly cost.">
        <SubscriptionSummary seats={seats} />
      </SectionCard>

      {/* Plans */}
      <div id="available-plans">
        <h2 className="text-sm font-medium mb-3">Plan comparison</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
          {PLANS.map((plan) => (
            <PlanCard
              key={plan.key}
              plan={plan}
              current={current}
              activeUserCount={activeUserCount}
              onSelect={setSelectedPlan}
            />
          ))}
        </div>
      </div>

      {/* Usage + billing */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <SectionCard title="Usage summary">
          <div className="space-y-3">
            {[
              {
                label: "Active users",
                used: activeUserCount,
                total: current.includedUsers,
                scalable: current.scalableSeats,
              },
              { label: "Work orders this month", used: 142, total: 500 },
              { label: "Storage", used: 4.2, total: 50, unit: "GB" },
            ].map((u) => {
              const pct = u.scalable ? Math.min(100, (u.used / Math.max(1, u.total)) * 100) : Math.min(100, (u.used / u.total) * 100);
              return (
                <div key={u.label}>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-muted-foreground">{u.label}</span>
                    <span className="font-medium">
                      {u.used}{u.unit ? ` ${u.unit}` : ""} / {u.scalable ? "scalable" : `${u.total}${u.unit ? ` ${u.unit}` : ""}`}
                    </span>
                  </div>
                  <div className="h-1.5 rounded-full bg-muted overflow-hidden">
                    <div className="h-full bg-primary rounded-full" style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </SectionCard>

        <SectionCard title="Billing" actions={<Button variant="ghost" size="sm" className="h-7 gap-1" onClick={() => toast({ title: "Export started", description: "Your billing history export will be emailed to you." })}><Download className="w-3.5 h-3.5" /> Export</Button>}>
          <div className="space-y-3">
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Monthly subscription</span>
              <span className="font-medium">{formatCurrency(seats.monthlyTotal)}/mo</span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Billing contact</span>
              <span className="font-medium">daniel.reyes@meridianmech.com</span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Payment method</span>
              <span className="text-muted-foreground italic">Not configured — contact Base44 support</span>
            </div>
            <div className="rounded-lg border border-dashed border-border p-4 text-center text-xs text-muted-foreground">
              Invoice history will appear here once billing is connected (Stripe).
            </div>
          </div>
        </SectionCard>
      </div>

      <PlanChangeDialog
        open={!!selectedPlan}
        onOpenChange={(open) => !open && setSelectedPlan(null)}
        plan={selectedPlan}
        currentPlan={current}
      />
    </div>
  );
}