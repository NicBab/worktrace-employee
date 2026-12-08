import React, { useState } from "react";
import { Link } from "react-router-dom";
import AnalyticsWorkspace from "@/components/analytics/AnalyticsWorkspace";
import AnalyticsKpiCard from "@/components/analytics/AnalyticsKpiCard";
import AnalyticsToolbar from "@/components/analytics/AnalyticsToolbar";
import { ChartCard, TrendLineChart, SimpleBarChart } from "@/components/analytics/AnalyticsCharts";
import { TableSkeleton, ErrorState } from "@/components/shared/States";
import SectionCard from "@/components/shared/SectionCard";
import EmptyState from "@/components/shared/EmptyState";
import { useFinancialDashboard } from "@/lib/hooks/useAnalytics";
import { formatCurrency, formatDate } from "@/lib/format";

export default function FinancialDashboard() {
  const [range, setRange] = useState("this_month");
  const { data, isLoading, isError, refetch } = useFinancialDashboard(range);

  const agingData = data ? [
    { label: "Current", value: data.charts.aging.current },
    { label: "1-30", value: data.charts.aging.days30 },
    { label: "31-60", value: data.charts.aging.days60 },
    { label: "61-90", value: data.charts.aging.days90 },
    { label: "90+", value: data.charts.aging.days90plus },
  ] : [];

  return (
    <AnalyticsWorkspace title="Financial Analytics" description="Revenue, collections, AR aging, and DSO">
      <AnalyticsToolbar range={range} onRangeChange={setRange} dataThrough={data?.dataThrough} />
      {isLoading ? <TableSkeleton rows={3} cols={4} /> : isError ? <ErrorState onRetry={refetch} /> : data && (
        <>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-3">
            {data.kpis.map((kpi) => <AnalyticsKpiCard key={kpi.key} kpi={kpi} />)}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <ChartCard title="Revenue vs Collection Trend (6 Months)"><TrendLineChart data={data.charts.trend} /></ChartCard>
            <ChartCard title="Accounts Receivable Aging"><SimpleBarChart data={agingData} /></ChartCard>
          </div>

          <SectionCard title="Overdue Invoices" description={`${data.lists.overdueInvoices.length} invoices past due`} noBodyPadding>
            {data.lists.overdueInvoices.length === 0 ? <EmptyState title="No overdue invoices" /> : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead><tr className="border-b border-border text-xs text-muted-foreground">
                    <th className="text-left px-4 py-2 font-medium">Invoice #</th>
                    <th className="text-left px-4 py-2 font-medium">Customer</th>
                    <th className="text-right px-4 py-2 font-medium">Balance</th>
                    <th className="text-right px-4 py-2 font-medium">Due Date</th>
                  </tr></thead>
                  <tbody>
                    {data.lists.overdueInvoices.map((inv) => (
                      <tr key={inv.id} className="border-b border-border/50 hover:bg-muted/30 cursor-pointer" onClick={() => window.location.href = inv.route}>
                        <td className="px-4 py-2.5 font-medium font-mono text-xs">{inv.number}</td>
                        <td className="px-4 py-2.5 truncate">{inv.customer || "—"}</td>
                        <td className="px-4 py-2.5 text-right tabular-nums text-red-400">{formatCurrency(inv.amount)}</td>
                        <td className="px-4 py-2.5 text-right tabular-nums text-muted-foreground">{formatDate(inv.dueDate)}</td>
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