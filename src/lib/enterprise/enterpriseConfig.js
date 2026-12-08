// ─── Enterprise Platform Configuration ─────────────────────────────────────────
// Central catalog of enterprise platform capabilities, providers, events, and templates.

// ─── Identity Provider Types ──────────────────────────────────────────────────
export const IDENTITY_PROVIDERS = [
  { key: "microsoft_entra", name: "Microsoft Entra ID (Azure AD)", type: "oidc", icon: "Building2", category: "enterprise", description: "Azure Active Directory / Entra ID via OpenID Connect" },
  { key: "google", name: "Google Workspace", type: "oidc", icon: "Chrome", category: "enterprise", description: "Google Workspace SSO via OAuth 2.0" },
  { key: "okta", name: "Okta", type: "saml", icon: "Shield", category: "enterprise", description: "Okta Workforce Identity via SAML 2.0" },
  { key: "ping", name: "Ping Identity", type: "saml", icon: "Shield", category: "enterprise", description: "PingFederate via SAML 2.0" },
  { key: "onelogin", name: "OneLogin", type: "saml", icon: "LogIn", category: "enterprise", description: "OneLogin via SAML 2.0" },
  { key: "auth0", name: "Auth0", type: "oidc", icon: "Shield", category: "enterprise", description: "Auth0 via OpenID Connect" },
  { key: "generic_oidc", name: "Generic OpenID Connect", type: "oidc", icon: "KeyRound", category: "generic", description: "Any OIDC-compliant provider" },
  { key: "generic_saml", name: "Generic SAML 2.0", type: "saml", icon: "KeyRound", category: "generic", description: "Any SAML 2.0-compliant provider" },
];

export const MFA_METHODS = [
  { key: "totp", name: "Authenticator App (TOTP)", icon: "Smartphone", description: "Google Authenticator, Authy, etc." },
  { key: "sms", name: "SMS Code", icon: "MessageSquare", description: "One-time code via SMS" },
  { key: "email", name: "Email Code", icon: "Mail", description: "One-time code via email" },
  { key: "webauthn", name: "Passkey / WebAuthn", icon: "Fingerprint", description: "Biometric or hardware key" },
  { key: "backup_codes", name: "Backup Codes", icon: "FileText", description: "Single-use recovery codes" },
];

// ─── Webhook Event Catalog ────────────────────────────────────────────────────
export const WEBHOOK_EVENTS = [
  { key: "customer.created", name: "Customer Created", category: "customer", description: "Fired when a new customer is created" },
  { key: "customer.updated", name: "Customer Updated", category: "customer", description: "Fired when a customer profile changes" },
  { key: "project.created", name: "Project Created", category: "project", description: "Fired when a new project is created" },
  { key: "project.updated", name: "Project Updated", category: "project", description: "Fired when project details change" },
  { key: "project.closed", name: "Project Closed", category: "project", description: "Fired when a project is marked complete" },
  { key: "work_order.created", name: "Work Order Created", category: "work_order", description: "Fired when a new work order is created" },
  { key: "work_order.assigned", name: "Work Order Assigned", category: "work_order", description: "Fired when a crew is assigned to a WO" },
  { key: "work_order.completed", name: "Work Order Completed", category: "work_order", description: "Fired when a WO is marked completed" },
  { key: "dlr.approved", name: "DLR Approved", category: "dlr", description: "Fired when a daily labor report is approved" },
  { key: "jsa.approved", name: "JSA Approved", category: "safety", description: "Fired when a JSA is approved" },
  { key: "inventory.low", name: "Inventory Low Stock", category: "inventory", description: "Fired when an item drops below reorder point" },
  { key: "inventory.adjusted", name: "Inventory Adjusted", category: "inventory", description: "Fired when stock is manually adjusted" },
  { key: "purchase_order.received", name: "PO Received", category: "inventory", description: "Fired when a PO is marked received" },
  { key: "invoice.paid", name: "Invoice Paid", category: "financial", description: "Fired when an invoice balance reaches zero" },
  { key: "invoice.overdue", name: "Invoice Overdue", category: "financial", description: "Fired when an invoice passes its due date" },
  { key: "document.uploaded", name: "Document Uploaded", category: "document", description: "Fired when a new document is uploaded" },
  { key: "document.approved", name: "Document Approved", category: "document", description: "Fired when a document is approved" },
  { key: "workflow.completed", name: "Automation Completed", category: "workflow", description: "Fired when an automation workflow finishes" },
  { key: "goal.triggered", name: "Goal Triggered", category: "analytics", description: "Fired when an analytics goal threshold is crossed" },
];

// ─── Integration Providers ────────────────────────────────────────────────────
export const INTEGRATION_PROVIDERS = [
  // Accounting
  { key: "quickbooks", name: "QuickBooks Online", category: "accounting", icon: "Calculator", enterprise: true, description: "Sync invoices, payments, and chart of accounts" },
  { key: "sage_intacct", name: "Sage Intacct", category: "accounting", icon: "Calculator", enterprise: true, description: "Financial management integration" },
  { key: "xero", name: "Xero", category: "accounting", icon: "Calculator", enterprise: false, description: "Cloud accounting platform" },
  { key: "netsuite", name: "NetSuite", category: "accounting", icon: "Calculator", enterprise: true, description: "ERP foundation (future)" },
  // CRM
  { key: "salesforce", name: "Salesforce", category: "crm", icon: "Cloud", enterprise: true, description: "Sync customers and opportunities" },
  { key: "hubspot", name: "HubSpot", category: "crm", icon: "Cloud", enterprise: false, description: "CRM and marketing automation" },
  // Storage
  { key: "sharepoint", name: "SharePoint", category: "storage", icon: "FolderOpen", enterprise: true, description: "Microsoft SharePoint document storage" },
  { key: "onedrive", name: "OneDrive", category: "storage", icon: "HardDrive", enterprise: false, description: "Microsoft OneDrive" },
  { key: "google_drive", name: "Google Drive", category: "storage", icon: "HardDrive", enterprise: false, description: "Google Drive storage" },
  { key: "dropbox", name: "Dropbox", category: "storage", icon: "HardDrive", enterprise: false, description: "Dropbox file storage" },
  { key: "box", name: "Box", category: "storage", icon: "HardDrive", enterprise: true, description: "Box enterprise storage" },
  // Communications
  { key: "twilio", name: "Twilio", category: "communications", icon: "MessageSquare", enterprise: false, description: "SMS and voice communications" },
  { key: "sendgrid", name: "SendGrid", category: "communications", icon: "Mail", enterprise: false, description: "Email delivery service" },
  { key: "microsoft_teams", name: "Microsoft Teams", category: "communications", icon: "MessageSquare", enterprise: true, description: "Teams messaging and notifications" },
  { key: "slack", name: "Slack", category: "communications", icon: "MessageSquare", enterprise: false, description: "Slack notifications" },
  // Calendar
  { key: "microsoft_365", name: "Microsoft 365 Calendar", category: "calendar", icon: "Calendar", enterprise: true, description: "Outlook calendar sync" },
  { key: "google_calendar", name: "Google Calendar", category: "calendar", icon: "Calendar", enterprise: false, description: "Google Calendar sync" },
  // Mapping
  { key: "google_maps", name: "Google Maps", category: "mapping", icon: "Map", enterprise: false, description: "Geocoding and routing" },
  { key: "mapbox", name: "Mapbox", category: "mapping", icon: "Map", enterprise: false, description: "Custom maps and geospatial" },
  // Payments
  { key: "stripe", name: "Stripe", category: "payments", icon: "CreditCard", enterprise: false, description: "Payment processing" },
  { key: "square", name: "Square", category: "payments", icon: "CreditCard", enterprise: false, description: "Payment processing" },
  // Signature
  { key: "docusign", name: "DocuSign", category: "signature", icon: "PenTool", enterprise: true, description: "Electronic signatures" },
  { key: "adobe_sign", name: "Adobe Acrobat Sign", category: "signature", icon: "PenTool", enterprise: true, description: "Electronic signatures" },
];

export const INTEGRATION_CATEGORIES = [
  { key: "accounting", name: "Accounting", icon: "Calculator" },
  { key: "crm", name: "CRM", icon: "Cloud" },
  { key: "storage", name: "Storage", icon: "FolderOpen" },
  { key: "communications", name: "Communications", icon: "MessageSquare" },
  { key: "calendar", name: "Calendar", icon: "Calendar" },
  { key: "mapping", name: "Mapping", icon: "Map" },
  { key: "payments", name: "Payments", icon: "CreditCard" },
  { key: "signature", name: "E-Signature", icon: "PenTool" },
];

// ─── Automation Trigger Catalog ───────────────────────────────────────────────
export const AUTOMATION_TRIGGERS = [
  { key: "work_order.completed", name: "Work Order Completed", category: "event", icon: "CheckCircle", description: "When a work order is marked completed" },
  { key: "work_order.created", name: "Work Order Created", category: "event", icon: "PlusCircle", description: "When a new work order is created" },
  { key: "work_order.assigned", name: "Work Order Assigned", category: "event", icon: "UserPlus", description: "When a crew is assigned" },
  { key: "invoice.paid", name: "Invoice Paid", category: "event", icon: "DollarSign", description: "When an invoice is fully paid" },
  { key: "invoice.overdue", name: "Invoice Overdue", category: "event", icon: "AlertTriangle", description: "When an invoice becomes past due" },
  { key: "inventory.low", name: "Inventory Low Stock", category: "event", icon: "Package", description: "When an item drops below reorder point" },
  { key: "po.received", name: "PO Received", category: "event", icon: "Truck", description: "When a purchase order is received" },
  { key: "dlr.submitted", name: "DLR Submitted", category: "event", icon: "FileText", description: "When a daily labor report is submitted" },
  { key: "jsa.approved", name: "JSA Approved", category: "event", icon: "ShieldCheck", description: "When a JSA is approved" },
  { key: "document.uploaded", name: "Document Uploaded", category: "event", icon: "Upload", description: "When a document is uploaded" },
  { key: "schedule.daily", name: "Daily Schedule", category: "schedule", icon: "Clock", description: "Runs every day at a specified time" },
  { key: "schedule.weekly", name: "Weekly Schedule", category: "schedule", icon: "Calendar", description: "Runs every week on specified day" },
  { key: "schedule.monthly", name: "Monthly Schedule", category: "schedule", icon: "CalendarDays", description: "Runs every month" },
  { key: "manual", name: "Manual Trigger", category: "manual", icon: "Hand", description: "Triggered by a user action" },
  { key: "threshold.inventory", name: "Inventory Threshold", category: "condition_threshold", icon: "Gauge", description: "When inventory metric crosses threshold" },
  { key: "threshold.revenue", name: "Revenue Threshold", category: "condition_threshold", icon: "TrendingUp", description: "When revenue metric crosses threshold" },
];

export const AUTOMATION_CONDITIONS = [
  { key: "customer.type", name: "Customer Type", type: "equals", description: "Check customer type (e.g., government)" },
  { key: "customer.tag", name: "Customer Tag", type: "contains", description: "Check if customer has a specific tag" },
  { key: "project.value", name: "Project Value", type: "comparison", description: "Compare project contract value" },
  { key: "project.status", name: "Project Status", type: "equals", description: "Check project status" },
  { key: "work_order.priority", name: "WO Priority", type: "equals", description: "Check work order priority" },
  { key: "work_order.value", name: "WO Value", type: "comparison", description: "Compare work order value" },
  { key: "invoice.amount", name: "Invoice Amount", type: "comparison", description: "Compare invoice total" },
  { key: "inventory.level", name: "Inventory Level", type: "comparison", description: "Compare stock quantity" },
  { key: "time.day_of_week", name: "Day of Week", type: "in_list", description: "Check current day" },
  { key: "time.hour", name: "Time of Day", type: "comparison", description: "Check current hour" },
  { key: "user.role", name: "User Role", type: "equals", description: "Check triggering user's role" },
  { key: "custom.field", name: "Custom Field", type: "equals", description: "Check a custom field value" },
];

export const AUTOMATION_ACTIONS = [
  { key: "create_invoice", name: "Create Invoice", icon: "FileText", category: "financial", description: "Generate an invoice from billing candidates" },
  { key: "create_purchase_order", name: "Create Purchase Order", icon: "ShoppingCart", category: "inventory", description: "Generate a PO for low-stock items" },
  { key: "send_email", name: "Send Email", icon: "Mail", category: "communication", description: "Send an email notification" },
  { key: "send_sms", name: "Send SMS", icon: "MessageSquare", category: "communication", description: "Send an SMS notification" },
  { key: "assign_user", name: "Assign User", icon: "UserPlus", category: "operations", description: "Assign a user to a record" },
  { key: "notify_user", name: "Notify User", icon: "Bell", category: "communication", description: "Send an in-app notification" },
  { key: "update_record", name: "Update Record", icon: "Edit", category: "operations", description: "Update a field on a record" },
  { key: "archive_documents", name: "Archive Documents", icon: "Archive", category: "document", description: "Archive related documents" },
  { key: "create_work_order", name: "Create Work Order", icon: "ClipboardList", category: "operations", description: "Generate a new work order" },
  { key: "create_project", name: "Create Project", icon: "FolderKanban", category: "operations", description: "Generate a new project" },
  { key: "trigger_webhook", name: "Trigger Webhook", icon: "Webhook", category: "integration", description: "Send a webhook to an external system" },
  { key: "call_api", name: "Call External API", icon: "Globe", category: "integration", description: "Make an HTTP request" },
  { key: "delay", name: "Delay / Wait", icon: "Clock", category: "control", description: "Pause for a duration" },
  { key: "approval_step", name: "Approval Step", icon: "CheckSquare", category: "control", description: "Require approval before continuing" },
  { key: "run_report", name: "Run Report", icon: "BarChart3", category: "analytics", description: "Generate and send a report" },
  { key: "update_goal", name: "Update Goal", icon: "Target", category: "analytics", description: "Update an analytics goal" },
];

export const AUTOMATION_TEMPLATES = [
  {
    key: "gov_invoice_auto",
    name: "Government Work Order → Auto Invoice",
    trigger: "work_order.completed",
    description: "When a work order for a government customer is completed, automatically create an invoice, notify the PM, and archive documents.",
    conditions: [{ field: "customer.type", operator: "equals", value: "government" }],
    actions: ["create_invoice", "notify_user", "archive_documents"],
  },
  {
    key: "auto_reorder",
    name: "Low Stock → Auto Purchase Order",
    trigger: "inventory.low",
    description: "When inventory drops below reorder point, create a PO, notify the warehouse manager, and assign a buyer.",
    conditions: [],
    actions: ["create_purchase_order", "notify_user", "assign_user"],
  },
  {
    key: "overdue_invoice_escalation",
    name: "Overdue Invoice Escalation",
    trigger: "invoice.overdue",
    description: "When an invoice becomes overdue, notify the customer, escalate to AR manager, and log a follow-up task.",
    conditions: [],
    actions: ["send_email", "notify_user", "update_record"],
  },
  {
    key: "daily_dlr_reminder",
    name: "Daily DLR Submission Reminder",
    trigger: "schedule.daily",
    description: "Every day at 4 PM, remind field crews with open work but no submitted DLR.",
    conditions: [],
    actions: ["send_sms", "notify_user"],
  },
  {
    key: "safety_incident_escalation",
    name: "Safety Incident Auto-Escalation",
    trigger: "jsa.approved",
    description: "When a JSA with high-risk hazards is approved, notify the safety officer and create a follow-up inspection.",
    conditions: [{ field: "custom.field", operator: "equals", value: "high_risk" }],
    actions: ["notify_user", "create_work_order"],
  },
];

// ─── API Resources & Scopes ───────────────────────────────────────────────────
export const API_RESOURCES = [
  { key: "customers", name: "Customers", basePath: "/api/v1/customers", scopes: ["customers:read", "customers:write"], description: "Customer profiles, contacts, and sites" },
  { key: "projects", name: "Projects", basePath: "/api/v1/projects", scopes: ["projects:read", "projects:write"], description: "Project management and budget tracking" },
  { key: "work_orders", name: "Work Orders", basePath: "/api/v1/work-orders", scopes: ["work_orders:read", "work_orders:write"], description: "Work order CRUD and lifecycle" },
  { key: "dispatch", name: "Dispatch", basePath: "/api/v1/dispatch", scopes: ["dispatch:read", "dispatch:write"], description: "Dispatch board and scheduling" },
  { key: "dlr", name: "Daily Labor Reports", basePath: "/api/v1/dlr", scopes: ["dlr:read", "dlr:write"], description: "Daily labor report entries" },
  { key: "jsa", name: "Job Safety Analyses", basePath: "/api/v1/jsa", scopes: ["safety:read", "safety:write"], description: "JSA records and approvals" },
  { key: "inventory", name: "Inventory", basePath: "/api/v1/inventory", scopes: ["inventory:read", "inventory:write"], description: "Inventory items, lots, and transactions" },
  { key: "purchase_orders", name: "Purchase Orders", basePath: "/api/v1/purchase-orders", scopes: ["purchasing:read", "purchasing:write"], description: "PO management" },
  { key: "assets", name: "Assets", basePath: "/api/v1/assets", scopes: ["assets:read", "assets:write"], description: "Equipment and asset tracking" },
  { key: "fleet", name: "Fleet", basePath: "/api/v1/fleet", scopes: ["fleet:read", "fleet:write"], description: "Fleet vehicle management" },
  { key: "invoices", name: "Invoices", basePath: "/api/v1/invoices", scopes: ["invoices:read", "invoices:write"], description: "Invoice generation and management" },
  { key: "payments", name: "Payments", basePath: "/api/v1/payments", scopes: ["payments:read", "payments:write"], description: "Payment processing and allocation" },
  { key: "documents", name: "Documents", basePath: "/api/v1/documents", scopes: ["documents:read", "documents:write"], description: "Document vault and versioning" },
  { key: "analytics", name: "Analytics", basePath: "/api/v1/analytics", scopes: ["analytics:read"], description: "Metric snapshots and dashboard data" },
  { key: "reports", name: "Reports", basePath: "/api/v1/reports", scopes: ["reports:read", "reports:write"], description: "Report definitions and runs" },
  { key: "notifications", name: "Notifications", basePath: "/api/v1/notifications", scopes: ["notifications:read", "notifications:write"], description: "In-app notifications" },
];

export const API_SCOPES = [
  { key: "customers:read", name: "Read Customers", resource: "customers", permissions: ["read"], category: "operations" },
  { key: "customers:write", name: "Write Customers", resource: "customers", permissions: ["read", "write"], category: "operations" },
  { key: "projects:read", name: "Read Projects", resource: "projects", permissions: ["read"], category: "operations" },
  { key: "projects:write", name: "Write Projects", resource: "projects", permissions: ["read", "write"], category: "operations" },
  { key: "work_orders:read", name: "Read Work Orders", resource: "work_orders", permissions: ["read"], category: "operations" },
  { key: "work_orders:write", name: "Write Work Orders", resource: "work_orders", permissions: ["read", "write"], category: "operations" },
  { key: "dispatch:read", name: "Read Dispatch", resource: "dispatch", permissions: ["read"], category: "operations" },
  { key: "dispatch:write", name: "Write Dispatch", resource: "dispatch", permissions: ["read", "write"], category: "operations" },
  { key: "dlr:read", name: "Read DLRs", resource: "dlr", permissions: ["read"], category: "operations" },
  { key: "dlr:write", name: "Write DLRs", resource: "dlr", permissions: ["read", "write"], category: "operations" },
  { key: "safety:read", name: "Read Safety", resource: "safety", permissions: ["read"], category: "safety" },
  { key: "safety:write", name: "Write Safety", resource: "safety", permissions: ["read", "write"], category: "safety" },
  { key: "inventory:read", name: "Read Inventory", resource: "inventory", permissions: ["read"], category: "resources" },
  { key: "inventory:write", name: "Write Inventory", resource: "inventory", permissions: ["read", "write"], category: "resources" },
  { key: "purchasing:read", name: "Read Purchasing", resource: "purchase_orders", permissions: ["read"], category: "resources" },
  { key: "purchasing:write", name: "Write Purchasing", resource: "purchase_orders", permissions: ["read", "write"], category: "resources" },
  { key: "assets:read", name: "Read Assets", resource: "assets", permissions: ["read"], category: "resources" },
  { key: "assets:write", name: "Write Assets", resource: "assets", permissions: ["read", "write"], category: "resources" },
  { key: "fleet:read", name: "Read Fleet", resource: "fleet", permissions: ["read"], category: "resources" },
  { key: "fleet:write", name: "Write Fleet", resource: "fleet", permissions: ["read", "write"], category: "resources" },
  { key: "invoices:read", name: "Read Invoices", resource: "invoices", permissions: ["read"], category: "financial" },
  { key: "invoices:write", name: "Write Invoices", resource: "invoices", permissions: ["read", "write"], category: "financial" },
  { key: "payments:read", name: "Read Payments", resource: "payments", permissions: ["read"], category: "financial" },
  { key: "payments:write", name: "Write Payments", resource: "payments", permissions: ["read", "write"], category: "financial" },
  { key: "documents:read", name: "Read Documents", resource: "documents", permissions: ["read"], category: "documents" },
  { key: "documents:write", name: "Write Documents", resource: "documents", permissions: ["read", "write"], category: "documents" },
  { key: "analytics:read", name: "Read Analytics", resource: "analytics", permissions: ["read"], category: "analytics" },
  { key: "reports:read", name: "Read Reports", resource: "reports", permissions: ["read"], category: "analytics" },
  { key: "reports:write", name: "Write Reports", resource: "reports", permissions: ["read", "write"], category: "analytics" },
  { key: "notifications:read", name: "Read Notifications", resource: "notifications", permissions: ["read"], category: "admin" },
  { key: "notifications:write", name: "Write Notifications", resource: "notifications", permissions: ["read", "write"], category: "admin" },
  { key: "identity:read", name: "Read Identity", resource: "identity", permissions: ["read"], category: "identity" },
  { key: "identity:write", name: "Write Identity", resource: "identity", permissions: ["read", "write", "admin"], category: "identity" },
  { key: "webhooks:read", name: "Read Webhooks", resource: "webhooks", permissions: ["read"], category: "identity" },
  { key: "webhooks:write", name: "Write Webhooks", resource: "webhooks", permissions: ["read", "write"], category: "identity" },
  { key: "automation:read", name: "Read Automations", resource: "automation", permissions: ["read"], category: "identity" },
  { key: "automation:write", name: "Write Automations", resource: "automation", permissions: ["read", "write", "admin"], category: "identity" },
];

// ─── Feature Flag Catalog ─────────────────────────────────────────────────────
export const FEATURE_FLAG_CATALOG = [
  { key: "enterprise.sso", name: "Single Sign-On", scope: "organization", type: "boolean", category: "security", entitlement: "enterprise_sso", description: "Enable SAML/OIDC SSO" },
  { key: "enterprise.scim", name: "SCIM Provisioning", scope: "organization", type: "boolean", category: "security", entitlement: "enterprise_scim", description: "Enable SCIM user provisioning" },
  { key: "enterprise.api_platform", name: "Public API Platform", scope: "organization", type: "boolean", category: "feature", entitlement: "enterprise_api", description: "Enable versioned REST API" },
  { key: "enterprise.service_accounts", name: "Service Accounts", scope: "organization", type: "boolean", category: "feature", entitlement: "enterprise_service_accounts", description: "Machine users for integrations" },
  { key: "enterprise.automation", name: "Automation Builder", scope: "organization", type: "boolean", category: "feature", entitlement: "enterprise_automation", description: "No-code automation engine" },
  { key: "enterprise.webhooks", name: "Webhook Engine", scope: "organization", type: "boolean", category: "feature", entitlement: "enterprise_webhooks", description: "Outbound webhook delivery" },
  { key: "enterprise.white_label", name: "White Label Branding", scope: "organization", type: "boolean", category: "feature", entitlement: "enterprise_branding", description: "Custom branding and domains" },
  { key: "enterprise.marketplace", name: "Marketplace", scope: "organization", type: "boolean", category: "feature", entitlement: "enterprise_marketplace", description: "Third-party app marketplace" },
  { key: "enterprise.feature_flags", name: "Feature Flag Management", scope: "organization", type: "boolean", category: "feature", entitlement: "enterprise_feature_flags", description: "Manage feature rollouts" },
  { key: "enterprise.integrations", name: "Enterprise Integrations", scope: "organization", type: "boolean", category: "feature", entitlement: "enterprise_integrations", description: "Third-party integrations" },
  { key: "enterprise.localization", name: "Localization & i18n", scope: "organization", type: "boolean", category: "feature", entitlement: "enterprise_localization", description: "Multi-language support" },
  { key: "enterprise.plugins", name: "Plugin Framework", scope: "organization", type: "boolean", category: "feature", entitlement: "enterprise_plugins", description: "Install and manage plugins" },
  { key: "ops.advanced_dispatch", name: "Advanced Dispatch", scope: "percentage", type: "percentage", category: "beta", description: "AI-assisted dispatch board" },
  { key: "ops.bulk_wo_import", name: "Bulk WO Import", scope: "global", type: "boolean", category: "feature", description: "Import work orders via CSV" },
  { key: "analytics.predictive_forecasting", name: "Predictive Forecasting", scope: "percentage", type: "percentage", category: "beta", description: "ML-based revenue forecasting" },
  { key: "field.mobile_offline", name: "Mobile Offline Mode", scope: "percentage", type: "percentage", category: "beta", description: "Offline-capable field app" },
  { key: "safety.iot_sensors", name: "IoT Safety Sensors", scope: "organization", type: "boolean", category: "feature", entitlement: "enterprise_integrations", description: "Connect IoT safety equipment" },
  { key: "financial.multi_currency", name: "Multi-Currency", scope: "global", type: "boolean", category: "feature", description: "Support multiple currencies" },
  { key: "ui.compact_mode", name: "Compact UI Mode", scope: "user", type: "boolean", category: "operational", description: "Denser table layouts" },
  { key: "ui.new_navigation", name: "New Navigation v2", scope: "percentage", type: "percentage", category: "experiment", description: "Updated sidebar navigation" },
];

// ─── Plugin Capabilities ──────────────────────────────────────────────────────
export const PLUGIN_CAPABILITIES = [
  { key: "navigation", name: "Navigation Items", icon: "Menu", description: "Add items to the sidebar" },
  { key: "pages", name: "Custom Pages", icon: "FileCode", description: "Register new routes and pages" },
  { key: "widgets", name: "Dashboard Widgets", icon: "LayoutDashboard", description: "Add widgets to dashboards" },
  { key: "reports", name: "Custom Reports", icon: "BarChart3", description: "Add report types and templates" },
  { key: "dashboard_cards", name: "Dashboard Cards", icon: "LayoutGrid", description: "Add KPI cards to dashboards" },
  { key: "api_endpoints", name: "API Endpoints", icon: "Globe", description: "Expose custom API endpoints" },
  { key: "background_jobs", name: "Background Jobs", icon: "Clock", description: "Run scheduled background tasks" },
  { key: "events", name: "Event Handlers", icon: "Radio", description: "Subscribe to domain events" },
  { key: "automation_actions", name: "Automation Actions", icon: "Zap", description: "Register custom automation actions" },
];

// ─── Marketplace Categories ────────────────────────────────────────────────────
export const MARKETPLACE_CATEGORIES = [
  { key: "accounting", name: "Accounting", icon: "Calculator" },
  { key: "erp", name: "ERP", icon: "Database" },
  { key: "fleet", name: "Fleet Management", icon: "Truck" },
  { key: "gis", name: "GIS & Mapping", icon: "Map" },
  { key: "hr", name: "Human Resources", icon: "Users" },
  { key: "payroll", name: "Payroll", icon: "DollarSign" },
  { key: "reporting", name: "Reporting & BI", icon: "BarChart3" },
  { key: "safety", name: "Safety & Compliance", icon: "ShieldCheck" },
  { key: "iot", name: "IoT & Sensors", icon: "Radio" },
  { key: "integration", name: "Integrations", icon: "Plug" },
];

// ─── Enterprise Entitlements ───────────────────────────────────────────────────
export const ENTERPRISE_ENTITLEMENTS = [
  { key: "enterprise_sso", name: "Single Sign-On", description: "SAML 2.0 and OpenID Connect", enterprise: true },
  { key: "enterprise_scim", name: "SCIM Provisioning", description: "Automated user lifecycle management", enterprise: true },
  { key: "enterprise_api", name: "API Platform", description: "Versioned, permission-aware REST API", enterprise: true },
  { key: "enterprise_service_accounts", name: "Service Accounts", description: "Machine users and API keys", enterprise: true },
  { key: "enterprise_automation", name: "Automation Engine", description: "No-code automation builder", enterprise: true },
  { key: "enterprise_webhooks", name: "Webhooks", description: "Event-driven outbound webhooks", enterprise: true },
  { key: "enterprise_branding", name: "White Label", description: "Custom branding, domains, and portals", enterprise: true },
  { key: "enterprise_marketplace", name: "Marketplace", description: "Third-party app ecosystem", enterprise: true },
  { key: "enterprise_feature_flags", name: "Feature Flags", description: "Gradual rollouts and experiments", enterprise: true },
  { key: "enterprise_integrations", name: "Enterprise Integrations", description: "Connect to external enterprise systems", enterprise: true },
  { key: "enterprise_localization", name: "Localization", description: "Multi-language and multi-region", enterprise: true },
  { key: "enterprise_plugins", name: "Plugin Framework", description: "Extensible plugin architecture", enterprise: true },
];

// ─── Supported Regions ─────────────────────────────────────────────────────────
export const SUPPORTED_REGIONS = [
  { key: "us", name: "United States", flag: "🇺🇸", timezone: "America/Chicago", currency: "USD" },
  { key: "ca", name: "Canada", flag: "🇨🇦", timezone: "America/Toronto", currency: "CAD" },
  { key: "eu", name: "Europe", flag: "🇪🇺", timezone: "Europe/Paris", currency: "EUR" },
  { key: "au", name: "Australia", flag: "🇦🇺", timezone: "Australia/Sydney", currency: "AUD" },
  { key: "global", name: "Global / Multi-region", flag: "🌍", timezone: "UTC", currency: "USD" },
];

// ─── Enterprise Admin Navigation ───────────────────────────────────────────────
export const ENTERPRISE_NAV = [
  { key: "overview", label: "Overview", path: "/admin/enterprise", icon: "LayoutDashboard" },
  { key: "identity", label: "Identity & SSO", path: "/admin/enterprise/identity", icon: "KeyRound" },
  { key: "policy", label: "Security Policy", path: "/admin/enterprise/policy", icon: "ShieldCheck" },
  { key: "service_accounts", label: "Service Accounts", path: "/admin/enterprise/service-accounts", icon: "Bot" },
  { key: "api_keys", label: "API Keys", path: "/admin/enterprise/api-keys", icon: "Key" },
  { key: "oauth", label: "OAuth Apps", path: "/admin/enterprise/oauth", icon: "Plug" },
  { key: "webhooks", label: "Webhooks", path: "/admin/enterprise/webhooks", icon: "Webhook" },
  { key: "automation", label: "Automation", path: "/admin/enterprise/automation", icon: "Zap" },
  { key: "event_bus", label: "Event Bus", path: "/admin/enterprise/events", icon: "Radio" },
  { key: "integrations", label: "Integrations", path: "/admin/enterprise/integrations", icon: "Plug" },
  { key: "feature_flags", label: "Feature Flags", path: "/admin/enterprise/feature-flags", icon: "ToggleRight" },
  { key: "plugins", label: "Plugins", path: "/admin/enterprise/plugins", icon: "Puzzle" },
  { key: "marketplace", label: "Marketplace", path: "/admin/enterprise/marketplace", icon: "Store" },
  { key: "branding", label: "White Label", path: "/admin/enterprise/branding", icon: "Palette" },
  { key: "localization", label: "Localization", path: "/admin/enterprise/localization", icon: "Languages" },
  { key: "tenant", label: "Tenant Config", path: "/admin/enterprise/tenant", icon: "Settings" },
  { key: "developer", label: "Developer Portal", path: "/admin/enterprise/developer", icon: "Code" },
  { key: "audit", label: "Enterprise Audit", path: "/admin/enterprise/audit", icon: "ScrollText" },
];