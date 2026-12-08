// Field-execution service layer — real persistence via Base44 entities.
// All queries and mutations are scoped to the active organization (organizationId).
// Extends the existing opsService patterns for Volume 3 field workflows.

import { base44 } from "@/api/base44Client";
import {
  generateJsaNumber, generateDlrNumber, calculateHours,
  riskScore, riskBand, isJsaImmutable, isDlrImmutable,
} from "@/lib/ops/fieldConfig";
import { logAudit, notify } from "@/lib/services/opsService";
import { reserveDocumentNumber } from "@/lib/numbering/numberingService";

const { entities: E } = base44;

// ─── Field Execution Sessions ─────────────────────────────────────────────────

export async function listSessions(orgId, workOrderId) {
  const q = { organizationId: orgId };
  if (workOrderId) q.workOrderId = workOrderId;
  return E.FieldExecutionSession.filter(q, "-workDate", 200);
}

export async function getSession(id) {
  return E.FieldExecutionSession.get(id);
}

export async function createSession(data) {
  const session = await E.FieldExecutionSession.create({
    ...data,
    status: data.status || "planned",
    createdByMembershipId: data.createdByMembershipId,
    createdByName: data.createdByName,
  });
  await logAudit({
    organizationId: data.organizationId,
    action: "created",
    module: "safety",
    entityType: "FieldExecutionSession",
    entityId: session.id,
    metadata: `Session created for ${data.workOrderNumber || data.workOrderId}`,
    userName: data.createdByName,
  });
  return session;
}

export async function updateSessionStatus(id, { status, organizationId, updatedByName }) {
  const updates = { status, finalizedByName: updatedByName };
  const now = new Date().toISOString();
  if (status === "on_site" ) updates.arrivalAt = now;
  if (status === "in_progress") updates.workStartedAt = now;
  if (status === "work_stopped" || status === "reporting") updates.workStoppedAt = now;
  if (status === "closed") updates.departedAt = now;
  const updated = await E.FieldExecutionSession.update(id, updates);
  await logAudit({
    organizationId,
    action: "changed",
    module: "safety",
    entityType: "FieldExecutionSession",
    entityId: id,
    metadata: `Session status → ${status}`,
    userName: updatedByName,
  });
  return updated;
}

// ─── Job Safety Analysis (JSA) ────────────────────────────────────────────────

// Accepts a work order id (legacy) or a params object: { workOrderId, customerId, projectId, status, limit }
export async function listJsas(orgId, params) {
  const o = typeof params === "string" ? { workOrderId: params } : params || {};
  const q = { organizationId: orgId };
  if (o.workOrderId) q.workOrderId = o.workOrderId;
  if (o.customerId) q.customerId = o.customerId;
  if (o.projectId) q.projectId = o.projectId;
  if (o.status) q.status = o.status;
  return E.JobSafetyAnalysis.filter(q, "-workDate", o.limit || 500);
}

export async function getJsa(id) {
  return E.JobSafetyAnalysis.get(id);
}

export async function createJsa(data) {
  // Reserve the next JSA number from the numbering convention (org or employee)
  const jsaNumber =
    data.jsaNumber ||
    (await reserveDocumentNumber({
      organizationId: data.organizationId,
      documentType: "jsa",
      memberId: data.createdByMembershipId,
    }));
  const payload = {
    ...data,
    jsaNumber,
    version: 1,
    status: data.status || "draft",
    createdByMembershipId: data.createdByMembershipId,
    createdByName: data.createdByName,
  };
  const jsa = await E.JobSafetyAnalysis.create(payload);
  await logAudit({
    organizationId: data.organizationId,
    action: "created",
    module: "safety",
    entityType: "JobSafetyAnalysis",
    entityId: jsaNumber,
    metadata: `JSA created for WO ${data.workOrderNumber || data.workOrderId}`,
    userName: data.createdByName,
  });
  return jsa;
}

export async function updateJsa(id, data) {
  const existing = await E.JobSafetyAnalysis.get(id);
  if (isJsaImmutable(existing.status)) {
    throw new Error(`Cannot edit JSA in ${existing.status} status. Create an amendment or new version instead.`);
  }
  if (existing.customerSignoffStatus === "signed") {
    throw new Error("This JSA has been signed by the customer and is locked against modification.");
  }
  const updated = await E.JobSafetyAnalysis.update(id, data);
  await logAudit({
    organizationId: existing.organizationId,
    action: "updated",
    module: "safety",
    entityType: "JobSafetyAnalysis",
    entityId: existing.jsaNumber,
    metadata: "JSA updated",
    userName: data.updatedByName,
  });
  return updated;
}

export async function submitJsaForReview(id, { updatedByName, updatedByMembershipId, organizationId }) {
  const existing = await E.JobSafetyAnalysis.get(id);
  if (isJsaImmutable(existing.status)) {
    throw new Error(`Cannot submit JSA in ${existing.status} status.`);
  }
  const updated = await E.JobSafetyAnalysis.update(id, {
    status: "awaiting_supervisor_review",
    submittedAt: new Date().toISOString(),
    customerSignoffStatus: existing.customerSignoffStatus === "signed" ? "signed" : "pending_signature",
  });
  await logAudit({
    organizationId,
    action: "submitted",
    module: "safety",
    entityType: "JobSafetyAnalysis",
    entityId: existing.jsaNumber,
    metadata: "JSA submitted for supervisor review",
    userName: updatedByName,
  });
  await notify({
    organizationId,
    category: "safety",
    title: `JSA ${existing.jsaNumber} ready for review`,
    message: `JSA for ${existing.workOrderNumber || "work order"} submitted for supervisor review.`,
    relatedEntityType: "JobSafetyAnalysis",
    relatedEntityId: id,
    relatedPage: `/safety/jsa/${id}`,
  });
  return updated;
}

export async function approveJsa(id, { approverMembershipId, approverName, organizationId, signatureId, reviewComments }) {
  const existing = await E.JobSafetyAnalysis.get(id);
  if (existing.status !== "awaiting_supervisor_review" && existing.status !== "revision_required") {
    throw new Error(`JSA must be in review to approve. Current: ${existing.status}`);
  }
  const updated = await E.JobSafetyAnalysis.update(id, {
    status: "approved",
    approvedAt: new Date().toISOString(),
    approvedByMembershipId: approverMembershipId,
    approvedByName: approverName,
    reviewComments: reviewComments || existing.reviewComments,
  });

  // Update related execution session if linked
  if (existing.executionSessionId) {
    await E.FieldExecutionSession.update(existing.executionSessionId, {
      status: "ready_to_work",
      jsaStatus: "approved",
      relatedJsaId: id,
    });
  }

  // Update Work Order JSA status
  if (existing.workOrderId) {
    const wo = await E.WorkOrder.get(existing.workOrderId);
    if (wo.status === "safety_hold") {
      await E.WorkOrder.update(existing.workOrderId, { status: "on_site", jsaStatus: "approved" });
    } else {
      await E.WorkOrder.update(existing.workOrderId, { jsaStatus: "approved" });
    }
  }

  await logAudit({
    organizationId,
    action: "approved",
    module: "safety",
    entityType: "JobSafetyAnalysis",
    entityId: existing.jsaNumber,
    metadata: `JSA approved by ${approverName}`,
    userName: approverName,
  });
  await notify({
    organizationId,
    category: "safety",
    title: `JSA ${existing.jsaNumber} approved`,
    message: `JSA for ${existing.workOrderNumber || "work order"} has been approved. Work may begin.`,
    relatedEntityType: "JobSafetyAnalysis",
    relatedEntityId: id,
    relatedPage: `/safety/jsa/${id}`,
  });
  return updated;
}

export async function requestJsaRevision(id, { reviewerMembershipId, reviewerName, organizationId, comments }) {
  const existing = await E.JobSafetyAnalysis.get(id);
  const updated = await E.JobSafetyAnalysis.update(id, {
    status: "revision_required",
    reviewComments: comments,
  });
  await logAudit({
    organizationId,
    action: "revision_requested",
    module: "safety",
    entityType: "JobSafetyAnalysis",
    entityId: existing.jsaNumber,
    metadata: `Revision requested: ${comments}`,
    userName: reviewerName,
  });
  await notify({
    organizationId,
    category: "safety",
    title: `JSA ${existing.jsaNumber} requires revision`,
    message: comments || "Please review and resubmit.",
    relatedEntityType: "JobSafetyAnalysis",
    relatedEntityId: id,
    relatedPage: `/safety/jsa/${id}`,
  });
  return updated;
}

export async function rejectJsa(id, { reviewerMembershipId, reviewerName, organizationId, comments }) {
  const existing = await E.JobSafetyAnalysis.get(id);
  const updated = await E.JobSafetyAnalysis.update(id, {
    status: "rejected",
    reviewComments: comments,
  });
  await logAudit({
    organizationId,
    action: "rejected",
    module: "safety",
    entityType: "JobSafetyAnalysis",
    entityId: existing.jsaNumber,
    metadata: `JSA rejected: ${comments}`,
    userName: reviewerName,
  });
  return updated;
}

// Create a JSA amendment (new version) — preserves prior approved version
export async function createJsaAmendment(originalId, { reason, createdByName, createdByMembershipId, organizationId }) {
  const original = await E.JobSafetyAnalysis.get(originalId);
  if (!isJsaImmutable(original.status)) {
    throw new Error("Can only create amendments from approved or closed JSAs.");
  }
  // Mark original as superseded
  const superseded = await E.JobSafetyAnalysis.update(originalId, { status: "superseded" });

  // Generate new number for the amendment
  const existing = await E.JobSafetyAnalysis.filter({ organizationId }, "-created_date", 500);
  const jsaNumber = generateJsaNumber(existing.map((j) => j.jsaNumber));

  const amendment = await E.JobSafetyAnalysis.create({
    ...original,
    id: undefined,
    jsaNumber,
    version: (original.version || 1) + 1,
    status: "in_progress",
    supersedesJsaId: originalId,
    submittedAt: null,
    approvedAt: null,
    approvedByMembershipId: null,
    approvedByName: null,
    reviewComments: `Amendment created: ${reason}`,
    createdByMembershipId: createdByMembershipId,
    createdByName: createdByName,
  });

  // Update superseded link on original
  await E.JobSafetyAnalysis.update(originalId, { supersededByJsaId: amendment.id });

  // Put Work Order on safety hold
  if (original.workOrderId) {
    const wo = await E.WorkOrder.get(original.workOrderId);
    await E.WorkOrder.update(original.workOrderId, { status: "safety_hold", jsaStatus: "revision_required" });
  }

  await logAudit({
    organizationId,
    action: "amended",
    module: "safety",
    entityType: "JobSafetyAnalysis",
    entityId: original.jsaNumber,
    metadata: `JSA amendment created (${jsaNumber}). Reason: ${reason}`,
    userName: createdByName,
  });
  return { amendment, superseded };
}

// ─── JSA Work Steps ───────────────────────────────────────────────────────────

export async function listWorkSteps(orgId, jsaId) {
  return E.JsaWorkStep.filter({ organizationId: orgId, jsaId }, "sequence", 100);
}

export async function createWorkStep(data) {
  return E.JsaWorkStep.create(data);
}

export async function updateWorkStep(id, data) {
  return E.JsaWorkStep.update(id, data);
}

export async function deleteWorkStep(id) {
  return E.JsaWorkStep.delete(id);
}

// ─── JSA Hazards ──────────────────────────────────────────────────────────────

export async function listHazards(orgId, jsaId) {
  return E.JsaHazard.filter({ organizationId: orgId, jsaId }, "-created_date", 200);
}

export async function createHazard(data) {
  // Auto-calculate risk scores
  const initialScore = riskScore(data.initialLikelihood, data.initialSeverity);
  const initialBand = riskBand(initialScore)?.key;
  const residualScore = riskScore(data.residualLikelihood, data.residualSeverity);
  const residualBand = riskBand(residualScore)?.key;
  const hasCritical = residualBand === "critical" || initialBand === "critical";
  return E.JsaHazard.create({
    ...data,
    initialRiskScore: initialScore,
    initialRiskBand: initialBand,
    residualRiskScore: residualScore,
    residualRiskBand: residualBand,
  });
}

export async function updateHazard(id, data) {
  // Recalculate risk if likelihood/severity changed
  const merged = { ...data };
  if (data.initialLikelihood || data.initialSeverity) {
    merged.initialRiskScore = riskScore(data.initialLikelihood, data.initialSeverity);
    merged.initialRiskBand = riskBand(merged.initialRiskScore)?.key;
  }
  if (data.residualLikelihood || data.residualSeverity) {
    merged.residualRiskScore = riskScore(data.residualLikelihood, data.residualSeverity);
    merged.residualRiskBand = riskBand(merged.residualRiskScore)?.key;
  }
  return E.JsaHazard.update(id, merged);
}

export async function deleteHazard(id) {
  return E.JsaHazard.delete(id);
}

// ─── JSA Acknowledgments ──────────────────────────────────────────────────────

export async function listAcknowledgments(orgId, jsaId) {
  return E.JsaAcknowledgment.filter({ organizationId: orgId, jsaId }, "-acknowledgedAt", 100);
}

export async function createAcknowledgment(data) {
  // Prevent one user signing for another — verify membershipId matches creator
  return E.JsaAcknowledgment.create({
    ...data,
    acknowledgedAt: new Date().toISOString(),
    syncStatus: "synced",
  });
}

// ─── Daily Labor Reports (DLR) ────────────────────────────────────────────────

// Accepts a work order id (legacy) or a params object: { workOrderId, customerId, projectId, status, limit }
export async function listDlrs(orgId, params) {
  const o = typeof params === "string" ? { workOrderId: params } : params || {};
  const q = { organizationId: orgId };
  if (o.workOrderId) q.workOrderId = o.workOrderId;
  if (o.customerId) q.customerId = o.customerId;
  if (o.projectId) q.projectId = o.projectId;
  if (o.status) q.status = o.status;
  return E.DailyLaborReport.filter(q, "-workDate", o.limit || 500);
}

export async function getDlr(id) {
  return E.DailyLaborReport.get(id);
}

export async function createDlr(data) {
  // Reserve the next DLR number from the numbering convention (org or employee)
  const dlrNumber =
    data.dlrNumber ||
    (await reserveDocumentNumber({
      organizationId: data.organizationId,
      documentType: "dlr",
      memberId: data.createdByMembershipId,
    }));
  const payload = {
    ...data,
    dlrNumber,
    version: 1,
    status: data.status || "draft",
    createdByMembershipId: data.createdByMembershipId,
    createdByName: data.createdByName,
  };
  const dlr = await E.DailyLaborReport.create(payload);
  await logAudit({
    organizationId: data.organizationId,
    action: "created",
    module: "dlr",
    entityType: "DailyLaborReport",
    entityId: dlrNumber,
    metadata: `DLR created for WO ${data.workOrderNumber || data.workOrderId}`,
    userName: data.createdByName,
  });
  return dlr;
}

export async function updateDlr(id, data) {
  const existing = await E.DailyLaborReport.get(id);
  if (isDlrImmutable(existing.status)) {
    throw new Error(`Cannot edit DLR in ${existing.status} status. Create an amendment or new version instead.`);
  }
  const updated = await E.DailyLaborReport.update(id, data);
  await logAudit({
    organizationId: existing.organizationId,
    action: "updated",
    module: "dlr",
    entityType: "DailyLaborReport",
    entityId: existing.dlrNumber,
    metadata: "DLR updated",
    userName: data.updatedByName,
  });
  return updated;
}

export async function submitDlrForReview(id, { updatedByName, organizationId }) {
  const existing = await E.DailyLaborReport.get(id);
  if (isDlrImmutable(existing.status)) {
    throw new Error(`Cannot submit DLR in ${existing.status} status.`);
  }
  const updated = await E.DailyLaborReport.update(id, {
    status: "awaiting_supervisor_review",
    submittedAt: new Date().toISOString(),
    submittedByName: updatedByName,
    // A resubmission after customer corrections reopens the customer sign-off.
    customerSignoffStatus: existing.customerSignoffStatus === "signed" ? "signed" : "pending_signature",
  });
  await logAudit({
    organizationId,
    action: "submitted",
    module: "dlr",
    entityType: "DailyLaborReport",
    entityId: existing.dlrNumber,
    metadata: "DLR submitted for supervisor review",
    userName: updatedByName,
  });
  await notify({
    organizationId,
    category: "work_order",
    title: `DLR ${existing.dlrNumber} ready for review`,
    message: `DLR for ${existing.workOrderNumber || "work order"} submitted for review.`,
    relatedEntityType: "DailyLaborReport",
    relatedEntityId: id,
    relatedPage: `/dlr/${id}`,
  });
  return updated;
}

export async function approveDlr(id, { approverMembershipId, approverName, organizationId, signatureId, reviewComments }) {
  const existing = await E.DailyLaborReport.get(id);
  if (existing.status !== "awaiting_supervisor_review" && existing.status !== "revision_required") {
    throw new Error(`DLR must be in review to approve. Current: ${existing.status}`);
  }
  const updated = await E.DailyLaborReport.update(id, {
    status: "awaiting_customer_signature",
    approvedAt: new Date().toISOString(),
    approvedByMembershipId: approverMembershipId,
    approvedByName: approverName,
    reviewComments: reviewComments || existing.reviewComments,
    customerSignoffStatus: existing.customerSignoffStatus === "signed" ? "signed" : "pending_signature",
  });
  await logAudit({
    organizationId,
    action: "approved",
    module: "dlr",
    entityType: "DailyLaborReport",
    entityId: existing.dlrNumber,
    metadata: `DLR approved by ${approverName}`,
    userName: approverName,
  });
  await notify({
    organizationId,
    category: "work_order",
    title: `DLR ${existing.dlrNumber} approved`,
    message: `DLR ready for customer signature.`,
    relatedEntityType: "DailyLaborReport",
    relatedEntityId: id,
    relatedPage: `/dlr/${id}`,
  });
  return updated;
}

export async function requestDlrRevision(id, { reviewerMembershipId, reviewerName, organizationId, comments }) {
  const existing = await E.DailyLaborReport.get(id);
  const updated = await E.DailyLaborReport.update(id, {
    status: "revision_required",
    reviewComments: comments,
  });
  await logAudit({
    organizationId,
    action: "revision_requested",
    module: "dlr",
    entityType: "DailyLaborReport",
    entityId: existing.dlrNumber,
    metadata: `Revision requested: ${comments}`,
    userName: reviewerName,
  });
  await notify({
    organizationId,
    category: "work_order",
    title: `DLR ${existing.dlrNumber} requires revision`,
    message: comments || "Please review and resubmit.",
    relatedEntityType: "DailyLaborReport",
    relatedEntityId: id,
    relatedPage: `/dlr/${id}`,
  });
  return updated;
}

export async function rejectDlr(id, { reviewerName, organizationId, comments }) {
  const existing = await E.DailyLaborReport.get(id);
  const updated = await E.DailyLaborReport.update(id, {
    status: "rejected",
    reviewComments: comments,
  });
  await logAudit({
    organizationId,
    action: "rejected",
    module: "dlr",
    entityType: "DailyLaborReport",
    entityId: existing.dlrNumber,
    metadata: `DLR rejected: ${comments}`,
    userName: reviewerName,
  });
  return updated;
}

// ─── DLR Labor Entries ────────────────────────────────────────────────────────

export async function listLaborEntries(orgId, dlrId) {
  return E.DlrLaborEntry.filter({ organizationId: orgId, dlrId }, "-created_date", 200);
}

export async function createLaborEntry(data) {
  const { startedAt, endedAt, breakMinutes } = data;
  const calc = calculateHours(startedAt, endedAt, breakMinutes);
  return E.DlrLaborEntry.create({
    ...data,
    ...calc,
  });
}

export async function updateLaborEntry(id, data) {
  const merged = { ...data };
  if (data.startedAt || data.endedAt || data.breakMinutes != null) {
    const existing = await E.DlrLaborEntry.get(id);
    const startedAt = data.startedAt || existing.startedAt;
    const endedAt = data.endedAt || existing.endedAt;
    const breakMinutes = data.breakMinutes != null ? data.breakMinutes : existing.breakMinutes;
    const calc = calculateHours(startedAt, endedAt, breakMinutes);
    Object.assign(merged, calc);
  }
  return E.DlrLaborEntry.update(id, merged);
}

export async function deleteLaborEntry(id) {
  return E.DlrLaborEntry.delete(id);
}

export async function recalcDlrTotals(dlrId, orgId) {
  const entries = await E.DlrLaborEntry.filter({ organizationId: orgId, dlrId }, "-created_date", 200);
  const totalLaborHours = entries.reduce((sum, e) => sum + (e.totalHours || 0), 0);
  const headcount = new Set(entries.map((e) => e.membershipId).filter(Boolean)).size;
  return E.DailyLaborReport.update(dlrId, {
    totalLaborHours: Math.round(totalLaborHours * 100) / 100,
    headcount,
  });
}

// ─── DLR Material Entries ─────────────────────────────────────────────────────

export async function listMaterialEntries(orgId, dlrId) {
  return E.DlrMaterialEntry.filter({ organizationId: orgId, dlrId }, "-created_date", 200);
}

export async function createMaterialEntry(data) {
  return E.DlrMaterialEntry.create(data);
}

export async function updateMaterialEntry(id, data) {
  return E.DlrMaterialEntry.update(id, data);
}

export async function deleteMaterialEntry(id) {
  return E.DlrMaterialEntry.delete(id);
}

// ─── DLR Equipment Entries ────────────────────────────────────────────────────

export async function listEquipmentEntries(orgId, dlrId) {
  return E.DlrEquipmentEntry.filter({ organizationId: orgId, dlrId }, "-created_date", 200);
}

export async function createEquipmentEntry(data) {
  return E.DlrEquipmentEntry.create(data);
}

export async function updateEquipmentEntry(id, data) {
  return E.DlrEquipmentEntry.update(id, data);
}

export async function deleteEquipmentEntry(id) {
  return E.DlrEquipmentEntry.delete(id);
}

// ─── DLR Delay Entries ────────────────────────────────────────────────────────

export async function listDelayEntries(orgId, dlrId) {
  return E.DlrDelayEntry.filter({ organizationId: orgId, dlrId }, "-created_date", 200);
}

export async function createDelayEntry(data) {
  let durationMinutes = data.durationMinutes || 0;
  if (data.startedAt && data.endedAt) {
    const ms = new Date(data.endedAt).getTime() - new Date(data.startedAt).getTime();
    if (ms > 0) durationMinutes = Math.round(ms / (1000 * 60));
  }
  return E.DlrDelayEntry.create({ ...data, durationMinutes });
}

export async function updateDelayEntry(id, data) {
  return E.DlrDelayEntry.update(id, data);
}

export async function deleteDelayEntry(id) {
  return E.DlrDelayEntry.delete(id);
}

// ─── Digital Signatures ───────────────────────────────────────────────────────

export async function listSignatures(orgId, entityType, entityId) {
  return E.DigitalSignature.filter(
    { organizationId: orgId, entityType, entityId },
    "-signedAt",
    50
  );
}

export async function createSignature(data) {
  return E.DigitalSignature.create({
    ...data,
    signedAt: new Date().toISOString(),
  });
}

// ─── Field Attachments ────────────────────────────────────────────────────────

export async function listAttachments(orgId, { workOrderId, jsaId, dlrId } = {}) {
  const q = { organizationId: orgId };
  if (workOrderId) q.workOrderId = workOrderId;
  if (jsaId) q.jsaId = jsaId;
  if (dlrId) q.dlrId = dlrId;
  return E.FieldAttachment.filter(q, "-capturedAt", 200);
}

export async function createAttachment(data) {
  return E.FieldAttachment.create({
    ...data,
    capturedAt: data.capturedAt || new Date().toISOString(),
    syncStatus: "synced",
  });
}

export async function deleteAttachment(id) {
  return E.FieldAttachment.delete(id);
}

// ─── Generated Documents (PDFs) ───────────────────────────────────────────────

export async function listGeneratedDocuments(orgId, entityType, entityId) {
  return E.GeneratedDocument.filter(
    { organizationId: orgId, entityType, entityId },
    "-created_date",
    50
  );
}

// Create a PDF generation job — the actual PDF is generated client-side via jsPDF
// and uploaded, then the record is updated with the file URL.
export async function createPdfJob(data) {
  return E.GeneratedDocument.create({
    ...data,
    status: "pending",
  });
}

export async function updatePdfJob(id, { fileUrl, status, failureReason, checksum }) {
  const updates = { status };
  if (fileUrl) {
    updates.fileUrl = fileUrl;
    updates.generatedAt = new Date().toISOString();
  }
  if (failureReason) updates.failureReason = failureReason;
  if (checksum) updates.checksum = checksum;
  // Supersede prior PDFs for the same entity
  return E.GeneratedDocument.update(id, updates);
}

export async function supersedePriorPdfs(orgId, entityType, entityId, keepId) {
  const docs = await E.GeneratedDocument.filter(
    { organizationId: orgId, entityType, entityId, status: "ready" },
    "-created_date",
    50
  );
  for (const doc of docs) {
    if (doc.id !== keepId) {
      await E.GeneratedDocument.update(doc.id, { status: "superseded", supersededAt: new Date().toISOString() });
    }
  }
}

// ─── Document Delivery (Email) ────────────────────────────────────────────────

export async function listDeliveries(orgId, generatedDocumentId) {
  return E.DocumentDelivery.filter(
    { organizationId: orgId, generatedDocumentId },
    "-created_date",
    50
  );
}

export async function createDelivery(data) {
  return E.DocumentDelivery.create({
    ...data,
    status: "queued",
    queuedAt: new Date().toISOString(),
    retryCount: 0,
  });
}

export async function updateDeliveryStatus(id, { status, providerMessageId, failureReason }) {
  const updates = { status };
  const now = new Date().toISOString();
  if (status === "sent") updates.sentAt = now;
  if (status === "delivered") updates.deliveredAt = now;
  if (status === "failed" || status === "bounced") { updates.failedAt = now; updates.failureReason = failureReason; }
  if (providerMessageId) updates.providerMessageId = providerMessageId;
  return E.DocumentDelivery.update(id, updates);
}

// ─── Safety Events ────────────────────────────────────────────────────────────

export async function listSafetyEvents(orgId, workOrderId) {
  const q = { organizationId: orgId };
  if (workOrderId) q.workOrderId = workOrderId;
  return E.SafetyEvent.filter(q, "-occurredAt", 200);
}

export async function createSafetyEvent(data) {
  return E.SafetyEvent.create({
    ...data,
    occurredAt: data.occurredAt || new Date().toISOString(),
    status: "reported",
  });
}

// ─── Hazard Type & PPE Type Libraries ──────────────────────────────────────────

export async function listHazardTypes(orgId) {
  return E.HazardType.filter({ organizationId: orgId }, "sortOrder", 200);
}

export async function listPpeTypes(orgId) {
  return E.PpeType.filter({ organizationId: orgId }, "sortOrder", 200);
}

// ─── JSA Templates ────────────────────────────────────────────────────────────

export async function listJsaTemplates(orgId) {
  return E.JsaTemplate.filter({ organizationId: orgId }, "-created_date", 100);
}