// Financial configuration: statuses, colors, labels, billing methods.
// Centralized so all financial pages use consistent terminology.

export const ESTIMATE_STATUSES = {
  draft: { label: "Draft", color: "muted" },
  internal_review: { label: "Internal Review", color: "amber" },
  approved_for_sending: { label: "Approved for Sending", color: "sky" },
  sent: { label: "Sent", color: "blue" },
  viewed: { label: "Viewed", color: "indigo" },
  changes_requested: { label: "Changes Requested", color: "orange" },
  accepted: { label: "Accepted", color: "emerald" },
  rejected: { label: "Rejected", color: "rose" },
  expired: { label: "Expired", color: "muted" },
  converted: { label: "Converted", color: "violet" },
  cancelled: { label: "Cancelled", color: "muted" },
  superseded: { label: "Superseded", color: "muted" },
};

export const CHANGE_ORDER_STATUSES = {
  draft: { label: "Draft", color: "muted" },
  internal_review: { label: "Internal Review", color: "amber" },
  sent: { label: "Sent", color: "blue" },
  changes_requested: { label: "Changes Requested", color: "orange" },
  accepted: { label: "Accepted", color: "emerald" },
  rejected: { label: "Rejected", color: "rose" },
  cancelled: { label: "Cancelled", color: "muted" },
  superseded: { label: "Superseded", color: "muted" },
  applied: { label: "Applied", color: "violet" },
};

export const INVOICE_STATUSES = {
  draft: { label: "Draft", color: "muted" },
  internal_review: { label: "Internal Review", color: "amber" },
  approved: { label: "Approved", color: "sky" },
  queued_for_delivery: { label: "Queued", color: "indigo" },
  sent: { label: "Sent", color: "blue" },
  viewed: { label: "Viewed", color: "indigo" },
  partially_paid: { label: "Partially Paid", color: "orange" },
  paid: { label: "Paid", color: "emerald" },
  overdue: { label: "Overdue", color: "rose" },
  disputed: { label: "Disputed", color: "rose" },
  void_pending: { label: "Void Pending", color: "amber" },
  voided: { label: "Voided", color: "muted" },
  written_off: { label: "Written Off", color: "muted" },
  export_pending: { label: "Export Pending", color: "amber" },
  exported: { label: "Exported", color: "violet" },
  export_failed: { label: "Export Failed", color: "rose" },
};

export const PAYMENT_STATUSES = {
  pending: { label: "Pending", color: "amber" },
  confirmed: { label: "Confirmed", color: "sky" },
  partially_allocated: { label: "Partially Allocated", color: "orange" },
  fully_allocated: { label: "Fully Allocated", color: "emerald" },
  reversed: { label: "Reversed", color: "rose" },
  failed: { label: "Failed", color: "rose" },
  voided: { label: "Voided", color: "muted" },
};

export const CREDIT_MEMO_STATUSES = {
  draft: { label: "Draft", color: "muted" },
  internal_review: { label: "Internal Review", color: "amber" },
  approved: { label: "Approved", color: "sky" },
  issued: { label: "Issued", color: "blue" },
  applied: { label: "Applied", color: "emerald" },
  partially_applied: { label: "Partially Applied", color: "orange" },
  fully_applied: { label: "Fully Applied", color: "emerald" },
  voided: { label: "Voided", color: "muted" },
  exported: { label: "Exported", color: "violet" },
};

export const BILLING_CANDIDATE_STATUSES = {
  not_ready: { label: "Not Ready", color: "muted" },
  ready_for_review: { label: "Ready", color: "sky" },
  in_review: { label: "In Review", color: "amber" },
  revision_required: { label: "Revision Required", color: "orange" },
  approved_for_invoice: { label: "Approved", color: "emerald" },
  added_to_invoice: { label: "Invoiced", color: "violet" },
  held: { label: "Held", color: "rose" },
  excluded: { label: "Excluded", color: "muted" },
  exported: { label: "Exported", color: "violet" },
};

export const BILLING_METHODS = {
  time_and_material: { label: "Time & Material", color: "blue" },
  fixed_price: { label: "Fixed Price", color: "violet" },
  milestone: { label: "Milestone", color: "amber" },
  progress: { label: "Progress Billing", color: "indigo" },
  cost_plus: { label: "Cost Plus", color: "sky" },
  not_to_exceed: { label: "Not to Exceed", color: "orange" },
  unit_price: { label: "Unit Price", color: "emerald" },
  recurring: { label: "Recurring", color: "blue" },
  no_charge: { label: "No Charge", color: "muted" },
  internal: { label: "Internal", color: "muted" },
};

export const EXPENSE_STATUSES = {
  draft: { label: "Draft", color: "muted" },
  submitted: { label: "Submitted", color: "amber" },
  approved: { label: "Approved", color: "emerald" },
  rejected: { label: "Rejected", color: "rose" },
  posted_to_billing: { label: "Posted to Billing", color: "violet" },
  exported: { label: "Exported", color: "violet" },
  reimbursed: { label: "Reimbursed", color: "sky" },
};

export const SYNC_STATUSES = {
  not_synced: { label: "Not Synced", color: "muted" },
  pending: { label: "Pending", color: "amber" },
  syncing: { label: "Syncing", color: "blue" },
  synced: { label: "Synced", color: "emerald" },
  failed: { label: "Failed", color: "rose" },
  conflict: { label: "Conflict", color: "orange" },
  requires_mapping: { label: "Requires Mapping", color: "amber" },
  disconnected: { label: "Disconnected", color: "muted" },
  ignored: { label: "Ignored", color: "muted" },
};

export const RATE_BOOK_STATUSES = {
  draft: { label: "Draft", color: "muted" },
  pending_approval: { label: "Pending Approval", color: "amber" },
  approved: { label: "Approved", color: "sky" },
  active: { label: "Active", color: "emerald" },
  expired: { label: "Expired", color: "muted" },
  retired: { label: "Retired", color: "muted" },
};

export const ACCOUNTING_PROVIDERS = {
  quickbooks: { label: "QuickBooks Online", color: "emerald" },
  sage: { label: "Sage", color: "sky" },
  netsuite: { label: "NetSuite", color: "orange" },
  xero: { label: "Xero", color: "blue" },
};

export const EXPENSE_CATEGORIES = {
  fuel: "Fuel",
  materials: "Materials",
  hotel: "Lodging",
  meals: "Meals",
  travel: "Travel",
  per_diem: "Per Diem",
  tool_purchase: "Tools",
  freight: "Freight",
  rental: "Rental",
  tolls: "Tolls",
  parking: "Parking",
  permit: "Permit",
  subcontractor: "Subcontractor",
  other: "Other",
};

// The compact category set offered to field technicians when submitting an expense
// against a job. Values map directly to the Expense.category enum.
export const FIELD_EXPENSE_CATEGORIES = [
  { value: "fuel", label: "Fuel" },
  { value: "materials", label: "Materials" },
  { value: "tool_purchase", label: "Tools" },
  { value: "meals", label: "Meals" },
  { value: "hotel", label: "Lodging" },
  { value: "travel", label: "Travel" },
  { value: "other", label: "Other" },
];

// Approval states that count as committed cost for a job.
export const APPROVED_EXPENSE_STATUSES = ["approved", "posted_to_billing", "exported", "reimbursed"];

export const ESTIMATE_LINE_TYPES = {
  labor: "Labor",
  material: "Material",
  equipment: "Equipment",
  travel: "Travel",
  expense: "Expense",
  subcontractor: "Subcontractor",
  fixed_service: "Fixed Service",
  allowance: "Allowance",
  alternate: "Alternate",
  discount: "Discount",
  informational: "Informational",
  custom: "Custom",
};

export const INVOICE_LINE_SOURCE_TYPES = {
  labor: "Labor",
  material: "Material",
  equipment: "Equipment",
  expense: "Expense",
  milestone: "Milestone",
  fixed_price: "Fixed Price",
  manual: "Manual",
  change_order: "Change Order",
};

export const COST_LEDGER_SOURCE_TYPES = {
  labor: "Labor",
  material: "Material",
  equipment: "Equipment",
  expense: "Expense",
  purchase: "Purchase",
  subcontractor: "Subcontractor",
  manual_adjustment: "Manual Adjustment",
  reversal: "Reversal",
};