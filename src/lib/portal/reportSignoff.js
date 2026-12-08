// Customer sign-off layer for DLRs and JSAs.
// Owns the shared approval status vocabulary, customer-scoped reads, and the
// sign/reject transaction (signature record + document update + audit + notification).

import { base44 } from "@/api/base44Client";
import { logAudit, notify } from "@/lib/services/opsService";
import { SIGNATURE_STATEMENTS } from "@/lib/ops/fieldConfig";

const E = base44.entities;

export const SIGNOFF_STATUSES = [
  { key: "pending_signature", label: "Pending Signature", badge: "amber" },
  { key: "signed", label: "Signed", badge: "emerald" },
  { key: "rejected", label: "Rejected", badge: "rose" },
];

export function signoffStatusByKey(key) {
  return SIGNOFF_STATUSES.find((s) => s.key === key) || SIGNOFF_STATUSES[0];
}

// Single source of truth for the customer-facing approval status of a report.
export function signoffStatusOf(record) {
  if (!record) return "pending_signature";
  if (record.customerSignoffStatus) return record.customerSignoffStatus;
  if (record.status === "customer_signed") return "signed";
  return "pending_signature";
}

// Reports become visible to the customer once they leave the field and are submitted.
const SHARED_STATUSES = {
  dlr: [
    "awaiting_supervisor_review",
    "revision_required",
    "awaiting_customer_signature",
    "customer_signed",
    "submitted",
    "approved",
    "rejected",
  ],
  jsa: [
    "awaiting_supervisor_review",
    "revision_required",
    "approved",
    "rejected",
    "closed",
  ],
};

export function isReportSharedWithCustomer(type, record) {
  if (!record) return false;
  return (SHARED_STATUSES[type] || []).includes(record.status);
}

export function reportEntityType(type) {
  return type === "jsa" ? "JobSafetyAnalysis" : "DailyLaborReport";
}

export function reportTypeLabel(type) {
  return type === "jsa" ? "Safety Report (JSA)" : "Daily Labor Report";
}

export function reportNumber(record, type) {
  return (type === "jsa" ? record?.jsaNumber : record?.dlrNumber) || "—";
}

function reportEntity(type) {
  return type === "jsa" ? E.JobSafetyAnalysis : E.DailyLaborReport;
}

// ─── Customer-scoped reads (tenant isolation enforced here) ──────────────────

export async function listCustomerReports({ organizationId, customerId, type }) {
  if (!organizationId || !customerId) return [];
  const rows = await reportEntity(type).filter({ organizationId, customerId }, "-workDate", 200);
  return rows.filter((r) => isReportSharedWithCustomer(type, r));
}

export async function getCustomerReport({ organizationId, customerId, type, id }) {
  const record = await reportEntity(type).get(id);
  if (!record) return null;
  if (record.organizationId !== organizationId || record.customerId !== customerId) return null;
  return record;
}

export async function listSignoffRecords({ organizationId, type, recordId }) {
  return E.DigitalSignature.filter(
    { organizationId, entityType: reportEntityType(type), entityId: recordId },
    "-signedAt",
    50
  );
}

// ─── Sign / reject ───────────────────────────────────────────────────────────

async function uploadSignature(dataUrl, filename) {
  const blob = await (await fetch(dataUrl)).blob();
  const file = new File([blob], filename, { type: blob.type || "image/png" });
  const { file_uri } = await base44.integrations.Core.UploadPrivateFile({ file });
  return file_uri;
}

export async function submitCustomerSignoff({
  organizationId,
  type,
  record,
  decision,
  signer,
  signatureDataUrl,
  captureMethod,
  comments,
}) {
  const entity = reportEntity(type);
  const number = reportNumber(record, type);
  const statement =
    type === "jsa" ? SIGNATURE_STATEMENTS.customer_jsa : SIGNATURE_STATEMENTS.customer_dlr;
  const signedAt = new Date().toISOString();

  let signatureFileUri = null;
  if (captureMethod === "drawn" && signatureDataUrl) {
    signatureFileUri = await uploadSignature(
      signatureDataUrl,
      `signature-${number}-${Date.now()}.png`
    );
  }

  const signature = await E.DigitalSignature.create({
    organizationId,
    entityType: reportEntityType(type),
    entityId: record.id,
    entityVersion: record.version || 1,
    documentNumber: number,
    signerType: "customer_representative",
    externalSignerName: signer.name,
    externalSignerTitle: signer.title,
    externalSignerCompany: signer.company || record.customerName,
    externalSignerEmail: signer.email,
    signatureImageFileUrl: signatureFileUri,
    statementText: statement.text,
    statementVersion: statement.version,
    signedAt,
    captureMethod,
    decision,
    comments: comments || null,
    deviceMetadata: typeof navigator !== "undefined" ? navigator.userAgent : null,
    verificationMethod: "customer_portal_session",
  });

  const base = {
    customerSignoffStatus: decision === "signed" ? "signed" : "rejected",
    customerSignerName: signer.name,
    customerSignerTitle: signer.title || null,
    customerSignerCompany: signer.company || record.customerName,
    customerSignerEmail: signer.email || null,
    customerSignerContactId: signer.contactId || null,
    customerComments: comments || null,
  };

  const updates =
    type === "dlr"
      ? {
          ...base,
          status: decision === "signed" ? "customer_signed" : "revision_required",
          ...(decision === "signed" ? { customerSignedAt: signedAt } : {}),
        }
      : {
          ...base,
          ...(decision === "signed" ? { customerSignedAt: signedAt } : { status: "revision_required" }),
        };

  const updated = await entity.update(record.id, updates);

  await logAudit({
    organizationId,
    action: decision === "signed" ? "signed" : "rejected",
    module: "safety",
    entityType: reportEntityType(type),
    entityId: number,
    metadata: `${reportTypeLabel(type)} ${number} ${
      decision === "signed" ? "signed" : "returned for corrections"
    } by ${signer.name}${signer.title ? ` (${signer.title})` : ""} via customer portal`,
    userName: signer.name,
  });

  await notify({
    organizationId,
    category: "approval",
    title: `${number} ${decision === "signed" ? "signed by customer" : "returned for corrections"}`,
    message: `${signer.name}${signer.title ? ` (${signer.title})` : ""} ${
      decision === "signed" ? "signed" : "returned"
    } ${reportTypeLabel(type)} ${number}${record.customerName ? ` for ${record.customerName}` : ""}.${
      comments ? ` Comments: ${comments}` : ""
    }`,
    relatedEntityType: reportEntityType(type),
    relatedEntityId: record.id,
    relatedPage: type === "dlr" ? `/dlr/${record.id}` : `/safety/jsa/${record.id}`,
  });

  return { signature, record: updated };
}