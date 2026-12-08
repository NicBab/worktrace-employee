import React from "react";
import { cn } from "@/lib/utils";

const MAP = {
  low: "bg-slate-500/10 text-slate-300 border-slate-500/20",
  medium: "bg-sky-500/10 text-sky-400 border-sky-500/20",
  high: "bg-orange-500/10 text-orange-400 border-orange-500/20",
  emergency: "bg-rose-500/15 text-rose-400 border-rose-500/30",
};

export default function PriorityBadge({ priority, className }) {
  const cls = MAP[priority] || MAP.medium;
  return (
    <span className={cn("inline-flex items-center rounded-md border px-2 py-0.5 text-xs font-medium capitalize", cls, className)}>
      {priority}
    </span>
  );
}