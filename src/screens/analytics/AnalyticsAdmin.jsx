import React from "react";
import AnalyticsWorkspace from "@/components/analytics/AnalyticsWorkspace";
import { TableSkeleton, ErrorState } from "@/components/shared/States";
import SectionCard from "@/components/shared/SectionCard";
import EmptyState from "@/components/shared/EmptyState";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Database, Play, CheckCircle, XCircle, AlertTriangle } from "lucide-react";
import { useMetricDefinitions, useSeedMetrics, useRefreshRuns, useRefreshMetrics } from "@/lib/hooks/useAnalytics";
import { relativeTime } from "@/lib/format";
import { cn } from "@/lib/utils";

const statusConfig = {
  completed: { icon: CheckCircle, color: "text-green-400" },
  failed: { icon: XCircle, color: "text-red-400" },
  running: { icon: Play, color: "text-blue-400 animate-pulse" },
  pending: { icon: AlertTriangle, color: "text-amber-400" },
  partial: { icon: AlertTriangle, color: "text-amber-400" },
  cancelled: { icon: XCircle, color: "text-muted-foreground" },
};

export default function AnalyticsAdmin() {
  const { data: metrics, isLoading, isError, refetch } = useMetricDefinitions();
  const { data: runs } = useRefreshRuns();
  const seedMetrics = useSeedMetrics();
  const refreshMetrics = useRefreshMetrics();

  return (
    <AnalyticsWorkspace title="Analytics Administration" description="Metric catalog, refresh runs, and data governance">
      <div className="flex items-center justify-end gap-2">
        {(!metrics || metrics.length === 0) && (
          <Button variant="outline" size="sm" onClick={() => seedMetrics.mutate()} disabled={seedMetrics.isPending} className="gap-1.5">
            <Database className="w-3.5 h-3.5" /> Seed Metric Catalog
          </Button>
        )}
        <Button size="sm" onClick={() => refreshMetrics.mutate()} disabled={refreshMetrics.isPending} className="gap-1.5">
          <Play className="w-3.5 h-3.5" /> Refresh Snapshots
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <SectionCard title="Metric Catalog" description={`${(metrics || []).length} defined metrics`} noBodyPadding>
          {isLoading ? <TableSkeleton rows={6} cols={3} /> : isError ? <ErrorState onRetry={refetch} /> : (!metrics || metrics.length === 0) ? (
            <EmptyState icon={Database} title="No metrics defined" description="Seed the metric catalog to get started" action={<Button size="sm" onClick={() => seedMetrics.mutate()} disabled={seedMetrics.isPending} className="gap-1.5"><Database className="w-3.5 h-3.5" /> Seed Catalog</Button>} />
          ) : (
            <div className="overflow-x-auto max-h-[500px] overflow-y-auto">
              <table className="w-full text-sm">
                <thead className="sticky top-0 bg-card"><tr className="border-b border-border text-xs text-muted-foreground">
                  <th className="text-left px-4 py-2 font-medium">Metric Key</th>
                  <th className="text-left px-4 py-2 font-medium">Domain</th>
                  <th className="text-left px-4 py-2 font-medium">Unit</th>
                  <th className="text-center px-4 py-2 font-medium">Status</th>
                </tr></thead>
                <tbody>
                  {metrics.map((m) => (
                    <tr key={m.id} className="border-b border-border/50 hover:bg-muted/30">
                      <td className="px-4 py-2.5"><p className="font-medium font-mono text-xs">{m.metricKey}</p><p className="text-xs text-muted-foreground truncate max-w-[200px]">{m.name}</p></td>
                      <td className="px-4 py-2.5 text-muted-foreground">{m.sourceDomain}</td>
                      <td className="px-4 py-2.5 text-muted-foreground">{m.unitType}</td>
                      <td className="px-4 py-2.5 text-center"><span className={cn("text-xs px-1.5 py-0.5 rounded", m.status === "active" ? "bg-green-500/10 text-green-400" : "bg-muted text-muted-foreground")}>{m.status}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </SectionCard>

        <SectionCard title="Recent Refresh Runs" description={`${(runs || []).length} runs`} noBodyPadding>
          {(!runs || runs.length === 0) ? <EmptyState title="No runs yet" description="Run a refresh to materialize snapshots" /> : (
            <div className="divide-y divide-border max-h-[500px] overflow-y-auto">
              {runs.map((run) => {
                const cfg = statusConfig[run.status] || statusConfig.pending;
                const Icon = cfg.icon;
                return (
                  <div key={run.id} className="flex items-center gap-3 p-3">
                    <Icon className={cn("w-4 h-4 shrink-0", cfg.color)} />
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium truncate">{run.domain} · {run.refreshType}</p>
                      <p className="text-xs text-muted-foreground">{run.recordsWritten || 0} records · {relativeTime(run.startedAt)}</p>
                    </div>
                    <span className={cn("text-xs px-1.5 py-0.5 rounded", run.status === "completed" ? "bg-green-500/10 text-green-400" : run.status === "failed" ? "bg-red-500/10 text-red-400" : "bg-muted text-muted-foreground")}>{run.status}</span>
                  </div>
                );
              })}
            </div>
          )}
        </SectionCard>
      </div>
    </AnalyticsWorkspace>
  );
}