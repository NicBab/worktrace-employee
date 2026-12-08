import React from "react";
import { cn } from "@/lib/utils";
import AINav from "./AINav";

export function AIKpiCard({ label, value, unit, icon, trend, trendDirection, className, accent = "violet" }) {
  const accentColors = {
    violet: "bg-violet-500/10 text-violet-400 ring-violet-500/15",
    blue: "bg-blue-500/10 text-blue-400 ring-blue-500/15",
    green: "bg-green-500/10 text-green-400 ring-green-500/15",
    amber: "bg-amber-500/10 text-amber-400 ring-amber-500/15",
    red: "bg-red-500/10 text-red-400 ring-red-500/15",
    cyan: "bg-cyan-500/10 text-cyan-400 ring-cyan-500/15",
  };

  return (
    <div className={cn("wt-surface p-4 flex flex-col gap-2", className)}>
      <div className="flex items-center justify-between">
        <span className="text-xs text-muted-foreground">{label}</span>
        {icon && (
          <div className={cn("grid place-items-center h-7 w-7 rounded-lg ring-1", accentColors[accent])}>
            {icon}
          </div>
        )}
      </div>
      <div className="text-2xl font-semibold text-foreground tabular-nums">
        {value}
        {unit && <span className="text-sm text-muted-foreground ml-1">{unit}</span>}
      </div>
      {trend !== undefined && (
        <div className={cn("text-xs flex items-center gap-1", trendDirection === "up" ? "text-green-500" : trendDirection === "down" ? "text-red-500" : "text-muted-foreground")}>
          {trendDirection === "up" ? "↑" : trendDirection === "down" ? "↓" : "→"} {trend}
        </div>
      )}
    </div>
  );
}

export function AIStatusBadge({ status }) {
  const colors = {
    active: "bg-green-500/10 text-green-500 border-green-500/20",
    pending: "bg-amber-500/10 text-amber-500 border-amber-500/20",
    pending_review: "bg-amber-500/10 text-amber-500 border-amber-500/20",
    approved: "bg-green-500/10 text-green-500 border-green-500/20",
    rejected: "bg-red-500/10 text-red-500 border-red-500/20",
    applied: "bg-blue-500/10 text-blue-500 border-blue-500/20",
    expired: "bg-muted text-muted-foreground border-border",
    dismissed: "bg-muted text-muted-foreground border-border",
    accepted: "bg-green-500/10 text-green-500 border-green-500/20",
    viewed: "bg-blue-500/10 text-blue-500 border-blue-500/20",
    draft: "bg-muted/50 text-muted-foreground border-border",
    error: "bg-red-500/10 text-red-500 border-red-500/20",
    completed: "bg-green-500/10 text-green-500 border-green-500/20",
    running: "bg-blue-500/10 text-blue-500 border-blue-500/20",
    queued: "bg-muted/50 text-muted-foreground border-border",
    failed: "bg-red-500/10 text-red-500 border-red-500/20",
    cancelled: "bg-muted text-muted-foreground border-border",
    published: "bg-green-500/10 text-green-500 border-green-500/20",
    archived: "bg-muted text-muted-foreground border-border",
    warning: "bg-amber-500/10 text-amber-500 border-amber-500/20",
    exceeded: "bg-red-500/10 text-red-500 border-red-500/20",
    paused: "bg-muted text-muted-foreground border-border",
    disabled: "bg-muted text-muted-foreground border-border",
    untested: "bg-muted/50 text-muted-foreground border-border",
    success: "bg-green-500/10 text-green-500 border-green-500/20",
    not_required: "bg-muted/50 text-muted-foreground border-border",
  };

  return (
    <span className={cn("inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-medium border", colors[status] || colors.draft)}>
      {status?.replace(/_/g, " ")}
    </span>
  );
}

export function ConfidenceBar({ score }) {
  const pct = Math.min(100, Math.max(0, (score || 0) * 100));
  const color = pct >= 75 ? "bg-green-500" : pct >= 50 ? "bg-amber-500" : "bg-red-500";
  return (
    <div className="flex items-center gap-2">
      <div className="flex-1 h-1.5 rounded-full bg-muted overflow-hidden">
        <div className={cn("h-full rounded-full", color)} style={{ width: `${pct}%` }} />
      </div>
      <span className="text-xs text-muted-foreground tabular-nums">{pct.toFixed(0)}%</span>
    </div>
  );
}

export function AILayout({ children }) {
  return (
    <div className="flex h-full">
      <AINav />
      <div className="flex-1 overflow-y-auto">
        <div className="container mx-auto max-w-7xl px-6 py-6">
          {children}
        </div>
      </div>
    </div>
  );
}