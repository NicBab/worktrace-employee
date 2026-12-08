import React from "react";
import { cn } from "@/lib/utils";

const COLORS = {
  Owner: "bg-indigo-500/10 text-indigo-400 border-indigo-500/20",
  Administrator: "bg-blue-500/10 text-blue-400 border-blue-500/20",
  Dispatcher: "bg-sky-500/10 text-sky-400 border-sky-500/20",
  "Project Manager": "bg-violet-500/10 text-violet-400 border-violet-500/20",
  "Field Supervisor": "bg-amber-500/10 text-amber-400 border-amber-500/20",
  Foreman: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
  Technician: "bg-teal-500/10 text-teal-400 border-teal-500/20",
  Warehouse: "bg-purple-500/10 text-purple-400 border-purple-500/20",
  Accounting: "bg-pink-500/10 text-pink-400 border-pink-500/20",
  "Customer Portal User": "bg-slate-500/10 text-slate-300 border-slate-500/20",
  "Read-Only Auditor": "bg-stone-500/10 text-stone-300 border-stone-500/20",
};

export default function RoleBadge({ role, className }) {
  const cls = COLORS[role] || "bg-muted text-muted-foreground border-border";
  return (
    <span className={cn("inline-flex items-center rounded-md border px-2 py-0.5 text-xs font-medium", cls, className)}>
      {role}
    </span>
  );
}