// Centralized Work Order configuration.
// Never scatter status/priority strings across components — import from here.

export const WORK_ORDER_STATUSES = [
  { key: "draft", label: "Draft", order: 0, terminal: false, customerVisible: false, dispatchVisible: true, badge: "muted",
    transitions: ["unscheduled", "scheduled", "cancelled"] },
  { key: "unscheduled", label: "Unscheduled", order: 1, terminal: false, customerVisible: false, dispatchVisible: true, badge: "muted",
    transitions: ["scheduled", "cancelled"] },
  { key: "scheduled", label: "Scheduled", order: 2, terminal: false, customerVisible: true, dispatchVisible: true, badge: "sky",
    transitions: ["dispatched", "unscheduled", "cancelled"] },
  { key: "dispatched", label: "Dispatched", order: 3, terminal: false, customerVisible: true, dispatchVisible: true, badge: "indigo",
    transitions: ["en_route", "on_site", "scheduled", "cancelled"] },
  { key: "en_route", label: "En Route", order: 4, terminal: false, customerVisible: true, dispatchVisible: true, badge: "violet",
    transitions: ["on_site", "dispatched", "cancelled"] },
  { key: "on_site", label: "On Site", order: 5, terminal: false, customerVisible: true, dispatchVisible: true, badge: "blue",
    transitions: ["in_progress", "safety_hold", "paused", "dispatched", "cancelled"] },
  { key: "safety_hold", label: "Safety Hold", order: 6, terminal: false, customerVisible: false, dispatchVisible: true, badge: "amber",
    transitions: ["in_progress", "on_site", "cancelled"] },
  { key: "in_progress", label: "In Progress", order: 7, terminal: false, customerVisible: true, dispatchVisible: true, badge: "blue",
    transitions: ["paused", "waiting_customer", "waiting_parts", "work_complete", "cancelled"] },
  { key: "paused", label: "Paused", order: 8, terminal: false, customerVisible: false, dispatchVisible: true, badge: "amber",
    transitions: ["in_progress", "cancelled"] },
  { key: "waiting_customer", label: "Waiting on Customer", order: 9, terminal: false, customerVisible: true, dispatchVisible: true, badge: "amber",
    transitions: ["in_progress", "cancelled"] },
  { key: "waiting_parts", label: "Waiting on Parts", order: 10, terminal: false, customerVisible: false, dispatchVisible: true, badge: "amber",
    transitions: ["in_progress", "cancelled"] },
  { key: "work_complete", label: "Work Complete", order: 11, terminal: false, customerVisible: true, dispatchVisible: true, badge: "emerald",
    transitions: ["pending_review", "pending_signature", "in_progress", "cancelled"] },
  { key: "pending_review", label: "Pending Supervisor Review", order: 12, terminal: false, customerVisible: false, dispatchVisible: true, badge: "amber",
    transitions: ["pending_signature", "work_complete", "completed"] },
  { key: "pending_signature", label: "Pending Customer Signature", order: 13, terminal: false, customerVisible: true, dispatchVisible: true, badge: "amber",
    transitions: ["completed", "pending_review"] },
  { key: "completed", label: "Completed", order: 14, terminal: true, customerVisible: true, dispatchVisible: false, badge: "emerald",
    transitions: [] },
  { key: "cancelled", label: "Cancelled", order: 15, terminal: true, customerVisible: true, dispatchVisible: false, badge: "rose",
    transitions: [] },
];

export const WORK_ORDER_PRIORITIES = [
  { key: "low", label: "Low", weight: 1, badge: "slate" },
  { key: "normal", label: "Normal", weight: 2, badge: "sky" },
  { key: "high", label: "High", weight: 3, badge: "orange" },
  { key: "urgent", label: "Urgent", weight: 4, badge: "orange" },
  { key: "emergency", label: "Emergency", weight: 5, badge: "rose" },
];

export const REQUEST_SOURCES = [
  { key: "phone", label: "Phone" },
  { key: "email", label: "Email" },
  { key: "portal", label: "Customer Portal" },
  { key: "internal", label: "Internal" },
  { key: "recurring", label: "Recurring" },
  { key: "emergency_call", label: "Emergency Call" },
  { key: "api", label: "API / Integration" },
];

export const ASSIGNMENT_STATUSES = [
  { key: "proposed", label: "Proposed", badge: "muted" },
  { key: "assigned", label: "Assigned", badge: "sky" },
  { key: "notified", label: "Notified", badge: "indigo" },
  { key: "acknowledged", label: "Acknowledged", badge: "emerald" },
  { key: "declined", label: "Declined", badge: "rose" },
  { key: "en_route", label: "En Route", badge: "violet" },
  { key: "on_site", label: "On Site", badge: "blue" },
  { key: "released", label: "Released", badge: "muted" },
  { key: "completed", label: "Completed", badge: "emerald" },
];

export const PROFICIENCY_LEVELS = [
  { key: "familiar", label: "Familiar" },
  { key: "qualified", label: "Qualified" },
  { key: "advanced", label: "Advanced" },
  { key: "expert", label: "Expert" },
];

export const CERTIFICATION_STATES = [
  { key: "valid", label: "Valid", badge: "emerald" },
  { key: "expiring_soon", label: "Expiring Soon", badge: "amber" },
  { key: "expired", label: "Expired", badge: "rose" },
  { key: "missing_verification", label: "Missing Verification", badge: "amber" },
];

export const ENFORCEMENT_MODES = [
  { key: "warning", label: "Warning only" },
  { key: "supervisor_override", label: "Supervisor override" },
  { key: "block", label: "Hard assignment block" },
];

export function woStatusByKey(key) {
  return WORK_ORDER_STATUSES.find((s) => s.key === key);
}

export function woPriorityByKey(key) {
  return WORK_ORDER_PRIORITIES.find((p) => p.key === key);
}

// Validate a status transition. Returns true if allowed.
export function canTransition(fromStatus, toStatus) {
  const status = woStatusByKey(fromStatus);
  if (!status) return false;
  return status.transitions.includes(toStatus);
}

// Statuses that require a reason when transitioning to them.
export const REASON_REQUIRED_STATUSES = ["cancelled"];

// JSA safety gate: cannot transition to in_progress if jsaRequired and jsaStatus not approved/overridden/not_required.
// During Volume 2 (JSA module not built), enforcement is "soft" — a prominent banner is shown
// and the transition is allowed but logged, so demo Work Orders are never permanently trapped.
export function jsaGateBlocksInProgress(workOrder) {
  if (!workOrder.jsaRequired) return false;
  const allowed = ["approved", "overridden", "not_required"];
  return !allowed.includes(workOrder.jsaStatus || "not_required");
}

// Default Work Order types seeded for new organizations.
export const DEFAULT_WO_TYPES = [
  { name: "Service Call", code: "SVC", defaultPriority: "normal", defaultDurationMinutes: 240, isActive: true, sortOrder: 0 },
  { name: "Preventive Maintenance", code: "PM", defaultPriority: "normal", defaultDurationMinutes: 180, isActive: true, sortOrder: 1 },
  { name: "Corrective Maintenance", code: "CM", defaultPriority: "high", defaultDurationMinutes: 300, isActive: true, sortOrder: 2 },
  { name: "Installation", code: "INST", defaultPriority: "normal", defaultDurationMinutes: 480, isActive: true, sortOrder: 3 },
  { name: "Inspection", code: "INSP", defaultPriority: "low", defaultDurationMinutes: 120, isActive: true, sortOrder: 4 },
  { name: "Emergency", code: "EMG", defaultPriority: "emergency", defaultDurationMinutes: 240, isActive: true, sortOrder: 5 },
  { name: "Warranty", code: "WAR", defaultPriority: "normal", defaultDurationMinutes: 180, isActive: true, sortOrder: 6 },
  { name: "Project Work", code: "PRJ", defaultPriority: "normal", defaultDurationMinutes: 480, isActive: true, sortOrder: 7 },
  { name: "Internal Work", code: "INT", defaultPriority: "low", defaultDurationMinutes: 120, isActive: true, sortOrder: 8 },
  { name: "Callout", code: "CAL", defaultPriority: "high", defaultDurationMinutes: 180, isActive: true, sortOrder: 9 },
];

export const DEFAULT_SKILLS = [
  { name: "Electrical", category: "Trades" },
  { name: "Mechanical", category: "Trades" },
  { name: "Instrumentation", category: "Controls" },
  { name: "PLC Programming", category: "Controls" },
  { name: "SCADA", category: "Controls" },
  { name: "Welding", category: "Fabrication" },
  { name: "HVAC", category: "Mechanical" },
  { name: "Plumbing", category: "Mechanical" },
  { name: "Heavy Equipment", category: "Equipment" },
  { name: "Crane Operation", category: "Equipment" },
  { name: "Network Troubleshooting", category: "IT" },
  { name: "Confined Space", category: "Safety" },
  { name: "Project Supervision", category: "Management" },
];

export const DEFAULT_CERTIFICATIONS = [
  { name: "OSHA 10", issuingOrganization: "OSHA", expirationRequired: false, warningDays: 30, enforcementMode: "warning", isActive: true },
  { name: "OSHA 30", issuingOrganization: "OSHA", expirationRequired: false, warningDays: 30, enforcementMode: "warning", isActive: true },
  { name: "Confined Space Entry", issuingOrganization: "Internal", expirationRequired: true, warningDays: 30, enforcementMode: "supervisor_override", isActive: true },
  { name: "Forklift Operator", issuingOrganization: "OSHA", expirationRequired: true, warningDays: 14, enforcementMode: "block", isActive: true },
  { name: "NFPA 70E Arc Flash", issuingOrganization: "NFPA", expirationRequired: true, warningDays: 30, enforcementMode: "supervisor_override", isActive: true },
];