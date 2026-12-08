import React from "react";
import { NavLink } from "react-router-dom";
import { cn } from "@/lib/utils";
import { EnterpriseIcon } from "@/components/enterprise/EnterpriseIcons";
import { ENTERPRISE_NAV } from "@/lib/enterprise/enterpriseConfig";

export default function EnterpriseNav() {
  return (
    <nav className="w-56 shrink-0 border-r border-border bg-sidebar/50 overflow-y-auto">
      <div className="p-3">
        <div className="px-2 mb-2 flex items-center gap-2">
          <div className="grid place-items-center h-7 w-7 rounded-lg bg-primary/10 text-primary ring-1 ring-primary/15">
            <EnterpriseIcon name="Building2" className="w-3.5 h-3.5" />
          </div>
          <div>
            <p className="text-xs font-semibold text-foreground">Enterprise</p>
            <p className="text-[10px] text-muted-foreground">Platform Admin</p>
          </div>
        </div>
        <div className="space-y-0.5">
          {ENTERPRISE_NAV.map((item) => (
            <NavLink
              key={item.key}
              to={item.path}
              end={item.key === "overview"}
              className={({ isActive }) =>
                cn(
                  "flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors",
                  isActive
                    ? "bg-primary/10 text-primary"
                    : "text-muted-foreground hover:text-foreground hover:bg-accent"
                )
              }
            >
              <EnterpriseIcon name={item.icon} className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">{item.label}</span>
            </NavLink>
          ))}
        </div>
      </div>
    </nav>
  );
}