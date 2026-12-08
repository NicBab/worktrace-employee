// Centralized customer and project configuration.

export const CUSTOMER_STATUSES = [
  { key: "prospect", label: "Prospect", badge: "muted" },
  { key: "active", label: "Active", badge: "emerald" },
  { key: "on_hold", label: "On Hold", badge: "amber" },
  { key: "inactive", label: "Inactive", badge: "rose" },
];

export const DEFAULT_CUSTOMER_TYPES = [
  { name: "Commercial", description: "Commercial business customers", sortOrder: 0 },
  { name: "Industrial", description: "Industrial facilities and plants", sortOrder: 1 },
  { name: "Government", description: "Federal and state government", sortOrder: 2 },
  { name: "Municipality", description: "City and municipal entities", sortOrder: 3 },
  { name: "Utility", description: "Utility providers", sortOrder: 4 },
  { name: "Contractor", description: "Other contractors", sortOrder: 5 },
  { name: "Residential", description: "Residential customers", sortOrder: 6 },
  { name: "Internal", description: "Internal organizational work", sortOrder: 7 },
];

export const PROJECT_STATUSES = [
  { key: "draft", label: "Draft", badge: "muted", terminal: false },
  { key: "planned", label: "Planned", badge: "sky", terminal: false },
  { key: "active", label: "Active", badge: "emerald", terminal: false },
  { key: "on_hold", label: "On Hold", badge: "amber", terminal: false },
  { key: "completed", label: "Completed", badge: "emerald", terminal: true },
  { key: "cancelled", label: "Cancelled", badge: "rose", terminal: true },
  { key: "archived", label: "Archived", badge: "muted", terminal: true },
];

export function customerStatusByKey(key) {
  return CUSTOMER_STATUSES.find((s) => s.key === key);
}

export function projectStatusByKey(key) {
  return PROJECT_STATUSES.find((s) => s.key === key);
}