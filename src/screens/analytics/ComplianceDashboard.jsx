import React, { useState } from "react";
import AnalyticsWorkspace from "@/components/analytics/AnalyticsWorkspace";
import AnalyticsKpiCard from "@/components/analytics/AnalyticsKpiCard";
import AnalyticsToolbar from "@/components/analytics/AnalyticsToolbar";
import { ChartCard, SimpleBarChart, SimplePieChart } from "@/components/analytics/AnalyticsCharts";
import { TableSkeleton, ErrorState } from "@/components/shared/States";
import { useComplianceDashboard } from "@/lib/hooks/useAnalytics";

export default function ComplianceDashboard() {
  const [range, setRange] = useState("this_month");
  const { data, isLoading, isError, refetch } = useComplianceDashboard(range);

  const categoryData = data?.charts?.docsByCategory || [];

  return (
    <AnalyticsWorkspace title="Compliance Analytics" description="Documents, permits, SOPs, and retention compliance">
      <AnalyticsToolbar range={range} onRangeChange={setRange} dataThrough={data?.dataThrough} />
      {isLoading ? <TableSkeleton rows={3} cols={4} /> : isError ? <ErrorState onRetry={refetch} /> : data && (
        <>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-3">
            {data.kpis.map((kpi) => <AnalyticsKpiCard key={kpi.key} kpi={kpi} />)}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <ChartCard title="Document Status Distribution"><SimplePieChart data={data.charts.docStatusDist} /></ChartCard>
            <ChartCard title="Documents by Category"><SimpleBarChart data={categoryData} /></ChartCard>
          </div>
        </>
      )}
    </AnalyticsWorkspace>
  );
}