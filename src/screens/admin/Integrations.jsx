import React from "react";
import { Plug, Lock, ArrowUpRight } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import PageHeader from "@/components/shared/PageHeader";
import SectionCard from "@/components/shared/SectionCard";

// Integrations catalog — available and upcoming third-party connections.
const INTEGRATIONS = [
  { name: "QuickBooks", category: "Accounting", desc: "Sync invoices and billing data.", available: false },
  { name: "Stripe", category: "Payments", desc: "Accept payments and manage subscriptions.", available: false },
  { name: "Slack", category: "Notifications", desc: "Send operational alerts to channels.", available: false },
  { name: "Microsoft Teams", category: "Notifications", desc: "Coordinate crews via Teams.", available: false },
  { name: "Google Calendar", category: "Scheduling", desc: "Two-way dispatch calendar sync.", available: false },
  { name: "Zapier", category: "Automation", desc: "Connect WorkTrace to thousands of apps.", available: false },
  { name: "Sage", category: "Accounting", desc: "Export labor and material costs.", available: false },
  { name: "ADP", category: "Payroll", desc: "Push approved labor hours to payroll.", available: false },
];

export default function Integrations() {
  return (
    <div className="space-y-6 wt-animate-in">
      <PageHeader
        breadcrumbs={[{ label: "Administration" }, { label: "Integrations" }]}
        title="Integrations"
        description="Connect WorkTrace with the tools your team already uses."
        icon={Plug}
      />

      <SectionCard title="Available integrations" description="Connect WorkTrace with third-party tools. Contact Base44 support to enable a connection.">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {INTEGRATIONS.map((int) => (
            <div key={int.name} className="flex items-start gap-3 rounded-lg border border-border bg-muted/20 p-3">
              <div className="grid place-items-center h-9 w-9 rounded-lg bg-muted text-muted-foreground shrink-0">
                <Plug className="w-4 h-4" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <h4 className="text-sm font-medium">{int.name}</h4>
                  <Badge variant="outline" className="text-[10px]">{int.category}</Badge>
                </div>
                <p className="text-xs text-muted-foreground mt-1">{int.desc}</p>
              </div>
              <Lock className="w-3.5 h-3.5 text-muted-foreground/50 mt-1" />
            </div>
          ))}
        </div>
        <div className="mt-4 flex justify-center">
          <Button asChild variant="outline" size="sm">
            <Link to="/admin/subscription">Unlock integrations <ArrowUpRight className="w-3.5 h-3.5 ml-1" /></Link>
          </Button>
        </div>
      </SectionCard>
    </div>
  );
}