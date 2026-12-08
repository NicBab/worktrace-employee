// WorkTrace demonstration data layer.
// IMPORTANT: This is demo/seed data only — clearly separated from real data services.
// In future sprints, replace these exports with service modules that call the Base44 SDK
// (base44.entities.<Entity>.list/filter/...) or backend functions. The UI components
// should consume data via hooks (src/lib/hooks), never import this directly in pages.

export const DEMO_ORGANIZATIONS = [
  {
    id: "org-1",
    name: "Meridian Mechanical",
    slug: "meridian-mechanical",
    logoUrl: "",
    industry: "Mechanical Contractor",
    phone: "(214) 555-0192",
    email: "ops@meridianmech.com",
    website: "https://meridianmech.com",
    address: "2840 Industrial Pkwy, Dallas, TX 75247",
    timeZone: "America/Chicago",
    currency: "USD",
    dateFormat: "MMM d, yyyy",
    timeFormat: "12h",
    measurementSystem: "imperial",
    subscriptionPlan: "professional",
    trialEndsAt: null,
    accentColor: "#3b82f6",
    status: "active",
  },
  {
    id: "org-2",
    name: "Apex Field Services",
    slug: "apex-field-services",
    logoUrl: "",
    industry: "Field Service",
    phone: "(602) 555-0148",
    email: "hello@apexfield.com",
    website: "https://apexfield.com",
    address: "1120 N Central Ave, Phoenix, AZ 85004",
    timeZone: "America/Phoenix",
    currency: "USD",
    dateFormat: "MM/DD/YYYY",
    timeFormat: "12h",
    measurementSystem: "imperial",
    subscriptionPlan: "business",
    trialEndsAt: "2026-08-08T00:00:00Z",
    accentColor: "#8b5cf6",
    status: "trialing",
  },
  {
    id: "org-3",
    name: "Northgate Utilities",
    slug: "northgate-utilities",
    logoUrl: "",
    industry: "Utilities",
    phone: "(720) 555-0177",
    email: "dispatch@northgateutil.gov",
    website: "https://northgateutil.gov",
    address: "500 Civic Center Dr, Denver, CO 80202",
    timeZone: "America/Denver",
    currency: "USD",
    dateFormat: "MMM d, yyyy",
    timeFormat: "24h",
    measurementSystem: "imperial",
    subscriptionPlan: "starter",
    trialEndsAt: "2026-07-30T00:00:00Z",
    accentColor: "#0ea5e9",
    status: "trialing",
  },
];

export const DEMO_TEAM = [
  { id: "u-1", firstName: "Daniel", lastName: "Reyes", email: "daniel.reyes@meridianmech.com", role: "Owner", status: "active", lastActiveAt: "2026-07-25T08:40:00Z", phone: "(214) 555-0111" },
  { id: "u-2", firstName: "Sarah", lastName: "Chen", email: "sarah.chen@meridianmech.com", role: "Administrator", status: "active", lastActiveAt: "2026-07-25T09:05:00Z", phone: "(214) 555-0112" },
  { id: "u-3", firstName: "Marcus", lastName: "Bennett", email: "marcus.bennett@meridianmech.com", role: "Dispatcher", status: "active", lastActiveAt: "2026-07-25T09:12:00Z", phone: "(214) 555-0113" },
  { id: "u-4", firstName: "Priya", lastName: "Nair", email: "priya.nair@meridianmech.com", role: "Project Manager", status: "active", lastActiveAt: "2026-07-24T17:22:00Z", phone: "(214) 555-0114" },
  { id: "u-5", firstName: "Tomás", lastName: "García", email: "tomas.garcia@meridianmech.com", role: "Field Supervisor", status: "active", lastActiveAt: "2026-07-25T07:55:00Z", phone: "(214) 555-0115" },
  { id: "u-6", firstName: "Lena", lastName: "Ortiz", email: "lena.ortiz@meridianmech.com", role: "Foreman", status: "active", lastActiveAt: "2026-07-25T06:30:00Z", phone: "(214) 555-0116" },
  { id: "u-7", firstName: "Jake", lastName: "Sullivan", email: "jake.sullivan@meridianmech.com", role: "Technician", status: "active", lastActiveAt: "2026-07-25T08:15:00Z", phone: "(214) 555-0117" },
  { id: "u-8", firstName: "Amara", lastName: "Okafor", email: "amara.okafor@meridianmech.com", role: "Technician", status: "active", lastActiveAt: "2026-07-25T08:02:00Z", phone: "(214) 555-0118" },
  { id: "u-9", firstName: "Ravi", lastName: "Desai", email: "ravi.desai@meridianmech.com", role: "Warehouse", status: "active", lastActiveAt: "2026-07-24T16:48:00Z", phone: "(214) 555-0119" },
  { id: "u-10", firstName: "Hannah", lastName: "Brooks", email: "hannah.brooks@meridianmech.com", role: "Accounting", status: "active", lastActiveAt: "2026-07-24T18:10:00Z", phone: "(214) 555-0120" },
  { id: "u-11", firstName: "Eli", lastName: "Carter", email: "eli.carter@meridianmech.com", role: "Technician", status: "invited", lastActiveAt: null, phone: "" },
  { id: "u-12", firstName: "Nadia", lastName: "Frost", email: "nadia.frost@meridianmech.com", role: "Read-Only Auditor", status: "suspended", lastActiveAt: "2026-06-30T14:00:00Z", phone: "(214) 555-0122" },
];

export const WORK_ORDER_STATUSES = ["pending", "scheduled", "dispatched", "in_progress", "waiting", "completed"];
export const WORK_ORDER_PRIORITIES = ["low", "medium", "high", "emergency"];

export const DEMO_WORK_ORDERS = [
  { id: "wo-1042", number: "WO-1042", customer: "Baylor Medical Center", address: "3500 Gaston Ave, Dallas, TX", scheduledAt: "2026-07-25T09:00:00Z", priority: "emergency", status: "in_progress", technician: "Jake Sullivan" },
  { id: "wo-1039", number: "WO-1039", customer: "Trinity Industries", address: "2650 N Stemmons Fwy, Dallas, TX", scheduledAt: "2026-07-25T10:30:00Z", priority: "high", status: "dispatched", technician: "Amara Okafor" },
  { id: "wo-1037", number: "WO-1037", customer: "City of Plano", address: "1520 K Ave, Plano, TX", scheduledAt: "2026-07-25T08:00:00Z", priority: "medium", status: "in_progress", technician: "Lena Ortiz" },
  { id: "wo-1034", number: "WO-1034", customer: "Highland Park ISD", address: "4220 Emerson Ave, Dallas, TX", scheduledAt: "2026-07-25T13:00:00Z", priority: "low", status: "scheduled", technician: "Eli Carter" },
  { id: "wo-1031", number: "WO-1031", customer: "Vistra Energy", address: "1900 W Mockingbird Ln, Dallas, TX", scheduledAt: "2026-07-25T11:45:00Z", priority: "high", status: "waiting", technician: "Tomás García" },
  { id: "wo-1028", number: "WO-1028", customer: "Texas Instruments", address: "13500 N Central Expy, Dallas, TX", scheduledAt: "2026-07-25T07:30:00Z", priority: "medium", status: "completed", technician: "Jake Sullivan" },
  { id: "wo-1025", number: "WO-1025", customer: "AT&T Discovery District", address: "308 S Akard St, Dallas, TX", scheduledAt: "2026-07-25T15:00:00Z", priority: "low", status: "pending", technician: "—" },
  { id: "wo-1022", number: "WO-1022", customer: "Hilton Anatole", address: "2201 Stemmons Fwy, Dallas, TX", scheduledAt: "2026-07-25T14:30:00Z", priority: "medium", status: "scheduled", technician: "Amara Okafor" },
  { id: "wo-1019", number: "WO-1019", customer: "Dallas Water Utilities", address: "1500 Marilla St, Dallas, TX", scheduledAt: "2026-07-24T16:00:00Z", priority: "emergency", status: "completed", technician: "Tomás García" },
];

export const DEMO_KPIs = [
  { key: "revenue", label: "Revenue", value: 482300, format: "currency", trend: 12.4, comparison: "vs last month", sparkline: [30, 35, 32, 40, 38, 45, 48, 44, 50, 47, 52, 55], icon: "DollarSign" },
  { key: "jobs", label: "Active Jobs", value: 38, format: "number", trend: 8.1, comparison: "vs last week", sparkline: [20, 22, 21, 25, 28, 27, 30, 33, 31, 35, 36, 38], icon: "Briefcase" },
  { key: "labor", label: "Labor Hours", value: 1284, format: "number", trend: -3.2, comparison: "vs last week", sparkline: [50, 48, 52, 49, 47, 45, 44, 46, 42, 40, 41, 39], icon: "Clock" },
  { key: "utilization", label: "Technician Utilization", value: 78, format: "percent", trend: 5.6, comparison: "vs last month", sparkline: [60, 62, 65, 63, 68, 70, 72, 71, 74, 75, 77, 78], icon: "Gauge" },
];

export const DEMO_REVENUE_SERIES = {
  "30d": Array.from({ length: 30 }, (_, i) => ({ label: `D${i + 1}`, revenue: 12000 + Math.round(Math.sin(i / 3) * 4000) + i * 180, labor: 320 + Math.round(Math.cos(i / 4) * 60) })),
  "3m": Array.from({ length: 12 }, (_, i) => ({ label: `W${i + 1}`, revenue: 30000 + Math.round(Math.sin(i / 2) * 8000) + i * 600, labor: 280 + Math.round(Math.cos(i / 3) * 50) })),
  "6m": Array.from({ length: 6 }, (_, i) => ({ label: ["Feb", "Mar", "Apr", "May", "Jun", "Jul"][i], revenue: 60000 + i * 9000 + Math.round(Math.sin(i) * 5000), labor: 1100 + i * 60 })),
  "12m": Array.from({ length: 12 }, (_, i) => ({ label: ["Aug", "Sep", "Oct", "Nov", "Dec", "Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul"][i], revenue: 28000 + i * 1700 + Math.round(Math.sin(i / 2) * 4000), labor: 900 + i * 35 })),
  "ytd": Array.from({ length: 7 }, (_, i) => ({ label: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul"][i], revenue: 45000 + i * 7000, labor: 1000 + i * 50 })),
};

export const DEMO_TECHNICIANS = [
  { id: "t-1", name: "Jake Sullivan", status: "in_progress", role: "Technician", location: { lat: 32.8, lng: -96.77 }, workOrder: "WO-1042" },
  { id: "t-2", name: "Amara Okafor", status: "dispatched", role: "Technician", location: { lat: 32.81, lng: -96.8 }, workOrder: "WO-1039" },
  { id: "t-3", name: "Lena Ortiz", status: "in_progress", role: "Foreman", location: { lat: 33.02, lng: -96.7 }, workOrder: "WO-1037" },
  { id: "t-4", name: "Tomás García", status: "waiting", role: "Supervisor", location: { lat: 32.85, lng: -96.85 }, workOrder: "WO-1031" },
  { id: "t-5", name: "Eli Carter", status: "scheduled", role: "Technician", location: { lat: 32.9, lng: -96.73 }, workOrder: "WO-1034" },
];

export const DEMO_NOTIFICATIONS = [
  { id: "n-1", category: "approval", title: "DLR awaiting approval", message: "WO-1042 daily labor report submitted by Jake Sullivan", readAt: null, createdAt: "2026-07-25T09:10:00Z", relatedPage: "/daily-labor-reports" },
  { id: "n-2", category: "safety", title: "JSA pending signature", message: "Job Safety Analysis for Baylor Medical Center needs supervisor sign-off", readAt: null, createdAt: "2026-07-25T08:35:00Z", relatedPage: "/safety" },
  { id: "n-3", category: "inventory", title: "Low stock alert", message: "Copper fittings (1/2\") below reorder threshold (8 remaining)", readAt: null, createdAt: "2026-07-25T07:50:00Z", relatedPage: "/inventory" },
  { id: "n-4", category: "work_order", title: "Emergency work order created", message: "WO-1042 — Baylor Medical Center chiller failure", readAt: "2026-07-25T06:20:00Z", createdAt: "2026-07-25T06:15:00Z", relatedPage: "/work-orders" },
  { id: "n-5", category: "billing", title: "Invoice generated", message: "INV-2026-0418 for $14,250 sent to Trinity Industries", readAt: "2026-07-24T17:00:00Z", createdAt: "2026-07-24T16:55:00Z", relatedPage: "/billing" },
  { id: "n-6", category: "team", title: "User invited", message: "Eli Carter invited as Technician", readAt: "2026-07-24T11:00:00Z", createdAt: "2026-07-24T10:58:00Z", relatedPage: "/admin/team" },
  { id: "n-7", category: "system", title: "Weekly report ready", message: "Your operations summary for Jul 19–25 is available", readAt: null, createdAt: "2026-07-25T05:00:00Z", relatedPage: "/analytics" },
];

export const DEMO_AUDIT = [
  { id: "a-1", userName: "Sarah Chen", action: "updated", module: "settings", entityType: "Organization", entityId: "org-1", createdAt: "2026-07-25T09:02:00Z", ipAddress: "73.142.18.4", device: "Chrome · macOS", metadata: "Updated company address" },
  { id: "a-2", userName: "Marcus Bennett", action: "dispatched", module: "work_orders", entityType: "WorkOrder", entityId: "WO-1039", createdAt: "2026-07-25T08:45:00Z", ipAddress: "73.142.18.4", device: "Chrome · macOS", metadata: "Assigned to Amara Okafor" },
  { id: "a-3", userName: "Tomás García", action: "approved", module: "safety", entityType: "JSA", entityId: "JSA-204", createdAt: "2026-07-25T08:30:00Z", ipAddress: "10.4.2.18", device: "Mobile · iOS", metadata: "JSA approved for Baylor Medical Center" },
  { id: "a-4", userName: "Jake Sullivan", action: "created", module: "dlr", entityType: "DailyLaborReport", entityId: "DLR-771", createdAt: "2026-07-25T08:12:00Z", ipAddress: "10.4.2.22", device: "Mobile · Android", metadata: "DLR for WO-1042" },
  { id: "a-5", userName: "Sarah Chen", action: "invited", module: "team", entityType: "Membership", entityId: "u-11", createdAt: "2026-07-24T10:58:00Z", ipAddress: "73.142.18.4", device: "Chrome · macOS", metadata: "Invited eli.carter@meridianmech.com as Technician" },
  { id: "a-6", userName: "Daniel Reyes", action: "changed", module: "subscription", entityType: "Organization", entityId: "org-1", createdAt: "2026-07-22T14:20:00Z", ipAddress: "73.142.18.4", device: "Chrome · macOS", metadata: "Upgraded from Business to Pro" },
  { id: "a-7", userName: "Hannah Brooks", action: "generated", module: "billing", entityType: "Invoice", entityId: "INV-2026-0418", createdAt: "2026-07-24T16:55:00Z", ipAddress: "73.142.18.4", device: "Chrome · macOS", metadata: "$14,250 → Trinity Industries" },
];

export const DEMO_ACTIVITY = [
  { id: "ac-1", icon: "FileText", text: "Jake Sullivan submitted a Daily Labor Report for WO-1042", time: "2026-07-25T08:12:00Z" },
  { id: "ac-2", icon: "ShieldCheck", text: "Tomás García approved JSA-204 for Baylor Medical Center", time: "2026-07-25T08:30:00Z" },
  { id: "ac-3", icon: "Radio", text: "Marcus Bennett dispatched WO-1039 to Amara Okafor", time: "2026-07-25T08:45:00Z" },
  { id: "ac-4", icon: "Settings", text: "Sarah Chen updated the company address", time: "2026-07-25T09:02:00Z" },
  { id: "ac-5", icon: "Receipt", text: "Hannah Brooks generated invoice INV-2026-0418 ($14,250)", time: "2026-07-24T16:55:00Z" },
  { id: "ac-6", icon: "UserPlus", text: "Sarah Chen invited Eli Carter as Technician", time: "2026-07-24T10:58:00Z" },
];

export const DEMO_PENDING_APPROVALS = [
  { id: "pa-1", type: "DLR", title: "WO-1042 — Baylor Medical Center", requestedBy: "Jake Sullivan", amount: "$3,840", age: "2h" },
  { id: "pa-2", type: "JSA", title: "Baylor Medical Center — Chiller repair", requestedBy: "Lena Ortiz", amount: "—", age: "3h" },
  { id: "pa-3", type: "Invoice", title: "INV-2026-0419 — Highland Park ISD", requestedBy: "Hannah Brooks", amount: "$8,920", age: "1d" },
  { id: "pa-4", type: "DLR", title: "WO-1031 — Vistra Energy", requestedBy: "Tomás García", amount: "$5,210", age: "5h" },
];

export const DEMO_INVENTORY_ALERTS = [
  { id: "ia-1", item: "Copper Fittings 1/2\"", sku: "CF-050", stock: 8, reorder: 25, severity: "critical" },
  { id: "ia-2", item: "Refrigerant R-410A (25lb)", sku: "RF-410", stock: 14, reorder: 20, severity: "warning" },
  { id: "ia-3", item: "Conduit 3/4\" EMT (10ft)", sku: "CD-075", stock: 32, reorder: 40, severity: "warning" },
  { id: "ia-4", item: "Pipe Insulation 2\"", sku: "PI-200", stock: 5, reorder: 15, severity: "critical" },
];

// Sample items for global search / command palette.
export const DEMO_SEARCH_ITEMS = [
  { id: "s-1", label: "WO-1042 — Baylor Medical Center", type: "Work Order", to: "/work-orders" },
  { id: "s-2", label: "WO-1039 — Trinity Industries", type: "Work Order", to: "/work-orders" },
  { id: "s-3", label: "Baylor Medical Center", type: "Customer", to: "/customers" },
  { id: "s-4", label: "Trinity Industries", type: "Customer", to: "/customers" },
  { id: "s-5", label: "Chiller Retrofit — Phase 2", type: "Project", to: "/projects" },
  { id: "s-6", label: "JSA-204 — Baylor Medical Center", type: "JSA", to: "/safety" },
  { id: "s-7", label: "DLR-771 — WO-1042", type: "Daily Labor Report", to: "/daily-labor-reports" },
  { id: "s-8", label: "INV-2026-0418 — Trinity Industries", type: "Invoice", to: "/billing" },
  { id: "s-9", label: "Sarah Chen", type: "User", to: "/admin/team" },
  { id: "s-10", label: "Marcus Bennett", type: "User", to: "/admin/team" },
  { id: "s-11", label: "Company Settings", type: "Page", to: "/admin/settings" },
  { id: "s-12", label: "Roles & Permissions", type: "Page", to: "/admin/roles" },
];