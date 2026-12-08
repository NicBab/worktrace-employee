import React from "react";
import { cn } from "@/lib/utils";

const ACCENT_COLORS = {
  default: "bg-primary/10 text-primary ring-primary/15",
  warning: "bg-warning/10 text-warning ring-warning/15",
  danger: "bg-destructive/10 text-destructive ring-destructive/15",
  success: "bg-success/10 text-success ring-success/15",
};

export default function ResourceKpi({ icon: Icon, label, value, accent = "default", sublabel }) {
  const colorCls = ACCENT_COLORS[accent] || ACCENT_COLORS.default;
  return (
    <div className="wt-surface p-4">
      <div className="flex items-center gap-3">
        <div className={cn("grid place-items-center h-9 w-9 rounded-lg ring-1 shrink-0", colorCls)}>
          {Icon && <Icon className="w-4 h-4" />}
        </div>
        <div className="min-w-0">
          <p className="text-xs font-medium text-muted-foreground truncate">{label}</p>
          <p className="text-xl font-semibold tracking-tight tabular-nums leading-tight">{value}</p>
          {sublabel && <p className="text-xs text-muted-foreground truncate">{sublabel}</p>}
        </div>
      </div>
    </div>
  );
}