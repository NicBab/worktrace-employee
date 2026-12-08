import React from "react";
import { Link } from "react-router-dom";
import { cn } from "@/lib/utils";
import { ShieldCheck, ChevronRight, Building2 } from "lucide-react";
import PageHeader from "@/components/shared/PageHeader";
import SectionCard from "@/components/shared/SectionCard";
import EnterpriseNav from "@/components/enterprise/EnterpriseNav";
import { EnterpriseIcon } from "@/components/enterprise/EnterpriseIcons";
import { ENTERPRISE_NAV, ENTERPRISE_ENTITLEMENTS, SUPPORTED_REGIONS } from "@/lib/enterprise/enterpriseConfig";
import { useOrg } from "@/lib/org/OrgContext";

export default function EnterpriseOverview() {
  const { activeMembership, hasEntitlement } = useOrg();
  const orgName = activeMembership?.organizationName || "Organization";

  const sections = ENTERPRISE_NAV.filter((s) => s.key !== "overview");

  return (
    <div className="flex h-full">
      <EnterpriseNav />
      <div className="flex-1 overflow-y-auto p-6 space-y-6">
        <PageHeader
          icon={Building2}
          title="Enterprise Platform"
          description={`Platform administration, integrations, and extensibility for ${orgName}`}
        />

        <SectionCard title="Enterprise Entitlements" description="Activated enterprise capabilities for this organization">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {ENTERPRISE_ENTITLEMENTS.map((ent) => {
              const active = hasEntitlement?.(ent.key) || !ent.enterprise;
              return (
                <div key={ent.key} className={cn(
                  "flex items-start gap-2.5 p-3 rounded-lg border",
                  active ? "border-success/30 bg-success/5" : "border-muted bg-muted/20"
                )}>
                  <div className={cn(
                    "grid place-items-center h-7 w-7 rounded-lg shrink-0",
                    active ? "bg-success/10 text-success" : "bg-muted text-muted-foreground"
                  )}>
                    <ShieldCheck className="w-3.5 h-3.5" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-foreground">{ent.name}</p>
                    <p className="text-[10px] text-muted-foreground mt-0.5">{ent.description}</p>
                    <span className={cn(
                      "inline-flex mt-1 text-[9px] font-semibold uppercase tracking-wide px-1.5 py-0.5 rounded",
                      active ? "bg-success/15 text-success" : "bg-muted-foreground/15 text-muted-foreground"
                    )}>
                      {active ? "Active" : "Not Activated"}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </SectionCard>

        <SectionCard title="Platform Modules" description="Configure enterprise systems and integrations">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {sections.map((item) => (
              <Link
                key={item.key}
                to={item.path}
                className="group flex items-center gap-3 p-3 rounded-lg border border-border hover:border-primary/30 hover:bg-primary/5 transition-colors"
              >
                <div className="grid place-items-center h-9 w-9 rounded-lg bg-primary/10 text-primary ring-1 ring-primary/15 group-hover:scale-105 transition-transform">
                  <EnterpriseIcon name={item.icon} className="w-4 h-4" />
                </div>
                <p className="text-xs font-medium text-foreground">{item.label}</p>
                <ChevronRight className="w-3.5 h-3.5 text-muted-foreground ml-auto group-hover:text-primary transition-colors" />
              </Link>
            ))}
          </div>
        </SectionCard>

        <SectionCard title="Supported Regions" description="Multi-region deployment readiness">
          <div className="flex flex-wrap gap-2">
            {SUPPORTED_REGIONS.map((r) => (
              <div key={r.key} className="flex items-center gap-2 px-3 py-1.5 rounded-lg border border-border bg-card">
                <span className="text-base">{r.flag}</span>
                <div>
                  <p className="text-xs font-medium text-foreground">{r.name}</p>
                  <p className="text-[10px] text-muted-foreground">{r.timezone} · {r.currency}</p>
                </div>
              </div>
            ))}
          </div>
        </SectionCard>
      </div>
    </div>
  );
}