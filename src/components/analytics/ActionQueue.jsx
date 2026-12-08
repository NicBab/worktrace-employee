import React from "react";
import { cn } from "@/lib/utils";
import { AlertTriangle, AlertOctagon, Package, Clock, ShieldAlert } from "lucide-react";
import { formatCurrency, formatRelativeTime } from "@/lib/format";
import { Link } from "react-router-dom";

const severityConfig = {
  emergency: { color: "text-red-400 bg-red-500/10 border-red-500/30", icon: AlertOctagon, label: "Emergency" },
  critical: { color: "text-red-400 bg-red-500/10 border-red-500/30", icon: AlertTriangle, label: "Critical" },
  warning: { color: "text-amber-400 bg-amber-500/10 border-amber-500/30", icon: AlertTriangle, label: "Warning" },
  info: { color: "text-blue-400 bg-blue-500/10 border-blue-500/30", icon: Clock, label: "Info" },
};

export default function ActionQueue({ actions = [], maxItems = 20, onNavigate }) {
  const sorted = actions.slice(0, maxItems);

  if (sorted.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center text-center py-10">
        <div className="grid place-items-center h-10 w-10 rounded-lg bg-green-500/10 text-green-400 mb-3">
          <ShieldAlert className="w-5 h-5" />
        </div>
        <p className="text-sm font-medium">No actions required</p>
        <p className="text-xs text-muted-foreground mt-0.5">All clear — no management actions pending.</p>
      </div>
    );
  }

  return (
    <div className="divide-y divide-border">
      {sorted.map((action, i) => {
        const cfg = severityConfig[action.severity] || severityConfig.info;
        const Icon = cfg.icon;
        return (
          <Link
            key={`${action.sourceType}-${action.sourceId}-${i}`}
            to={action.destinationRoute || "#"}
            onClick={onNavigate}
            className="flex items-center gap-3 p-3 hover:bg-muted/30 transition-colors group"
          >
            <div className={cn("grid place-items-center h-7 w-7 rounded-lg shrink-0 border", cfg.color)}>
              <Icon className="w-3.5 h-3.5" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium truncate">{action.title}</p>
              <p className="text-xs text-muted-foreground truncate">{action.reason}</p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              {action.ageHours > 0 && (
                <span className={cn("text-xs px-1.5 py-0.5 rounded", action.ageHours > 72 ? "text-red-400 bg-red-500/10" : "text-muted-foreground bg-muted")}>
                  {action.ageHours > 24 ? `${Math.floor(action.ageHours / 24)}d` : `${action.ageHours}h`}
                </span>
              )}
              <span className={cn("text-xs px-2 py-0.5 rounded-full border", cfg.color)}>{cfg.label}</span>
            </div>
          </Link>
        );
      })}
    </div>
  );
}