import React from "react";
import { cn } from "@/lib/utils";
import { History } from "lucide-react";
import { relativeTime } from "@/lib/format";
import EmptyState from "@/components/shared/EmptyState";

// Universal timeline component for any record's lifecycle events.
// events: [{ id, label, description, timestamp, icon, status }]
export default function Timeline({ events, className }) {
  if (!events?.length) {
    return (
      <EmptyState
        icon={History}
        title="No activity yet"
        description="Events will appear here as they happen."
        className={className}
      />
    );
  }

  return (
    <ol className={cn("relative", className)}>
      {events.map((event, i) => {
        const isLast = i === events.length - 1;
        return (
          <li key={event.id || i} className="relative flex gap-3 pb-5 last:pb-0">
            {!isLast && (
              <span className="absolute left-[15px] top-8 bottom-0 w-px bg-border" aria-hidden="true" />
            )}
            <div
              className={cn(
                "relative z-10 grid place-items-center h-8 w-8 rounded-full ring-1 ring-border shrink-0",
                event.status === "completed" ? "bg-primary/10 text-primary" : "bg-muted text-muted-foreground"
              )}
            >
              {event.icon ? <event.icon className="w-3.5 h-3.5" /> : <span className="h-2 w-2 rounded-full bg-current" />}
            </div>
            <div className="flex-1 min-w-0 pt-1">
              <div className="flex items-baseline justify-between gap-2">
                <span className="text-sm font-medium text-foreground truncate">{event.label}</span>
                {event.timestamp && (
                  <span className="text-[10px] text-muted-foreground shrink-0">{relativeTime(event.timestamp)}</span>
                )}
              </div>
              {event.description && <p className="text-xs text-muted-foreground mt-0.5">{event.description}</p>}
            </div>
          </li>
        );
      })}
    </ol>
  );
}