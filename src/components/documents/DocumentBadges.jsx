import React from "react";
import OpBadge from "@/components/shared/OpBadge";
import {
  DOCUMENT_STATUSES, OCR_STATUSES, CONFIDENTIALITY_LEVELS, WORKFLOW_STATUSES, STATE_TYPES,
  APPROVAL_MODES, APPROVAL_REQUEST_STATUSES, TRANSITION_TYPES, RETENTION_DISPOSITIONS,
  COMPLIANCE_FRAMEWORKS, PERMIT_TYPES, PERMIT_STATUSES, INSPECTION_TYPES, INSPECTION_STATUSES,
  INSPECTION_RESULTS, INCIDENT_TYPES, INCIDENT_SEVERITIES, INCIDENT_STATUSES, SOP_STATUSES,
  SDS_STATUSES, LEGAL_HOLD_STATUSES, LEGAL_HOLD_TYPES, SHARE_PERMISSIONS, AUDIT_ACTIONS,
  RELATIONSHIP_TYPES,
} from "@/lib/ops/documentConfig";

const badge = (configMap) => function Badge({ status }) {
  const cfg = configMap[status] || { label: status, color: "muted" };
  return <OpBadge colorKey={cfg.color} label={cfg.label} />;
};

export const DocumentStatusBadge = badge(DOCUMENT_STATUSES);
export const OcrStatusBadge = badge(OCR_STATUSES);
export const ConfidentialityBadge = badge(CONFIDENTIALITY_LEVELS);
export const WorkflowStatusBadge = badge(WORKFLOW_STATUSES);
export const StateTypeBadge = badge(STATE_TYPES);
export const ApprovalModeBadge = badge(APPROVAL_MODES);
export const ApprovalRequestStatusBadge = badge(APPROVAL_REQUEST_STATUSES);
export const TransitionTypeBadge = badge(TRANSITION_TYPES);
export const RetentionDispositionBadge = badge(RETENTION_DISPOSITIONS);
export const ComplianceFrameworkBadge = badge(COMPLIANCE_FRAMEWORKS);
export const PermitTypeBadge = badge(PERMIT_TYPES);
export const PermitStatusBadge = badge(PERMIT_STATUSES);
export const InspectionTypeBadge = badge(INSPECTION_TYPES);
export const InspectionStatusBadge = badge(INSPECTION_STATUSES);
export const InspectionResultBadge = badge(INSPECTION_RESULTS);
export const IncidentTypeBadge = badge(INCIDENT_TYPES);
export const IncidentSeverityBadge = badge(INCIDENT_SEVERITIES);
export const IncidentStatusBadge = badge(INCIDENT_STATUSES);
export const SOPStatusBadge = badge(SOP_STATUSES);
export const SDSStatusBadge = badge(SDS_STATUSES);
export const LegalHoldStatusBadge = badge(LEGAL_HOLD_STATUSES);
export const LegalHoldTypeBadge = badge(LEGAL_HOLD_TYPES);
export const SharePermissionBadge = badge(SHARE_PERMISSIONS);
export const AuditActionBadge = badge(AUDIT_ACTIONS);
export const RelationshipTypeBadge = badge(RELATIONSHIP_TYPES);