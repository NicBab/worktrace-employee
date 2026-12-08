// React Query hooks for analytics — all org-scoped, permission-aware.
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useOrg } from "@/lib/org/OrgContext";
import { useAuth } from "@/lib/AuthContext";
import { base44 } from "@/api/base44Client";
import * as analyticsService from "@/lib/analytics/analyticsService";

const QK = {
  exec: (orgId, range) => ["analytics", "executive", orgId, range],
  ops: (orgId, range) => ["analytics", "operations", orgId, range],
  projects: (orgId, range) => ["analytics", "projects", orgId, range],
  workforce: (orgId, range) => ["analytics", "workforce", orgId, range],
  safety: (orgId, range) => ["analytics", "safety", orgId, range],
  inventory: (orgId, range) => ["analytics", "inventory", orgId, range],
  assets: (orgId, range) => ["analytics", "assets", orgId, range],
  financial: (orgId, range) => ["analytics", "financial", orgId, range],
  customers: (orgId, range) => ["analytics", "customers", orgId, range],
  compliance: (orgId, range) => ["analytics", "compliance", orgId, range],
  actions: (orgId) => ["analytics", "actions", orgId],
  metricDefs: (orgId) => ["analytics", "metricDefs", orgId],
  refreshRuns: (orgId) => ["analytics", "refreshRuns", orgId],
  dashboards: (orgId) => ["analytics", "dashboards", orgId],
  reports: (orgId) => ["analytics", "reports", orgId],
  goals: (orgId) => ["analytics", "goals", orgId],
  alertRules: (orgId) => ["analytics", "alertRules", orgId],
  alertEvents: (orgId) => ["analytics", "alertEvents", orgId],
  scheduledReports: (orgId) => ["analytics", "scheduledReports", orgId],
};

// ─── Dashboard Data Hooks ─────────────────────────────────────────────────────

export function useExecutiveDashboard(range = "this_month", filters = {}) {
  const { activeOrgId } = useOrg();
  return useQuery({ queryKey: [...QK.exec(activeOrgId, range), filters], queryFn: () => analyticsService.getExecutiveDashboard(activeOrgId, range, filters), enabled: !!activeOrgId, staleTime: 60000 });
}
export function useOperationsDashboard(range = "this_month") {
  const { activeOrgId } = useOrg();
  return useQuery({ queryKey: QK.ops(activeOrgId, range), queryFn: () => analyticsService.getOperationsDashboard(activeOrgId, range), enabled: !!activeOrgId, staleTime: 60000 });
}
export function useProjectAnalytics(range = "this_month") {
  const { activeOrgId } = useOrg();
  return useQuery({ queryKey: QK.projects(activeOrgId, range), queryFn: () => analyticsService.getProjectAnalytics(activeOrgId, range), enabled: !!activeOrgId, staleTime: 60000 });
}
export function useWorkforceDashboard(range = "this_month") {
  const { activeOrgId } = useOrg();
  return useQuery({ queryKey: QK.workforce(activeOrgId, range), queryFn: () => analyticsService.getWorkforceDashboard(activeOrgId, range), enabled: !!activeOrgId, staleTime: 60000 });
}
export function useSafetyDashboard(range = "this_month") {
  const { activeOrgId } = useOrg();
  return useQuery({ queryKey: QK.safety(activeOrgId, range), queryFn: () => analyticsService.getSafetyDashboard(activeOrgId, range), enabled: !!activeOrgId, staleTime: 60000 });
}
export function useInventoryDashboard(range = "this_month") {
  const { activeOrgId } = useOrg();
  return useQuery({ queryKey: QK.inventory(activeOrgId, range), queryFn: () => analyticsService.getInventoryDashboard(activeOrgId, range), enabled: !!activeOrgId, staleTime: 60000 });
}
export function useAssetFleetDashboard(range = "this_month") {
  const { activeOrgId } = useOrg();
  return useQuery({ queryKey: QK.assets(activeOrgId, range), queryFn: () => analyticsService.getAssetFleetDashboard(activeOrgId, range), enabled: !!activeOrgId, staleTime: 60000 });
}
export function useFinancialDashboard(range = "this_month") {
  const { activeOrgId } = useOrg();
  return useQuery({ queryKey: QK.financial(activeOrgId, range), queryFn: () => analyticsService.getFinancialDashboard(activeOrgId, range), enabled: !!activeOrgId, staleTime: 60000 });
}
export function useCustomerDashboard(range = "this_month") {
  const { activeOrgId } = useOrg();
  return useQuery({ queryKey: QK.customers(activeOrgId, range), queryFn: () => analyticsService.getCustomerDashboard(activeOrgId, range), enabled: !!activeOrgId, staleTime: 60000 });
}
export function useComplianceDashboard(range = "this_month") {
  const { activeOrgId } = useOrg();
  return useQuery({ queryKey: QK.compliance(activeOrgId, range), queryFn: () => analyticsService.getComplianceDashboard(activeOrgId, range), enabled: !!activeOrgId, staleTime: 60000 });
}
export function useManagementActions() {
  const { activeOrgId } = useOrg();
  return useQuery({ queryKey: QK.actions(activeOrgId), queryFn: () => analyticsService.getManagementActionQueue(activeOrgId), enabled: !!activeOrgId, staleTime: 30000 });
}

// ─── Metric Definitions ───────────────────────────────────────────────────────

export function useMetricDefinitions() {
  const { activeOrgId } = useOrg();
  return useQuery({
    queryKey: QK.metricDefs(activeOrgId),
    queryFn: async () => base44.entities.MetricDefinition.filter({ organizationId: activeOrgId }, "metricKey", 200),
    enabled: !!activeOrgId,
  });
}
export function useSeedMetrics() {
  const qc = useQueryClient();
  const { activeOrgId } = useOrg();
  return useMutation({ mutationFn: () => analyticsService.seedMetricDefinitions(activeOrgId), onSuccess: () => qc.invalidateQueries({ queryKey: QK.metricDefs(activeOrgId) }) });
}

// ─── Refresh ──────────────────────────────────────────────────────────────────

export function useRefreshMetrics() {
  const qc = useQueryClient();
  const { activeOrgId } = useOrg();
  return useMutation({
    mutationFn: () => analyticsService.refreshMetricSnapshots(activeOrgId),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["analytics"] }); },
  });
}
export function useRefreshRuns() {
  const { activeOrgId } = useOrg();
  return useQuery({
    queryKey: QK.refreshRuns(activeOrgId),
    queryFn: async () => base44.entities.AnalyticsRefreshRun.filter({ organizationId: activeOrgId }, "-created_date", 20),
    enabled: !!activeOrgId,
  });
}

// ─── Goals ────────────────────────────────────────────────────────────────────

export function useGoals() {
  const { activeOrgId } = useOrg();
  return useQuery({ queryKey: QK.goals(activeOrgId), queryFn: async () => base44.entities.AnalyticsGoal.filter({ organizationId: activeOrgId }, "-created_date", 100), enabled: !!activeOrgId });
}
export function useCreateGoal() {
  const qc = useQueryClient();
  const { activeOrgId } = useOrg();
  return useMutation({ mutationFn: (data) => base44.entities.AnalyticsGoal.create({ ...data, organizationId: activeOrgId }), onSuccess: () => qc.invalidateQueries({ queryKey: QK.goals(activeOrgId) }) });
}
export function useUpdateGoal() {
  const qc = useQueryClient();
  const { activeOrgId } = useOrg();
  return useMutation({ mutationFn: ({ id, data }) => base44.entities.AnalyticsGoal.update(id, data), onSuccess: () => qc.invalidateQueries({ queryKey: QK.goals(activeOrgId) }) });
}
export function useDeleteGoal() {
  const qc = useQueryClient();
  const { activeOrgId } = useOrg();
  return useMutation({ mutationFn: (id) => base44.entities.AnalyticsGoal.delete(id), onSuccess: () => qc.invalidateQueries({ queryKey: QK.goals(activeOrgId) }) });
}

// ─── Alert Rules ──────────────────────────────────────────────────────────────

export function useAlertRules() {
  const { activeOrgId } = useOrg();
  return useQuery({ queryKey: QK.alertRules(activeOrgId), queryFn: async () => base44.entities.MetricAlertRule.filter({ organizationId: activeOrgId }, "-created_date", 100), enabled: !!activeOrgId });
}
export function useCreateAlertRule() {
  const qc = useQueryClient();
  const { activeOrgId } = useOrg();
  return useMutation({ mutationFn: (data) => base44.entities.MetricAlertRule.create({ ...data, organizationId: activeOrgId }), onSuccess: () => qc.invalidateQueries({ queryKey: QK.alertRules(activeOrgId) }) });
}
export function useDeleteAlertRule() {
  const qc = useQueryClient();
  const { activeOrgId } = useOrg();
  return useMutation({ mutationFn: (id) => base44.entities.MetricAlertRule.delete(id), onSuccess: () => qc.invalidateQueries({ queryKey: QK.alertRules(activeOrgId) }) });
}
export function useAlertEvents() {
  const { activeOrgId } = useOrg();
  return useQuery({ queryKey: QK.alertEvents(activeOrgId), queryFn: async () => base44.entities.MetricAlertEvent.filter({ organizationId: activeOrgId }, "-created_date", 50), enabled: !!activeOrgId });
}

// ─── Reports ──────────────────────────────────────────────────────────────────

export function useReports() {
  const { activeOrgId } = useOrg();
  return useQuery({ queryKey: QK.reports(activeOrgId), queryFn: async () => base44.entities.ReportDefinition.filter({ organizationId: activeOrgId }, "-created_date", 100), enabled: !!activeOrgId });
}
export function useCreateReport() {
  const qc = useQueryClient();
  const { activeOrgId } = useOrg();
  return useMutation({ mutationFn: (data) => base44.entities.ReportDefinition.create({ ...data, organizationId: activeOrgId }), onSuccess: () => qc.invalidateQueries({ queryKey: QK.reports(activeOrgId) }) });
}
export function useDeleteReport() {
  const qc = useQueryClient();
  const { activeOrgId } = useOrg();
  return useMutation({ mutationFn: (id) => base44.entities.ReportDefinition.delete(id), onSuccess: () => qc.invalidateQueries({ queryKey: QK.reports(activeOrgId) }) });
}

// ─── Scheduled Reports ────────────────────────────────────────────────────────

export function useScheduledReports() {
  const { activeOrgId } = useOrg();
  return useQuery({ queryKey: QK.scheduledReports(activeOrgId), queryFn: async () => base44.entities.ScheduledReport.filter({ organizationId: activeOrgId }, "-created_date", 100), enabled: !!activeOrgId });
}
export function useCreateScheduledReport() {
  const qc = useQueryClient();
  const { activeOrgId } = useOrg();
  return useMutation({ mutationFn: (data) => base44.entities.ScheduledReport.create({ ...data, organizationId: activeOrgId }), onSuccess: () => qc.invalidateQueries({ queryKey: QK.scheduledReports(activeOrgId) }) });
}
export function useDeleteScheduledReport() {
  const qc = useQueryClient();
  const { activeOrgId } = useOrg();
  return useMutation({ mutationFn: (id) => base44.entities.ScheduledReport.delete(id), onSuccess: () => qc.invalidateQueries({ queryKey: QK.scheduledReports(activeOrgId) }) });
}

// ─── Dashboards ───────────────────────────────────────────────────────────────

export function useDashboards() {
  const { activeOrgId } = useOrg();
  return useQuery({ queryKey: QK.dashboards(activeOrgId), queryFn: async () => base44.entities.Dashboard.filter({ organizationId: activeOrgId }, "-created_date", 100), enabled: !!activeOrgId });
}
export function useCreateDashboard() {
  const qc = useQueryClient();
  const { activeOrgId } = useOrg();
  return useMutation({ mutationFn: (data) => base44.entities.Dashboard.create({ ...data, organizationId: activeOrgId }), onSuccess: () => qc.invalidateQueries({ queryKey: QK.dashboards(activeOrgId) }) });
}