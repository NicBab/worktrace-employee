import React from "react";
import { cn } from "@/lib/utils";

export default function FinanceKpiCard({ label, value, sublabel, icon: Icon, tone = "default", className }) {
  const tones = {
    default: "text-foreground",
    emerald: "text-emerald-500",
    rose: "text-rose-500",
    amber: "text-amber-500",
    blue: "text-blue-500",
    violet: "text-violet-500",
  };
  return (
    <div className={cn("wt-surface p-4 flex items-start gap-3", className)}>
      {Icon && (
        <div className="grid place-items-center h-9 w-9 rounded-lg bg-muted/40 text-muted-foreground shrink-0">
          <Icon className="w-4 h-4" />
        </div>
      )}
      <div className="min-w-0">
        <p className="text-xs text-muted-foreground truncate">{label}</p>
        <p className={cn("text-lg font-semibold mt-0.5", tones[tone])}>{value}</p>
        {sublabel && <p className="text-xs text-muted-foreground mt-0.5 truncate">{sublabel}</p>}
      </div>
    </div>
  );
}