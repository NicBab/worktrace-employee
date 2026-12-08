// Analytics configuration: metric catalog, dashboard templates, reporting domains.

// ─── Metric Catalog Definitions ───────────────────────────────────────────────
// Each metric has a documented definition. This is the single source of truth for KPI formulas.

export const METRIC_CATALOG = [
  // Executive
  { key: "active_projects", name: "Active Projects", domain: "projects", unitType: "number", aggregationType: "count", formula: "Count of projects with status 'active'", refreshPolicy: "periodic", permissionKey: "analytics.viewProjects", description: "Number of projects currently in active status." },
  { key: "work_orders_completed", name: "Work Orders Completed", domain: "work_orders", unitType: "number", aggregationType: "count", formula: "Count of work orders with status 'completed' in period", refreshPolicy: "periodic", permissionKey: "analytics.viewOperations", description: "Total work orders marked completed in the selected period." },
  { key: "backlog_value", name: "Backlog Value", domain: "financial", unitType: "currency", aggregationType: "sum", formula: "Sum of approved contract values for open projects", refreshPolicy: "periodic", permissionKey: "analytics.viewRevenue", description: "Total approved contract value of open (uncompleted) projects." },
  { key: "unbilled_revenue", name: "Unbilled Revenue", domain: "financial", unitType: "currency", aggregationType: "sum", formula: "Sum of billing candidates not yet invoiced", refreshPolicy: "periodic", permissionKey: "analytics.viewRevenue", description: "Earned but unbilled work across all active projects." },
  { key: "invoiced_revenue", name: "Invoiced Revenue", domain: "financial", unitType: "currency", aggregationType: "sum", formula: "Sum of invoice totals in period", refreshPolicy: "periodic", permissionKey: "analytics.viewRevenue", description: "Total amount invoiced in the selected period." },
  { key: "cash_collected", name: "Cash Collected", domain: "financial", unitType: "currency", aggregationType: "sum", formula: "Sum of payment amounts in period", refreshPolicy: "periodic", permissionKey: "analytics.viewPayments", description: "Total cash received from payments in the selected period." },
  { key: "gross_profit", name: "Gross Profit", domain: "financial", unitType: "currency", aggregationType: "sum", formula: "Invoiced revenue - actual cost", refreshPolicy: "periodic", permissionKey: "analytics.viewMargins", description: "Invoiced revenue minus actual project costs." },
  { key: "gross_margin", name: "Gross Margin", domain: "financial", unitType: "percentage", aggregationType: "ratio", formula: "(Gross Profit / Invoiced Revenue) * 100", refreshPolicy: "periodic", permissionKey: "analytics.viewMargins", description: "Gross profit as a percentage of invoiced revenue." },

  // Operations
  { key: "wo_completion_rate", name: "Work Order Completion Rate", domain: "work_orders", unitType: "percentage", aggregationType: "percentage", formula: "(Completed WOs / Total WOs in period) * 100", refreshPolicy: "periodic", permissionKey: "analytics.viewOperations", description: "Percentage of work orders completed out of total in period." },
  { key: "wo_on_time_completion_rate", name: "On-Time Completion Rate", domain: "work_orders", unitType: "percentage", aggregationType: "percentage", formula: "(WOs completed by due date / Total completed) * 100", refreshPolicy: "periodic", permissionKey: "analytics.viewOperations", description: "Percentage of work orders completed on or before their due date." },
  { key: "wo_open_count", name: "Open Work Orders", domain: "work_orders", unitType: "number", aggregationType: "count", formula: "Count of WOs not in terminal status", refreshPolicy: "near_real_time", permissionKey: "analytics.viewOperations", description: "Currently open work orders (not completed/cancelled)." },
  { key: "wo_overdue_count", name: "Overdue Work Orders", domain: "work_orders", unitType: "number", aggregationType: "count", formula: "Count of open WOs past due date", refreshPolicy: "near_real_time", permissionKey: "analytics.viewOperations", description: "Open work orders past their scheduled due date." },
  { key: "wo_waiting_parts", name: "WOs Waiting on Parts", domain: "work_orders", unitType: "number", aggregationType: "count", formula: "Count of open WOs with material reservations unfulfilled", refreshPolicy: "near_real_time", permissionKey: "analytics.viewOperations", description: "Work orders blocked by unfulfilled material reservations." },
  { key: "wo_unscheduled", name: "Unscheduled Work Orders", domain: "work_orders", unitType: "number", aggregationType: "count", formula: "Count of open WOs with no scheduled start", refreshPolicy: "near_real_time", permissionKey: "analytics.viewOperations", description: "Open work orders with no scheduled start date." },
  { key: "wo_emergency_open", name: "Emergency Work Orders", domain: "work_orders", unitType: "number", aggregationType: "count", formula: "Count of open WOs with priority 'emergency'", refreshPolicy: "near_real_time", permissionKey: "analytics.viewOperations", description: "Currently open emergency-priority work orders." },

  // Workforce
  { key: "crew_utilization_rate", name: "Crew Utilization Rate", domain: "workforce", unitType: "percentage", aggregationType: "percentage", formula: "(Productive scheduled hours / Available working hours) * 100", refreshPolicy: "periodic", permissionKey: "analytics.viewWorkforce", description: "Percentage of available hours that are productively scheduled." },
  { key: "total_worked_hours", name: "Total Worked Hours", domain: "workforce", unitType: "hours", aggregationType: "sum", formula: "Sum of regular + overtime + double-time hours from DLRs", refreshPolicy: "periodic", permissionKey: "analytics.viewWorkforce", description: "Total labor hours reported across all daily labor reports." },
  { key: "overtime_hours", name: "Overtime Hours", domain: "workforce", unitType: "hours", aggregationType: "sum", formula: "Sum of overtime + double-time hours", refreshPolicy: "periodic", permissionKey: "analytics.viewOvertime", description: "Total overtime hours (including double-time) in period." },
  { key: "overtime_percentage", name: "Overtime Percentage", domain: "workforce", unitType: "percentage", aggregationType: "percentage", formula: "(Overtime hours / Total worked hours) * 100", refreshPolicy: "periodic", permissionKey: "analytics.viewOvertime", description: "Overtime as a percentage of total worked hours." },

  // Safety
  { key: "jsa_compliance_rate", name: "JSA Compliance Rate", domain: "safety", unitType: "percentage", aggregationType: "percentage", formula: "(JSAs completed before work start / JSAs required) * 100", refreshPolicy: "near_real_time", permissionKey: "analytics.viewSafety", description: "Percentage of required JSAs completed before work started." },
  { key: "jsa_completion_count", name: "JSAs Completed", domain: "safety", unitType: "number", aggregationType: "count", formula: "Count of JSAs with status 'approved' or 'acknowledged'", refreshPolicy: "periodic", permissionKey: "analytics.viewSafety", description: "Total completed JSAs in the selected period." },
  { key: "incident_count", name: "Incidents", domain: "safety", unitType: "number", aggregationType: "count", formula: "Count of incident reports in period", refreshPolicy: "periodic", permissionKey: "analytics.viewSafety", description: "Total safety incidents reported in the selected period." },
  { key: "near_miss_count", name: "Near Misses", domain: "safety", unitType: "number", aggregationType: "count", formula: "Count of near_miss incident types", refreshPolicy: "periodic", permissionKey: "analytics.viewSafety", description: "Total near-miss events reported in the period." },

  // DLR
  { key: "dlr_submission_rate", name: "DLR Submission Rate", domain: "dlr", unitType: "percentage", aggregationType: "percentage", formula: "(DLRs submitted / DLRs required) * 100", refreshPolicy: "near_real_time", permissionKey: "analytics.viewOperations", description: "Percentage of required DLRs that have been submitted." },
  { key: "dlr_on_time_rate", name: "DLR On-Time Submission", domain: "dlr", unitType: "percentage", aggregationType: "percentage", formula: "(DLRs submitted within 24h / Total submitted) * 100", refreshPolicy: "periodic", permissionKey: "analytics.viewOperations", description: "DLRs submitted within 24 hours of work completion." },

  // Inventory
  { key: "inventory_value", name: "Inventory Value", domain: "inventory", unitType: "currency", aggregationType: "sum", formula: "Sum of (on-hand qty * unit cost) across all items", refreshPolicy: "periodic", permissionKey: "analytics.viewInventory", description: "Total monetary value of all inventory on hand." },
  { key: "low_stock_count", name: "Low Stock Items", domain: "inventory", unitType: "number", aggregationType: "count", formula: "Count of items where available <= reorder_point", refreshPolicy: "near_real_time", permissionKey: "analytics.viewInventory", description: "Items at or below their reorder point." },
  { key: "stockout_count", name: "Stockout Items", domain: "inventory", unitType: "number", aggregationType: "count", formula: "Count of items where available <= 0", refreshPolicy: "near_real_time", permissionKey: "analytics.viewInventory", description: "Items with zero available quantity." },

  // Procurement
  { key: "po_open_count", name: "Open Purchase Orders", domain: "procurement", unitType: "number", aggregationType: "count", formula: "Count of POs not in terminal status", refreshPolicy: "near_real_time", permissionKey: "analytics.viewInventory", description: "Currently open purchase orders." },
  { key: "po_late_count", name: "Late Purchase Orders", domain: "procurement", unitType: "number", aggregationType: "count", formula: "Count of open POs past expected date", refreshPolicy: "near_real_time", permissionKey: "analytics.viewInventory", description: "Open POs past their expected delivery date." },

  // Assets & Fleet
  { key: "asset_utilization_rate", name: "Asset Utilization Rate", domain: "assets", unitType: "percentage", aggregationType: "percentage", formula: "(Assigned assets / Total active assets) * 100", refreshPolicy: "periodic", permissionKey: "analytics.viewAssets", description: "Percentage of active assets currently assigned to work." },
  { key: "asset_maintenance_overdue", name: "Overdue Maintenance", domain: "assets", unitType: "number", aggregationType: "count", formula: "Count of assets with overdue maintenance tasks", refreshPolicy: "near_real_time", permissionKey: "analytics.viewAssets", description: "Assets with maintenance tasks past their due date." },
  { key: "fleet_vehicle_count", name: "Fleet Vehicles", domain: "assets", unitType: "number", aggregationType: "count", formula: "Count of active fleet vehicles", refreshPolicy: "periodic", permissionKey: "analytics.viewAssets", description: "Total active vehicles in the fleet." },

  // Financial
  { key: "ar_outstanding", name: "Accounts Receivable", domain: "financial", unitType: "currency", aggregationType: "sum", formula: "Sum of invoice balances outstanding", refreshPolicy: "periodic", permissionKey: "analytics.viewAccountsReceivable", description: "Total outstanding invoice balances (open invoices)." },
  { key: "ar_past_due", name: "Past Due Balance", domain: "financial", unitType: "currency", aggregationType: "sum", formula: "Sum of invoice balances past due date", refreshPolicy: "periodic", permissionKey: "analytics.viewAccountsReceivable", description: "Total outstanding balance on invoices past their due date." },
  { key: "dso", name: "Days Sales Outstanding", domain: "financial", unitType: "days", aggregationType: "ratio", formula: "(AR Outstanding / Avg Daily Invoiced) — 90-day basis", refreshPolicy: "periodic", permissionKey: "analytics.viewAccountsReceivable", description: "Average days to collect payment after invoicing (90-day rolling)." },

  // Customers
  { key: "active_customers", name: "Active Customers", domain: "customers", unitType: "number", aggregationType: "count", formula: "Count of customers with status 'active'", refreshPolicy: "periodic", permissionKey: "analytics.viewCustomer", description: "Number of customers in active status." },
  { key: "customer_wo_count", name: "Customer Work Orders", domain: "customers", unitType: "number", aggregationType: "count", formula: "Count of work orders per customer in period", refreshPolicy: "periodic", permissionKey: "analytics.viewCustomer", description: "Total work orders across all customers in period." },

  // Compliance
  { key: "compliance_overdue", name: "Overdue Compliance Items", domain: "compliance", unitType: "number", aggregationType: "count", formula: "Count of permits, certs, calibrations, SOP acks overdue", refreshPolicy: "near_real_time", permissionKey: "analytics.viewCompliance", description: "Total compliance requirements currently overdue." },

  // Documents
  { key: "document_count", name: "Total Documents", domain: "documents", unitType: "number", aggregationType: "count", formula: "Count of non-deleted documents", refreshPolicy: "periodic", permissionKey: "analytics.viewCompliance", description: "Total documents in the vault (excluding deleted)." },
  { key: "ocr_completion_rate", name: "OCR Completion Rate", domain: "documents", unitType: "percentage", aggregationType: "percentage", formula: "(OCR completed / OCR required) * 100", refreshPolicy: "periodic", permissionKey: "analytics.viewCompliance", description: "Percentage of required OCR processing that is complete." },
];

// ─── Dashboard Templates ──────────────────────────────────────────────────────
export const DASHBOARD_TEMPLATES = [
  { key: "executive", name: "Executive Overview", icon: "BarChart3", description: "Revenue, profitability, backlog, safety, and key operational metrics." },
  { key: "operations", name: "Operations Dashboard", icon: "Activity", description: "Work order status, completion rates, overdue items, and dispatch activity." },
  { key: "projects", name: "Project Performance", icon: "FolderKanban", description: "Project profitability, schedule variance, and health indicators." },
  { key: "workforce", name: "Workforce Analytics", icon: "Users", description: "Labor utilization, overtime, and crew performance." },
  { key: "safety", name: "Safety Analytics", icon: "ShieldCheck", description: "JSA compliance, incidents, hazards, and corrective actions." },
  { key: "inventory", name: "Inventory & Procurement", icon: "Package", description: "Stock levels, stockouts, procurement, and vendor performance." },
  { key: "assets_fleet", name: "Assets & Fleet", icon: "Wrench", description: "Asset utilization, maintenance, downtime, and fleet status." },
  { key: "financial", name: "Financial Analytics", icon: "DollarSign", description: "Revenue, costs, margins, AR aging, and payment performance." },
  { key: "customers", name: "Customer Analytics", icon: "Building2", description: "Customer profitability, activity, retention, and health indicators." },
  { key: "compliance", name: "Compliance & Documents", icon: "FileCheck", description: "Permits, certifications, SOPs, retention, and document workflows." },
];

// ─── Reporting Domains ────────────────────────────────────────────────────────
export const REPORTING_DOMAINS = [
  { key: "customers", name: "Customers", baseEntityType: "Customer", permissionKey: "analytics.viewCustomer", icon: "Building2", sortOrder: 0 },
  { key: "projects", name: "Projects", baseEntityType: "Project", permissionKey: "analytics.viewProjects", icon: "FolderKanban", sortOrder: 1 },
  { key: "work_orders", name: "Work Orders", baseEntityType: "WorkOrder", permissionKey: "analytics.viewOperations", icon: "ClipboardList", sortOrder: 2 },
  { key: "dispatch", name: "Dispatch", baseEntityType: "WorkOrder", permissionKey: "analytics.viewOperations", icon: "CalendarClock", sortOrder: 3 },
  { key: "labor", name: "Labor", baseEntityType: "DlrLaborEntry", permissionKey: "analytics.viewWorkforce", icon: "Clock", sortOrder: 4 },
  { key: "safety", name: "Safety", baseEntityType: "JobSafetyAnalysis", permissionKey: "analytics.viewSafety", icon: "ShieldCheck", sortOrder: 5 },
  { key: "dlr", name: "Daily Labor Reports", baseEntityType: "DailyLaborReport", permissionKey: "analytics.viewOperations", icon: "FileText", sortOrder: 6 },
  { key: "inventory", name: "Inventory", baseEntityType: "InventoryItem", permissionKey: "analytics.viewInventory", icon: "Package", sortOrder: 7 },
  { key: "purchase_orders", name: "Purchase Orders", baseEntityType: "PurchaseOrder", permissionKey: "analytics.viewInventory", icon: "ShoppingCart", sortOrder: 8 },
  { key: "vendors", name: "Vendors", baseEntityType: "Vendor", permissionKey: "analytics.viewInventory", icon: "Truck", sortOrder: 9 },
  { key: "assets", name: "Assets", baseEntityType: "Asset", permissionKey: "analytics.viewAssets", icon: "Wrench", sortOrder: 10 },
  { key: "fleet", name: "Fleet", baseEntityType: "FleetVehicle", permissionKey: "analytics.viewAssets", icon: "Car", sortOrder: 11 },
  { key: "estimates", name: "Estimates", baseEntityType: "Estimate", permissionKey: "analytics.viewRevenue", icon: "FileSpreadsheet", sortOrder: 12 },
  { key: "invoices", name: "Invoices", baseEntityType: "Invoice", permissionKey: "analytics.viewRevenue", icon: "Receipt", sortOrder: 13 },
  { key: "payments", name: "Payments", baseEntityType: "Payment", permissionKey: "analytics.viewPayments", icon: "CreditCard", sortOrder: 14 },
  { key: "documents", name: "Documents", baseEntityType: "Document", permissionKey: "analytics.viewCompliance", icon: "FolderOpen", sortOrder: 15 },
  { key: "compliance", name: "Compliance", baseEntityType: "Permit", permissionKey: "analytics.viewCompliance", icon: "FileCheck", sortOrder: 16 },
];

// ─── Chart Color Palette ─────────────────────────────────────────────────────
export const CHART_COLORS = ["#3b82f6", "#10b981", "#f59e0b", "#8b5cf6", "#ef4444", "#06b6d4", "#ec4899", "#84cc16", "#f97316", "#6366f1"];

// ─── Date Range Presets ──────────────────────────────────────────────────────
export const DATE_RANGE_PRESETS = [
  { key: "today", label: "Today", days: 0 },
  { key: "yesterday", label: "Yesterday", days: 1 },
  { key: "last_7_days", label: "Last 7 Days", days: 7 },
  { key: "this_week", label: "This Week", days: 7 },
  { key: "last_30_days", label: "Last 30 Days", days: 30 },
  { key: "this_month", label: "This Month", days: 30 },
  { key: "last_month", label: "Last Month", days: 30 },
  { key: "this_quarter", label: "This Quarter", days: 90 },
  { key: "last_quarter", label: "Last Quarter", days: 90 },
  { key: "this_year", label: "This Year", days: 365 },
  { key: "last_90_days", label: "Last 90 Days", days: 90 },
];

// ─── Management Action Rules ─────────────────────────────────────────────────
export const ACTION_RULES = [
  { ruleKey: "emergency_wo_unassigned", label: "Emergency WO Unassigned", severity: "emergency", sourceType: "work_order", description: "Emergency priority work order has no crew assigned" },
  { ruleKey: "wo_overdue", label: "Work Order Overdue", severity: "critical", sourceType: "work_order", description: "Open work order past its due date" },
  { ruleKey: "wo_waiting_parts", label: "WO Waiting on Parts", severity: "warning", sourceType: "work_order", description: "Work order has unfulfilled material reservations" },
  { ruleKey: "dlr_missing", label: "DLR Missing", severity: "warning", sourceType: "dlr", description: "Completed work without a submitted daily labor report" },
  { ruleKey: "jsa_pending", label: "JSA Awaiting Approval", severity: "warning", sourceType: "jsa", description: "JSA submitted but not yet approved" },
  { ruleKey: "inventory_stockout", label: "Inventory Stockout", severity: "critical", sourceType: "inventory", description: "Inventory item has zero available quantity" },
  { ruleKey: "po_late", label: "Purchase Order Late", severity: "warning", sourceType: "purchase_order", description: "Open PO past expected delivery date" },
  { ruleKey: "calibration_expired", label: "Calibration Expired", severity: "critical", sourceType: "calibration", description: "Asset calibration is past due" },
  { ruleKey: "maintenance_overdue", label: "Maintenance Overdue", severity: "critical", sourceType: "asset", description: "Asset has overdue maintenance" },
  { ruleKey: "invoice_overdue", label: "Invoice Overdue", severity: "warning", sourceType: "invoice", description: "Invoice is past its due date with outstanding balance" },
  { ruleKey: "estimate_expiring", label: "Estimate Expiring", severity: "info", sourceType: "estimate", description: "Estimate approaching expiration" },
  { ruleKey: "compliance_overdue", label: "Compliance Item Overdue", severity: "critical", sourceType: "compliance", description: "Permit, certification, or SOP acknowledgment overdue" },
];