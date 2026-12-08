import React, { useState } from "react";
import { cn } from "@/lib/utils";

// Universal detail-page tab container. Compose any set of tabs with content.
// Standard tabs across the platform: Activity, Attachments, History, Audit,
// Relationships, Comments, Timeline — pages build their own tab arrays using this primitive.
export default function DetailTabs({ tabs, defaultTab, onChange, className }) {
  const [active, setActive] = useState(defaultTab || tabs[0]?.key);
  const activeTab = tabs.find((t) => t.key === active);

  const handleTabChange = (key) => {
    setActive(key);
    onChange?.(key);
  };

  return (
    <div className={cn("flex flex-col h-full", className)}>
      <div className="flex items-center gap-1 border-b border-border overflow-x-auto">
        {tabs.map((tab) => (
          <button
            key={tab.key}
            onClick={() => handleTabChange(tab.key)}
            disabled={tab.disabled}
            className={cn(
              "inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium border-b-2 transition-colors whitespace-nowrap",
              active === tab.key
                ? "border-primary text-primary"
                : "border-transparent text-muted-foreground hover:text-foreground",
              tab.disabled && "opacity-50 pointer-events-none"
            )}
          >
            {tab.icon && <tab.icon className="w-3.5 h-3.5" />}
            {tab.label}
            {tab.count != null && tab.count > 0 && (
              <span className="ml-0.5 rounded-full bg-muted px-1.5 py-0.5 text-[9px] font-semibold text-muted-foreground">
                {tab.count}
              </span>
            )}
          </button>
        ))}
      </div>
      <div className="flex-1 pt-4">{activeTab?.content}</div>
    </div>
  );
}