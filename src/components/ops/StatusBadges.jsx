import React from "react";
import OpBadge from "@/components/shared/OpBadge";
import { WORK_ORDER_STATUSES, WORK_ORDER_PRIORITIES, ASSIGNMENT_STATUSES, CERTIFICATION_STATES } from "@/lib/ops/workOrderConfig";
import { CUSTOMER_STATUSES, PROJECT_STATUSES } from "@/lib/ops/customerConfig";

export function WOStatusBadge({ status, className }) {
  const def = WORK_ORDER_STATUSES.find((s) => s.key === status) || { label: status, badge: "muted" };
  return <OpBadge colorKey={def.badge} label={def.label} className={className} />;
}

export function WOPriorityBadge({ priority, className }) {
  const def = WORK_ORDER_PRIORITIES.find((p) => p.key === priority) || { label: priority, badge: "muted" };
  return <OpBadge colorKey={def.badge} label={def.label} dot={false} className={className} />;
}

export function CustomerStatusBadge({ status, className }) {
  const def = CUSTOMER_STATUSES.find((s) => s.key === status) || { label: status, badge: "muted" };
  return <OpBadge colorKey={def.badge} label={def.label} className={className} />;
}

export function ProjectStatusBadge({ status, className }) {
  const def = PROJECT_STATUSES.find((s) => s.key === status) || { label: status, badge: "muted" };
  return <OpBadge colorKey={def.badge} label={def.label} className={className} />;
}

export function AssignmentStatusBadge({ status, className }) {
  const def = ASSIGNMENT_STATUSES.find((s) => s.key === status) || { label: status, badge: "muted" };
  return <OpBadge colorKey={def.badge} label={def.label} className={className} />;
}

export function CertStatusBadge({ status, className }) {
  const def = CERTIFICATION_STATES.find((s) => s.key === status) || { label: status, badge: "muted" };
  return <OpBadge colorKey={def.badge} label={def.label} className={className} />;
}