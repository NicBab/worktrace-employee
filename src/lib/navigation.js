// Centralized navigation configuration for the WorkTrace sidebar.
// `match` controls active-item highlighting:
//   "exact"   — only an exact pathname match highlights (e.g. Analytics at /analytics)
//   "section" — longest-prefix match wins (e.g. Document Analytics at /analytics/documents)
// See src/lib/navActive.js for the matching algorithm.

export const NAV_SECTIONS = [
  {
    label: "Main",
    items: [
      { label: "Dashboard", to: "/", icon: "LayoutDashboard", match: "exact" },
      { label: "Work Orders", to: "/work-orders", icon: "ClipboardList", module: "work_orders", match: "section" },
      { label: "Dispatch", to: "/dispatch", icon: "Radio", module: "dispatch", entitlementKey: "canUseDispatch", match: "section" },
      { label: "My Work", to: "/my-work", icon: "HardHat", match: "section" },
      { label: "Customers", to: "/customers", icon: "Users", module: "customers", match: "section" },
      { label: "Projects", to: "/projects", icon: "FolderKanban", module: "projects", match: "section" },
      { label: "Daily Labor Reports", to: "/daily-labor-reports", icon: "FileText", module: "dlr", match: "section" },
      { label: "Safety", to: "/safety", icon: "ShieldCheck", module: "safety", entitlementKey: "canUseJSA", match: "section" },
    ],
  },
  {
    label: "Resources",
    items: [
      { label: "Inventory", to: "/inventory", icon: "Package", module: "inventory", entitlementKey: "canUseInventory", match: "section" },
      { label: "Warehouses", to: "/warehouses", icon: "Warehouse", module: "warehouses", match: "section" },
      { label: "Vendors", to: "/vendors", icon: "Building2", module: "vendors", match: "section" },
      { label: "Purchase Orders", to: "/purchase-orders", icon: "ClipboardList", module: "purchasing", match: "section" },
      { label: "Assets", to: "/assets", icon: "Truck", module: "assets", match: "section" },
      { label: "Fleet", to: "/fleet", icon: "Car", module: "fleet", match: "section" },
      { label: "Maintenance", to: "/maintenance", icon: "Wrench", module: "maintenance", match: "section" },
      { label: "Tool Checkout", to: "/tool-checkout", icon: "Hammer", module: "tools", match: "section" },
    ],
  },
  {
    label: "Financial",
    items: [
      { label: "Overview", to: "/financial", icon: "DollarSign", match: "exact" },
      { label: "Estimates", to: "/financial/estimates", icon: "FileText", module: "estimates", entitlementKey: "canUseBasicEstimates", match: "section" },
      { label: "Change Orders", to: "/financial/change-orders", icon: "FilePlus", module: "changeOrders", entitlementKey: "canUseChangeOrders", match: "section" },
      { label: "Billing Review", to: "/financial/billing-review", icon: "ClipboardCheck", module: "billingReview", entitlementKey: "canUseBasicInvoicing", match: "section" },
      { label: "Invoices", to: "/financial/invoices", icon: "Receipt", module: "invoices", entitlementKey: "canUseBasicInvoicing", match: "section" },
      { label: "Payments", to: "/financial/payments", icon: "CreditCard", module: "payments", entitlementKey: "canUsePaymentTracking", match: "section" },
      { label: "Credit Memos", to: "/financial/credit-memos", icon: "RotateCcw", module: "credits", entitlementKey: "canUseCreditMemos", match: "section" },
      { label: "Expenses", to: "/financial/expenses", icon: "Wallet", module: "expenses", entitlementKey: "canUseBasicInvoicing", match: "section" },
      { label: "Job Costing", to: "/financial/job-costing", icon: "TrendingUp", module: "jobCosting", entitlementKey: "canUseJobCosting", match: "section" },
      { label: "Rate Books", to: "/financial/rate-books", icon: "BookOpen", module: "financialSettings", entitlementKey: "canUseAdvancedRateBooks", match: "section" },
    ],
  },
  {
    label: "Reports",
    items: [
      { label: "Documents", to: "/documents", icon: "FolderOpen", module: "documents", match: "section" },
      { label: "Document Analytics", to: "/analytics/documents", icon: "BarChart3", match: "section" },
      { label: "Analytics", to: "/analytics", icon: "BarChart3", module: "analytics", entitlementKey: "canUseAdvancedAnalytics", match: "exact" },
    ],
  },
  {
    label: "Portal",
    items: [
      { label: "Customer Portal", to: "/portal", icon: "Globe", module: "portal", entitlementKey: "canUseCustomerPortal" },
      { label: "Employee Portal", to: "/employee", icon: "HardHat", match: "section" },
    ],
  },
  {
    label: "Administration",
    items: [
      { label: "Team", to: "/admin/team", icon: "UsersRound" },
      { label: "Crews", to: "/admin/crews", icon: "Users", module: "crews" },
      { label: "Roles & Permissions", to: "/admin/roles", icon: "ShieldCheck" },
      { label: "Financial Settings", to: "/admin/financial-settings", icon: "Settings", module: "financialSettings", entitlementKey: "canUseBasicInvoicing" },
      { label: "Company Settings", to: "/admin/settings", icon: "Settings" },
      { label: "Document Categories", to: "/admin/document-categories", icon: "Tags", match: "section" },
      { label: "Appearance", to: "/admin/appearance", icon: "Palette" },
      { label: "Subscription", to: "/admin/subscription", icon: "CreditCard" },
      { label: "Integrations", to: "/admin/integrations", icon: "Plug" },
      { label: "Audit Log", to: "/admin/audit-log", icon: "ScrollText" },
      { label: "Enterprise Platform", to: "/admin/enterprise", icon: "Building2", entitlementKey: "enterprise_sso" },
      { label: "AI Platform", to: "/admin/ai", icon: "Sparkles" },
    ],
  },
];

export function flattenNav() {
  return NAV_SECTIONS.flatMap((s) => s.items);
}