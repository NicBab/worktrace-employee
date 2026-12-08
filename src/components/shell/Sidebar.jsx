import React from "react";
import { Link, useLocation } from "@/lib/navigation";
import { cn } from "@/lib/utils";
import NavIcons from "./navIcons";
import { NAV_SECTIONS, flattenNav } from "@/lib/navigation";
import { isNavigationItemActive } from "@/lib/navActive";
import { useOrg } from "@/lib/org/OrgContext";
import Logo from "@/components/brand/Logo";
import { Lock, ChevronLeft, ChevronRight } from "lucide-react";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import WorkspacePanel from "@/components/workspace/WorkspacePanel";

export default function Sidebar({ collapsed, onToggleCollapse, mobile, onNavigate }) {
  const location = useLocation();
  const { isModuleEntitled, canUseFeature } = useOrg();

  const allItems = flattenNav();
  const renderItem = (item) => {
    const active = isNavigationItemActive(location.pathname, item, allItems);
    const locked = false;

    const content = (
      <Link
        to={item.to}
        onClick={onNavigate}
        className={cn(
          "group flex items-center gap-2.5 rounded-lg px-2.5 h-9 text-sm font-medium transition-colors",
          collapsed && "justify-center px-0",
          active
            ? "bg-primary/10 text-primary"
            : "text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
        )}
        title={collapsed ? item.label : undefined}
      >
        {(() => {
          const Icon = NavIcons[item.icon] || NavIcons.Circle;
          return <Icon className={cn("w-4 h-4 shrink-0", active && "text-primary")} />;
        })()}
        {!collapsed && <span className="truncate flex-1">{item.label}</span>}
        {!collapsed && locked && <Lock className="w-3 h-3 text-muted-foreground/60" />}
      </Link>
    );

    if (collapsed) {
      return (
        <TooltipProvider key={item.to} delayDuration={0}>
          <Tooltip>
            <TooltipTrigger asChild>{content}</TooltipTrigger>
            <TooltipContent side="right" className="flex items-center gap-1.5">
              {item.label}
              {locked && <Lock className="w-3 h-3" />}
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>
      );
    }
    return <React.Fragment key={item.to}>{content}</React.Fragment>;
  };

  return (
    <aside
      className={cn(
        "flex h-full flex-col bg-sidebar border-r border-sidebar-border",
        collapsed ? "w-[60px]" : "w-60"
      )}
    >
      <div className={cn("flex h-14 items-center border-b border-sidebar-border px-3", collapsed && "justify-center px-0")}>
        {collapsed ? <Logo showText={false} /> : <Logo />}
      </div>

      <nav className="flex-1 overflow-y-auto px-2 py-3 space-y-5" aria-label="Primary">
        {NAV_SECTIONS.map((section) => (
          <div key={section.label} className="space-y-0.5">
            {!collapsed && (
              <p className="px-2.5 pb-1 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground/70">
                {section.label}
              </p>
            )}
            {collapsed && section.label === "Portal" && <div className="my-1 border-t border-sidebar-border" />}
            {section.items.map(renderItem)}
          </div>
        ))}
      </nav>

      {!mobile && !collapsed && (
        <div className="border-t border-sidebar-border max-h-72 overflow-hidden flex flex-col">
          <WorkspacePanel />
        </div>
      )}

      {!mobile && (
        <div className="border-t border-sidebar-border p-2">
          <button
            onClick={onToggleCollapse}
            className="flex w-full items-center gap-2.5 rounded-lg px-2.5 h-9 text-sm text-muted-foreground hover:bg-sidebar-accent hover:text-foreground transition-colors"
          >
            {collapsed ? <ChevronRight className="w-4 h-4 mx-auto" /> : (
              <>
                <ChevronLeft className="w-4 h-4" />
                <span>Collapse</span>
              </>
            )}
          </button>
        </div>
      )}
    </aside>
  );
}