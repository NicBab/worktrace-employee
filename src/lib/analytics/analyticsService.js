// Analytics service: computes metrics from transactional entities.
// Reads operational data and produces metric snapshots, dashboard data, and action items.
// All operations are org-scoped and read-only — never modifies transactional records.

import { base44 } from "@/api/base44Client";
import { METRIC_CATALOG } from "@/lib/analytics/analyticsConfig";

// ─── Helpers ──────────────────────────────────────────────────────────────────

const sum = (arr, field) => arr.reduce((acc, r) => acc + (Number(r[field]) || 0), 0);
const count = (arr) => arr.length;
const safeDiv = (a, b) => (b ? a / b : 0);
const pct = (a, b) => (b ? (a / b) * 100 : 0);

const isInPeriod = (dateStr, start, end) => {
  if (!dateStr) return false;
  const d = new Date(dateStr);
  return d >= start && d <= end;
};

const getPeriodBounds = (rangeKey) => {
  const now = new Date();
  const end = now;
  let start;
  switch (rangeKey) {
    case "today":
      start = new Date(now); start.setHours(0, 0, 0, 0); break;
    case "yesterday": {
      start = new Date(now); start.setDate(now.getDate() - 1); start.setHours(0, 0, 0, 0);
      const yEnd = new Date(now); yEnd.setDate(now.getDate() - 1); yEnd.setHours(23, 59, 59, 999);
      return { start, end: yEnd };
    }
    case "last_7_days":
      start = new Date(now); start.setDate(now.getDate() - 7); break;
    case "this_week":
      start = new Date(now); start.setDate(now.getDate() - now.getDay()); start.setHours(0, 0, 0, 0); break;
    case "last_30_days":
      start = new Date(now); start.setDate(now.getDate() - 30); break;
    case "last_month": {
      start = new Date(now.getFullYear(), now.getMonth() - 1, 1);
      const lmEnd = new Date(now.getFullYear(), now.getMonth(), 0, 23, 59, 59, 999);
      return { start, end: lmEnd };
    }
    case "this_quarter":
      start = new Date(now.getFullYear(), Math.floor(now.getMonth() / 3) * 3, 1); break;
    case "last_quarter": {
      const q = Math.floor(now.getMonth() / 3);
      start = new Date(now.getFullYear(), (q - 1) * 3, 1);
      const lqEnd = new Date(now.getFullYear(), q * 3, 0, 23, 59, 59, 999);
      return { start, end: lqEnd };
    }
    case "this_year":
      start = new Date(now.getFullYear(), 0, 1); break;
    case "last_90_days":
      start = new Date(now); start.setDate(now.getDate() - 90); break;
    case "this_month":
    default:
      start = new Date(now.getFullYear(), now.getMonth(), 1); break;
  }
  return { start, end };
};

// ─── Data Loaders ─────────────────────────────────────────────────────────────

async function loadOrgData(orgId) {
  const [
    workOrders, projects, customers, invoices, payments, estimates,
    inventoryItems, purchaseOrders, assets, fleetVehicles, dlrs, jsas,
    incidents, documents, crews, maintenanceRecords, calibrationRecords,
    inventoryReservations, permits, sops,
  ] = await Promise.all([
    base44.entities.WorkOrder.filter({ organizationId: orgId }, "-created_date", 500),
    base44.entities.Project.filter({ organizationId: orgId }, "-created_date", 500),
    base44.entities.Customer.filter({ organizationId: orgId }, "-created_date", 500),
    base44.entities.Invoice.filter({ organizationId: orgId }, "-created_date", 500),
    base44.entities.Payment.filter({ organizationId: orgId }, "-created_date", 500),
    base44.entities.Estimate.filter({ organizationId: orgId }, "-created_date", 500),
    base44.entities.InventoryItem.filter({ organizationId: orgId }, "-created_date", 500),
    base44.entities.PurchaseOrder.filter({ organizationId: orgId }, "-created_date", 500),
    base44.entities.Asset.filter({ organizationId: orgId }, "-created_date", 500),
    base44.entities.FleetVehicle.filter({ organizationId: orgId }, "-created_date", 500),
    base44.entities.DailyLaborReport.filter({ organizationId: orgId }, "-created_date", 500),
    base44.entities.JobSafetyAnalysis.filter({ organizationId: orgId }, "-created_date", 500),
    base44.entities.IncidentReport.filter({ organizationId: orgId }, "-created_date", 500),
    base44.entities.Document.filter({ organizationId: orgId }, "-created_date", 500),
    base44.entities.Crew.filter({ organizationId: orgId }, "-created_date", 500),
    base44.entities.MaintenanceRecord.filter({ organizationId: orgId }, "-created_date", 500),
    base44.entities.CalibrationRecord.filter({ organizationId: orgId }, "-created_date", 500),
    base44.entities.InventoryReservation.filter({ organizationId: orgId }, "-created_date", 500),
    base44.entities.Permit.filter({ organizationId: orgId }, "-created_date", 500),
    base44.entities.SOPDocument.filter({ organizationId: orgId }, "-created_date", 500),
  ]);
  return {
    workOrders, projects, customers, invoices, payments, estimates,
    inventoryItems, purchaseOrders, assets, fleetVehicles, dlrs, jsas,
    incidents, documents, crews, maintenanceRecords, calibrationRecords,
    inventoryReservations, permits, sops,
  };
}

// ─── Executive Dashboard ──────────────────────────────────────────────────────

export async function getExecutiveDashboard(orgId, rangeKey = "this_month", filters = {}) {
  const data = await loadOrgData(orgId);
  const { start, end } = getPeriodBounds(rangeKey);
  const now = new Date();

  // Apply cascading filters
  let filteredWOs = data.workOrders;
  let filteredProjects = data.projects;
  let filteredInvoices = data.invoices;
  let filteredPayments = data.payments;
  let filteredEstimates = data.estimates;
  let filteredDLRs = data.dlrs;
  let filteredJSAs = data.jsas;
  let filteredDocs = data.documents;
  let filteredInventory = data.inventoryItems;
  let filteredAssets = data.assets;
  let filteredCustomers = data.customers;

  if (filters.customerId) {
    filteredWOs = filteredWOs.filter((w) => w.customerId === filters.customerId);
    filteredProjects = filteredProjects.filter((p) => p.customerId === filters.customerId);
    filteredInvoices = filteredInvoices.filter((i) => i.customerId === filters.customerId);
    filteredPayments = filteredPayments.filter((p) => p.customerId === filters.customerId);
    filteredEstimates = filteredEstimates.filter((e) => e.customerId === filters.customerId);
    filteredCustomers = filteredCustomers.filter((c) => c.id === filters.customerId);
  }
  if (filters.projectId) {
    filteredWOs = filteredWOs.filter((w) => w.projectId === filters.projectId);
    filteredProjects = filteredProjects.filter((p) => p.id === filters.projectId);
  }
  if (filters.teamId) {
    filteredWOs = filteredWOs.filter((w) => w.assignedCrewId === filters.teamId);
  }
  if (filters.employeeId) {
    filteredWOs = filteredWOs.filter((w) => w.assignedMembershipId === filters.employeeId);
  }
  if (filters.woStatus) {
    filteredWOs = filteredWOs.filter((w) => w.status === filters.woStatus);
  }
  if (filters.department) {
    filteredProjects = filteredProjects.filter((p) => p.department === filters.department);
    filteredWOs = filteredWOs.filter((w) => w.department === filters.department);
  }

  const activeProjects = filteredProjects.filter((p) => p.status === "active");
  const completedWOs = filteredWOs.filter((w) => w.status === "completed" && isInPeriod(w.updated_date, start, end));
  const openWOs = filteredWOs.filter((w) => !["completed", "cancelled"].includes(w.status));
  const overdueWOs = openWOs.filter((w) => w.scheduledEndAt && new Date(w.scheduledEndAt) < now);

  const invoicedRevenue = sum(filteredInvoices.filter((i) => isInPeriod(i.created_date, start, end) && i.status !== "void"), "totalAmount");
  const cashCollected = sum(filteredPayments.filter((p) => isInPeriod(p.paymentDate || p.created_date, start, end)), "amount");
  const arOutstanding = sum(filteredInvoices.filter((i) => i.status !== "void" && i.status !== "paid"), "balanceDue");
  const arPastDue = sum(filteredInvoices.filter((i) => i.status !== "void" && i.status !== "paid" && i.dueDate && new Date(i.dueDate) < now), "balanceDue");

  const backlogValue = sum(activeProjects, "contractValue");
  const totalCost = sum(filteredProjects, "actualCost");
  const grossProfit = invoicedRevenue - totalCost;
  const grossMargin = pct(grossProfit, invoicedRevenue);

  const jsaCompleted = filteredJSAs.filter((j) => ["approved", "acknowledged"].includes(j.status));
  const jsaCompliance = pct(jsaCompleted.length, filteredJSAs.length);

  const lowStockItems = filteredInventory.filter((i) => (i.quantityAvailable || 0) <= (i.reorderPoint || 0));
  const stockoutItems = filteredInventory.filter((i) => (i.quantityAvailable || 0) <= 0);

  const activeCustomers = filteredCustomers.filter((c) => c.status === "active");

  // Additional metrics
  const overdueInvoices = filteredInvoices.filter((i) => i.status !== "void" && i.status !== "paid" && i.dueDate && new Date(i.dueDate) < now && (i.balanceDue || 0) > 0);
  const documentsPendingApproval = filteredDocs.filter((d) => !d.isDeleted && d.status === "pending_approval");
  const inventoryBelowReorder = lowStockItems.length;
  const assetDowntime = filteredAssets.filter((a) => a.status === "out_of_service" || a.status === "repair").length;

  // DLR completion rate
  const submittedDLRs = filteredDLRs.filter((d) => d.status === "submitted" || d.status === "approved");
  const dlrCompletionRate = pct(submittedDLRs.length, filteredDLRs.length);

  // Labor hours from DLRs
  let billableHours = 0, nonbillableHours = 0;
  filteredDLRs.forEach((dlr) => {
    try {
      const entries = dlr.laborEntriesJson ? JSON.parse(dlr.laborEntriesJson) : [];
      entries.forEach((e) => {
        billableHours += Number(e.regularHours) || 0;
        billableHours += Number(e.overtimeHours) || 0;
        billableHours += Number(e.doubleTimeHours) || 0;
        nonbillableHours += Number(e.travelHours) || 0;
        nonbillableHours += Number(e.standbyHours) || 0;
      });
    } catch (_) { /* skip */ }
  });

  // Crew utilization
  const activeCrews = data.crews.filter((c) => c.status === "active");
  const totalAvailableHours = activeCrews.reduce((sum, c) => sum + (c.memberCount || 1) * 40, 0);
  const crewUtilization = pct(billableHours, totalAvailableHours);

  // Revenue trend (last 6 months)
  const revenueTrend = [];
  for (let i = 5; i >= 0; i--) {
    const mStart = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const mEnd = new Date(now.getFullYear(), now.getMonth() - i + 1, 0, 23, 59, 59);
    const monthInv = filteredInvoices.filter((inv) => inv.status !== "void" && isInPeriod(inv.created_date, mStart, mEnd));
    const monthPay = filteredPayments.filter((p) => isInPeriod(p.paymentDate || p.created_date, mStart, mEnd));
    revenueTrend.push({
      label: mStart.toLocaleDateString("en-US", { month: "short" }),
      invoiced: sum(monthInv, "totalAmount"),
      collected: sum(monthPay, "amount"),
    });
  }

  // WO status distribution
  const woStatusDist = ["open", "assigned", "in_progress", "completed", "cancelled", "on_hold"].map((s) => ({
    label: s.replace(/_/g, " "),
    value: filteredWOs.filter((w) => w.status === s).length,
  })).filter((d) => d.value > 0);

  // AR aging
  const aging = { current: 0, days30: 0, days60: 0, days90: 0, days90plus: 0 };
  filteredInvoices.filter((i) => i.status !== "void" && i.status !== "paid" && (i.balanceDue || 0) > 0).forEach((inv) => {
    const due = inv.dueDate ? new Date(inv.dueDate) : null;
    if (!due) { aging.current += inv.balanceDue || 0; return; }
    const daysPast = Math.floor((now - due) / 86400000);
    if (daysPast <= 0) aging.current += inv.balanceDue || 0;
    else if (daysPast <= 30) aging.days30 += inv.balanceDue || 0;
    else if (daysPast <= 60) aging.days60 += inv.balanceDue || 0;
    else if (daysPast <= 90) aging.days90 += inv.balanceDue || 0;
    else aging.days90plus += inv.balanceDue || 0;
  });

  // Invoice aging chart
  const invoiceAging = [
    { label: "Current", value: aging.current },
    { label: "1-30", value: aging.days30 },
    { label: "31-60", value: aging.days60 },
    { label: "61-90", value: aging.days90 },
    { label: "90+", value: aging.days90plus },
  ];

  // Labor hours over time (last 6 months)
  const laborTrend = [];
  for (let i = 5; i >= 0; i--) {
    const mStart = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const mEnd = new Date(now.getFullYear(), now.getMonth() - i + 1, 0, 23, 59, 59);
    let mBillable = 0, mNonbillable = 0;
    filteredDLRs.filter((d) => isInPeriod(d.reportDate || d.created_date, mStart, mEnd)).forEach((dlr) => {
      try {
        const entries = dlr.laborEntriesJson ? JSON.parse(dlr.laborEntriesJson) : [];
        entries.forEach((e) => {
          mBillable += (Number(e.regularHours) || 0) + (Number(e.overtimeHours) || 0) + (Number(e.doubleTimeHours) || 0);
          mNonbillable += (Number(e.travelHours) || 0) + (Number(e.standbyHours) || 0);
        });
      } catch (_) { /* skip */ }
    });
    laborTrend.push({ label: mStart.toLocaleDateString("en-US", { month: "short" }), billable: mBillable, nonbillable: mNonbillable });
  }

  // Safety compliance chart
  const safetyCompliance = [
    { label: "Compliant", value: jsaCompleted.length },
    { label: "Pending", value: filteredJSAs.filter((j) => j.status === "pending").length },
    { label: "Expired", value: filteredJSAs.filter((j) => j.status === "expired").length },
  ].filter((d) => d.value > 0);

  // Inventory risk chart
  const inventoryRisk = [
    { label: "In Stock", value: filteredInventory.filter((i) => (i.quantityAvailable || 0) > (i.reorderPoint || 0)).length },
    { label: "Low Stock", value: lowStockItems.filter((i) => (i.quantityAvailable || 0) > 0).length },
    { label: "Stockout", value: stockoutItems.length },
  ].filter((d) => d.value > 0);

  // Document activity chart (uploads by month)
  const docActivity = [];
  for (let i = 5; i >= 0; i--) {
    const mStart = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const mEnd = new Date(now.getFullYear(), now.getMonth() - i + 1, 0, 23, 59, 59);
    const count = filteredDocs.filter((d) => !d.isDeleted && isInPeriod(d.created_date, mStart, mEnd)).length;
    docActivity.push({ label: mStart.toLocaleDateString("en-US", { month: "short" }), uploads: count });
  }

  // Project profitability (top 5)
  const projectProfit = filteredProjects.filter((p) => p.contractValue).map((p) => {
    const cost = p.actualCost || 0;
    const billed = p.billedAmount || 0;
    const profit = billed - cost;
    const margin = pct(profit, billed);
    return { id: p.id, name: p.name, contractValue: p.contractValue || 0, cost, billed, profit, margin, status: p.status };
  }).sort((a, b) => b.profit - a.profit).slice(0, 5);

  // Customer concentration (top 5 by WO count)
  const woByCustomer = {};
  filteredWOs.forEach((w) => { if (w.customerId) woByCustomer[w.customerId] = (woByCustomer[w.customerId] || 0) + 1; });
  const customerConcentration = Object.entries(woByCustomer).map(([cid, cnt]) => {
    const c = filteredCustomers.find((x) => x.id === cid);
    return { name: c?.name || "Unknown", count: cnt };
  }).sort((a, b) => b.count - a.count).slice(0, 5);

  return {
    rangeKey,
    dataThrough: now.toISOString(),
    kpis: [
      { key: "active_projects", label: "Active Projects", value: activeProjects.length, unit: "number", icon: "FolderKanban", format: "number" },
      { key: "open_work_orders", label: "Open Work Orders", value: openWOs.length, unit: "number", icon: "ClipboardList", format: "number" },
      { key: "work_orders_completed", label: "Completed WOs", value: completedWOs.length, unit: "number", icon: "CheckCircle", format: "number", comparison: { period: "previous_month" } },
      { key: "invoiced_revenue", label: "Revenue", value: invoicedRevenue, unit: "currency", icon: "Receipt", format: "currency", permissionKey: "analytics.viewRevenue" },
      { key: "estimated_cost", label: "Estimated Cost", value: sum(filteredEstimates, "total"), unit: "currency", icon: "Calculator", format: "currency", permissionKey: "analytics.viewRevenue" },
      { key: "actual_cost", label: "Actual Cost", value: totalCost, unit: "currency", icon: "DollarSign", format: "currency", permissionKey: "analytics.viewRevenue" },
      { key: "gross_profit", label: "Gross Profit", value: grossProfit, unit: "currency", icon: "TrendingUp", format: "currency", permissionKey: "analytics.viewMargins" },
      { key: "gross_margin", label: "Gross Margin", value: grossMargin, unit: "percentage", icon: "Percent", format: "percent", permissionKey: "analytics.viewMargins" },
      { key: "billable_hours", label: "Billable Hours", value: billableHours, unit: "hours", icon: "Clock", format: "number" },
      { key: "nonbillable_hours", label: "Non-Billable Hours", value: nonbillableHours, unit: "hours", icon: "Hourglass", format: "number" },
      { key: "crew_utilization", label: "Crew Utilization", value: crewUtilization, unit: "percentage", icon: "Users", format: "percent" },
      { key: "dlr_completion_rate", label: "DLR Completion", value: dlrCompletionRate, unit: "percentage", icon: "FileText", format: "percent" },
      { key: "jsa_compliance_rate", label: "JSA Compliance", value: jsaCompliance, unit: "percentage", icon: "ShieldCheck", format: "percent" },
      { key: "overdue_invoices", label: "Overdue Invoices", value: overdueInvoices.length, unit: "number", icon: "AlertTriangle", format: "number", severity: overdueInvoices.length > 0 ? "warning" : "ok" },
      { key: "inventory_below_reorder", label: "Below Reorder Point", value: inventoryBelowReorder, unit: "number", icon: "Package", format: "number", severity: inventoryBelowReorder > 0 ? "warning" : "ok" },
      { key: "asset_downtime", label: "Asset Downtime", value: assetDowntime, unit: "number", icon: "Wrench", format: "number", severity: assetDowntime > 0 ? "warning" : "ok" },
      { key: "documents_pending", label: "Docs Pending Approval", value: documentsPendingApproval.length, unit: "number", icon: "FileCheck", format: "number" },
      { key: "active_customers", label: "Active Customers", value: activeCustomers.length, unit: "number", icon: "Building2", format: "number" },
    ],
    charts: {
      revenueTrend,
      woStatusDist,
      arAging: aging,
      invoiceAging,
      laborTrend,
      safetyCompliance,
      inventoryRisk,
      docActivity,
      projectProfit,
      customerConcentration,
    },
  };
}

// ─── Operations Dashboard ─────────────────────────────────────────────────────

export async function getOperationsDashboard(orgId, rangeKey = "this_month") {
  const data = await loadOrgData(orgId);
  const { start, end } = getPeriodBounds(rangeKey);
  const now = new Date();

  const todayStart = new Date(now); todayStart.setHours(0, 0, 0, 0);
  const todayEnd = new Date(now); todayEnd.setHours(23, 59, 59, 999);

  const scheduledToday = data.workOrders.filter((w) => isInPeriod(w.scheduledStartAt || w.created_date, todayStart, todayEnd));
  const completedToday = data.workOrders.filter((w) => w.status === "completed" && isInPeriod(w.updated_date, todayStart, todayEnd));
  const openWOs = data.workOrders.filter((w) => !["completed", "cancelled"].includes(w.status));
  const unscheduled = openWOs.filter((w) => !w.scheduledStartAt);
  const emergency = openWOs.filter((w) => w.priority === "emergency");
  const overdue = openWOs.filter((w) => w.scheduledEndAt && new Date(w.scheduledEndAt) < now);
  const waitingParts = openWOs.filter((w) => {
    return data.inventoryReservations.some((r) => r.workOrderId === w.id && r.status === "open");
  });
  const reopened = data.workOrders.filter((w) => (w.reopenCount || 0) > 0);

  const completedInPeriod = data.workOrders.filter((w) => w.status === "completed" && isInPeriod(w.updated_date, start, end));
  const onTime = completedInPeriod.filter((w) => {
    if (!w.scheduledEndAt) return true;
    return new Date(w.updated_date) <= new Date(w.scheduledEndAt);
  });

  // WO by status
  const statusDist = ["open", "assigned", "dispatched", "in_progress", "completed", "cancelled", "on_hold"].map((s) => ({
    label: s.replace(/_/g, " "),
    value: data.workOrders.filter((w) => w.status === s).length,
  })).filter((d) => d.value > 0);

  // WO by priority
  const priorityDist = ["low", "normal", "high", "urgent", "emergency"].map((p) => ({
    label: p,
    value: data.workOrders.filter((w) => w.priority === p).length,
  })).filter((d) => d.value > 0);

  return {
    rangeKey,
    dataThrough: now.toISOString(),
    kpis: [
      { key: "scheduled_today", label: "Scheduled Today", value: scheduledToday.length, unit: "number", icon: "Calendar", format: "number" },
      { key: "completed_today", label: "Completed Today", value: completedToday.length, unit: "number", icon: "CheckCircle", format: "number" },
      { key: "wo_unscheduled", label: "Unscheduled", value: unscheduled.length, unit: "number", icon: "CalendarX", format: "number" },
      { key: "wo_emergency_open", label: "Emergency Open", value: emergency.length, unit: "number", icon: "AlertTriangle", format: "number", severity: emergency.length > 0 ? "emergency" : "ok" },
      { key: "wo_overdue_count", label: "Overdue", value: overdue.length, unit: "number", icon: "Clock", format: "number", severity: overdue.length > 0 ? "critical" : "ok" },
      { key: "wo_waiting_parts", label: "Waiting on Parts", value: waitingParts.length, unit: "number", icon: "Package", format: "number" },
      { key: "wo_completion_rate", label: "Completion Rate", value: pct(completedInPeriod.length, completedInPeriod.length + openWOs.length), unit: "percentage", icon: "Target", format: "percent" },
      { key: "wo_on_time_completion_rate", label: "On-Time Rate", value: pct(onTime.length, completedInPeriod.length), unit: "percentage", icon: "Timer", format: "percent" },
      { key: "wo_reopened", label: "Reopened WOs", value: reopened.length, unit: "number", icon: "RotateCcw", format: "number" },
    ],
    charts: { statusDist, priorityDist },
    lists: {
      overdue: overdue.slice(0, 10).map((w) => ({ id: w.id, number: w.workOrderNumber, title: w.title, priority: w.priority, scheduledEnd: w.scheduledEndAt, route: `/work-orders/${w.id}` })),
      emergency: emergency.slice(0, 10).map((w) => ({ id: w.id, number: w.workOrderNumber, title: w.title, customer: w.customerName, route: `/work-orders/${w.id}` })),
      waitingParts: waitingParts.slice(0, 10).map((w) => ({ id: w.id, number: w.workOrderNumber, title: w.title, route: `/work-orders/${w.id}` })),
    },
  };
}

// ─── Project Analytics ─────────────────────────────────────────────────────────

export async function getProjectAnalytics(orgId, rangeKey = "this_month") {
  const data = await loadOrgData(orgId);
  const now = new Date();

  const projects = data.projects.map((p) => {
    const cost = p.actualCost || 0;
    const billed = p.billedAmount || 0;
    const contract = p.contractValue || 0;
    const profit = billed - cost;
    const margin = pct(profit, billed);
    const costVariance = contract ? ((cost - contract) / contract) * 100 : 0;
    const scheduleVariance = p.plannedEndAt ? Math.round((new Date(p.plannedEndAt) - now) / 86400000) : null;

    let health = "on_track";
    if (p.status === "completed") health = "complete";
    else if (p.status === "on_hold") health = "on_hold";
    else if (margin < 0 || costVariance > 15) health = "off_track";
    else if (margin < 10 || costVariance > 5 || (scheduleVariance !== null && scheduleVariance < 7)) health = "at_risk";

    const woCount = data.workOrders.filter((w) => w.projectId === p.id).length;
    const completedWOs = data.workOrders.filter((w) => w.projectId === p.id && w.status === "completed").length;

    return {
      id: p.id, name: p.name, projectNumber: p.projectNumber, status: p.status, customerName: p.customerName,
      contractValue: contract, actualCost: cost, billedAmount: billed, profit, margin,
      costVariance, scheduleVariance, health, woCount, completedWOs,
      progressPercent: p.progressPercent || 0, projectManagerName: p.projectManagerName,
      route: `/projects/${p.id}`,
    };
  });

  const healthDist = ["on_track", "at_risk", "off_track", "on_hold", "complete"].map((h) => ({
    label: h.replace(/_/g, " "),
    value: projects.filter((p) => p.health === h).length,
  })).filter((d) => d.value > 0);

  return {
    rangeKey,
    dataThrough: now.toISOString(),
    kpis: [
      { key: "total_projects", label: "Total Projects", value: projects.length, unit: "number", icon: "FolderKanban", format: "number" },
      { key: "active_projects", label: "Active Projects", value: projects.filter((p) => p.status === "active").length, unit: "number", icon: "Play", format: "number" },
      { key: "avg_margin", label: "Avg Project Margin", value: projects.length ? projects.reduce((a, p) => a + p.margin, 0) / projects.length : 0, unit: "percentage", icon: "Percent", format: "percent", permissionKey: "analytics.viewMargins" },
      { key: "total_contract_value", label: "Total Contract Value", value: sum(projects, "contractValue"), unit: "currency", icon: "DollarSign", format: "currency", permissionKey: "analytics.viewRevenue" },
      { key: "at_risk_projects", label: "At-Risk Projects", value: projects.filter((p) => p.health === "at_risk").length, unit: "number", icon: "AlertTriangle", format: "number", severity: "warning" },
      { key: "off_track_projects", label: "Off-Track Projects", value: projects.filter((p) => p.health === "off_track").length, unit: "number", icon: "AlertOctagon", format: "number", severity: "critical" },
    ],
    charts: { healthDist },
    projects: projects.sort((a, b) => a.health.localeCompare(b.health) || b.costVariance - a.costVariance),
  };
}

// ─── Financial Analytics ───────────────────────────────────────────────────────

export async function getFinancialDashboard(orgId, rangeKey = "this_month") {
  const data = await loadOrgData(orgId);
  const { start, end } = getPeriodBounds(rangeKey);
  const now = new Date();

  const validInvoices = data.invoices.filter((i) => i.status !== "void");
  const periodInvoices = validInvoices.filter((i) => isInPeriod(i.created_date, start, end));
  const periodPayments = data.payments.filter((p) => isInPeriod(p.paymentDate || p.created_date, start, end));

  const invoicedRevenue = sum(periodInvoices, "totalAmount");
  const cashCollected = sum(periodPayments, "amount");
  const arOutstanding = sum(validInvoices.filter((i) => i.status !== "paid"), "balanceDue");
  const arPastDue = sum(validInvoices.filter((i) => i.status !== "paid" && i.dueDate && new Date(i.dueDate) < now), "balanceDue");

  // DSO calculation (90-day rolling)
  const ninetyDaysAgo = new Date(now); ninetyDaysAgo.setDate(now.getDate() - 90);
  const last90Invoices = validInvoices.filter((i) => isInPeriod(i.created_date, ninetyDaysAgo, now));
  const avgDailyInvoiced = sum(last90Invoices, "totalAmount") / 90;
  const dso = avgDailyInvoiced > 0 ? arOutstanding / avgDailyInvoiced : 0;

  // AR Aging
  const aging = { current: 0, days30: 0, days60: 0, days90: 0, days90plus: 0 };
  validInvoices.filter((i) => i.status !== "paid" && (i.balanceDue || 0) > 0).forEach((inv) => {
    const due = inv.dueDate ? new Date(inv.dueDate) : null;
    if (!due) { aging.current += inv.balanceDue || 0; return; }
    const daysPast = Math.floor((now - due) / 86400000);
    if (daysPast <= 0) aging.current += inv.balanceDue || 0;
    else if (daysPast <= 30) aging.days30 += inv.balanceDue || 0;
    else if (daysPast <= 60) aging.days60 += inv.balanceDue || 0;
    else if (daysPast <= 90) aging.days90 += inv.balanceDue || 0;
    else aging.days90plus += inv.balanceDue || 0;
  });

  // Revenue vs Collection trend
  const trend = [];
  for (let i = 5; i >= 0; i--) {
    const mStart = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const mEnd = new Date(now.getFullYear(), now.getMonth() - i + 1, 0, 23, 59, 59);
    const mInv = validInvoices.filter((inv) => isInPeriod(inv.created_date, mStart, mEnd));
    const mPay = data.payments.filter((p) => isInPeriod(p.paymentDate || p.created_date, mStart, mEnd));
    trend.push({
      label: mStart.toLocaleDateString("en-US", { month: "short" }),
      invoiced: sum(mInv, "totalAmount"),
      collected: sum(mPay, "amount"),
    });
  }

  // Overdue invoices
  const overdueInvoices = validInvoices.filter((i) => i.status !== "paid" && i.dueDate && new Date(i.dueDate) < now && (i.balanceDue || 0) > 0)
    .sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate))
    .slice(0, 10)
    .map((i) => ({ id: i.id, number: i.invoiceNumber, customer: i.customerName, amount: i.balanceDue, dueDate: i.dueDate, route: `/financial/invoices/${i.id}` }));

  return {
    rangeKey,
    dataThrough: now.toISOString(),
    kpis: [
      { key: "invoiced_revenue", label: "Invoiced Revenue", value: invoicedRevenue, unit: "currency", icon: "Receipt", format: "currency", permissionKey: "analytics.viewRevenue" },
      { key: "cash_collected", label: "Cash Collected", value: cashCollected, unit: "currency", icon: "Banknote", format: "currency", permissionKey: "analytics.viewPayments" },
      { key: "ar_outstanding", label: "AR Outstanding", value: arOutstanding, unit: "currency", icon: "DollarSign", format: "currency", permissionKey: "analytics.viewAccountsReceivable" },
      { key: "ar_past_due", label: "Past Due Balance", value: arPastDue, unit: "currency", icon: "AlertTriangle", format: "currency", permissionKey: "analytics.viewAccountsReceivable", severity: arPastDue > 0 ? "warning" : "ok" },
      { key: "dso", label: "Days Sales Outstanding", value: dso, unit: "days", icon: "CalendarClock", format: "number", permissionKey: "analytics.viewAccountsReceivable" },
      { key: "avg_invoice_value", label: "Avg Invoice Value", value: periodInvoices.length ? invoicedRevenue / periodInvoices.length : 0, unit: "currency", icon: "FileText", format: "currency", permissionKey: "analytics.viewRevenue" },
    ],
    charts: { aging, trend },
    lists: { overdueInvoices },
  };
}

// ─── Workforce Analytics ───────────────────────────────────────────────────────

export async function getWorkforceDashboard(orgId, rangeKey = "this_month") {
  const data = await loadOrgData(orgId);
  const now = new Date();

  // DLR-based labor data — we use DlrLaborEntry if available, otherwise estimate from DLRs
  const laborEntries = data.dlrs.filter((d) => d.laborEntriesJson);
  let totalRegular = 0, totalOT = 0, totalDouble = 0, totalTravel = 0, totalStandby = 0;
  const crewHours = {};

  data.dlrs.forEach((dlr) => {
    try {
      const entries = dlr.laborEntriesJson ? JSON.parse(dlr.laborEntriesJson) : [];
      entries.forEach((e) => {
        totalRegular += Number(e.regularHours) || 0;
        totalOT += Number(e.overtimeHours) || 0;
        totalDouble += Number(e.doubleTimeHours) || 0;
        totalTravel += Number(e.travelHours) || 0;
        totalStandby += Number(e.standbyHours) || 0;
        if (e.crewId) {
          if (!crewHours[e.crewId]) crewHours[e.crewId] = { regular: 0, ot: 0, total: 0, name: e.crewName || "—" };
          crewHours[e.crewId].regular += Number(e.regularHours) || 0;
          crewHours[e.crewId].ot += (Number(e.overtimeHours) || 0) + (Number(e.doubleTimeHours) || 0);
          crewHours[e.crewId].total += (Number(e.regularHours) || 0) + (Number(e.overtimeHours) || 0) + (Number(e.doubleTimeHours) || 0);
        }
      });
    } catch (_) { /* skip malformed */ }
  });

  const totalHours = totalRegular + totalOT + totalDouble;
  const overtimePct = pct(totalOT + totalDouble, totalHours);
  const activeCrews = data.crews.filter((c) => c.status === "active");

  const crewUtilization = Object.entries(crewHours).map(([cid, h]) => {
    const crew = data.crews.find((c) => c.id === cid);
    const available = (crew?.memberCount || 1) * 40; // assume 40h/week default
    return { name: h.name || crew?.name || "—", regular: h.regular, overtime: h.ot, total: h.total, utilization: pct(h.total, available), available };
  }).sort((a, b) => b.total - a.total);

  return {
    rangeKey,
    dataThrough: now.toISOString(),
    kpis: [
      { key: "total_worked_hours", label: "Total Worked Hours", value: totalHours, unit: "hours", icon: "Clock", format: "number" },
      { key: "overtime_hours", label: "Overtime Hours", value: totalOT + totalDouble, unit: "hours", icon: "AlertCircle", format: "number", permissionKey: "analytics.viewOvertime", severity: overtimePct > 20 ? "warning" : "ok" },
      { key: "overtime_percentage", label: "Overtime %", value: overtimePct, unit: "percentage", icon: "Percent", format: "percent", permissionKey: "analytics.viewOvertime" },
      { key: "travel_hours", label: "Travel Hours", value: totalTravel, unit: "hours", icon: "MapPin", format: "number" },
      { key: "standby_hours", label: "Standby Hours", value: totalStandby, unit: "hours", icon: "Hourglass", format: "number" },
      { key: "active_crews", label: "Active Crews", value: activeCrews.length, unit: "number", icon: "Users", format: "number" },
    ],
    charts: { crewUtilization },
  };
}

// ─── Safety Analytics ──────────────────────────────────────────────────────────

export async function getSafetyDashboard(orgId, rangeKey = "this_month") {
  const data = await loadOrgData(orgId);
  const { start, end } = getPeriodBounds(rangeKey);
  const now = new Date();

  const periodJSAs = data.jsas.filter((j) => isInPeriod(j.created_date, start, end));
  const completedJSAs = data.jsas.filter((j) => ["approved", "acknowledged"].includes(j.status));
  const pendingJSAs = data.jsAs?.filter((j) => j.status === "pending") || [];
  const periodIncidents = data.incidents.filter((i) => isInPeriod(i.incidentDate || i.created_date, start, end));
  const nearMisses = periodIncidents.filter((i) => i.incidentType === "near_miss");

  const jsaCompliance = pct(completedJSAs.length, data.jsas.length);

  // Hazard distribution from JSA hazard entries
  const hazardLevels = { low: 0, medium: 0, high: 0, critical: 0 };
  data.jsas.forEach((j) => {
    try {
      const hazards = j.hazardsJson ? JSON.parse(j.hazardsJson) : [];
      hazards.forEach((h) => {
        const level = h.residualRiskLevel || h.initialRiskLevel || "medium";
        if (hazardLevels[level] !== undefined) hazardLevels[level]++;
      });
    } catch (_) { /* skip */ }
  });

  const incidentTypeDist = ["incident", "near_miss", "safety_observation", "property_damage", "environmental", "first_aid", "lost_time"].map((t) => ({
    label: t.replace(/_/g, " "),
    value: data.incidents.filter((i) => i.incidentType === t).length,
  })).filter((d) => d.value > 0);

  return {
    rangeKey,
    dataThrough: now.toISOString(),
    kpis: [
      { key: "jsa_completion_count", label: "JSAs Completed", value: completedJSAs.length, unit: "number", icon: "ShieldCheck", format: "number" },
      { key: "jsa_compliance_rate", label: "JSA Compliance", value: jsaCompliance, unit: "percentage", icon: "CheckShield", format: "percent" },
      { key: "incident_count", label: "Incidents", value: periodIncidents.length, unit: "number", icon: "AlertOctagon", format: "number", severity: periodIncidents.length > 0 ? "warning" : "ok" },
      { key: "near_miss_count", label: "Near Misses", value: nearMisses.length, unit: "number", icon: "Eye", format: "number" },
      { key: "high_risk_hazards", label: "High-Risk Hazards", value: hazardLevels.high + hazardLevels.critical, unit: "number", icon: "AlertTriangle", format: "number", severity: hazardLevels.critical > 0 ? "critical" : "ok" },
      { key: "critical_hazards", label: "Critical Hazards", value: hazardLevels.critical, unit: "number", icon: "Flame", format: "number", severity: hazardLevels.critical > 0 ? "critical" : "ok" },
    ],
    charts: { hazardLevels, incidentTypeDist },
  };
}

// ─── Inventory Analytics ───────────────────────────────────────────────────────

export async function getInventoryDashboard(orgId, rangeKey = "this_month") {
  const data = await loadOrgData(orgId);
  const now = new Date();

  const inventoryValue = data.inventoryItems.reduce((acc, i) => acc + ((i.quantityOnHand || 0) * (i.unitCost || 0)), 0);
  const lowStock = data.inventoryItems.filter((i) => (i.quantityAvailable || 0) <= (i.reorderPoint || 0));
  const stockouts = data.inventoryItems.filter((i) => (i.quantityAvailable || 0) <= 0);

  const openPOs = data.purchaseOrders.filter((p) => !["received", "cancelled", "closed"].includes(p.status));
  const latePOs = openPOs.filter((p) => p.expectedDate && new Date(p.expectedDate) < now);

  const poStatusDist = ["draft", "pending_approval", "approved", "partially_received", "received", "cancelled"].map((s) => ({
    label: s.replace(/_/g, " "),
    value: data.purchaseOrders.filter((p) => p.status === s).length,
  })).filter((d) => d.value > 0);

  // Top vendors by PO spend
  const vendorSpend = {};
  data.purchaseOrders.filter((p) => p.status !== "cancelled").forEach((p) => {
    const vid = p.vendorId || "unknown";
    if (!vendorSpend[vid]) vendorSpend[vid] = { name: p.vendorName || "—", total: 0, count: 0 };
    vendorSpend[vid].total += p.totalAmount || 0;
    vendorSpend[vid].count++;
  });
  const topVendors = Object.values(vendorSpend).sort((a, b) => b.total - a.total).slice(0, 5);

  return {
    rangeKey,
    dataThrough: now.toISOString(),
    kpis: [
      { key: "inventory_value", label: "Inventory Value", value: inventoryValue, unit: "currency", icon: "DollarSign", format: "currency", permissionKey: "analytics.viewInventory" },
      { key: "total_items", label: "Total Items", value: data.inventoryItems.length, unit: "number", icon: "Package", format: "number" },
      { key: "low_stock_count", label: "Low Stock Items", value: lowStock.length, unit: "number", icon: "AlertTriangle", format: "number", severity: lowStock.length > 0 ? "warning" : "ok" },
      { key: "stockout_count", label: "Stockout Items", value: stockouts.length, unit: "number", icon: "XCircle", format: "number", severity: stockouts.length > 0 ? "critical" : "ok" },
      { key: "po_open_count", label: "Open POs", value: openPOs.length, unit: "number", icon: "ShoppingCart", format: "number" },
      { key: "po_late_count", label: "Late POs", value: latePOs.length, unit: "number", icon: "Clock", format: "number", severity: latePOs.length > 0 ? "warning" : "ok" },
    ],
    charts: { poStatusDist, topVendors },
    lists: {
      lowStock: lowStock.slice(0, 10).map((i) => ({ id: i.id, name: i.name, available: i.quantityAvailable, reorderPoint: i.reorderPoint, route: `/inventory/${i.id}` })),
      stockouts: stockouts.slice(0, 10).map((i) => ({ id: i.id, name: i.name, route: `/inventory/${i.id}` })),
    },
  };
}

// ─── Asset & Fleet Analytics ──────────────────────────────────────────────────

export async function getAssetFleetDashboard(orgId, rangeKey = "this_month") {
  const data = await loadOrgData(orgId);
  const now = new Date();

  const activeAssets = data.assets.filter((a) => a.status === "active" || a.status === "in_service");
  const assignedAssets = data.assets.filter((a) => a.status === "assigned" || a.assignmentStatus === "assigned");
  const outOfService = data.assets.filter((a) => a.status === "out_of_service" || a.status === "repair");

  const overdueMaintenance = data.maintenanceRecords.filter((m) => m.status !== "completed" && m.dueDate && new Date(m.dueDate) < now);
  const overdueCalibration = data.calibrationRecords.filter((c) => c.status !== "completed" && c.dueDate && new Date(c.dueDate) < now);

  const activeVehicles = data.fleetVehicles.filter((v) => v.status === "active");

  const assetStatusDist = ["active", "in_service", "assigned", "out_of_service", "repair", "retired"].map((s) => ({
    label: s.replace(/_/g, " "),
    value: data.assets.filter((a) => a.status === s).length,
  })).filter((d) => d.value > 0);

  return {
    rangeKey,
    dataThrough: now.toISOString(),
    kpis: [
      { key: "total_assets", label: "Total Assets", value: data.assets.length, unit: "number", icon: "Wrench", format: "number" },
      { key: "asset_utilization_rate", label: "Asset Utilization", value: pct(assignedAssets.length, activeAssets.length), unit: "percentage", icon: "TrendingUp", format: "percent" },
      { key: "asset_maintenance_overdue", label: "Overdue Maintenance", value: overdueMaintenance.length, unit: "number", icon: "AlertTriangle", format: "number", severity: overdueMaintenance.length > 0 ? "critical" : "ok" },
      { key: "calibration_overdue", label: "Overdue Calibrations", value: overdueCalibration.length, unit: "number", icon: "Gauge", format: "number", severity: overdueCalibration.length > 0 ? "critical" : "ok" },
      { key: "out_of_service", label: "Out of Service", value: outOfService.length, unit: "number", icon: "XCircle", format: "number" },
      { key: "fleet_vehicle_count", label: "Fleet Vehicles", value: activeVehicles.length, unit: "number", icon: "Truck", format: "number" },
    ],
    charts: { assetStatusDist },
  };
}

// ─── Customer Analytics ────────────────────────────────────────────────────────

export async function getCustomerDashboard(orgId, rangeKey = "this_month") {
  const data = await loadOrgData(orgId);
  const now = new Date();

  const activeCustomers = data.customers.filter((c) => c.status === "active");
  const newCustomers = data.customers.filter((c) => isInPeriod(c.created_date, getPeriodBounds("last_90_days").start, now));

  // WO count and revenue per customer
  const customerStats = data.customers.map((c) => {
    const wos = data.workOrders.filter((w) => w.customerId === c.id);
    const invoices = data.invoices.filter((i) => i.customerId === c.id && i.status !== "void");
    const payments = data.payments.filter((p) => p.customerId === c.id);
    const revenue = sum(invoices, "totalAmount");
    const collected = sum(payments, "amount");
    const outstanding = sum(invoices.filter((i) => i.status !== "paid"), "balanceDue");
    const margin = revenue ? pct(collected - (c.totalCost || 0), revenue) : 0;

    // Health indicator
    let health = "healthy";
    if (outstanding > revenue * 0.3) health = "at_risk";
    if (outstanding > revenue * 0.5 || wos.filter((w) => w.status === "open" && new Date(w.scheduledEndAt || w.created_date) < now).length > 3) health = "critical";

    return { id: c.id, name: c.name, status: c.status, woCount: wos.length, revenue, collected, outstanding, margin, health, type: c.customerType, route: `/customers/${c.id}` };
  }).sort((a, b) => b.revenue - a.revenue);

  const healthDist = ["healthy", "at_risk", "critical"].map((h) => ({
    label: h.replace(/_/g, " "),
    value: customerStats.filter((c) => c.health === h).length,
  })).filter((d) => d.value > 0);

  return {
    rangeKey,
    dataThrough: now.toISOString(),
    kpis: [
      { key: "active_customers", label: "Active Customers", value: activeCustomers.length, unit: "number", icon: "Building2", format: "number" },
      { key: "new_customers_90d", label: "New Customers (90d)", value: newCustomers.length, unit: "number", icon: "UserPlus", format: "number" },
      { key: "total_revenue", label: "Total Invoiced", value: sum(customerStats, "revenue"), unit: "currency", icon: "DollarSign", format: "currency", permissionKey: "analytics.viewRevenue" },
      { key: "total_collected", label: "Total Collected", value: sum(customerStats, "collected"), unit: "currency", icon: "Banknote", format: "currency", permissionKey: "analytics.viewPayments" },
      { key: "ar_outstanding", label: "AR Outstanding", value: sum(customerStats, "outstanding"), unit: "currency", icon: "AlertCircle", format: "currency", permissionKey: "analytics.viewAccountsReceivable" },
      { key: "at_risk_customers", label: "At-Risk Customers", value: customerStats.filter((c) => c.health !== "healthy").length, unit: "number", icon: "AlertTriangle", format: "number", severity: "warning" },
    ],
    charts: { healthDist },
    customers: customerStats.slice(0, 15),
  };
}

// ─── Compliance Analytics ──────────────────────────────────────────────────────

export async function getComplianceDashboard(orgId, rangeKey = "this_month") {
  const data = await loadOrgData(orgId);
  const now = new Date();

  const expiredPermits = data.permits.filter((p) => p.expirationDate && new Date(p.expirationDate) < now && p.status === "active");
  const expiringPermits = data.permits.filter((p) => {
    if (!p.expirationDate || p.status !== "active") return false;
    const days = Math.floor((new Date(p.expirationDate) - now) / 86400000);
    return days >= 0 && days <= 30;
  });

  const activeSOPs = data.sops.filter((s) => s.status === "active");
  const docsByCategory = {};
  data.documents.filter((d) => !d.isDeleted).forEach((d) => {
    const cat = d.categoryName || "Uncategorized";
    docsByCategory[cat] = (docsByCategory[cat] || 0) + 1;
  });

  const ocrCompleted = data.documents.filter((d) => d.ocrStatus === "completed");
  const ocrRequired = data.documents.filter((d) => d.ocrStatus !== "not_required" && !d.isDeleted);
  const ocrRate = pct(ocrCompleted.length, ocrRequired.length);

  const docStatusDist = ["draft", "in_review", "pending_approval", "approved", "archived", "expired"].map((s) => ({
    label: s.replace(/_/g, " "),
    value: data.documents.filter((d) => d.status === s && !d.isDeleted).length,
  })).filter((d) => d.value > 0);

  return {
    rangeKey,
    dataThrough: now.toISOString(),
    kpis: [
      { key: "document_count", label: "Total Documents", value: data.documents.filter((d) => !d.isDeleted).length, unit: "number", icon: "FolderOpen", format: "number" },
      { key: "ocr_completion_rate", label: "OCR Completion", value: ocrRate, unit: "percentage", icon: "ScanText", format: "percent" },
      { key: "active_sops", label: "Active SOPs", value: activeSOPs.length, unit: "number", icon: "FileCheck", format: "number" },
      { key: "expired_permits", label: "Expired Permits", value: expiredPermits.length, unit: "number", icon: "XCircle", format: "number", severity: expiredPermits.length > 0 ? "critical" : "ok" },
      { key: "expiring_permits", label: "Expiring (30d)", value: expiringPermits.length, unit: "number", icon: "Clock", format: "number", severity: expiringPermits.length > 0 ? "warning" : "ok" },
      { key: "legal_holds", label: "Legal Holds", value: data.documents.filter((d) => d.isLegalHold).length, unit: "number", icon: "Scale", format: "number" },
    ],
    charts: {
      docStatusDist,
      docsByCategory: Object.entries(docsByCategory).map(([label, value]) => ({ label, value })),
    },
  };
}

// ─── Management Action Queue ───────────────────────────────────────────────────

export async function getManagementActionQueue(orgId) {
  const data = await loadOrgData(orgId);
  const now = new Date();
  const actions = [];

  // Emergency WO unassigned
  data.workOrders.filter((w) => w.priority === "emergency" && !["completed", "cancelled"].includes(w.status) && !w.assignedCrewId).forEach((w) => {
    actions.push({ sourceType: "work_order", sourceId: w.id, sourceNumber: w.workOrderNumber, sourceName: w.title, ruleKey: "emergency_wo_unassigned", severity: "emergency", title: `Emergency WO Unassigned: ${w.workOrderNumber}`, reason: "Emergency priority work order has no crew assigned", dueAt: w.scheduledEndAt, destinationRoute: `/work-orders/${w.id}`, ageHours: w.created_date ? Math.floor((now - new Date(w.created_date)) / 3600000) : 0 });
  });

  // WO overdue
  data.workOrders.filter((w) => !["completed", "cancelled"].includes(w.status) && w.scheduledEndAt && new Date(w.scheduledEndAt) < now).forEach((w) => {
    actions.push({ sourceType: "work_order", sourceId: w.id, sourceNumber: w.workOrderNumber, sourceName: w.title, ruleKey: "wo_overdue", severity: "critical", title: `WO Overdue: ${w.workOrderNumber}`, reason: "Open work order past its due date", dueAt: w.scheduledEndAt, destinationRoute: `/work-orders/${w.id}`, ageHours: w.scheduledEndAt ? Math.floor((now - new Date(w.scheduledEndAt)) / 3600000) : 0 });
  });

  // WO waiting on parts
  data.workOrders.filter((w) => !["completed", "cancelled"].includes(w.status) && data.inventoryReservations.some((r) => r.workOrderId === w.id && r.status === "open")).forEach((w) => {
    actions.push({ sourceType: "work_order", sourceId: w.id, sourceNumber: w.workOrderNumber, sourceName: w.title, ruleKey: "wo_waiting_parts", severity: "warning", title: `WO Waiting on Parts: ${w.workOrderNumber}`, reason: "Work order has unfulfilled material reservations", destinationRoute: `/work-orders/${w.id}`, ageHours: w.created_date ? Math.floor((now - new Date(w.created_date)) / 3600000) : 0 });
  });

  // Inventory stockout
  data.inventoryItems.filter((i) => (i.quantityAvailable || 0) <= 0).slice(0, 20).forEach((i) => {
    actions.push({ sourceType: "inventory", sourceId: i.id, sourceNumber: i.itemNumber, sourceName: i.name, ruleKey: "inventory_stockout", severity: "critical", title: `Stockout: ${i.name}`, reason: "Inventory item has zero available quantity", destinationRoute: `/inventory/${i.id}`, ageHours: 0 });
  });

  // PO late
  data.purchaseOrders.filter((p) => !["received", "cancelled", "closed"].includes(p.status) && p.expectedDate && new Date(p.expectedDate) < now).forEach((p) => {
    actions.push({ sourceType: "purchase_order", sourceId: p.id, sourceNumber: p.poNumber, sourceName: p.vendorName, ruleKey: "po_late", severity: "warning", title: `PO Late: ${p.poNumber}`, reason: "Open purchase order past expected delivery date", dueAt: p.expectedDate, destinationRoute: `/purchase-orders/${p.id}`, ageHours: p.expectedDate ? Math.floor((now - new Date(p.expectedDate)) / 3600000) : 0 });
  });

  // Maintenance overdue
  data.maintenanceRecords.filter((m) => m.status !== "completed" && m.dueDate && new Date(m.dueDate) < now).forEach((m) => {
    actions.push({ sourceType: "asset", sourceId: m.assetId, sourceNumber: m.workOrderNumber, sourceName: m.assetName, ruleKey: "maintenance_overdue", severity: "critical", title: `Maintenance Overdue: ${m.assetName || m.assetId}`, reason: "Asset has overdue maintenance task", dueAt: m.dueDate, destinationRoute: `/maintenance`, ageHours: m.dueDate ? Math.floor((now - new Date(m.dueDate)) / 3600000) : 0 });
  });

  // Calibration expired
  data.calibrationRecords.filter((c) => c.status !== "completed" && c.dueDate && new Date(c.dueDate) < now).forEach((c) => {
    actions.push({ sourceType: "calibration", sourceId: c.assetId, sourceNumber: c.calibrationNumber, sourceName: c.assetName, ruleKey: "calibration_expired", severity: "critical", title: `Calibration Expired: ${c.assetName || c.assetId}`, reason: "Asset calibration is past due", dueAt: c.dueDate, destinationRoute: `/maintenance`, ageHours: c.dueDate ? Math.floor((now - new Date(c.dueDate)) / 3600000) : 0 });
  });

  // Invoice overdue
  data.invoices.filter((i) => i.status !== "void" && i.status !== "paid" && i.dueDate && new Date(i.dueDate) < now && (i.balanceDue || 0) > 0).forEach((i) => {
    actions.push({ sourceType: "invoice", sourceId: i.id, sourceNumber: i.invoiceNumber, sourceName: i.customerName, ruleKey: "invoice_overdue", severity: "warning", title: `Invoice Overdue: ${i.invoiceNumber}`, reason: `Invoice past due with $${(i.balanceDue || 0).toFixed(2)} outstanding`, dueAt: i.dueDate, destinationRoute: `/financial/invoices/${i.id}`, ageHours: i.dueDate ? Math.floor((now - new Date(i.dueDate)) / 3600000) : 0 });
  });

  // Expired permits (compliance)
  data.permits.filter((p) => p.status === "active" && p.expirationDate && new Date(p.expirationDate) < now).forEach((p) => {
    actions.push({ sourceType: "compliance", sourceId: p.id, sourceNumber: p.permitNumber, sourceName: p.title, ruleKey: "compliance_overdue", severity: "critical", title: `Permit Expired: ${p.permitNumber}`, reason: `Permit expired on ${new Date(p.expirationDate).toLocaleDateString()}`, dueAt: p.expirationDate, destinationRoute: `/documents`, ageHours: p.expirationDate ? Math.floor((now - new Date(p.expirationDate)) / 3600000) : 0 });
  });

  // Sort by severity then age
  const severityOrder = { emergency: 0, critical: 1, warning: 2, info: 3 };
  actions.sort((a, b) => (severityOrder[a.severity] - severityOrder[b.severity]) || (b.ageHours - a.ageHours));

  return actions;
}

// ─── Metric Snapshot Computation ──────────────────────────────────────────────

export async function refreshMetricSnapshots(orgId) {
  const exec = await getExecutiveDashboard(orgId, "this_month");
  const ops = await getOperationsDashboard(orgId, "this_month");
  const fin = await getFinancialDashboard(orgId, "this_month");
  const now = new Date();
  const periodStart = new Date(now.getFullYear(), now.getMonth(), 1).toISOString().split("T")[0];
  const periodEnd = now.toISOString().split("T")[0];

  const snapshots = [
    ...exec.kpis.map((k) => ({ metricKey: k.key, metricKey_value: k.value, scopeType: "organization" })),
    ...ops.kpis.map((k) => ({ metricKey: k.key, metricKey_value: k.value, scopeType: "organization" })),
    ...fin.kpis.map((k) => ({ metricKey: k.key, metricKey_value: k.value, scopeType: "organization" })),
  ];

  // Write snapshots
  const snapshotRecords = snapshots.map((s) => ({
    organizationId: orgId,
    metricKey: s.metricKey,
    metricDefinitionId: s.metricKey,
    scopeType: s.scopeType,
    periodStart,
    periodEnd,
    periodType: "month",
    valueDecimal: s.metricKey_value,
    valueCurrency: typeof s.metricKey_value === "number" && s.metricKey_value > 100 ? s.metricKey_value : undefined,
    valueCount: typeof s.metricKey_value === "number" && s.metricKey_value <= 100 ? s.metricKey_value : undefined,
    dataThrough: now.toISOString(),
    calculatedAt: now.toISOString(),
    dataQualityStatus: "ok",
  }));

  // Create refresh run record
  const run = await base44.entities.AnalyticsRefreshRun.create({
    organizationId: orgId,
    refreshType: "incremental",
    domain: "all",
    status: "running",
    startedAt: now.toISOString(),
    triggeredByName: "System",
  });

  try {
    // Delete old org-level snapshots for this period, then insert new ones
    await base44.entities.MetricSnapshot.deleteMany({
      organizationId: orgId,
      scopeType: "organization",
      periodStart,
      periodEnd,
    });
    if (snapshotRecords.length > 0) {
      await base44.entities.MetricSnapshot.bulkCreate(snapshotRecords);
    }

    await base44.entities.AnalyticsRefreshRun.update(run.id, {
      status: "completed",
      completedAt: new Date().toISOString(),
      recordsRead: 1,
      recordsWritten: snapshotRecords.length,
      metricsCalculated: snapshotRecords.length,
    });

    return { success: true, metricsCalculated: snapshotRecords.length, runId: run.id };
  } catch (err) {
    await base44.entities.AnalyticsRefreshRun.update(run.id, {
      status: "failed",
      completedAt: new Date().toISOString(),
      failureMessage: err.message,
    });
    throw err;
  }
}

// ─── Seed Metric Definitions ───────────────────────────────────────────────────

export async function seedMetricDefinitions(orgId) {
  const existing = await base44.entities.MetricDefinition.filter({ organizationId: orgId });
  if (existing.length > 0) return { skipped: true, count: existing.length };

  const records = METRIC_CATALOG.map((m) => ({
    organizationId: orgId,
    metricKey: m.key,
    name: m.name,
    description: m.description,
    businessPurpose: m.description,
    formulaDefinition: m.formula,
    sourceDomain: m.domain,
    aggregationType: m.aggregationType,
    unitType: m.unitType,
    permissionKey: m.permissionKey,
    refreshPolicy: m.refreshPolicy,
    version: 1,
    status: "active",
    effectiveFrom: new Date().toISOString().split("T")[0],
  }));

  await base44.entities.MetricDefinition.bulkCreate(records);
  return { created: records.length };
}