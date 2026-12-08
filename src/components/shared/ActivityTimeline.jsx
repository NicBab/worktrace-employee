import React from "react";
import { cn } from "@/lib/utils";
import { relativeTime } from "@/lib/format";
import { FileText, ShieldCheck, Radio, Settings, Receipt, UserPlus, Activity } from "lucide-react";

const ICONS = { FileText, ShieldCheck, Radio, Settings, Receipt, UserPlus };

// Reusable activity timeline. items: { id, icon (lucide name), text, time }
export default function ActivityTimeline({ items = [], className, compact }) {
  return (
    <ol className={cn("space-y-0", className)}>
      {items.map((item, i) => {
        const Icon = ICONS[item.icon] || Activity;
        return (
          <li key={item.id} className="relative flex gap-3 pb-4 last:pb-0">
            {i < items.length - 1 && (
              <span className="absolute left-[15px] top-8 bottom-0 w-px bg-border" aria-hidden="true" />
            )}
            <div className="relative z-10 grid place-items-center h-8 w-8 shrink-0 rounded-lg bg-muted/40 text-muted-foreground ring-1 ring-border">
              <Icon className="w-3.5 h-3.5" />
            </div>
            <div className={cn("min-w-0 pt-1", compact && "pt-0.5")}>
              <p className="text-sm text-foreground leading-snug">{item.text}</p>
              <p className="text-xs text-muted-foreground mt-0.5">{relativeTime(item.time)}</p>
            </div>
          </li>
        );
      })}
    </ol>
  );
}