import React from "react";
import { cn } from "@/lib/utils";

// Flexible badge for operational statuses (Work Orders, Customers, Projects, Assignments).
// Uses color keys from the centralized config modules rather than a fixed status map.
const COLOR_MAP = {
  muted: "bg-muted/60 text-muted-foreground border-border",
  slate: "bg-slate-500/10 text-slate-300 border-slate-500/20",
  sky: "bg-sky-500/10 text-sky-400 border-sky-500/20",
  indigo: "bg-indigo-500/10 text-indigo-400 border-indigo-500/20",
  violet: "bg-violet-500/10 text-violet-400 border-violet-500/20",
  blue: "bg-blue-500/10 text-blue-400 border-blue-500/20",
  amber: "bg-amber-500/10 text-amber-400 border-amber-500/20",
  emerald: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
  rose: "bg-rose-500/10 text-rose-400 border-rose-500/20",
  orange: "bg-orange-500/10 text-orange-400 border-orange-500/20",
};

// Accepts either colorKey (ops/finance badges) or color (field badges).
export default function OpBadge({ colorKey, color, label, dot = true, className }) {
  const key = color || colorKey || "muted";
  const cls = COLOR_MAP[key] || COLOR_MAP.muted;
  return (
    <span className={cn("inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 text-xs font-medium", cls, className)}>
      {dot && <span className="w-1.5 h-1.5 rounded-full bg-current opacity-80" />}
      {label}
    </span>
  );
}