import React, { useState } from "react";
import { useNavigate, useLocation } from "@/lib/navigation";
import {
  BarChart3, Activity, FolderKanban, Users, ShieldCheck, Package, Wrench,
  DollarSign, Building2, FileCheck, FileText, Target, Settings, Zap,
} from "lucide-react";
import { cn } from "@/lib/utils";
import PageHeader from "@/components/shared/PageHeader";

const NAV_ITEMS = [
  { key: "executive", label: "Executive", icon: BarChart3, path: "/analytics/executive" },
  { key: "operations", label: "Operations", icon: Activity, path: "/analytics/operations" },
  { key: "projects", label: "Projects", icon: FolderKanban, path: "/analytics/projects" },
  { key: "workforce", label: "Workforce", icon: Users, path: "/analytics/workforce" },
  { key: "safety", label: "Safety", icon: ShieldCheck, path: "/analytics/safety" },
  { key: "inventory", label: "Inventory", icon: Package, path: "/analytics/inventory" },
  { key: "assets-fleet", label: "Assets & Fleet", icon: Wrench, path: "/analytics/assets-fleet" },
  { key: "financial", label: "Financial", icon: DollarSign, path: "/analytics/financial" },
  { key: "customers", label: "Customers", icon: Building2, path: "/analytics/customers" },
  { key: "compliance", label: "Compliance", icon: FileCheck, path: "/analytics/compliance" },
  { key: "reports", label: "Reports", icon: FileText, path: "/analytics/reports" },
  { key: "goals", label: "Goals", icon: Target, path: "/analytics/goals" },
  { key: "admin", label: "Administration", icon: Settings, path: "/analytics/admin" },
];

export default function AnalyticsWorkspace({ children, title, description, actions }) {
  const navigate = useNavigate();
  const location = useLocation();

  const activeKey = NAV_ITEMS.find((item) => location.pathname.startsWith(item.path))?.key || "executive";

  return (
    <div className="space-y-4">
      <PageHeader
        title={title || "Analytics"}
        description={description || "Business intelligence, reporting, and operational forecasting"}
        icon={BarChart3}
        actions={actions}
      />

      <div className="flex flex-col lg:flex-row gap-4">
        {/* Sub-navigation */}
        <nav className="lg:w-52 shrink-0">
          <div className="wt-surface p-1.5 flex lg:flex-col gap-0.5 overflow-x-auto lg:overflow-visible">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activeKey === item.key;
              return (
                <button
                  key={item.key}
                  onClick={() => navigate(item.path)}
                  className={cn(
                    "flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition-colors whitespace-nowrap lg:w-full",
                    isActive ? "bg-primary/10 text-primary font-medium" : "text-muted-foreground hover:bg-muted/40 hover:text-foreground"
                  )}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  {item.label}
                </button>
              );
            })}
          </div>
        </nav>

        {/* Dashboard content */}
        <div className="flex-1 min-w-0 space-y-4">
          {children}
        </div>
      </div>
    </div>
  );
}