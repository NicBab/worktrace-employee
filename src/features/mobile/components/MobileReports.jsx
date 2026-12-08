"use client";
import React from "react";
import { useNavigate } from "@/lib/navigation";
import { FileText, ShieldCheck, AlertTriangle, ChevronRight } from "lucide-react";

const REPORT_TYPES = [
  { key: "dlr", label: "Daily Labor Report", icon: FileText, path: "/employee/reports?new=dlr", desc: "Record labor, materials, equipment" },
  { key: "jsa", label: "Job Safety Analysis", icon: ShieldCheck, path: "/employee/reports?new=jsa", desc: "Hazards, controls, PPE, crew review" },
  { key: "safety_event", label: "Safety Event", icon: AlertTriangle, path: "/employee/reports?new=jsa", desc: "Report incident or near-miss" },
];

export default function MobileReports() {
  const navigate = useNavigate();

  return (
    <div className="px-4 py-3 space-y-4">
      <div>
        <h2 className="text-sm font-semibold mb-1">Field Reports</h2>
        <p className="text-xs text-muted-foreground">Create and review field reports.</p>
      </div>

      <div className="space-y-2">
        {REPORT_TYPES.map((r) => {
          const Icon = r.icon;
          return (
            <button
              key={r.key}
              onClick={() => navigate(r.path)}
              className="w-full flex items-center gap-3 rounded-lg border border-border bg-card p-4 text-left active:bg-accent transition-colors min-h-[64px]"
            >
              <div className="grid place-items-center w-10 h-10 rounded-lg bg-primary/10 text-primary shrink-0">
                <Icon className="w-5 h-5" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium">{r.label}</p>
                <p className="text-xs text-muted-foreground">{r.desc}</p>
              </div>
              <ChevronRight className="w-4 h-4 text-muted-foreground shrink-0" />
            </button>
          );
        })}
      </div>
    </div>
  );
}