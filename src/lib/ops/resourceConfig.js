// Resource management configuration — statuses, types, labels, and helpers
// for the Volume 4 resource ecosystem (inventory, assets, fleet, maintenance, etc.)

// ─── Inventory Transaction Types ───────────────────────────────────────────
export const INVENTORY_TX_TYPES = {
  receive: { label: "Receive", direction: "in", affectsOnHand: true, color: "text-success" },
  issue: { label: "Issue", direction: "out", affectsOnHand: true, color: "text-warning" },
  transfer: { label: "Transfer", direction: "neutral", affectsOnHand: false, color: "text-primary" },
  adjustment: { label: "Adjustment", direction: "neutral", affectsOnHand: true, color: "text-muted-foreground" },
  cycle_count: { label: "Cycle Count", direction: "neutral", affectsOnHand: true, color: "text-muted-foreground" },
  return: { label: "Return", direction: "in", affectsOnHand: true, color: "text-success" },
  scrap: { label: "Scrap", direction: "out", affectsOnHand: true, color: "text-destructive" },
  damage: { label: "Damage", direction: "out", affectsOnHand: true, color: "text-destructive" },
  purchase: { label: "Purchase", direction: "in", affectsOnHand: true, color: "text-success" },
  reservation: { label: "Reservation", direction: "reserve", affectsOnHand: false, color: "text-primary" },
  consumption: { label: "Consumption", direction: "out", affectsOnHand: true, color: "text-warning" },
  allocation: { label: "Allocation", direction: "reserve", affectsOnHand: false, color: "text-primary" },
  deallocation: { label: "Deallocation", direction: "release", affectsOnHand: false, color: "text-muted-foreground" },
};

// ─── Warehouse Types ────────────────────────────────────────────────────────
export const WAREHOUSE_TYPES = {
  main: { label: "Main Warehouse", color: "bg-primary/10 text-primary" },
  shop: { label: "Shop", color: "bg-secondary text-secondary-foreground" },
  truck_stock: { label: "Truck Stock", color: "bg-accent text-accent-foreground" },
  trailer: { label: "Trailer", color: "bg-accent text-accent-foreground" },
  remote_yard: { label: "Remote Yard", color: "bg-warning/10 text-warning" },
  job_site: { label: "Job Site", color: "bg-success/10 text-success" },
  temporary: { label: "Temporary", color: "bg-muted text-muted-foreground" },
};

// ─── Purchase Order Statuses ────────────────────────────────────────────────
export const PO_STATUSES = {
  draft: { label: "Draft", color: "bg-muted text-muted-foreground" },
  pending_approval: { label: "Pending Approval", color: "bg-warning/10 text-warning" },
  approved: { label: "Approved", color: "bg-primary/10 text-primary" },
  ordered: { label: "Ordered", color: "bg-primary/10 text-primary" },
  partially_received: { label: "Partially Received", color: "bg-warning/10 text-warning" },
  received: { label: "Received", color: "bg-success/10 text-success" },
  closed: { label: "Closed", color: "bg-muted text-muted-foreground" },
  cancelled: { label: "Cancelled", color: "bg-destructive/10 text-destructive" },
};

export const PO_LINE_STATUSES = {
  open: { label: "Open", color: "bg-muted text-muted-foreground" },
  partially_received: { label: "Partial", color: "bg-warning/10 text-warning" },
  received: { label: "Received", color: "bg-success/10 text-success" },
  cancelled: { label: "Cancelled", color: "bg-destructive/10 text-destructive" },
};

// PO status flow — allowed forward transitions
export const PO_TRANSITIONS = {
  draft: ["pending_approval", "approved", "ordered", "cancelled"],
  pending_approval: ["approved", "draft", "cancelled"],
  approved: ["ordered", "cancelled"],
  ordered: ["partially_received", "received", "cancelled"],
  partially_received: ["received", "cancelled"],
  received: ["closed"],
  closed: [],
  cancelled: [],
};

// ─── Receiving Statuses ─────────────────────────────────────────────────────
export const RECEIVING_STATUSES = {
  in_progress: { label: "In Progress", color: "bg-primary/10 text-primary" },
  completed: { label: "Completed", color: "bg-success/10 text-success" },
  cancelled: { label: "Cancelled", color: "bg-destructive/10 text-destructive" },
};

// ─── Asset Configuration ────────────────────────────────────────────────────
export const ASSET_CATEGORIES = {
  vehicle: { label: "Vehicle", icon: "Truck", color: "bg-primary/10 text-primary" },
  trailer: { label: "Trailer", icon: "Truck", color: "bg-accent text-accent-foreground" },
  heavy_equipment: { label: "Heavy Equipment", icon: "Wrench", color: "bg-warning/10 text-warning" },
  tool: { label: "Tool", icon: "Hammer", color: "bg-secondary text-secondary-foreground" },
  electronics: { label: "Electronics", icon: "Laptop", color: "bg-purple-500/10 text-purple-400" },
  test_equipment: { label: "Test Equipment", icon: "Gauge", color: "bg-blue-500/10 text-blue-400" },
  facility: { label: "Facility", icon: "Building", color: "bg-muted text-muted-foreground" },
  rental: { label: "Rental", icon: "PackageOpen", color: "bg-success/10 text-success" },
  customer_asset: { label: "Customer Asset", icon: "UserCheck", color: "bg-orange-500/10 text-orange-400" },
};

export const ASSET_STATUSES = {
  available: { label: "Available", color: "bg-success/10 text-success" },
  assigned: { label: "Assigned", color: "bg-primary/10 text-primary" },
  in_use: { label: "In Use", color: "bg-primary/10 text-primary" },
  maintenance: { label: "Maintenance", color: "bg-warning/10 text-warning" },
  calibration: { label: "Calibration", color: "bg-blue-500/10 text-blue-400" },
  out_of_service: { label: "Out of Service", color: "bg-destructive/10 text-destructive" },
  lost: { label: "Lost", color: "bg-destructive/10 text-destructive" },
  retired: { label: "Retired", color: "bg-muted text-muted-foreground" },
  disposed: { label: "Disposed", color: "bg-muted text-muted-foreground" },
  rental: { label: "Rental", color: "bg-success/10 text-success" },
};

// ─── Fleet Vehicle Statuses ─────────────────────────────────────────────────
export const FLEET_STATUSES = {
  available: { label: "Available", color: "bg-success/10 text-success" },
  assigned: { label: "Assigned", color: "bg-primary/10 text-primary" },
  in_use: { label: "In Use", color: "bg-primary/10 text-primary" },
  maintenance: { label: "Maintenance", color: "bg-warning/10 text-warning" },
  out_of_service: { label: "Out of Service", color: "bg-destructive/10 text-destructive" },
  retired: { label: "Retired", color: "bg-muted text-muted-foreground" },
};

export const FUEL_TYPES = {
  gasoline: "Gasoline",
  diesel: "Diesel",
  electric: "Electric",
  hybrid: "Hybrid",
  propane: "Propane",
  cng: "CNG",
};

// ─── Maintenance Statuses ────────────────────────────────────────────────────
export const MAINTENANCE_STATUSES = {
  scheduled: { label: "Scheduled", color: "bg-primary/10 text-primary" },
  due_soon: { label: "Due Soon", color: "bg-warning/10 text-warning" },
  overdue: { label: "Overdue", color: "bg-destructive/10 text-destructive" },
  completed: { label: "Completed", color: "bg-success/10 text-success" },
  cancelled: { label: "Cancelled", color: "bg-muted text-muted-foreground" },
};

export const MAINTENANCE_TASK_TYPES = {
  oil_change: "Oil Change",
  hydraulic_service: "Hydraulic Service",
  inspection: "Inspection",
  safety_inspection: "Safety Inspection",
  calibration: "Calibration",
  certification: "Certification",
  cleaning: "Cleaning",
  tire_rotation: "Tire Rotation",
  custom: "Custom",
};

// ─── Calibration Statuses ────────────────────────────────────────────────────
export const CALIBRATION_STATUSES = {
  current: { label: "Current", color: "bg-success/10 text-success" },
  expiring_soon: { label: "Expiring Soon", color: "bg-warning/10 text-warning" },
  expired: { label: "Expired", color: "bg-destructive/10 text-destructive" },
};

// ─── Tool Checkout Statuses ──────────────────────────────────────────────────
export const TOOL_CHECKOUT_STATUSES = {
  checked_out: { label: "Checked Out", color: "bg-primary/10 text-primary" },
  returned: { label: "Returned", color: "bg-success/10 text-success" },
  lost: { label: "Lost", color: "bg-destructive/10 text-destructive" },
  damaged: { label: "Damaged", color: "bg-warning/10 text-warning" },
};

// ─── Reservation Statuses ────────────────────────────────────────────────────
export const RESERVATION_STATUSES = {
  requested: { label: "Requested", color: "bg-muted text-muted-foreground" },
  reserved: { label: "Reserved", color: "bg-primary/10 text-primary" },
  issued: { label: "Issued", color: "bg-success/10 text-success" },
  returned: { label: "Returned", color: "bg-muted text-muted-foreground" },
  cancelled: { label: "Cancelled", color: "bg-destructive/10 text-destructive" },
};

// ─── ABC Classification ──────────────────────────────────────────────────────
export const ABC_CLASSIFICATIONS = {
  A: { label: "A — High Value", color: "bg-destructive/10 text-destructive" },
  B: { label: "B — Medium Value", color: "bg-warning/10 text-warning" },
  C: { label: "C — Low Value", color: "bg-muted text-muted-foreground" },
};

// ─── Default Inventory Categories ────────────────────────────────────────────
export const DEFAULT_INVENTORY_CATEGORIES = [
  "Electrical",
  "Mechanical",
  "Hydraulic",
  "Pneumatic",
  "Instrumentation",
  "Safety",
  "Office",
  "IT",
  "Shop Supplies",
  "Vehicle Parts",
  "Consumables",
];

// ─── Helpers ──────────────────────────────────────────────────────────────────
export function getPoStatusLabel(status) {
  return PO_STATUSES[status]?.label || status;
}
export function getAssetStatusLabel(status) {
  return ASSET_STATUSES[status]?.label || status;
}
export function getTxTypeLabel(type) {
  return INVENTORY_TX_TYPES[type]?.label || type;
}
export function canTransitionPO(currentStatus, targetStatus) {
  return (PO_TRANSITIONS[currentStatus] || []).includes(targetStatus);
}

// Check if calibration is expired or expiring soon (within 30 days)
export function getCalibrationStatus(expirationDate) {
  if (!expirationDate) return "current";
  const now = new Date();
  const exp = new Date(expirationDate);
  const diffDays = Math.ceil((exp - now) / (1000 * 60 * 60 * 24));
  if (diffDays < 0) return "expired";
  if (diffDays <= 30) return "expiring_soon";
  return "current";
}