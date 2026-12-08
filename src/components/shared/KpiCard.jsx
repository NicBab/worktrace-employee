import React from "react";
import { cn } from "@/lib/utils";
import { ArrowUpRight, ArrowDownRight } from "lucide-react";
import Sparkline from "./Sparkline";
import { formatCurrency, formatNumber } from "@/lib/format";

export default function KpiCard({ label, value, format, trend, comparison, sparkline = [], icon: Icon }) {
  const hasTrend = typeof trend === "number" && !isNaN(trend);
  const positive = hasTrend && trend >= 0;
  const display =
    format === "currency" ? formatCurrency(value, "USD", true) :
    format === "percent" ? `${value}%` :
    formatNumber(value, value > 9999);

  return (
    <div className="wt-surface p-5 hover:border-border/80 transition-colors">
      <div className="flex items-start justify-between">
        <div className="space-y-1">
          <p className="text-xs font-medium text-muted-foreground">{label}</p>
          <p className="text-2xl font-semibold tracking-tight tabular-nums">{display}</p>
        </div>
        {Icon && (
          <div className="grid place-items-center h-9 w-9 rounded-lg bg-primary/10 text-primary ring-1 ring-primary/15">
            <Icon className="w-4 h-4" />
          </div>
        )}
      </div>
      <div className="mt-4 flex items-end justify-between gap-3">
        <div className="flex items-center gap-1.5">
          {hasTrend ? (
            <span className={cn("inline-flex items-center gap-0.5 text-xs font-medium", positive ? "text-emerald-400" : "text-rose-400")}>
              {positive ? <ArrowUpRight className="w-3.5 h-3.5" /> : <ArrowDownRight className="w-3.5 h-3.5" />}
              {Math.abs(trend)}%
            </span>
          ) : (
            <span className="text-xs text-muted-foreground/40">—</span>
          )}
          {comparison && <span className="text-xs text-muted-foreground">{comparison}</span>}
        </div>
        {sparkline.length > 0 && <Sparkline data={sparkline} className="w-20 h-6" />}
      </div>
    </div>
  );
}