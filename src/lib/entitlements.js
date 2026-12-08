// Centralized subscription / entitlement system.
// Never scatter plan checks throughout UI — use useEntitlements() / canUse().

export const PLANS = [
  {
    key: "starter",
    name: "Starter",
    price: 99,
    includedUsers: 2,
    additionalUserPrice: 0,
    scalableSeats: false,
    description: "For small crews getting started with digital field tracking.",
    features: [
      "2 users included",
      "Work Orders & Dispatch",
      "Daily Labor Reports",
      "1 organization",
      "Email support",
    ],
    limits: { users: 2, organizations: 1, modules: ["work_orders", "dispatch", "dlr", "customers", "projects", "crews", "basicDispatch"] },
  },
  {
    key: "business",
    name: "Business",
    price: 189,
    includedUsers: 5,
    additionalUserPrice: 0,
    scalableSeats: false,
    description: "For growing field-service teams that need safety and reporting.",
    features: [
      "5 users included",
      "Everything in Starter",
      "Job Safety Analysis",
      "Inventory & Assets",
      "Customer portal",
      "Skills-based assignment",
      "Priority support",
    ],
    limits: { users: 5, organizations: 1, modules: ["work_orders", "dispatch", "dlr", "safety", "inventory", "assets", "warehouses", "vendors", "purchasing", "fleet", "maintenance", "calibration", "tools", "portal", "customers", "projects", "crews", "basicDispatch", "advancedDispatchViews", "skillsBasedAssignment", "basicEstimates", "basicInvoicing", "paymentTracking", "financialDashboards"] },
  },
  {
    key: "professional",
    name: "Pro",
    price: 299,
    includedUsers: 10,
    additionalUserPrice: 0,
    scalableSeats: false,
    description: "For established contractors needing billing and analytics.",
    features: [
      "10 users included",
      "Everything in Business",
      "Billing & Invoicing",
      "Advanced Analytics",
      "Accounting integrations",
      "Document management",
      "Certification enforcement",
      "Dedicated success manager",
    ],
    limits: { users: 10, organizations: 1, modules: ["work_orders", "dispatch", "dlr", "safety", "inventory", "assets", "warehouses", "vendors", "purchasing", "fleet", "maintenance", "calibration", "tools", "portal", "billing", "analytics", "documents", "customers", "projects", "crews", "basicDispatch", "advancedDispatchViews", "skillsBasedAssignment", "certificationEnforcement", "customWorkOrderTypes", "basicEstimates", "estimateApprovals", "customerEstimateAcceptance", "changeOrders", "basicInvoicing", "advancedBillingMethods", "jobCosting", "progressBilling", "retainage", "creditMemos", "paymentTracking", "financialDashboards", "quickBooksIntegration", "advancedRateBooks", "multiCurrency"] },
  },
  {
    key: "enterprise",
    name: "Enterprise",
    price: 499,
    includedUsers: 15,
    additionalUserPrice: 15,
    scalableSeats: true,
    description: "For large organizations with multi-region and compliance needs.",
    features: [
      "15 users included",
      "Additional users $15/user/month",
      "Everything in Pro",
      "AI Copilot",
      "Multi-region dispatch",
      "Live location tracking",
      "Custom status workflows",
      "SSO & SCIM",
      "Custom integrations",
      "99.9% uptime SLA",
    ],
    limits: { users: Infinity, organizations: Infinity, modules: ["work_orders", "dispatch", "dlr", "safety", "inventory", "assets", "warehouses", "vendors", "purchasing", "fleet", "maintenance", "calibration", "tools", "portal", "billing", "analytics", "documents", "customers", "projects", "crews", "basicDispatch", "advancedDispatchViews", "skillsBasedAssignment", "certificationEnforcement", "liveLocationTracking", "customWorkOrderTypes", "customStatusWorkflows", "ai_copilot", "advanced_analytics", "accounting_integrations", "basicEstimates", "estimateApprovals", "customerEstimateAcceptance", "changeOrders", "basicInvoicing", "advancedBillingMethods", "jobCosting", "progressBilling", "retainage", "creditMemos", "paymentTracking", "financialDashboards", "quickBooksIntegration", "sageIntegration", "netSuiteIntegration", "xeroIntegration", "multiCurrency", "advancedRateBooks", "customApprovalRules"] },
  },
];

// Feature flags that map to entitlement checks across the app.
export const ENTITLED_FEATURES = {
  canUseDispatch: { label: "Dispatch Board", modules: ["basicDispatch"] },
  canUseAdvancedDispatch: { label: "Advanced Dispatch Views", modules: ["advancedDispatchViews"] },
  canUseJSA: { label: "Job Safety Analysis", modules: ["safety"] },
  canUseInventory: { label: "Inventory", modules: ["inventory"] },
  canUseCustomerPortal: { label: "Customer Portal", modules: ["portal"] },
  canUseAccountingIntegrations: { label: "Accounting Integrations", modules: ["accounting_integrations"] },
  canUseAICopilot: { label: "AI Copilot", modules: ["ai_copilot"] },
  canUseAdvancedAnalytics: { label: "Advanced Analytics", modules: ["advanced_analytics"] },
  canUseSkillsAssignment: { label: "Skills-Based Assignment", modules: ["skillsBasedAssignment"] },
  canUseCertificationEnforcement: { label: "Certification Enforcement", modules: ["certificationEnforcement"] },
  canUseLiveLocationTracking: { label: "Live Location Tracking", modules: ["liveLocationTracking"] },
  canUseCustomWorkOrderTypes: { label: "Custom Work Order Types", modules: ["customWorkOrderTypes"] },
  canUseCustomStatusWorkflows: { label: "Custom Status Workflows", modules: ["customStatusWorkflows"] },
  canUseCustomersModule: { label: "Customers Module", modules: ["customers"] },
  canUseProjectsModule: { label: "Projects Module", modules: ["projects"] },
  canUseWorkOrdersModule: { label: "Work Orders Module", modules: ["work_orders"] },
  canUseCrewsModule: { label: "Crews Module", modules: ["crews"] },
  canUseDailyLaborReports: { label: "Daily Labor Reports", modules: ["dlr"] },
  canUseDigitalJSA: { label: "Digital JSA", modules: ["safety"] },
  canUseAdvancedRiskMatrix: { label: "Advanced Risk Matrix", modules: ["safety"] },
  canUseJsaTemplates: { label: "JSA Templates", modules: ["safety"] },
  canUseMultiPartySignatures: { label: "Multi-Party Signatures", modules: ["safety"] },
  canUseCustomerSignature: { label: "Customer Signature", modules: ["safety"] },
  canUsePdfGeneration: { label: "PDF Generation", modules: ["safety"] },
  canUseAutomaticCustomerEmail: { label: "Automatic Customer Email", modules: ["safety"] },
  canUseOfflineFieldMode: { label: "Offline Field Mode", modules: ["safety"] },
  canUseGpsEvidence: { label: "GPS Evidence", modules: ["safety"] },
  canUseSafetyDashboard: { label: "Safety Dashboard", modules: ["safety"] },
  // Volume 5 — Financial Operations
  canUseBasicEstimates: { label: "Basic Estimates", modules: ["basicEstimates"] },
  canUseEstimateApprovals: { label: "Estimate Approvals", modules: ["estimateApprovals"] },
  canUseCustomerEstimateAcceptance: { label: "Customer Estimate Acceptance", modules: ["customerEstimateAcceptance"] },
  canUseChangeOrders: { label: "Change Orders", modules: ["changeOrders"] },
  canUseBasicInvoicing: { label: "Basic Invoicing", modules: ["basicInvoicing"] },
  canUseAdvancedBillingMethods: { label: "Advanced Billing Methods", modules: ["advancedBillingMethods"] },
  canUseJobCosting: { label: "Job Costing", modules: ["jobCosting"] },
  canUseProgressBilling: { label: "Progress Billing", modules: ["progressBilling"] },
  canUseRetainage: { label: "Retainage", modules: ["retainage"] },
  canUseCreditMemos: { label: "Credit Memos", modules: ["creditMemos"] },
  canUsePaymentTracking: { label: "Payment Tracking", modules: ["paymentTracking"] },
  canUseFinancialDashboards: { label: "Financial Dashboards", modules: ["financialDashboards"] },
  canUseQuickBooksIntegration: { label: "QuickBooks Integration", modules: ["quickBooksIntegration"] },
  canUseSageIntegration: { label: "Sage Integration", modules: ["sageIntegration"] },
  canUseNetSuiteIntegration: { label: "NetSuite Integration", modules: ["netSuiteIntegration"] },
  canUseXeroIntegration: { label: "Xero Integration", modules: ["xeroIntegration"] },
  canUseMultiCurrency: { label: "Multi-Currency", modules: ["multiCurrency"] },
  canUseAdvancedRateBooks: { label: "Advanced Rate Books", modules: ["advancedRateBooks"] },
  canUseCustomApprovalRules: { label: "Custom Approval Rules", modules: ["customApprovalRules"] },
};

export function planByKey(key) {
  return PLANS.find((p) => p.key === key) || PLANS[0];
}

// Per-seat billing summary for a plan given the number of active users.
// Starter/Business/Pro include a fixed number of users; Enterprise scales and
// bills every user above its included seats at additionalUserPrice.
export function seatSummary(planKey, activeUsers = 0) {
  const plan = planByKey(planKey);
  const includedUsers = plan.includedUsers;
  const additionalUsers = Math.max(0, activeUsers - includedUsers);
  const billableExtra = plan.scalableSeats ? additionalUsers : 0;
  const additionalUserCost = billableExtra * (plan.additionalUserPrice || 0);
  return {
    plan,
    includedUsers,
    activeUsers,
    availableSeats: Math.max(0, includedUsers - activeUsers),
    additionalUsers: billableExtra,
    additionalUserCost,
    monthlyTotal: plan.price + additionalUserCost,
    atCapacity: activeUsers >= includedUsers,
    overage: !plan.scalableSeats && additionalUsers > 0,
    canAddSeat: plan.scalableSeats || activeUsers < includedUsers,
  };
}

// A plan can host the current headcount only if it includes enough users or scales.
export function planFitsHeadcount(planKey, activeUsers = 0) {
  const plan = planByKey(planKey);
  return plan.scalableSeats || activeUsers <= plan.includedUsers;
}

// Centralized development override. When enabled, all entitlement checks pass
// and no module redirects to the Subscription page.
export const DEVELOPMENT_FULL_ACCESS = true;

export function isFeatureEntitled(planKey, featureKey) {
  if (DEVELOPMENT_FULL_ACCESS) return true;
  const plan = planByKey(planKey);
  const feature = ENTITLED_FEATURES[featureKey];
  if (!feature) return true;
  return feature.modules.every((m) => plan.limits.modules.includes(m));
}

export function isModuleEntitled(planKey, moduleKey) {
  if (DEVELOPMENT_FULL_ACCESS) return true;
  const plan = planByKey(planKey);
  return plan.limits.modules.includes(moduleKey);
}