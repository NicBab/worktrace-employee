import React from "react";
import OpBadge from "@/components/shared/OpBadge";
import {
  PO_STATUSES, PO_LINE_STATUSES, ASSET_STATUSES, ASSET_CATEGORIES,
  FLEET_STATUSES, MAINTENANCE_STATUSES, CALIBRATION_STATUSES,
  TOOL_CHECKOUT_STATUSES, RESERVATION_STATUSES, INVENTORY_TX_TYPES,
  WAREHOUSE_TYPES, ABC_CLASSIFICATIONS,
} from "@/lib/ops/resourceConfig";

// Helper to map config color strings to OpBadge color keys
const COLOR_MAP = {
  "bg-muted text-muted-foreground": "muted",
  "bg-primary/10 text-primary": "indigo",
  "bg-success/10 text-success": "emerald",
  "bg-warning/10 text-warning": "amber",
  "bg-destructive/10 text-destructive": "rose",
  "bg-accent text-accent-foreground": "slate",
  "bg-secondary text-secondary-foreground": "slate",
  "bg-purple-500/10 text-purple-400": "violet",
  "bg-blue-500/10 text-blue-400": "sky",
  "bg-orange-500/10 text-orange-400": "orange",
};

function toColorKey(colorStr) {
  return COLOR_MAP[colorStr] || "muted";
}

export function PoStatusBadge({ status }) {
  const cfg = PO_STATUSES[status];
  if (!cfg) return <OpBadge label={status} />;
  return <OpBadge colorKey={toColorKey(cfg.color)} label={cfg.label} />;
}

export function PoLineStatusBadge({ status }) {
  const cfg = PO_LINE_STATUSES[status];
  if (!cfg) return <OpBadge label={status} />;
  return <OpBadge colorKey={toColorKey(cfg.color)} label={cfg.label} />;
}

export function AssetStatusBadge({ status }) {
  const cfg = ASSET_STATUSES[status];
  if (!cfg) return <OpBadge label={status} />;
  return <OpBadge colorKey={toColorKey(cfg.color)} label={cfg.label} />;
}

export function AssetCategoryBadge({ category }) {
  const cfg = ASSET_CATEGORIES[category];
  if (!cfg) return <OpBadge label={category} />;
  return <OpBadge colorKey={toColorKey(cfg.color)} label={cfg.label} />;
}

export function FleetStatusBadge({ status }) {
  const cfg = FLEET_STATUSES[status];
  if (!cfg) return <OpBadge label={status} />;
  return <OpBadge colorKey={toColorKey(cfg.color)} label={cfg.label} />;
}

export function MaintenanceStatusBadge({ status }) {
  const cfg = MAINTENANCE_STATUSES[status];
  if (!cfg) return <OpBadge label={status} />;
  return <OpBadge colorKey={toColorKey(cfg.color)} label={cfg.label} />;
}

export function CalibrationStatusBadge({ status }) {
  const cfg = CALIBRATION_STATUSES[status];
  if (!cfg) return <OpBadge label={status} />;
  return <OpBadge colorKey={toColorKey(cfg.color)} label={cfg.label} />;
}

export function ToolCheckoutStatusBadge({ status }) {
  const cfg = TOOL_CHECKOUT_STATUSES[status];
  if (!cfg) return <OpBadge label={status} />;
  return <OpBadge colorKey={toColorKey(cfg.color)} label={cfg.label} />;
}

export function ReservationStatusBadge({ status }) {
  const cfg = RESERVATION_STATUSES[status];
  if (!cfg) return <OpBadge label={status} />;
  return <OpBadge colorKey={toColorKey(cfg.color)} label={cfg.label} />;
}

export function TxTypeBadge({ type }) {
  const cfg = INVENTORY_TX_TYPES[type];
  if (!cfg) return <OpBadge label={type} />;
  return <OpBadge colorKey={toColorKey(cfg.color)} label={cfg.label} />;
}

export function WarehouseTypeBadge({ type }) {
  const cfg = WAREHOUSE_TYPES[type];
  if (!cfg) return <OpBadge label={type} />;
  return <OpBadge colorKey={toColorKey(cfg.color)} label={cfg.label} />;
}

export function AbcBadge({ classification }) {
  const cfg = ABC_CLASSIFICATIONS[classification];
  if (!cfg) return <OpBadge label={classification} />;
  return <OpBadge colorKey={toColorKey(cfg.color)} label={classification} />;
}

// Stock level indicator
export function StockLevelBadge({ item }) {
  const onHand = item.onHand || 0;
  const reorder = item.reorderPoint || 0;
  const min = item.minimumStock || 0;
  if (onHand <= 0) return <OpBadge colorKey="rose" label="Out of Stock" />;
  if (reorder > 0 && onHand <= reorder) return <OpBadge colorKey="amber" label="Low Stock" />;
  if (min > 0 && onHand <= min) return <OpBadge colorKey="amber" label="Below Min" />;
  return <OpBadge colorKey="emerald" label="In Stock" />;
}