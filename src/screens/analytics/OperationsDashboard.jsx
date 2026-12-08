import React, { useState } from "react";
import { Link } from "react-router-dom";
import AnalyticsWorkspace from "@/components/analytics/AnalyticsWorkspace";
import AnalyticsKpiCard from "@/components/analytics/AnalyticsKpiCard";
import AnalyticsToolbar from "@/components/analytics/AnalyticsToolbar";
import { ChartCard, SimpleBarChart, SimplePieChart } from "@/components/analytics/AnalyticsCharts";
import { TableSkeleton, ErrorState } from "@/components/shared/States";
import SectionCard from "@/components/shared/SectionCard";
import EmptyState from "@/components/shared/EmptyState";
import { useOperationsDashboard } from "@/lib/hooks/useAnalytics";
import { formatDate } from "@/lib/format";

export default function OperationsDashboard() {
  const [range, setRange] = useState("this_month");
  const { data, isLoading, isError, refetch } = useOperationsDashboard(range);

  return (
    <AnalyticsWorkspace title="Operations Dashboard" description="Work order status, completion rates, and operational metrics">
      <AnalyticsToolbar range={range} onRangeChange={setRange} dataThrough={data?.dataThrough} />
      {isLoading ? <TableSkeleton rows={3} cols={4} /> : isError ? <ErrorState onRetry={refetch} /> : data && (
        <>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-3">
            {data.kpis.map((kpi) => <AnalyticsKpiCard key={kpi.key} kpi={kpi} />)}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <ChartCard title="Work Orders by Status"><SimplePieChart data={data.charts.statusDist} /></ChartCard>
            <ChartCard title="Work Orders by Priority"><SimpleBarChart data={data.charts.priorityDist} /></ChartCard>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            <SectionCard title="Overdue Work Orders" description={`${data.lists.overdue.length} items`} noBodyPadding>
              {data.lists.overdue.length === 0 ? <EmptyState title="None overdue" /> : (
                <div className="divide-y divide-border">
                  {data.lists.overdue.map((w) => (
                    <Link key={w.id} to={w.route} className="block p-3 hover:bg-muted/30">
                      <p className="text-sm font-medium truncate">{w.title}</p>
                      <p className="text-xs text-muted-foreground">{w.number} · Due {formatDate(w.scheduledEnd)} · {w.priority}</p>
                    </Link>
                  ))}
                </div>
              )}
            </SectionCard>
            <SectionCard title="Emergency Work Orders" description={`${data.lists.emergency.length} items`} noBodyPadding>
              {data.lists.emergency.length === 0 ? <EmptyState title="No emergencies" /> : (
                <div className="divide-y divide-border">
                  {data.lists.emergency.map((w) => (
                    <Link key={w.id} to={w.route} className="block p-3 hover:bg-muted/30">
                      <p className="text-sm font-medium truncate">{w.title}</p>
                      <p className="text-xs text-muted-foreground">{w.number} · {w.customer || "—"}</p>
                    </Link>
                  ))}
                </div>
              )}
            </SectionCard>
            <SectionCard title="Waiting on Parts" description={`${data.lists.waitingParts.length} items`} noBodyPadding>
              {data.lists.waitingParts.length === 0 ? <EmptyState title="None waiting" /> : (
                <div className="divide-y divide-border">
                  {data.lists.waitingParts.map((w) => (
                    <Link key={w.id} to={w.route} className="block p-3 hover:bg-muted/30">
                      <p className="text-sm font-medium truncate">{w.title}</p>
                      <p className="text-xs text-muted-foreground">{w.number}</p>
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