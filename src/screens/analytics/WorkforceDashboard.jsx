import React, { useState } from "react";
import { Link } from "react-router-dom";
import AnalyticsWorkspace from "@/components/analytics/AnalyticsWorkspace";
import AnalyticsKpiCard from "@/components/analytics/AnalyticsKpiCard";
import AnalyticsToolbar from "@/components/analytics/AnalyticsToolbar";
import { ChartCard, SimpleBarChart, SimplePieChart } from "@/components/analytics/AnalyticsCharts";
import { TableSkeleton, ErrorState } from "@/components/shared/States";
import SectionCard from "@/components/shared/SectionCard";
import EmptyState from "@/components/shared/EmptyState";
import { useWorkforceDashboard } from "@/lib/hooks/useAnalytics";

export default function WorkforceDashboard() {
  const [range, setRange] = useState("this_month");
  const { data, isLoading, isError, refetch } = useWorkforceDashboard(range);

  const crewUtilData = data?.charts?.crewUtilization?.map((c) => ({ label: c.name, regular: c.regular, overtime: c.overtime })) || [];
  const otDist = data ? [
    { label: "Regular", value: data.kpis.find((k) => k.key === "total_worked_hours")?.value - (data.kpis.find((k) => k.key === "overtime_hours")?.value || 0) || 0 },
    { label: "Overtime", value: data.kpis.find((k) => k.key === "overtime_hours")?.value || 0 },
  ].filter((d) => d.value > 0) : [];

  return (
    <AnalyticsWorkspace title="Workforce Analytics" description="Labor hours, crew utilization, and overtime tracking">
      <AnalyticsToolbar range={range} onRangeChange={setRange} dataThrough={data?.dataThrough} />
      {isLoading ? <TableSkeleton rows={3} cols={4} /> : isError ? <ErrorState onRetry={refetch} /> : data && (
        <>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-3">
            {data.kpis.map((kpi) => <AnalyticsKpiCard key={kpi.key} kpi={kpi} />)}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <ChartCard title="Hours Breakdown (Regular vs Overtime)"><SimplePieChart data={otDist} /></ChartCard>
            <ChartCard title="Hours by Crew"><SimpleBarChart data={crewUtilData} dataKey="regular" /></ChartCard>
          </div>

          <SectionCard title="Crew Utilization Detail" description={`${data.charts.crewUtilization.length} crews`} noBodyPadding>
            {data.charts.crewUtilization.length === 0 ? <EmptyState title="No crew data" /> : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead><tr className="border-b border-border text-xs text-muted-foreground">
                    <th className="text-left px-4 py-2 font-medium">Crew</th>
                    <th className="text-right px-4 py-2 font-medium">Regular Hrs</th>
                    <th className="text-right px-4 py-2 font-medium">OT Hrs</th>
                    <th className="text-right px-4 py-2 font-medium">Total Hrs</th>
                    <th className="text-right px-4 py-2 font-medium">Utilization</th>
                  </tr></thead>
                  <tbody>
                    {data.charts.crewUtilization.map((c) => (
                      <tr key={c.name} className="border-b border-border/50 hover:bg-muted/30">
                        <td className="px-4 py-2.5 font-medium">{c.name}</td>
                        <td className="px-4 py-2.5 text-right tabular-nums">{c.regular.toFixed(1)}</td>
                        <td className="px-4 py-2.5 text-right tabular-nums text-amber-400">{c.overtime.toFixed(1)}</td>
                        <td className="px-4 py-2.5 text-right tabular-nums font-medium">{c.total.toFixed(1)}</td>
                        <td className="px-4 py-2.5 text-right tabular-nums">{c.utilization.toFixed(0)}%</td>
                      </tr>
                    ))}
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