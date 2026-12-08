// Centralized field-execution configuration for Volume 3.
// Never scatter status/risk/PPE strings across components — import from here.

// ─── JSA Statuses ───────────────────────────────────────────────────────────
export const JSA_STATUSES = [
  { key: "draft", label: "Draft", badge: "muted", order: 0, editable: true, terminal: false },
  { key: "in_progress", label: "In Progress", badge: "sky", order: 1, editable: true, terminal: false },
  { key: "awaiting_crew_ack", label: "Awaiting Crew Ack", badge: "amber", order: 2, editable: false, terminal: false },
  { key: "awaiting_supervisor_review", label: "Awaiting Supervisor Review", badge: "amber", order: 3, editable: false, terminal: false },
  { key: "revision_required", label: "Revision Required", badge: "orange", order: 4, editable: true, terminal: false },
  { key: "approved", label: "Approved", badge: "emerald", order: 5, editable: false, terminal: false },
  { key: "rejected", label: "Rejected", badge: "rose", order: 6, editable: false, terminal: true },
  { key: "superseded", label: "Superseded", badge: "slate", order: 7, editable: false, terminal: true },
  { key: "closed", label: "Closed", badge: "muted", order: 8, editable: false, terminal: true },
  { key: "cancelled", label: "Cancelled", badge: "rose", order: 9, editable: false, terminal: true },
];

export function jsaStatusByKey(key) {
  return JSA_STATUSES.find((s) => s.key === key);
}

export function isJsaEditable(status) {
  const s = jsaStatusByKey(status);
  return s ? s.editable : false;
}

export function isJsaImmutable(status) {
  return ["approved", "rejected", "superseded", "closed", "cancelled"].includes(status);
}

// ─── DLR Statuses ────────────────────────────────────────────────────────────
export const DLR_STATUSES = [
  { key: "draft", label: "Draft", badge: "muted", order: 0, editable: true, terminal: false },
  { key: "in_progress", label: "In Progress", badge: "sky", order: 1, editable: true, terminal: false },
  { key: "crew_complete", label: "Crew Complete", badge: "indigo", order: 2, editable: false, terminal: false },
  { key: "awaiting_supervisor_review", label: "Awaiting Supervisor Review", badge: "amber", order: 3, editable: false, terminal: false },
  { key: "revision_required", label: "Revision Required", badge: "orange", order: 4, editable: true, terminal: false },
  { key: "awaiting_customer_signature", label: "Awaiting Customer Signature", badge: "amber", order: 5, editable: false, terminal: false },
  { key: "customer_signed", label: "Customer Signed", badge: "emerald", order: 6, editable: false, terminal: false },
  { key: "submitted", label: "Submitted", badge: "blue", order: 7, editable: false, terminal: false },
  { key: "approved", label: "Approved", badge: "emerald", order: 8, editable: false, terminal: false },
  { key: "rejected", label: "Rejected", badge: "rose", order: 9, editable: false, terminal: true },
  { key: "superseded", label: "Superseded", badge: "slate", order: 10, editable: false, terminal: true },
  { key: "voided", label: "Voided", badge: "rose", order: 11, editable: false, terminal: true },
];

export function dlrStatusByKey(key) {
  return DLR_STATUSES.find((s) => s.key === key);
}

export function isDlrEditable(status) {
  const s = dlrStatusByKey(status);
  return s ? s.editable : false;
}

export function isDlrImmutable(status) {
  return ["customer_signed", "submitted", "approved", "rejected", "superseded", "voided"].includes(status);
}

// ─── Execution Session Statuses ───────────────────────────────────────────────
export const SESSION_STATUSES = [
  { key: "planned", label: "Planned", badge: "muted", order: 0 },
  { key: "on_site", label: "On Site", badge: "blue", order: 1 },
  { key: "safety_pending", label: "Safety Pending", badge: "amber", order: 2 },
  { key: "ready_to_work", label: "Ready to Work", badge: "sky", order: 3 },
  { key: "in_progress", label: "In Progress", badge: "blue", order: 4 },
  { key: "paused", label: "Paused", badge: "amber", order: 5 },
  { key: "work_stopped", label: "Work Stopped", badge: "rose", order: 6 },
  { key: "reporting", label: "Reporting", badge: "indigo", order: 7 },
  { key: "submitted", label: "Submitted", badge: "violet", order: 8 },
  { key: "closed", label: "Closed", badge: "emerald", order: 9 },
  { key: "cancelled", label: "Cancelled", badge: "rose", order: 10 },
];

export function sessionStatusByKey(key) {
  return SESSION_STATUSES.find((s) => s.key === key);
}

// ─── Risk Matrix ──────────────────────────────────────────────────────────────
export const RISK_LEVELS = {
  likelihood: [
    { value: 1, label: "Rare", description: "May occur only in exceptional circumstances" },
    { value: 2, label: "Unlikely", description: "Could occur at some time" },
    { value: 3, label: "Possible", description: "Might occur at some time" },
    { value: 4, label: "Likely", description: "Will probably occur in most circumstances" },
    { value: 5, label: "Almost Certain", description: "Expected to occur in most circumstances" },
  ],
  severity: [
    { value: 1, label: "Negligible", description: "No injury or minor first aid" },
    { value: 2, label: "Minor", description: "Minor injury, lost time" },
    { value: 3, label: "Moderate", description: "Serious injury, medical treatment" },
    { value: 4, label: "Major", description: "Major injury, hospitalization" },
    { value: 5, label: "Catastrophic", description: "Fatality or permanent disability" },
  ],
};

export const RISK_BANDS = [
  { min: 1, max: 4, key: "low", label: "Low", badge: "emerald", color: "#10b981" },
  { min: 5, max: 9, key: "moderate", label: "Moderate", badge: "amber", color: "#f59e0b" },
  { min: 10, max: 15, key: "high", label: "High", badge: "orange", color: "#f97316" },
  { min: 16, max: 25, key: "critical", label: "Critical", badge: "rose", color: "#f43f5e" },
];

export function riskScore(likelihood, severity) {
  if (!likelihood || !severity) return 0;
  return likelihood * severity;
}

export function riskBand(score) {
  if (!score || score === 0) return null;
  return RISK_BANDS.find((b) => score >= b.min && score <= b.max) || RISK_BANDS[0];
}

export function riskBandByKey(key) {
  return RISK_BANDS.find((b) => b.key === key);
}

// ─── Control Categories (Hierarchy of Controls) ───────────────────────────────
export const CONTROL_CATEGORIES = [
  { key: "elimination", label: "Elimination", order: 1 },
  { key: "substitution", label: "Substitution", order: 2 },
  { key: "engineering", label: "Engineering Controls", order: 3 },
  { key: "administrative", label: "Administrative Controls", order: 4 },
  { key: "ppe", label: "PPE", order: 5 },
];

// ─── Default Hazard Library ──────────────────────────────────────────────────
export const DEFAULT_HAZARDS = [
  { name: "Electrical Energy", category: "Energy" },
  { name: "Arc Flash", category: "Electrical" },
  { name: "Lockout/Tagout", category: "Electrical" },
  { name: "Stored Energy", category: "Energy" },
  { name: "Pressurized Systems", category: "Mechanical" },
  { name: "Rotating Equipment", category: "Mechanical" },
  { name: "Pinch Points", category: "Mechanical" },
  { name: "Heavy Equipment", category: "Equipment" },
  { name: "Mobile Equipment", category: "Equipment" },
  { name: "Crane / Lifting Operation", category: "Lifting" },
  { name: "Rigging", category: "Lifting" },
  { name: "Working at Height", category: "Height" },
  { name: "Falling Objects", category: "Height" },
  { name: "Confined Space", category: "Space" },
  { name: "Excavation", category: "Earth" },
  { name: "Trenching", category: "Earth" },
  { name: "Hot Work", category: "Fire" },
  { name: "Chemical Exposure", category: "Chemical" },
  { name: "Biological Exposure", category: "Biological" },
  { name: "Noise", category: "Environmental" },
  { name: "Heat Stress", category: "Environmental" },
  { name: "Cold Stress", category: "Environmental" },
  { name: "Slips, Trips and Falls", category: "General" },
  { name: "Traffic", category: "External" },
  { name: "Poor Visibility", category: "Environmental" },
  { name: "Lightning", category: "Weather" },
  { name: "Severe Weather", category: "Weather" },
  { name: "Fire", category: "Fire" },
  { name: "Explosion", category: "Fire" },
  { name: "Environmental Release", category: "Environmental" },
  { name: "Wildlife", category: "Biological" },
  { name: "Fatigue", category: "Human Factors" },
  { name: "Manual Lifting", category: "Ergonomic" },
  { name: "Repetitive Motion", category: "Ergonomic" },
  { name: "Sharp Surfaces", category: "General" },
  { name: "Public Exposure", category: "External" },
];

// ─── Default PPE Library ─────────────────────────────────────────────────────
export const DEFAULT_PPE = [
  { name: "Hard Hat", sortOrder: 0 },
  { name: "Safety Glasses", sortOrder: 1 },
  { name: "Face Shield", sortOrder: 2 },
  { name: "Work Gloves", sortOrder: 3 },
  { name: "Cut-Resistant Gloves", sortOrder: 4 },
  { name: "Chemical-Resistant Gloves", sortOrder: 5 },
  { name: "Hearing Protection", sortOrder: 6 },
  { name: "Steel-Toe Footwear", sortOrder: 7 },
  { name: "High-Visibility Vest", sortOrder: 8 },
  { name: "FR Clothing", sortOrder: 9 },
  { name: "Arc-Flash PPE", sortOrder: 10 },
  { name: "Fall-Protection Harness", sortOrder: 11 },
  { name: "Respirator", sortOrder: 12 },
  { name: "Dust Mask", sortOrder: 13 },
  { name: "Chemical Suit", sortOrder: 14 },
  { name: "Welding Hood", sortOrder: 15 },
  { name: "Life Jacket", sortOrder: 16 },
  { name: "Gas Monitor", sortOrder: 17 },
];

// ─── Default Equipment Safety Checks ─────────────────────────────────────────
export const DEFAULT_SAFETY_CHECKS = [
  { name: "Equipment inspected before use", isRequired: true },
  { name: "Guards installed", isRequired: true },
  { name: "Emergency stops functional", isRequired: true },
  { name: "Electrical cords inspected", isRequired: false },
  { name: "Grounding verified", isRequired: false },
  { name: "Ladders inspected", isRequired: false },
  { name: "Rigging inspected", isRequired: false },
  { name: "Fire extinguisher present", isRequired: true },
  { name: "First-aid kit available", isRequired: true },
  { name: "Gas monitor calibrated", isRequired: false },
  { name: "Fall-protection equipment inspected", isRequired: false },
  { name: "Vehicle pre-trip inspection complete", isRequired: false },
  { name: "Lockout devices available", isRequired: false },
  { name: "Spill kit available", isRequired: false },
];

// ─── Permit Types ─────────────────────────────────────────────────────────────
export const PERMIT_TYPES = [
  { key: "hot_work", label: "Hot-Work Permit" },
  { key: "confined_space", label: "Confined-Space Permit" },
  { key: "excavation", label: "Excavation Permit" },
  { key: "energized_electrical", label: "Energized Electrical Permit" },
  { key: "lift_plan", label: "Lift Plan" },
  { key: "loto", label: "Lockout/Tagout Procedure" },
  { key: "traffic_control", label: "Traffic-Control Plan" },
  { key: "environmental", label: "Environmental Permit" },
  { key: "customer_specific", label: "Customer-Specific Permit" },
];

// ─── Delay Categories ────────────────────────────────────────────────────────
export const DELAY_CATEGORIES = [
  { key: "weather", label: "Weather" },
  { key: "customer", label: "Customer" },
  { key: "access", label: "Access" },
  { key: "safety", label: "Safety" },
  { key: "equipment_breakdown", label: "Equipment Breakdown" },
  { key: "waiting_materials", label: "Waiting on Materials" },
  { key: "waiting_instructions", label: "Waiting on Instructions" },
  { key: "permit", label: "Permit" },
  { key: "utility_outage", label: "Utility Outage" },
  { key: "inspection", label: "Inspection" },
  { key: "crew_issue", label: "Crew Issue" },
  { key: "travel", label: "Travel" },
  { key: "other", label: "Other" },
];

export function delayCategoryLabel(key) {
  return DELAY_CATEGORIES.find((c) => c.key === key)?.label || key;
}

// ─── Material Sources ─────────────────────────────────────────────────────────
export const MATERIAL_SOURCES = [
  { key: "company_inventory", label: "Company Inventory" },
  { key: "purchased", label: "Purchased for Job" },
  { key: "customer_supplied", label: "Customer Supplied" },
  { key: "vendor_supplied", label: "Vendor Supplied" },
  { key: "pending", label: "Pending Reconciliation" },
];

// ─── Equipment Ownership Types ───────────────────────────────────────────────
export const EQUIPMENT_OWNERSHIP = [
  { key: "owned", label: "Owned" },
  { key: "rented", label: "Rented" },
  { key: "customer_supplied", label: "Customer Supplied" },
  { key: "leased", label: "Leased" },
];

// ─── Signature Statements ────────────────────────────────────────────────────
export const SIGNATURE_STATEMENTS = {
  crew_acknowledgment: {
    version: "v1",
    text: "I have reviewed the work steps, hazards, control measures, required PPE, and emergency procedures. I understand the plan and agree to stop work if conditions change or the work cannot be performed safely.",
  },
  supervisor_jsa_approval: {
    version: "v1",
    text: "I have reviewed this Job Safety Analysis and verify that the identified hazards, controls, PPE, and emergency procedures are adequate. I approve this JSA for the described work.",
  },
  supervisor_dlr_approval: {
    version: "v1",
    text: "I certify that this report accurately represents the work performed, personnel present, labor hours, materials, equipment, delays, and site conditions recorded for this work period.",
  },
  customer_dlr: {
    version: "v1",
    text: "I acknowledge receipt of this Daily Labor Report and confirm that the work and conditions described were presented for my review. My signature does not waive contractual rights or constitute payment approval unless otherwise agreed.",
  },
  customer_jsa: {
    version: "v1",
    text: "I have reviewed this Job Safety Analysis and acknowledge the hazards, controls, required PPE, and emergency procedures documented for the work described. My signature does not waive contractual rights or transfer safety responsibility.",
  },
};

// ─── Safety Event Types ───────────────────────────────────────────────────────
export const SAFETY_EVENT_TYPES = [
  { key: "incident", label: "Incident", badge: "rose" },
  { key: "near_miss", label: "Near Miss", badge: "amber" },
  { key: "stop_work", label: "Stop Work", badge: "rose" },
  { key: "changed_condition", label: "Changed Condition", badge: "orange" },
];

export const SAFETY_SEVERITY_LEVELS = [
  { key: "low", label: "Low", badge: "emerald" },
  { key: "moderate", label: "Moderate", badge: "amber" },
  { key: "high", label: "High", badge: "orange" },
  { key: "critical", label: "Critical", badge: "rose" },
];

// ─── JSA Enforcement ──────────────────────────────────────────────────────────
// Determines whether work can start based on JSA requirements.
export function canStartWork(workOrder, jsaStatus) {
  if (!workOrder.jsaRequired) return { allowed: true, reason: null };
  const approved = ["approved", "not_required", "overridden"];
  if (approved.includes(jsaStatus || "not_required")) {
    return { allowed: true, reason: null };
  }
  return {
    allowed: false,
    reason: `JSA is ${jsaStatus || "pending"}. Work cannot begin until the JSA is approved.`,
  };
}

// ─── Numbering ────────────────────────────────────────────────────────────────
export function generateJsaNumber(existingNumbers) {
  const year = new Date().getFullYear();
  const prefix = `JSA-${year}-`;
  const yearNums = (existingNumbers || [])
    .filter((n) => n && n.startsWith(prefix))
    .map((n) => parseInt(n.replace(prefix, ""), 10))
    .filter((n) => !isNaN(n));
  const next = (yearNums.length > 0 ? Math.max(...yearNums) : 0) + 1;
  return `${prefix}${String(next).padStart(5, "0")}`;
}

export function generateDlrNumber(existingNumbers) {
  const year = new Date().getFullYear();
  const prefix = `DLR-${year}-`;
  const yearNums = (existingNumbers || [])
    .filter((n) => n && n.startsWith(prefix))
    .map((n) => parseInt(n.replace(prefix, ""), 10))
    .filter((n) => !isNaN(n));
  const next = (yearNums.length > 0 ? Math.max(...yearNums) : 0) + 1;
  return `${prefix}${String(next).padStart(5, "0")}`;
}

// ─── Labor Calculation ────────────────────────────────────────────────────────
export function calculateHours(startedAt, endedAt, breakMinutes = 0) {
  if (!startedAt || !endedAt) return { totalHours: 0, regularHours: 0, overtimeHours: 0 };
  const start = new Date(startedAt).getTime();
  const end = new Date(endedAt).getTime();
  if (end <= start) return { totalHours: 0, regularHours: 0, overtimeHours: 0 };
  const breakHours = (breakMinutes || 0) / 60;
  const totalHours = Math.max(0, (end - start) / (1000 * 60 * 60) - breakHours);
  const regularHours = Math.min(totalHours, 8);
  const overtimeHours = Math.max(0, totalHours - 8);
  return {
    totalHours: Math.round(totalHours * 100) / 100,
    regularHours: Math.round(regularHours * 100) / 100,
    overtimeHours: Math.round(overtimeHours * 100) / 100,
  };
}

// Detect overlapping labor entries for the same member
export function findOverlappingEntries(entries) {
  const overlaps = [];
  const sorted = [...entries].filter((e) => e.startedAt && e.endedAt).sort((a, b) => new Date(a.startedAt) - new Date(b.startedAt));
  for (let i = 0; i < sorted.length; i++) {
    for (let j = i + 1; j < sorted.length; j++) {
      if (sorted[i].membershipId !== sorted[j].membershipId) continue;
      const s1 = new Date(sorted[i].startedAt).getTime();
      const e1 = new Date(sorted[i].endedAt).getTime();
      const s2 = new Date(sorted[j].startedAt).getTime();
      const e2 = new Date(sorted[j].endedAt).getTime();
      if (s1 < e2 && s2 < e1) {
        overlaps.push([sorted[i], sorted[j]]);
      }
    }
  }
  return overlaps;
}