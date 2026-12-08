import React from "react";
import { cn } from "@/lib/utils";

const MAP = {
  pending: { label: "Pending", cls: "bg-muted/60 text-muted-foreground border-border" },
  scheduled: { label: "Scheduled", cls: "bg-sky-500/10 text-sky-400 border-sky-500/20" },
  dispatched: { label: "Dispatched", cls: "bg-indigo-500/10 text-indigo-400 border-indigo-500/20" },
  in_progress: { label: "In Progress", cls: "bg-blue-500/10 text-blue-400 border-blue-500/20" },
  waiting: { label: "Waiting", cls: "bg-amber-500/10 text-amber-400 border-amber-500/20" },
  completed: { label: "Completed", cls: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20" },
  active: { label: "Active", cls: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20" },
  invited: { label: "Invited", cls: "bg-amber-500/10 text-amber-400 border-amber-500/20" },
  suspended: { label: "Suspended", cls: "bg-rose-500/10 text-rose-400 border-rose-500/20" },
  trialing: { label: "Trial", cls: "bg-violet-500/10 text-violet-400 border-violet-500/20" },
  canceled: { label: "Canceled", cls: "bg-rose-500/10 text-rose-400 border-rose-500/20" },
};

export default function StatusBadge({ status, label, className }) {
  const def = MAP[status] || { label: label || status, cls: "bg-muted/60 text-muted-foreground border-border" };
  return (
    <span className={cn("inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 text-xs font-medium", def.cls, className)}>
      <span className="w-1.5 h-1.5 rounded-full bg-current opacity-80" />
      {def.label}
    </span>
  );
}