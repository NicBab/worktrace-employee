import React, { useState } from "react";
import { Link } from "react-router-dom";
import AnalyticsWorkspace from "@/components/analytics/AnalyticsWorkspace";
import AnalyticsKpiCard from "@/components/analytics/AnalyticsKpiCard";
import AnalyticsToolbar from "@/components/analytics/AnalyticsToolbar";
import { ChartCard, SimpleBarChart, SimplePieChart } from "@/components/analytics/AnalyticsCharts";
import { TableSkeleton, ErrorState } from "@/components/shared/States";
import SectionCard from "@/components/shared/SectionCard";
import EmptyState from "@/components/shared/EmptyState";
import { useInventoryDashboard } from "@/lib/hooks/useAnalytics";
import { formatCurrency } from "@/lib/format";

export default function InventoryDashboard() {
  const [range, setRange] = useState("this_month");
  const { data, isLoading, isError, refetch } = useInventoryDashboard(range);

  const vendorData = data?.charts?.topVendors?.map((v) => ({ label: v.name, value: v.total })) || [];

  return (
    <AnalyticsWorkspace title="Inventory Analytics" description="Stock levels, procurement, and vendor spend">
      <AnalyticsToolbar range={range} onRangeChange={setRange} dataThrough={data?.dataThrough} />
      {isLoading ? <TableSkeleton rows={3} cols={4} /> : isError ? <ErrorState onRetry={refetch} /> : data && (
        <>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-3">
            {data.kpis.map((kpi) => <AnalyticsKpiCard key={kpi.key} kpi={kpi} />)}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <ChartCard title="Purchase Orders by Status"><SimplePieChart data={data.charts.poStatusDist} /></ChartCard>
            <ChartCard title="Top Vendors by Spend"><SimpleBarChart data={vendorData} dataKey="value" /></ChartCard>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <SectionCard title="Low Stock Items" description={`${data.lists.lowStock.length} items at/below reorder point`} noBodyPadding>
              {data.lists.lowStock.length === 0 ? <EmptyState title="All stock healthy" /> : (
                <div className="divide-y divide-border">
                  {data.lists.lowStock.map((i) => (
                    <Link key={i.id} to={i.route} className="flex items-center justify-between p-3 hover:bg-muted/30">
                      <span className="text-sm font-medium truncate">{i.name}</span>
                      <span className="text-xs text-amber-400 tabular-nums">{i.available} / {i.reorderPoint}</span>
                    </Link>
                  ))}
                </div>
              )}
            </SectionCard>
            <SectionCard title="Stockout Items" description={`${data.lists.stockouts.length} items with zero stock`} noBodyPadding>
              {data.lists.stockouts.length === 0 ? <EmptyState title="No stockouts" /> : (
                <div className="divide-y divide-border">
                  {data.lists.stockouts.map((i) => (
                    <Link key={i.id} to={i.route} className="flex items-center justify-between p-3 hover:bg-muted/30">
                      <span className="text-sm font-medium truncate">{i.name}</span>
                      <span className="text-xs text-red-400">Out of stock</span>
                    </Link>
                  ))}
                </div>
              )}
            </SectionCard>
          </div>
        </>
      )}
    </AnalyticsWorkspace>
  );
}