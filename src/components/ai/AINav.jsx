import React from "react";
import { Link, useLocation } from "@/lib/navigation";
import { cn } from "@/lib/utils";
import { AI_NAV_ITEMS } from "@/lib/ai/aiConfig";
import AIIcon from "./AIIcon";

export default function AINav() {
  const location = useLocation();

  return (
    <nav className="w-52 shrink-0 border-r border-border bg-muted/20 overflow-y-auto">
      <div className="px-3 py-2.5 border-b border-border">
        <div className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">AI Platform</div>
        <div className="text-xs text-foreground/80 mt-0.5">Intelligence Layer</div>
      </div>
      <div className="py-2">
        {AI_NAV_ITEMS.map((item) => {
          const isActive = location.pathname === item.path ||
            (item.path === "/admin/ai" && location.pathname === "/admin/ai");
          return (
            <Link
              key={item.path}
              to={item.path}
              className={cn(
                "flex items-center gap-2 px-3 py-1.5 text-xs transition-colors",
                isActive
                  ? "bg-violet-500/10 text-violet-400 border-l-2 border-violet-500"
                  : "text-muted-foreground hover:text-foreground hover:bg-accent border-l-2 border-transparent"
              )}
            >
              <AIIcon name={item.icon} className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}