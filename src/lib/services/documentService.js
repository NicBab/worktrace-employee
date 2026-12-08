// Document management service for WorkTrace Volume 6.
import { base44 } from "@/api/base44Client";

const safeFilter = (items, predicate) => (items || []).filter(predicate);

// ─── Document Categories ─────────────────────────────────────────────────────
export async function listDocumentCategories(orgId) {
  const items = await base44.entities.DocumentCategory.filter({ organizationId: orgId }, "sortOrder", 200);
  return items;
}
export async function createDocumentCategory(data) {
  return await base44.entities.DocumentCategory.create(data);
}
export async function updateDocumentCategory(id, data) {
  return await base44.entities.DocumentCategory.update(id, data);
}

// ─── Documents ───────────────────────────────────────────────────────────────
export async function listDocuments(orgId, opts = {}) {
  const query = { organizationId: orgId, isDeleted: false };
  if (opts.categoryId) query.categoryId = opts.categoryId;
  if (opts.status) query.status = opts.status;
  if (opts.confidentialityLevel) query.confidentialityLevel = opts.confidentialityLevel;
  if (opts.ownerMembershipId) query.ownerMembershipId = opts.ownerMembershipId;
  if (opts.folderId) query.folderId = opts.folderId;
  const sort = opts.sort || "-created_date";
  const limit = opts.limit || 200;
  const items = await base44.entities.Document.filter(query, sort, limit);
  let filtered = items;
  if (opts.search) {
    const q = opts.search.toLowerCase();
    filtered = safeFilter(items, (d) =>
      (d.title || "").toLowerCase().includes(q) ||
      (d.documentNumber || "").toLowerCase().includes(q) ||
      (d.description || "").toLowerCase().includes(q) ||
      (d.ocrText || "").toLowerCase().includes(q) ||
      (d.categoryName || "").toLowerCase().includes(q) ||
      (d.tags || []).some((t) => t.toLowerCase().includes(q))
    );
  }
  if (opts.tags && opts.tags.length > 0) {
    filtered = safeFilter(filtered, (d) => opts.tags.every((t) => (d.tags || []).includes(t)));
  }
  if (opts.ocrStatus) {
    filtered = safeFilter(filtered, (d) => d.ocrStatus === opts.ocrStatus);
  }
  if (opts.folderId === "unfiled") {
    filtered = safeFilter(filtered, (d) => !d.folderId);
  } else if (opts.folderId && opts.folderId !== "all") {
    filtered = safeFilter(filtered, (d) => d.folderId === opts.folderId);
  }
  if (opts.expiringWithinDays) {
    const future = new Date();
    future.setDate(future.getDate() + opts.expiringWithinDays);
    filtered = safeFilter(filtered, (d) => {
      if (!d.expirationDate) return false;
      return new Date(d.expirationDate) <= future;
    });
  }
  return filtered;
}

export async function getDocument(id) {
  return await base44.entities.Document.get(id);
}
export async function createDocument(data) {
  return await base44.entities.Document.create(data);
}
export async function updateDocument(id, data) {
  return await base44.entities.Document.update(id, data);
}
export async function deleteDocument(id) {
  return await base44.entities.Document.update(id, { isDeleted: true, status: "archived" });
}

// ─── Document Versions ──────────────────────────────────────────────────────
export async function listDocumentVersions(orgId, documentId) {
  return await base44.entities.DocumentVersion.filter({ organizationId: orgId, documentId }, "-versionNumber", 100);
}
export async function createDocumentVersion(data) {
  return await base44.entities.DocumentVersion.create(data);
}
export async function setCurrentVersion(orgId, documentId, versionId, versionNumber) {
  const versions = await base44.entities.DocumentVersion.filter({ organizationId: orgId, documentId });
  await base44.entities.DocumentVersion.bulkUpdate(
    versions.map((v) => ({ id: v.id, isCurrent: v.id === versionId }))
  );
  return await base44.entities.Document.update(documentId, { currentVersion: versionNumber, fileUrl: versions.find((v) => v.id === versionId)?.fileUrl });
}

// ─── Document Relationships ──────────────────────────────────────────────────
export async function listDocumentRelationships(orgId, documentId) {
  return await base44.entities.DocumentRelationship.filter({ organizationId: orgId, documentId }, null, 100);
}
export async function listRelationshipsForEntity(orgId, entityType, entityId) {
  return await base44.entities.DocumentRelationship.filter({ organizationId: orgId, relatedEntityType: entityType, relatedEntityId: entityId }, null, 100);
}
export async function createDocumentRelationship(data) {
  return await base44.entities.DocumentRelationship.create(data);
}
export async function deleteDocumentRelationship(id) {
  return await base44.entities.DocumentRelationship.delete(id);
}

// ─── Workflow Definitions ────────────────────────────────────────────────────
export async function listWorkflowDefinitions(orgId, opts = {}) {
  const query = { organizationId: orgId, isActive: true };
  if (opts.entityType) query.entityType = opts.entityType;
  if (opts.categoryId) query.categoryId = opts.categoryId;
  return await base44.entities.WorkflowDefinition.filter(query, "-created_date", 100);
}
export async function getWorkflowDefinition(id) {
  return await base44.entities.WorkflowDefinition.get(id);
}
export async function createWorkflowDefinition(data) {
  return await base44.entities.WorkflowDefinition.create(data);
}
export async function updateWorkflowDefinition(id, data) {
  return await base44.entities.WorkflowDefinition.update(id, data);
}

// ─── Workflow States ─────────────────────────────────────────────────────────
export async function listWorkflowStates(orgId, workflowDefinitionId) {
  return await base44.entities.WorkflowState.filter({ organizationId: orgId, workflowDefinitionId }, "sortOrder", 100);
}
export async function createWorkflowState(data) {
  return await base44.entities.WorkflowState.create(data);
}
export async function updateWorkflowState(id, data) {
  return await base44.entities.WorkflowState.update(id, data);
}
export async function deleteWorkflowState(id) {
  return await base44.entities.WorkflowState.delete(id);
}

// ─── Workflow Transitions ────────────────────────────────────────────────────
export async function listWorkflowTransitions(orgId, workflowDefinitionId) {
  return await base44.entities.WorkflowTransition.filter({ organizationId: orgId, workflowDefinitionId }, "sortOrder", 100);
}
export async function createWorkflowTransition(data) {
  return await base44.entities.WorkflowTransition.create(data);
}
export async function deleteWorkflowTransition(id) {
  return await base44.entities.WorkflowTransition.delete(id);
}

// ─── Workflow Assignments ────────────────────────────────────────────────────
export async function listWorkflowAssignments(orgId, opts = {}) {
  const query = { organizationId: orgId };
  if (opts.entityType) query.entityType = opts.entityType;
  if (opts.entityId) query.entityId = opts.entityId;
  if (opts.status) query.status = opts.status;
  if (opts.assignedToMembershipId) query.assignedToMembershipId = opts.assignedToMembershipId;
  return await base44.entities.WorkflowAssignment.filter(query, "-created_date", 100);
}
export async function createWorkflowAssignment(data) {
  return await base44.entities.WorkflowAssignment.create(data);
}
export async function updateWorkflowAssignment(id, data) {
  return await base44.entities.WorkflowAssignment.update(id, data);
}

// ─── Approval Requests ───────────────────────────────────────────────────────
export async function listApprovalRequests(orgId, opts = {}) {
  const query = { organizationId: orgId };
  if (opts.entityType) query.entityType = opts.entityType;
  if (opts.entityId) query.entityId = opts.entityId;
  if (opts.status) query.status = opts.status;
  if (opts.approverMembershipId) query.approverMembershipId = opts.approverMembershipId;
  return await base44.entities.ApprovalRequest.filter(query, "-created_date", 100);
}
export async function createApprovalRequest(data) {
  return await base44.entities.ApprovalRequest.create(data);
}
export async function updateApprovalRequest(id, data) {
  return await base44.entities.ApprovalRequest.update(id, data);
}

// ─── Approval Responses ───────────────────────────────────────────────────────
export async function listApprovalResponses(orgId, approvalRequestId) {
  return await base44.entities.ApprovalResponse.filter({ organizationId: orgId, approvalRequestId }, "-respondedAt", 100);
}
export async function createApprovalResponse(data) {
  return await base44.entities.ApprovalResponse.create(data);
}

// ─── Retention Policies ───────────────────────────────────────────────────────
export async function listRetentionPolicies(orgId) {
  return await base44.entities.RetentionPolicy.filter({ organizationId: orgId }, "name", 100);
}
export async function createRetentionPolicy(data) {
  return await base44.entities.RetentionPolicy.create(data);
}
export async function updateRetentionPolicy(id, data) {
  return await base44.entities.RetentionPolicy.update(id, data);
}

// ─── Legal Holds ──────────────────────────────────────────────────────────────
export async function listLegalHolds(orgId, opts = {}) {
  const query = { organizationId: orgId };
  if (opts.documentId) query.documentId = opts.documentId;
  if (opts.status) query.status = opts.status;
  return await base44.entities.LegalHold.filter(query, "-appliedAt", 100);
}
export async function createLegalHold(data) {
  return await base44.entities.LegalHold.create(data);
}
export async function releaseLegalHold(id, data) {
  return await base44.entities.LegalHold.update(id, { ...data, status: "released", releasedAt: new Date().toISOString() });
}

// ─── Inspection Templates ─────────────────────────────────────────────────────
export async function listInspectionTemplates(orgId, opts = {}) {
  const query = { organizationId: orgId, isActive: true };
  if (opts.inspectionType) query.inspectionType = opts.inspectionType;
  return await base44.entities.InspectionTemplate.filter(query, "name", 100);
}
export async function createInspectionTemplate(data) {
  return await base44.entities.InspectionTemplate.create(data);
}
export async function updateInspectionTemplate(id, data) {
  return await base44.entities.InspectionTemplate.update(id, data);
}

// ─── Inspection Responses ─────────────────────────────────────────────────────
export async function listInspectionResponses(orgId, opts = {}) {
  const query = { organizationId: orgId };
  if (opts.templateId) query.templateId = opts.templateId;
  if (opts.applicableEntityId) query.applicableEntityId = opts.applicableEntityId;
  if (opts.status) query.status = opts.status;
  return await base44.entities.InspectionResponse.filter(query, "-created_date", 100);
}
export async function createInspectionResponse(data) {
  return await base44.entities.InspectionResponse.create(data);
}
export async function updateInspectionResponse(id, data) {
  return await base44.entities.InspectionResponse.update(id, data);
}

// ─── Permits ──────────────────────────────────────────────────────────────────
export async function listPermits(orgId, opts = {}) {
  const query = { organizationId: orgId };
  if (opts.permitType) query.permitType = opts.permitType;
  if (opts.status) query.status = opts.status;
  if (opts.projectId) query.projectId = opts.projectId;
  if (opts.customerId) query.customerId = opts.customerId;
  return await base44.entities.Permit.filter(query, "-created_date", 200);
}
export async function getPermit(id) {
  return await base44.entities.Permit.get(id);
}
export async function createPermit(data) {
  return await base44.entities.Permit.create(data);
}
export async function updatePermit(id, data) {
  return await base44.entities.Permit.update(id, data);
}

// ─── SOP Documents ────────────────────────────────────────────────────────────
export async function listSOPDocuments(orgId, opts = {}) {
  const query = { organizationId: orgId, isActive: true };
  if (opts.status) query.status = opts.status;
  if (opts.department) query.department = opts.department;
  return await base44.entities.SOPDocument.filter(query, "title", 200);
}
export async function getSOPDocument(id) {
  return await base44.entities.SOPDocument.get(id);
}
export async function createSOPDocument(data) {
  return await base44.entities.SOPDocument.create(data);
}
export async function updateSOPDocument(id, data) {
  return await base44.entities.SOPDocument.update(id, data);
}

// ─── SDS Documents ────────────────────────────────────────────────────────────
export async function listSDSDocuments(orgId, opts = {}) {
  const query = { organizationId: orgId, isActive: true };
  if (opts.status) query.status = opts.status;
  if (opts.manufacturer) query.manufacturer = opts.manufacturer;
  return await base44.entities.SDSDocument.filter(query, "productName", 200);
}
export async function getSDSDocument(id) {
  return await base44.entities.SDSDocument.get(id);
}
export async function createSDSDocument(data) {
  return await base44.entities.SDSDocument.create(data);
}
export async function updateSDSDocument(id, data) {
  return await base44.entities.SDSDocument.update(id, data);
}

// ─── Incident Reports ─────────────────────────────────────────────────────────
export async function listIncidentReports(orgId, opts = {}) {
  const query = { organizationId: orgId };
  if (opts.incidentType) query.incidentType = opts.incidentType;
  if (opts.status) query.status = opts.status;
  if (opts.projectId) query.projectId = opts.projectId;
  if (opts.customerId) query.customerId = opts.customerId;
  return await base44.entities.IncidentReport.filter(query, "-incidentDate", 200);
}
export async function getIncidentReport(id) {
  return await base44.entities.IncidentReport.get(id);
}
export async function createIncidentReport(data) {
  return await base44.entities.IncidentReport.create(data);
}
export async function updateIncidentReport(id, data) {
  return await base44.entities.IncidentReport.update(id, data);
}

// ─── Document Shares ──────────────────────────────────────────────────────────
export async function listDocumentShares(orgId, documentId) {
  return await base44.entities.DocumentShare.filter({ organizationId: orgId, documentId }, "-sharedAt", 100);
}
export async function createDocumentShare(data) {
  return await base44.entities.DocumentShare.create(data);
}
export async function revokeDocumentShare(id) {
  return await base44.entities.DocumentShare.update(id, { status: "revoked", revokedAt: new Date().toISOString() });
}

// ─── Document Comments ────────────────────────────────────────────────────────
export async function listDocumentComments(orgId, documentId) {
  return await base44.entities.DocumentComment.filter({ organizationId: orgId, documentId }, "created_date", 200);
}
export async function createDocumentComment(data) {
  return await base44.entities.DocumentComment.create(data);
}

// ─── Document Audit ───────────────────────────────────────────────────────────
export async function listDocumentAudit(orgId, documentId) {
  return await base44.entities.DocumentAudit.filter({ organizationId: orgId, documentId }, "-created_date", 200);
}
export async function createDocumentAudit(data) {
  return await base44.entities.DocumentAudit.create(data);
}

// ─── Document Dashboard KPIs ──────────────────────────────────────────────────
export async function getDocumentKpis(orgId) {
  const [documents, expiringDocs, activeWorkflows, pendingApprovals, legalHolds, incidents] = await Promise.all([
    base44.entities.Document.filter({ organizationId: orgId, isDeleted: false }, null, 500),
    base44.entities.Document.filter({ organizationId: orgId, isDeleted: false }, null, 500),
    base44.entities.WorkflowAssignment.filter({ organizationId: orgId, status: "active" }, null, 100),
    base44.entities.ApprovalRequest.filter({ organizationId: orgId, status: "pending" }, null, 100),
    base44.entities.LegalHold.filter({ organizationId: orgId, status: "active" }, null, 100),
    base44.entities.IncidentReport.filter({ organizationId: orgId }, null, 100),
  ]);

  const now = new Date();
  const thirtyDays = new Date(); thirtyDays.setDate(now.getDate() + 30);
  const expiringSoon = (expiringDocs || []).filter((d) => d.expirationDate && new Date(d.expirationDate) <= thirtyDays).length;

  const categoryCounts = {};
  (documents || []).forEach((d) => {
    const cat = d.categoryName || "Uncategorized";
    categoryCounts[cat] = (categoryCounts[cat] || 0) + 1;
  });

  const openIncidents = (incidents || []).filter((i) => i.status !== "closed" && i.status !== "cancelled").length;

  return {
    totalDocuments: (documents || []).length,
    expiringSoon,
    activeWorkflows: (activeWorkflows || []).length,
    pendingApprovals: (pendingApprovals || []).length,
    legalHolds: (legalHolds || []).length,
    openIncidents,
    categoryCounts,
  };
}