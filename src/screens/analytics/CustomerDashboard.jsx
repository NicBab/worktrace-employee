import React, { useState } from "react";
import { Link } from "react-router-dom";
import AnalyticsWorkspace from "@/components/analytics/AnalyticsWorkspace";
import AnalyticsKpiCard from "@/components/analytics/AnalyticsKpiCard";
import AnalyticsToolbar from "@/components/analytics/AnalyticsToolbar";
import { ChartCard, SimplePieChart } from "@/components/analytics/AnalyticsCharts";
import { TableSkeleton, ErrorState } from "@/components/shared/States";
import SectionCard from "@/components/shared/SectionCard";
import EmptyState from "@/components/shared/EmptyState";
import { useCustomerDashboard } from "@/lib/hooks/useAnalytics";
import { formatCurrency } from "@/lib/format";
import { cn } from "@/lib/utils";

const healthConfig = {
  healthy: { label: "Healthy", color: "text-green-400 bg-green-500/10" },
  at_risk: { label: "At Risk", color: "text-amber-400 bg-amber-500/10" },
  critical: { label: "Critical", color: "text-red-400 bg-red-500/10" },
};

export default function CustomerDashboard() {
  const [range, setRange] = useState("this_month");
  const { data, isLoading, isError, refetch } = useCustomerDashboard(range);

  return (
    <AnalyticsWorkspace title="Customer Analytics" description="Revenue, health, and account activity">
      <AnalyticsToolbar range={range} onRangeChange={setRange} dataThrough={data?.dataThrough} />
      {isLoading ? <TableSkeleton rows={3} cols={4} /> : isError ? <ErrorState onRetry={refetch} /> : data && (
        <>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-3">
            {data.kpis.map((kpi) => <AnalyticsKpiCard key={kpi.key} kpi={kpi} />)}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <ChartCard title="Customer Health Distribution"><SimplePieChart data={data.charts.healthDist} /></ChartCard>
            <SectionCard title="Top Customers by Revenue" noBodyPadding>
              {data.customers.length === 0 ? <EmptyState title="No customer data" /> : (
                <div className="divide-y divide-border">
                  {data.customers.slice(0, 8).map((c) => (
                    <Link key={c.id} to={c.route} className="flex items-center justify-between p-3 hover:bg-muted/30">
                      <div><p className="text-sm font-medium truncate">{c.name}</p><p className="text-xs text-muted-foreground">{c.woCount} work orders</p></div>
                      <div className="text-right">
                        <p className="text-sm font-medium tabular-nums">{formatCurrency(c.revenue)}</p>
                        <span className={cn("text-xs px-1.5 py-0.5 rounded", healthConfig[c.health]?.color)}>{healthConfig[c.health]?.label}</span>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </SectionCard>
          </div>

          <SectionCard title="Customer Detail" description={`${data.customers.length} customers`} noBodyPadding>
            {data.customers.length === 0 ? <EmptyState title="No customers" /> : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead><tr className="border-b border-border text-xs text-muted-foreground">
                    <th className="text-left px-4 py-2 font-medium">Customer</th>
                    <th className="text-right px-4 py-2 font-medium">WOs</th>
                    <th className="text-right px-4 py-2 font-medium">Revenue</th>
                    <th className="text-right px-4 py-2 font-medium">Collected</th>
                    <th className="text-right px-4 py-2 font-medium">AR</th>
                    <th className="text-center px-4 py-2 font-medium">Health</th>
                  </tr></thead>
                  <tbody>
                    {data.customers.map((c) => (
                      <tr key={c.id} className="border-b border-border/50 hover:bg-muted/30 cursor-pointer" onClick={() => window.location.href = c.route}>
                        <td className="px-4 py-2.5 font-medium truncate max-w-[180px]">{c.name}</td>
                        <td className="px-4 py-2.5 text-right tabular-nums">{c.woCount}</td>
                        <td className="px-4 py-2.5 text-right tabular-nums">{formatCurrency(c.revenue)}</td>
                        <td className="px-4 py-2.5 text-right tabular-nums text-green-400">{formatCurrency(c.collected)}</td>
                        <td className="px-4 py-2.5 text-right tabular-nums text-amber-400">{formatCurrency(c.outstanding)}</td>
                        <td className="px-4 py-2.5 text-center"><span className={cn("text-xs px-2 py-0.5 rounded-full", healthConfig[c.health]?.color)}>{healthConfig[c.health]?.label}</span></td>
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