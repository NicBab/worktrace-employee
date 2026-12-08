import React from "react";
import { cn } from "@/lib/utils";
import { TrendingUp, TrendingDown, Minus } from "lucide-react";
import { formatCurrency, formatNumber, formatPercent } from "@/lib/format";

const iconMap = {
  FolderKanban: () => null, CheckCircle: () => null, TrendingUp: () => null, DollarSign: () => null,
  Receipt: () => null, Banknote: () => null, Percent: () => null, ShieldCheck: () => null,
  ClipboardList: () => null, AlertTriangle: () => null, Building2: () => null, Calendar: () => null,
  CalendarX: () => null, Clock: () => null, Package: () => null, Target: () => null, Timer: () => null,
  RotateCcw: () => null, AlertOctagon: () => null, Play: () => null, XCircle: () => null,
  Truck: () => null, Gauge: () => null, UserPlus: () => null, AlertCircle: () => null,
  Hourglass: () => null, Users: () => null, Eye: () => null, Flame: () => null, ScanText: () => null,
  FileCheck: () => null, Scale: () => null, MapPin: () => null, FileText: () => null,
  ShoppingCart: () => null, Wrench: () => null,
};

const severityColors = {
  ok: "border-border",
  warning: "border-amber-500/30 bg-amber-500/5",
  critical: "border-red-500/30 bg-red-500/5",
  emergency: "border-red-500/40 bg-red-500/10",
};

function formatValue(value, format) {
  if (format === "currency") return formatCurrency(value);
  if (format === "percent") return formatPercent(value);
  return formatNumber(value);
}

export default function AnalyticsKpiCard({ kpi }) {
  const Icon = kpi.icon ? iconMap[kpi.icon] || (() => null) : null;
  const severity = kpi.severity || "ok";

  return (
    <div className={cn("wt-surface p-4 border-l-2", severityColors[severity])}>
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="text-xs text-muted-foreground truncate">{kpi.label}</p>
          <p className="text-2xl font-semibold mt-1 tabular-nums">{formatValue(kpi.value, kpi.format)}</p>
        </div>
        {Icon && (
          <div className={cn("grid place-items-center h-8 w-8 rounded-lg shrink-0",
            severity === "ok" ? "bg-primary/10 text-primary" : severity === "warning" ? "bg-amber-500/10 text-amber-400" : "bg-red-500/10 text-red-400")}>
            <Icon />
          </div>
        )}
      </div>
      {kpi.comparison && (
        <div className="flex items-center gap-1 mt-2 text-xs text-muted-foreground">
          <TrendingUp className="w-3 h-3" />
          vs {kpi.comparison.period.replace(/_/g, " ")}
        </div>
      )}
    </div>
  );
}