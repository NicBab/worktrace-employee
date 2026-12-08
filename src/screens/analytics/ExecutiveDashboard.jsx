import React, { useState } from "react";
import AnalyticsWorkspace from "@/components/analytics/AnalyticsWorkspace";
import AnalyticsKpiCard from "@/components/analytics/AnalyticsKpiCard";
import AnalyticsToolbar from "@/components/analytics/AnalyticsToolbar";
import ActionQueue from "@/components/analytics/ActionQueue";
import { ChartCard, TrendLineChart, SimpleBarChart, SimplePieChart } from "@/components/analytics/AnalyticsCharts";
import { TableSkeleton, ErrorState } from "@/components/shared/States";
import SectionCard from "@/components/shared/SectionCard";
import EmptyState from "@/components/shared/EmptyState";
import { useExecutiveDashboard, useManagementActions, useRefreshMetrics } from "@/lib/hooks/useAnalytics";
import { useOrg } from "@/lib/org/OrgContext";
import { formatCurrency } from "@/lib/format";
import { Link } from "react-router-dom";

export default function ExecutiveDashboard() {
  const [range, setRange] = useState("this_month");
  const [filters, setFilters] = useState({});
  const { data, isLoading, isError, refetch } = useExecutiveDashboard(range, filters);
  const { data: actions } = useManagementActions();
  const refreshMetrics = useRefreshMetrics();

  return (
    <AnalyticsWorkspace title="Executive Dashboard" description="Business performance and operational risk overview">
      <AnalyticsToolbar
        range={range}
        onRangeChange={setRange}
        dataThrough={data?.dataThrough}
        onRefresh={() => refreshMetrics.mutate()}
        isRefreshing={refreshMetrics.isPending}
        filters={filters}
        onFiltersChange={setFilters}
      />

      {isLoading ? <TableSkeleton rows={3} cols={6} /> : isError ? <ErrorState onRetry={refetch} /> : data && (
        <>
          {/* KPI Cards */}
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-3">
            {data.kpis.map((kpi) => <AnalyticsKpiCard key={kpi.key} kpi={kpi} />)}
          </div>

          {/* Revenue Trend + WO Status */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <ChartCard title="Revenue Over Time (6 Months)">
              <TrendLineChart data={data.charts.revenueTrend} dataKeys={["invoiced", "collected"]} />
            </ChartCard>
            <ChartCard title="Work Orders by Status">
              <SimplePieChart data={data.charts.woStatusDist} />
            </ChartCard>
          </div>

          {/* Labor Hours + Safety Compliance */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <ChartCard title="Labor Hours Over Time">
              <TrendLineChart data={data.charts.laborTrend} dataKeys={["billable", "nonbillable"]} />
            </ChartCard>
            <ChartCard title="Safety Compliance">
              <SimpleBarChart data={data.charts.safetyCompliance} />
            </ChartCard>
          </div>

          {/* AR Aging + Project Profitability */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <ChartCard title="Invoice Aging">
              <SimpleBarChart data={data.charts.invoiceAging} />
            </ChartCard>
            <SectionCard title="Top 5 Projects by Profitability" noBodyPadding>
              {data.charts.projectProfit.length === 0 ? <EmptyState title="No project data" /> : (
                <div className="divide-y divide-border">
                  {data.charts.projectProfit.map((p) => (
                    <Link key={p.id} to={`/projects/${p.id}`} className="flex items-center justify-between p-3 hover:bg-muted/30">
                      <div><p className="text-sm font-medium">{p.name}</p><p className="text-xs text-muted-foreground">{formatCurrency(p.contractValue)} contract</p></div>
                      <div className="text-right">
                        <p className={`text-sm font-medium ${p.profit >= 0 ? "text-green-400" : "text-red-400"}`}>{formatCurrency(p.profit)}</p>
                        <p className="text-xs text-muted-foreground">{p.margin.toFixed(1)}% margin</p>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </SectionCard>
          </div>

          {/* Inventory Risk + Document Activity */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <ChartCard title="Inventory Risk">
              <SimpleBarChart data={data.charts.inventoryRisk} />
            </ChartCard>
            <ChartCard title="Document Activity (6 Months)">
              <SimpleBarChart data={data.charts.docActivity} dataKey="uploads" />
            </ChartCard>
          </div>

          {/* Management Action Queue + Customer Concentration */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <SectionCard title="Management Action Queue" description={`${(actions || []).length} items requiring attention`} noBodyPadding>
              <ActionQueue actions={actions || []} maxItems={8} />
            </SectionCard>
            <ChartCard title="Customer Concentration (Top 5 by WO Count)">
              <SimpleBarChart data={data.charts.customerConcentration} dataKey="count" />
            </ChartCard>
          </div>
        </>
      )}
    </AnalyticsWorkspace>
  );
}