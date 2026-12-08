// Centralized record-state policy. Determines editability based on entity type and status.
// Used by: row-click behavior, detail pages, inline-edit tables, and action menus.
// Never scatter status-based editability checks across individual pages.
//
// Status keys MUST match the authoritative configs:
//   work_order    → src/lib/ops/workOrderConfig.js  (WORK_ORDER_STATUSES)
//   dlr, jsa      → src/lib/ops/fieldConfig.js      (DLR_STATUSES, JSA_STATUSES)
//   estimate, invoice, change_order, payment,
//     credit_memo, expense → src/lib/ops/financeConfig.js
//   purchase_order → src/lib/ops/resourceConfig.js  (PO_STATUSES)

export const EDITABILITY = {
  EDITABLE: "editable",
  READ_ONLY: "read_only",
  LOCKED: "locked",
};

const POLICIES = {
  // ── Work Orders (workOrderConfig.js) ──────────────────────────────────────
  work_order: {
    draft: EDITABILITY.EDITABLE,
    unscheduled: EDITABILITY.EDITABLE,
    scheduled: EDITABILITY.EDITABLE,
    dispatched: EDITABILITY.EDITABLE,
    en_route: EDITABILITY.EDITABLE,
    on_site: EDITABILITY.EDITABLE,
    safety_hold: EDITABILITY.EDITABLE,
    in_progress: EDITABILITY.EDITABLE,
    paused: EDITABILITY.EDITABLE,
    waiting_customer: EDITABILITY.EDITABLE,
    waiting_parts: EDITABILITY.EDITABLE,
    work_complete: EDITABILITY.READ_ONLY,
    pending_review: EDITABILITY.READ_ONLY,
    pending_signature: EDITABILITY.READ_ONLY,
    completed: EDITABILITY.READ_ONLY,
    cancelled: EDITABILITY.READ_ONLY,
  },

  // ── Daily Labor Reports (fieldConfig.js DLR_STATUSES) ─────────────────────
  dlr: {
    draft: EDITABILITY.EDITABLE,
    in_progress: EDITABILITY.EDITABLE,
    crew_complete: EDITABILITY.READ_ONLY,
    awaiting_supervisor_review: EDITABILITY.READ_ONLY,
    revision_required: EDITABILITY.EDITABLE,
    awaiting_customer_signature: EDITABILITY.READ_ONLY,
    customer_signed: EDITABILITY.LOCKED,
    submitted: EDITABILITY.LOCKED,
    approved: EDITABILITY.LOCKED,
    rejected: EDITABILITY.READ_ONLY,
    superseded: EDITABILITY.LOCKED,
    voided: EDITABILITY.LOCKED,
  },

  // ── Job Safety Analysis (fieldConfig.js JSA_STATUSES) ─────────────────────
  jsa: {
    draft: EDITABILITY.EDITABLE,
    in_progress: EDITABILITY.EDITABLE,
    awaiting_crew_ack: EDITABILITY.READ_ONLY,
    awaiting_supervisor_review: EDITABILITY.READ_ONLY,
    revision_required: EDITABILITY.EDITABLE,
    approved: EDITABILITY.LOCKED,
    rejected: EDITABILITY.READ_ONLY,
    superseded: EDITABILITY.LOCKED,
    closed: EDITABILITY.LOCKED,
    cancelled: EDITABILITY.LOCKED,
  },

  // ── Estimates (financeConfig.js ESTIMATE_STATUSES) ────────────────────────
  estimate: {
    draft: EDITABILITY.EDITABLE,
    internal_review: EDITABILITY.READ_ONLY,
    approved_for_sending: EDITABILITY.READ_ONLY,
    sent: EDITABILITY.READ_ONLY,
    viewed: EDITABILITY.READ_ONLY,
    changes_requested: EDITABILITY.EDITABLE,
    accepted: EDITABILITY.LOCKED,
    rejected: EDITABILITY.READ_ONLY,
    expired: EDITABILITY.READ_ONLY,
    converted: EDITABILITY.LOCKED,
    cancelled: EDITABILITY.READ_ONLY,
    superseded: EDITABILITY.LOCKED,
  },

  // ── Invoices (financeConfig.js INVOICE_STATUSES) ─────────────────────────
  invoice: {
    draft: EDITABILITY.EDITABLE,
    internal_review: EDITABILITY.READ_ONLY,
    approved: EDITABILITY.LOCKED,
    queued_for_delivery: EDITABILITY.READ_ONLY,
    sent: EDITABILITY.LOCKED,
    viewed: EDITABILITY.READ_ONLY,
    partially_paid: EDITABILITY.LOCKED,
    paid: EDITABILITY.LOCKED,
    overdue: EDITABILITY.READ_ONLY,
    disputed: EDITABILITY.READ_ONLY,
    void_pending: EDITABILITY.READ_ONLY,
    voided: EDITABILITY.LOCKED,
    written_off: EDITABILITY.LOCKED,
    export_pending: EDITABILITY.READ_ONLY,
    exported: EDITABILITY.LOCKED,
    export_failed: EDITABILITY.READ_ONLY,
  },

  // ── Purchase Orders (resourceConfig.js PO_STATUSES) ───────────────────────
  purchase_order: {
    draft: EDITABILITY.EDITABLE,
    pending_approval: EDITABILITY.READ_ONLY,
    approved: EDITABILITY.EDITABLE,
    ordered: EDITABILITY.EDITABLE,
    partially_received: EDITABILITY.EDITABLE,
    received: EDITABILITY.READ_ONLY,
    closed: EDITABILITY.LOCKED,
    cancelled: EDITABILITY.READ_ONLY,
  },

  // ── Change Orders (financeConfig.js CHANGE_ORDER_STATUSES) ────────────────
  change_order: {
    draft: EDITABILITY.EDITABLE,
    internal_review: EDITABILITY.READ_ONLY,
    sent: EDITABILITY.READ_ONLY,
    changes_requested: EDITABILITY.EDITABLE,
    accepted: EDITABILITY.LOCKED,
    rejected: EDITABILITY.READ_ONLY,
    cancelled: EDITABILITY.READ_ONLY,
    superseded: EDITABILITY.LOCKED,
    applied: EDITABILITY.LOCKED,
  },

  // ── Payments (financeConfig.js PAYMENT_STATUSES) ─────────────────────────
  payment: {
    pending: EDITABILITY.READ_ONLY,
    confirmed: EDITABILITY.LOCKED,
    partially_allocated: EDITABILITY.LOCKED,
    fully_allocated: EDITABILITY.LOCKED,
    reversed: EDITABILITY.READ_ONLY,
    failed: EDITABILITY.READ_ONLY,
    voided: EDITABILITY.LOCKED,
  },

  // ── Credit Memos (financeConfig.js CREDIT_MEMO_STATUSES) ──────────────────
  credit_memo: {
    draft: EDITABILITY.EDITABLE,
    internal_review: EDITABILITY.READ_ONLY,
    approved: EDITABILITY.LOCKED,
    issued: EDITABILITY.LOCKED,
    applied: EDITABILITY.LOCKED,
    partially_applied: EDITABILITY.LOCKED,
    fully_applied: EDITABILITY.LOCKED,
    voided: EDITABILITY.LOCKED,
    exported: EDITABILITY.LOCKED,
  },

  // ── Expenses (financeConfig.js EXPENSE_STATUSES) ──────────────────────────
  expense: {
    draft: EDITABILITY.EDITABLE,
    submitted: EDITABILITY.READ_ONLY,
    approved: EDITABILITY.LOCKED,
    rejected: EDITABILITY.EDITABLE,
    posted_to_billing: EDITABILITY.LOCKED,
    exported: EDITABILITY.LOCKED,
    reimbursed: EDITABILITY.LOCKED,
  },

  // ── Customers ─────────────────────────────────────────────────────────────
  customer: {
    active: EDITABILITY.EDITABLE,
    inactive: EDITABILITY.READ_ONLY,
    archived: EDITABILITY.LOCKED,
  },

  // ── Projects ──────────────────────────────────────────────────────────────
  project: {
    planning: EDITABILITY.EDITABLE,
    active: EDITABILITY.EDITABLE,
    on_hold: EDITABILITY.EDITABLE,
    completed: EDITABILITY.READ_ONLY,
    cancelled: EDITABILITY.READ_ONLY,
    archived: EDITABILITY.LOCKED,
  },

  // ── Inventory Items ───────────────────────────────────────────────────────
  inventory_item: {
    active: EDITABILITY.EDITABLE,
    inactive: EDITABILITY.READ_ONLY,
    discontinued: EDITABILITY.LOCKED,
  },
};

// Fallback for entity types without an explicit policy.
const DEFAULT_RULES = {
  draft: EDITABILITY.EDITABLE,
  active: EDITABILITY.EDITABLE,
  pending: EDITABILITY.READ_ONLY,
  submitted: EDITABILITY.READ_ONLY,
  approved: EDITABILITY.LOCKED,
  completed: EDITABILITY.READ_ONLY,
  cancelled: EDITABILITY.READ_ONLY,
  archived: EDITABILITY.LOCKED,
};

export function getEditability(entityType, status) {
  if (!status) return EDITABILITY.EDITABLE;
  const policy = POLICIES[entityType];
  if (policy && policy[status]) return policy[status];
  return DEFAULT_RULES[status] || EDITABILITY.EDITABLE;
}

// Generic status-only check (no entity type needed). Use isEditable() for entity-specific rules.
const LOCKED_STATUSES = new Set([
  "submitted", "approved", "signed", "posted", "paid", "closed", "archived", "cancelled",
  "customer_signed", "superseded", "voided", "accepted", "converted", "issued",
  "fully_allocated", "reimbursed", "exported", "written_off",
]);

export function isRecordEditable(status) {
  if (!status) return true;
  return !LOCKED_STATUSES.has(status.toLowerCase());
}

export function isEditable(entityType, status) {
  return getEditability(entityType, status) === EDITABILITY.EDITABLE;
}

export function isLocked(entityType, status) {
  return getEditability(entityType, status) === EDITABILITY.LOCKED;
}

export function isReadOnly(entityType, status) {
  const e = getEditability(entityType, status);
  return e === EDITABILITY.READ_ONLY || e === EDITABILITY.LOCKED;
}

export function getEditabilityLabel(entityType, status) {
  const e = getEditability(entityType, status);
  switch (e) {
    case EDITABILITY.EDITABLE: return "Editable";
    case EDITABILITY.READ_ONLY: return "Read Only";
    case EDITABILITY.LOCKED: return "Locked";
    default: return "";
  }
}