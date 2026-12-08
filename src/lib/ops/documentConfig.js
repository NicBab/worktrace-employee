// Document Management & Workflow Engine configuration for WorkTrace Volume 6.

export const DOCUMENT_STATUSES = {
  draft: { label: "Draft", color: "muted" },
  checked_out: { label: "Checked Out", color: "blue" },
  in_review: { label: "In Review", color: "blue" },
  pending_approval: { label: "Pending Approval", color: "amber" },
  approved: { label: "Approved", color: "green" },
  rejected: { label: "Rejected", color: "red" },
  revision_requested: { label: "Revision Requested", color: "amber" },
  completed: { label: "Completed", color: "green" },
  archived: { label: "Archived", color: "muted" },
  expired: { label: "Expired", color: "red" },
  void: { label: "Void", color: "muted" },
};

export const OCR_STATUSES = {
  not_required: { label: "Not Required", color: "muted" },
  pending: { label: "Pending", color: "muted" },
  processing: { label: "Processing", color: "blue" },
  completed: { label: "Completed", color: "green" },
  failed: { label: "Failed", color: "red" },
  manual_correction: { label: "Needs Correction", color: "amber" },
};

export const CONFIDENTIALITY_LEVELS = {
  public: { label: "Public", color: "green" },
  internal: { label: "Internal", color: "muted" },
  confidential: { label: "Confidential", color: "amber" },
  restricted: { label: "Restricted", color: "red" },
  financial: { label: "Financial", color: "purple" },
  legal: { label: "Legal", color: "red" },
};

export const CHECKOUT_STATUSES = {
  available: { label: "Available", color: "green" },
  checked_out: { label: "Checked Out", color: "amber" },
  locked: { label: "Locked", color: "red" },
  archived: { label: "Archived", color: "muted" },
};

export const WORKFLOW_STATUSES = {
  active: { label: "Active", color: "blue" },
  completed: { label: "Completed", color: "green" },
  cancelled: { label: "Cancelled", color: "muted" },
  escalated: { label: "Escalated", color: "red" },
  overdue: { label: "Overdue", color: "red" },
  on_hold: { label: "On Hold", color: "amber" },
};

export const STATE_TYPES = {
  initial: { label: "Initial", color: "blue" },
  review: { label: "Review", color: "blue" },
  pending_approval: { label: "Pending Approval", color: "amber" },
  approved: { label: "Approved", color: "green" },
  rejected: { label: "Rejected", color: "red" },
  revision_requested: { label: "Revision Requested", color: "amber" },
  completed: { label: "Completed", color: "green" },
  archived: { label: "Archived", color: "muted" },
  cancelled: { label: "Cancelled", color: "muted" },
  interim: { label: "Interim", color: "muted" },
};

export const APPROVAL_MODES = {
  single: { label: "Single Approver", color: "muted" },
  sequential: { label: "Sequential", color: "blue" },
  parallel: { label: "Parallel", color: "green" },
  quorum: { label: "Quorum", color: "amber" },
  role_based: { label: "Role Based", color: "purple" },
  department: { label: "Department", color: "blue" },
};

export const APPROVAL_REQUEST_STATUSES = {
  pending: { label: "Pending", color: "amber" },
  approved: { label: "Approved", color: "green" },
  rejected: { label: "Rejected", color: "red" },
  revision_requested: { label: "Revision Requested", color: "amber" },
  delegated: { label: "Delegated", color: "blue" },
  escalated: { label: "Escalated", color: "red" },
  expired: { label: "Expired", color: "muted" },
  cancelled: { label: "Cancelled", color: "muted" },
};

export const TRANSITION_TYPES = {
  approve: { label: "Approve", color: "green" },
  reject: { label: "Reject", color: "red" },
  request_revision: { label: "Request Revision", color: "amber" },
  submit: { label: "Submit", color: "blue" },
  cancel: { label: "Cancel", color: "muted" },
  assign: { label: "Assign", color: "blue" },
  escalate: { label: "Escalate", color: "red" },
  auto: { label: "Automatic", color: "muted" },
  custom: { label: "Custom", color: "purple" },
};

export const RETENTION_DISPOSITIONS = {
  delete: { label: "Delete", color: "red" },
  archive: { label: "Archive", color: "muted" },
  review_before_deletion: { label: "Review Before Deletion", color: "amber" },
  transfer_to_archive: { label: "Transfer to Archive", color: "blue" },
  permanent: { label: "Permanent", color: "green" },
};

export const COMPLIANCE_FRAMEWORKS = {
  osha: { label: "OSHA", color: "blue" },
  epa: { label: "EPA", color: "green" },
  dot: { label: "DOT", color: "amber" },
  msha: { label: "MSHA", color: "amber" },
  irs: { label: "IRS", color: "muted" },
  dol: { label: "DOL", color: "muted" },
  internal: { label: "Internal", color: "muted" },
  customer: { label: "Customer", color: "purple" },
  state: { label: "State", color: "blue" },
  company_policy: { label: "Company Policy", color: "muted" },
  other: { label: "Other", color: "muted" },
};

export const PERMIT_TYPES = {
  hot_work: { label: "Hot Work", color: "red" },
  confined_space: { label: "Confined Space", color: "red" },
  excavation: { label: "Excavation", color: "amber" },
  electrical: { label: "Electrical", color: "amber" },
  lockout_tagout: { label: "Lockout/Tagout", color: "red" },
  environmental: { label: "Environmental", color: "green" },
  building: { label: "Building", color: "blue" },
  occupancy: { label: "Occupancy", color: "blue" },
  customer_permit: { label: "Customer Permit", color: "purple" },
  work_permit: { label: "Work Permit", color: "blue" },
  other: { label: "Other", color: "muted" },
};

export const PERMIT_STATUSES = {
  draft: { label: "Draft", color: "muted" },
  pending_approval: { label: "Pending Approval", color: "amber" },
  approved: { label: "Approved", color: "green" },
  active: { label: "Active", color: "green" },
  expired: { label: "Expired", color: "red" },
  cancelled: { label: "Cancelled", color: "muted" },
  revoked: { label: "Revoked", color: "red" },
  renewal_pending: { label: "Renewal Pending", color: "amber" },
};

export const INSPECTION_TYPES = {
  vehicle: { label: "Vehicle", color: "blue" },
  equipment: { label: "Equipment", color: "amber" },
  facility: { label: "Facility", color: "muted" },
  tool: { label: "Tool", color: "purple" },
  site: { label: "Site", color: "green" },
  customer_visit: { label: "Customer Visit", color: "blue" },
  quality_control: { label: "Quality Control", color: "amber" },
  punch_list: { label: "Punch List", color: "amber" },
  safety: { label: "Safety", color: "red" },
  compliance: { label: "Compliance", color: "red" },
  custom: { label: "Custom", color: "muted" },
};

export const INSPECTION_STATUSES = {
  draft: { label: "Draft", color: "muted" },
  in_progress: { label: "In Progress", color: "blue" },
  completed: { label: "Completed", color: "green" },
  failed: { label: "Failed", color: "red" },
  passed: { label: "Passed", color: "green" },
  requires_followup: { label: "Requires Follow-up", color: "amber" },
  cancelled: { label: "Cancelled", color: "muted" },
};

export const INSPECTION_RESULTS = {
  pass: { label: "Pass", color: "green" },
  fail: { label: "Fail", color: "red" },
  conditional_pass: { label: "Conditional Pass", color: "amber" },
  pending: { label: "Pending", color: "muted" },
  na: { label: "N/A", color: "muted" },
};

export const INCIDENT_TYPES = {
  incident: { label: "Incident", color: "red" },
  near_miss: { label: "Near Miss", color: "amber" },
  safety_observation: { label: "Safety Observation", color: "blue" },
  property_damage: { label: "Property Damage", color: "amber" },
  environmental: { label: "Environmental", color: "green" },
  security: { label: "Security", color: "red" },
  vehicle: { label: "Vehicle", color: "blue" },
  first_aid: { label: "First Aid", color: "amber" },
  lost_time: { label: "Lost Time", color: "red" },
  fatality: { label: "Fatality", color: "red" },
};

export const INCIDENT_SEVERITIES = {
  low: { label: "Low", color: "muted" },
  moderate: { label: "Moderate", color: "amber" },
  serious: { label: "Serious", color: "orange" },
  major: { label: "Major", color: "red" },
  catastrophic: { label: "Catastrophic", color: "red" },
};

export const INCIDENT_STATUSES = {
  reported: { label: "Reported", color: "blue" },
  under_investigation: { label: "Under Investigation", color: "amber" },
  root_cause_analysis: { label: "Root Cause Analysis", color: "amber" },
  corrective_actions: { label: "Corrective Actions", color: "blue" },
  pending_review: { label: "Pending Review", color: "amber" },
  closed: { label: "Closed", color: "green" },
  cancelled: { label: "Cancelled", color: "muted" },
};

export const SOP_STATUSES = {
  draft: { label: "Draft", color: "muted" },
  in_review: { label: "In Review", color: "blue" },
  approved: { label: "Approved", color: "green" },
  active: { label: "Active", color: "green" },
  retired: { label: "Retired", color: "muted" },
  revision_pending: { label: "Revision Pending", color: "amber" },
};

export const SDS_STATUSES = {
  draft: { label: "Draft", color: "muted" },
  active: { label: "Active", color: "green" },
  expired: { label: "Expired", color: "red" },
  archived: { label: "Archived", color: "muted" },
  revision_pending: { label: "Revision Pending", color: "amber" },
};

export const LEGAL_HOLD_STATUSES = {
  active: { label: "Active", color: "red" },
  released: { label: "Released", color: "green" },
  expired: { label: "Expired", color: "muted" },
};

export const LEGAL_HOLD_TYPES = {
  litigation: { label: "Litigation", color: "red" },
  investigation: { label: "Investigation", color: "amber" },
  audit: { label: "Audit", color: "blue" },
  compliance: { label: "Compliance", color: "purple" },
  regulatory: { label: "Regulatory", color: "red" },
  internal_review: { label: "Internal Review", color: "muted" },
};

export const SHARE_PERMISSIONS = {
  view: { label: "View", color: "muted" },
  comment: { label: "Comment", color: "blue" },
  edit: { label: "Edit", color: "amber" },
  approve: { label: "Approve", color: "green" },
  admin: { label: "Admin", color: "red" },
};

export const AUDIT_ACTIONS = {
  uploaded: { label: "Uploaded", color: "green" },
  viewed: { label: "Viewed", color: "muted" },
  downloaded: { label: "Downloaded", color: "blue" },
  edited: { label: "Edited", color: "amber" },
  shared: { label: "Shared", color: "blue" },
  unshared: { label: "Unshared", color: "muted" },
  approved: { label: "Approved", color: "green" },
  rejected: { label: "Rejected", color: "red" },
  revision_requested: { label: "Revision Requested", color: "amber" },
  signed: { label: "Signed", color: "purple" },
  version_created: { label: "Version Created", color: "blue" },
  ocr_completed: { label: "OCR Completed", color: "green" },
  ocr_failed: { label: "OCR Failed", color: "red" },
  workflow_changed: { label: "Workflow Changed", color: "amber" },
  check_out: { label: "Checked Out", color: "amber" },
  check_in: { label: "Checked In", color: "green" },
  locked: { label: "Locked", color: "red" },
  unlocked: { label: "Unlocked", color: "green" },
  archived: { label: "Archived", color: "muted" },
  unarchived: { label: "Unarchived", color: "blue" },
  deleted: { label: "Deleted", color: "red" },
  restored: { label: "Restored", color: "green" },
  metadata_updated: { label: "Metadata Updated", color: "blue" },
  tags_updated: { label: "Tags Updated", color: "blue" },
  relationship_added: { label: "Relationship Added", color: "blue" },
  relationship_removed: { label: "Relationship Removed", color: "muted" },
  permission_changed: { label: "Permission Changed", color: "amber" },
  legal_hold_applied: { label: "Legal Hold Applied", color: "red" },
  legal_hold_released: { label: "Legal Hold Released", color: "green" },
  retention_review: { label: "Retention Review", color: "amber" },
  exported: { label: "Exported", color: "blue" },
  printed: { label: "Printed", color: "muted" },
  permission_denied: { label: "Permission Denied", color: "red" },
};

export const RELATIONSHIP_TYPES = {
  primary: { label: "Primary", color: "blue" },
  reference: { label: "Reference", color: "muted" },
  attachment: { label: "Attachment", color: "muted" },
  supporting: { label: "Supporting", color: "blue" },
  source: { label: "Source", color: "green" },
  derived_from: { label: "Derived From", color: "amber" },
  supersedes: { label: "Supersedes", color: "red" },
  amendment: { label: "Amendment", color: "amber" },
  addendum: { label: "Addendum", color: "blue" },
};

// Default system document categories — organizations can add more.
export const DEFAULT_CATEGORIES = [
  { name: "Contracts", code: "CONTRACT", defaultRetentionYears: 7, defaultConfidentialityLevel: "confidential", requiresApproval: true, iconName: "FileText" },
  { name: "Estimates", code: "ESTIMATE", defaultRetentionYears: 7, defaultConfidentialityLevel: "internal", requiresApproval: true, iconName: "FileText" },
  { name: "Change Orders", code: "CHG_ORDER", defaultRetentionYears: 7, defaultConfidentialityLevel: "internal", iconName: "FileText" },
  { name: "Work Orders", code: "WORK_ORDER", defaultRetentionYears: 7, defaultConfidentialityLevel: "internal", iconName: "Clipboard" },
  { name: "Daily Labor Reports", code: "DLR", defaultRetentionYears: 100, defaultConfidentialityLevel: "internal", iconName: "ClipboardList" },
  { name: "Job Safety Analyses", code: "JSA", defaultRetentionYears: 10, defaultConfidentialityLevel: "internal", iconName: "ShieldCheck" },
  { name: "Invoices", code: "INVOICE", defaultRetentionYears: 7, defaultConfidentialityLevel: "financial", iconName: "Receipt" },
  { name: "Receipts", code: "RECEIPT", defaultRetentionYears: 7, defaultConfidentialityLevel: "financial", iconName: "Receipt" },
  { name: "Purchase Orders", code: "PO", defaultRetentionYears: 7, defaultConfidentialityLevel: "internal", iconName: "ShoppingCart" },
  { name: "Packing Slips", code: "PACK_SLIP", defaultRetentionYears: 3, defaultConfidentialityLevel: "internal", iconName: "Package" },
  { name: "Drawings", code: "DRAWING", defaultRetentionYears: 10, defaultConfidentialityLevel: "internal", iconName: "Ruler" },
  { name: "Blueprints", code: "BLUEPRINT", defaultRetentionYears: 10, defaultConfidentialityLevel: "internal", iconName: "Ruler" },
  { name: "As-Builts", code: "AS_BUILT", defaultRetentionYears: 10, defaultConfidentialityLevel: "internal", iconName: "Ruler" },
  { name: "Photos", code: "PHOTO", defaultRetentionYears: 5, defaultConfidentialityLevel: "internal", iconName: "Camera" },
  { name: "Videos", code: "VIDEO", defaultRetentionYears: 5, defaultConfidentialityLevel: "internal", iconName: "Video" },
  { name: "Equipment Manuals", code: "EQP_MANUAL", defaultRetentionYears: 10, defaultConfidentialityLevel: "internal", iconName: "BookOpen" },
  { name: "SOPs", code: "SOP", defaultRetentionYears: 10, defaultConfidentialityLevel: "internal", requiresApproval: true, iconName: "BookOpen" },
  { name: "SDS/MSDS", code: "SDS", defaultRetentionYears: 30, defaultConfidentialityLevel: "internal", iconName: "FlaskConical" },
  { name: "Permits", code: "PERMIT", defaultRetentionYears: 7, defaultConfidentialityLevel: "internal", requiresApproval: true, iconName: "FileCheck" },
  { name: "Licenses", code: "LICENSE", defaultRetentionYears: 10, defaultConfidentialityLevel: "internal", iconName: "FileCheck" },
  { name: "Certificates", code: "CERT", defaultRetentionYears: 10, defaultConfidentialityLevel: "internal", iconName: "Award" },
  { name: "Employee Certifications", code: "EMP_CERT", defaultRetentionYears: 30, defaultConfidentialityLevel: "confidential", iconName: "Award" },
  { name: "Fleet Documents", code: "FLEET_DOC", defaultRetentionYears: 7, defaultConfidentialityLevel: "internal", iconName: "Truck" },
  { name: "Calibration Certificates", code: "CALIB", defaultRetentionYears: 7, defaultConfidentialityLevel: "internal", iconName: "Gauge" },
  { name: "Inspection Reports", code: "INSPECTION", defaultRetentionYears: 7, defaultConfidentialityLevel: "internal", iconName: "ClipboardCheck" },
  { name: "Incident Reports", code: "INCIDENT", defaultRetentionYears: 30, defaultConfidentialityLevel: "confidential", iconName: "AlertTriangle" },
  { name: "Near Miss Reports", code: "NEAR_MISS", defaultRetentionYears: 10, defaultConfidentialityLevel: "confidential", iconName: "AlertTriangle" },
  { name: "Insurance", code: "INSURANCE", defaultRetentionYears: 10, defaultConfidentialityLevel: "confidential", iconName: "Shield" },
  { name: "Warranty Documents", code: "WARRANTY", defaultRetentionYears: 10, defaultConfidentialityLevel: "internal", iconName: "ShieldCheck" },
  { name: "Emails", code: "EMAIL", defaultRetentionYears: 7, defaultConfidentialityLevel: "internal", iconName: "Mail" },
  { name: "Customer Files", code: "CUSTOMER", defaultRetentionYears: 7, defaultConfidentialityLevel: "confidential", iconName: "Users" },
  { name: "Vendor Files", code: "VENDOR", defaultRetentionYears: 7, defaultConfidentialityLevel: "internal", iconName: "Building" },
  { name: "Miscellaneous", code: "MISC", defaultRetentionYears: 5, defaultConfidentialityLevel: "internal", iconName: "File" },
];

export const ENTITY_TYPE_LABELS = {
  customer: "Customer",
  project: "Project",
  work_order: "Work Order",
  estimate: "Estimate",
  change_order: "Change Order",
  invoice: "Invoice",
  payment: "Payment",
  credit_memo: "Credit Memo",
  vendor: "Vendor",
  purchase_order: "Purchase Order",
  inventory_item: "Inventory Item",
  asset: "Asset",
  fleet_vehicle: "Fleet Vehicle",
  customer_contact: "Customer Contact",
  customer_site: "Customer Site",
  crew: "Crew",
  membership: "Team Member",
  certification: "Certification",
  permit: "Permit",
  inspection: "Inspection",
  incident: "Incident",
  sop: "SOP",
  sds: "SDS",
  training_record: "Training Record",
  jsa: "JSA",
  dlr: "DLR",
  expense: "Expense",
  other: "Other",
};