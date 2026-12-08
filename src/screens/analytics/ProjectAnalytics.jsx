import React, { useState } from "react";
import { Link } from "react-router-dom";
import AnalyticsWorkspace from "@/components/analytics/AnalyticsWorkspace";
import AnalyticsKpiCard from "@/components/analytics/AnalyticsKpiCard";
import AnalyticsToolbar from "@/components/analytics/AnalyticsToolbar";
import { ChartCard, SimplePieChart } from "@/components/analytics/AnalyticsCharts";
import { TableSkeleton, ErrorState } from "@/components/shared/States";
import SectionCard from "@/components/shared/SectionCard";
import EmptyState from "@/components/shared/EmptyState";
import { useProjectAnalytics } from "@/lib/hooks/useAnalytics";
import { formatCurrency } from "@/lib/format";
import { cn } from "@/lib/utils";

const healthConfig = {
  on_track: { label: "On Track", color: "text-green-400 bg-green-500/10" },
  at_risk: { label: "At Risk", color: "text-amber-400 bg-amber-500/10" },
  off_track: { label: "Off Track", color: "text-red-400 bg-red-500/10" },
  on_hold: { label: "On Hold", color: "text-blue-400 bg-blue-500/10" },
  complete: { label: "Complete", color: "text-muted-foreground bg-muted" },
};

export default function ProjectAnalytics() {
  const [range, setRange] = useState("this_month");
  const { data, isLoading, isError, refetch } = useProjectAnalytics(range);

  return (
    <AnalyticsWorkspace title="Project Performance Analytics" description="Profitability, schedule variance, and health indicators">
      <AnalyticsToolbar range={range} onRangeChange={setRange} dataThrough={data?.dataThrough} />
      {isLoading ? <TableSkeleton rows={3} cols={4} /> : isError ? <ErrorState onRetry={refetch} /> : data && (
        <>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-3">
            {data.kpis.map((kpi) => <AnalyticsKpiCard key={kpi.key} kpi={kpi} />)}
          </div>

          <ChartCard title="Project Health Distribution"><SimplePieChart data={data.charts.healthDist} /></ChartCard>

          <SectionCard title="All Projects" description={`${data.projects.length} projects`} noBodyPadding>
            {data.projects.length === 0 ? <EmptyState title="No projects" /> : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead><tr className="border-b border-border text-xs text-muted-foreground">
                    <th className="text-left px-4 py-2 font-medium">Project</th>
                    <th className="text-left px-4 py-2 font-medium">Customer</th>
                    <th className="text-right px-4 py-2 font-medium">Contract</th>
                    <th className="text-right px-4 py-2 font-medium">Cost</th>
                    <th className="text-right px-4 py-2 font-medium">Billed</th>
                    <th className="text-right px-4 py-2 font-medium">Margin</th>
                    <th className="text-right px-4 py-2 font-medium">Cost Var</th>
                    <th className="text-center px-4 py-2 font-medium">Health</th>
                  </tr></thead>
                  <tbody>
                    {data.projects.map((p) => {
                      const hcfg = healthConfig[p.health] || healthConfig.on_track;
                      return (
                        <tr key={p.id} className="border-b border-border/50 hover:bg-muted/30 cursor-pointer" onClick={() => window.location.href = p.route}>
                          <td className="px-4 py-2.5"><p className="font-medium">{p.name}</p><p className="text-xs text-muted-foreground font-mono">{p.projectNumber}</p></td>
                          <td className="px-4 py-2.5 text-muted-foreground truncate max-w-[120px]">{p.customerName || "—"}</td>
                          <td className="px-4 py-2.5 text-right tabular-nums">{formatCurrency(p.contractValue)}</td>
                          <td className="px-4 py-2.5 text-right tabular-nums">{formatCurrency(p.actualCost)}</td>
                          <td className="px-4 py-2.5 text-right tabular-nums">{formatCurrency(p.billedAmount)}</td>
                          <td className={cn("px-4 py-2.5 text-right tabular-nums font-medium", p.margin >= 10 ? "text-green-400" : p.margin >= 0 ? "text-amber-400" : "text-red-400")}>{p.margin.toFixed(1)}%</td>
                          <td className={cn("px-4 py-2.5 text-right tabular-nums", p.costVariance > 5 ? "text-red-400" : p.costVariance > 0 ? "text-amber-400" : "text-green-400")}>{p.costVariance > 0 ? "+" : ""}{p.costVariance.toFixed(1)}%</td>
                          <td className="px-4 py-2.5 text-center"><span className={cn("text-xs px-2 py-0.5 rounded-full", hcfg.color)}>{hcfg.label}</span></td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </SectionCard>
        </>
      )}
    </AnalyticsWorkspace>
  );
}