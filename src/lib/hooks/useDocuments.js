// React Query hooks for Document Management & Workflow Engine (Volume 6).
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useOrg } from "@/lib/org/OrgContext";
import * as svc from "@/lib/services/documentService";

const QK = {
  categories: (orgId) => ["doc-categories", orgId],
  documents: (orgId, opts) => ["documents", orgId, opts],
  document: (id) => ["document", id],
  documentVersions: (orgId, docId) => ["doc-versions", orgId, docId],
  documentRelationships: (orgId, docId) => ["doc-relationships", orgId, docId],
  entityRelationships: (orgId, entityType, entityId) => ["entity-docs", orgId, entityType, entityId],
  workflowDefinitions: (orgId, opts) => ["workflow-defs", orgId, opts],
  workflowStates: (orgId, defId) => ["workflow-states", orgId, defId],
  workflowTransitions: (orgId, defId) => ["workflow-transitions", orgId, defId],
  workflowAssignments: (orgId, opts) => ["workflow-assignments", orgId, opts],
  approvalRequests: (orgId, opts) => ["approval-requests", orgId, opts],
  approvalResponses: (orgId, reqId) => ["approval-responses", orgId, reqId],
  retentionPolicies: (orgId) => ["retention-policies", orgId],
  legalHolds: (orgId, opts) => ["legal-holds", orgId, opts],
  inspectionTemplates: (orgId, opts) => ["inspection-templates", orgId, opts],
  inspectionResponses: (orgId, opts) => ["inspection-responses", orgId, opts],
  permits: (orgId, opts) => ["permits", orgId, opts],
  sops: (orgId, opts) => ["sops", orgId, opts],
  sds: (orgId, opts) => ["sds", orgId, opts],
  incidents: (orgId, opts) => ["incidents", orgId, opts],
  docShares: (orgId, docId) => ["doc-shares", orgId, docId],
  docComments: (orgId, docId) => ["doc-comments", orgId, docId],
  docAudit: (orgId, docId) => ["doc-audit", orgId, docId],
  docKpis: (orgId) => ["doc-kpis", orgId],
};

// ─── Categories ──────────────────────────────────────────────────────────────
export function useDocumentCategories() {
  const { activeOrgId } = useOrg();
  return useQuery({ queryKey: QK.categories(activeOrgId), queryFn: () => svc.listDocumentCategories(activeOrgId) });
}
export function useCreateDocumentCategory() {
  const qc = useQueryClient();
  const { activeOrgId } = useOrg();
  return useMutation({ mutationFn: svc.createDocumentCategory, onSuccess: () => qc.invalidateQueries({ queryKey: QK.categories(activeOrgId) }) });
}

// ─── Documents ────────────────────────────────────────────────────────────────
export function useDocuments(opts = {}) {
  const { activeOrgId } = useOrg();
  return useQuery({ queryKey: QK.documents(activeOrgId, opts), queryFn: () => svc.listDocuments(activeOrgId, opts) });
}
export function useDocument(id) {
  return useQuery({ queryKey: QK.document(id), queryFn: () => svc.getDocument(id), enabled: !!id });
}
export function useCreateDocument() {
  const qc = useQueryClient();
  const { activeOrgId } = useOrg();
  return useMutation({ mutationFn: svc.createDocument, onSuccess: () => qc.invalidateQueries({ queryKey: ["documents", activeOrgId] }) });
}
export function useUpdateDocument() {
  const qc = useQueryClient();
  const { activeOrgId } = useOrg();
  return useMutation({ mutationFn: ({ id, data }) => svc.updateDocument(id, data), onSuccess: () => qc.invalidateQueries({ queryKey: ["documents", activeOrgId] }) });
}
export function useDeleteDocument() {
  const qc = useQueryClient();
  const { activeOrgId } = useOrg();
  return useMutation({ mutationFn: svc.deleteDocument, onSuccess: () => qc.invalidateQueries({ queryKey: ["documents", activeOrgId] }) });
}

// ─── Versions ─────────────────────────────────────────────────────────────────
export function useDocumentVersions(documentId) {
  const { activeOrgId } = useOrg();
  return useQuery({ queryKey: QK.documentVersions(activeOrgId, documentId), queryFn: () => svc.listDocumentVersions(activeOrgId, documentId), enabled: !!documentId });
}
export function useCreateDocumentVersion() {
  const qc = useQueryClient();
  const { activeOrgId } = useOrg();
  return useMutation({ mutationFn: svc.createDocumentVersion, onSuccess: () => qc.invalidateQueries({ queryKey: ["doc-versions", activeOrgId] }) });
}
export function useSetCurrentVersion() {
  const qc = useQueryClient();
  const { activeOrgId } = useOrg();
  return useMutation({ mutationFn: ({ orgId, documentId, versionId, versionNumber }) => svc.setCurrentVersion(orgId, documentId, versionId, versionNumber), onSuccess: () => { qc.invalidateQueries({ queryKey: ["doc-versions", activeOrgId] }); qc.invalidateQueries({ queryKey: ["documents", activeOrgId] }); } });
}

// ─── Relationships ────────────────────────────────────────────────────────────
export function useDocumentRelationships(documentId) {
  const { activeOrgId } = useOrg();
  return useQuery({ queryKey: QK.documentRelationships(activeOrgId, documentId), queryFn: () => svc.listDocumentRelationships(activeOrgId, documentId), enabled: !!documentId });
}
export function useEntityDocuments(entityType, entityId) {
  const { activeOrgId } = useOrg();
  return useQuery({ queryKey: QK.entityRelationships(activeOrgId, entityType, entityId), queryFn: () => svc.listRelationshipsForEntity(activeOrgId, entityType, entityId), enabled: !!entityType && !!entityId });
}
export function useCreateDocumentRelationship() {
  const qc = useQueryClient();
  const { activeOrgId } = useOrg();
  return useMutation({ mutationFn: svc.createDocumentRelationship, onSuccess: () => qc.invalidateQueries({ queryKey: ["doc-relationships", activeOrgId] }) });
}
export function useDeleteDocumentRelationship() {
  const qc = useQueryClient();
  const { activeOrgId } = useOrg();
  return useMutation({ mutationFn: svc.deleteDocumentRelationship, onSuccess: () => qc.invalidateQueries({ queryKey: ["doc-relationships", activeOrgId] }) });
}

// ─── Workflow Definitions ─────────────────────────────────────────────────────
export function useWorkflowDefinitions(opts = {}) {
  const { activeOrgId } = useOrg();
  return useQuery({ queryKey: QK.workflowDefinitions(activeOrgId, opts), queryFn: () => svc.listWorkflowDefinitions(activeOrgId, opts) });
}
export function useCreateWorkflowDefinition() {
  const qc = useQueryClient();
  const { activeOrgId } = useOrg();
  return useMutation({ mutationFn: svc.createWorkflowDefinition, onSuccess: () => qc.invalidateQueries({ queryKey: ["workflow-defs", activeOrgId] }) });
}
export function useUpdateWorkflowDefinition() {
  const qc = useQueryClient();
  const { activeOrgId } = useOrg();
  return useMutation({ mutationFn: ({ id, data }) => svc.updateWorkflowDefinition(id, data), onSuccess: () => qc.invalidateQueries({ queryKey: ["workflow-defs", activeOrgId] }) });
}

// ─── Workflow States ──────────────────────────────────────────────────────────
export function useWorkflowStates(workflowDefinitionId) {
  const { activeOrgId } = useOrg();
  return useQuery({ queryKey: QK.workflowStates(activeOrgId, workflowDefinitionId), queryFn: () => svc.listWorkflowStates(activeOrgId, workflowDefinitionId), enabled: !!workflowDefinitionId });
}
export function useCreateWorkflowState() {
  const qc = useQueryClient();
  const { activeOrgId } = useOrg();
  return useMutation({ mutationFn: svc.createWorkflowState, onSuccess: () => qc.invalidateQueries({ queryKey: ["workflow-states", activeOrgId] }) });
}
export function useDeleteWorkflowState() {
  const qc = useQueryClient();
  const { activeOrgId } = useOrg();
  return useMutation({ mutationFn: svc.deleteWorkflowState, onSuccess: () => qc.invalidateQueries({ queryKey: ["workflow-states", activeOrgId] }) });
}

// ─── Workflow Transitions ─────────────────────────────────────────────────────
export function useWorkflowTransitions(workflowDefinitionId) {
  const { activeOrgId } = useOrg();
  return useQuery({ queryKey: QK.workflowTransitions(activeOrgId, workflowDefinitionId), queryFn: () => svc.listWorkflowTransitions(activeOrgId, workflowDefinitionId), enabled: !!workflowDefinitionId });
}
export function useCreateWorkflowTransition() {
  const qc = useQueryClient();
  const { activeOrgId } = useOrg();
  return useMutation({ mutationFn: svc.createWorkflowTransition, onSuccess: () => qc.invalidateQueries({ queryKey: ["workflow-transitions", activeOrgId] }) });
}

// ─── Workflow Assignments ──────────────────────────────────────────────────────
export function useWorkflowAssignments(opts = {}) {
  const { activeOrgId } = useOrg();
  return useQuery({ queryKey: QK.workflowAssignments(activeOrgId, opts), queryFn: () => svc.listWorkflowAssignments(activeOrgId, opts) });
}
export function useUpdateWorkflowAssignment() {
  const qc = useQueryClient();
  const { activeOrgId } = useOrg();
  return useMutation({ mutationFn: ({ id, data }) => svc.updateWorkflowAssignment(id, data), onSuccess: () => qc.invalidateQueries({ queryKey: ["workflow-assignments", activeOrgId] }) });
}

// ─── Approval Requests ────────────────────────────────────────────────────────
export function useApprovalRequests(opts = {}) {
  const { activeOrgId } = useOrg();
  return useQuery({ queryKey: QK.approvalRequests(activeOrgId, opts), queryFn: () => svc.listApprovalRequests(activeOrgId, opts) });
}
export function useUpdateApprovalRequest() {
  const qc = useQueryClient();
  const { activeOrgId } = useOrg();
  return useMutation({ mutationFn: ({ id, data }) => svc.updateApprovalRequest(id, data), onSuccess: () => qc.invalidateQueries({ queryKey: ["approval-requests", activeOrgId] }) });
}
export function useApprovalResponses(approvalRequestId) {
  const { activeOrgId } = useOrg();
  return useQuery({ queryKey: QK.approvalResponses(activeOrgId, approvalRequestId), queryFn: () => svc.listApprovalResponses(activeOrgId, approvalRequestId), enabled: !!approvalRequestId });
}
export function useCreateApprovalResponse() {
  const qc = useQueryClient();
  const { activeOrgId } = useOrg();
  return useMutation({ mutationFn: svc.createApprovalResponse, onSuccess: () => qc.invalidateQueries({ queryKey: ["approval-responses", activeOrgId] }) });
}

// ─── Retention Policies ───────────────────────────────────────────────────────
export function useRetentionPolicies() {
  const { activeOrgId } = useOrg();
  return useQuery({ queryKey: QK.retentionPolicies(activeOrgId), queryFn: () => svc.listRetentionPolicies(activeOrgId) });
}
export function useCreateRetentionPolicy() {
  const qc = useQueryClient();
  const { activeOrgId } = useOrg();
  return useMutation({ mutationFn: svc.createRetentionPolicy, onSuccess: () => qc.invalidateQueries({ queryKey: QK.retentionPolicies(activeOrgId) }) });
}

// ─── Legal Holds ──────────────────────────────────────────────────────────────
export function useLegalHolds(opts = {}) {
  const { activeOrgId } = useOrg();
  return useQuery({ queryKey: QK.legalHolds(activeOrgId, opts), queryFn: () => svc.listLegalHolds(activeOrgId, opts) });
}
export function useReleaseLegalHold() {
  const qc = useQueryClient();
  const { activeOrgId } = useOrg();
  return useMutation({ mutationFn: ({ id, data }) => svc.releaseLegalHold(id, data), onSuccess: () => qc.invalidateQueries({ queryKey: ["legal-holds", activeOrgId] }) });
}

// ─── Inspection Templates ─────────────────────────────────────────────────────
export function useInspectionTemplates(opts = {}) {
  const { activeOrgId } = useOrg();
  return useQuery({ queryKey: QK.inspectionTemplates(activeOrgId, opts), queryFn: () => svc.listInspectionTemplates(activeOrgId, opts) });
}
export function useCreateInspectionTemplate() {
  const qc = useQueryClient();
  const { activeOrgId } = useOrg();
  return useMutation({ mutationFn: svc.createInspectionTemplate, onSuccess: () => qc.invalidateQueries({ queryKey: ["inspection-templates", activeOrgId] }) });
}

// ─── Inspection Responses ─────────────────────────────────────────────────────
export function useInspectionResponses(opts = {}) {
  const { activeOrgId } = useOrg();
  return useQuery({ queryKey: QK.inspectionResponses(activeOrgId, opts), queryFn: () => svc.listInspectionResponses(activeOrgId, opts) });
}
export function useUpdateInspectionResponse() {
  const qc = useQueryClient();
  const { activeOrgId } = useOrg();
  return useMutation({ mutationFn: ({ id, data }) => svc.updateInspectionResponse(id, data), onSuccess: () => qc.invalidateQueries({ queryKey: ["inspection-responses", activeOrgId] }) });
}

// ─── Permits ──────────────────────────────────────────────────────────────────
export function usePermits(opts = {}) {
  const { activeOrgId } = useOrg();
  return useQuery({ queryKey: QK.permits(activeOrgId, opts), queryFn: () => svc.listPermits(activeOrgId, opts) });
}
export function usePermit(id) {
  return useQuery({ queryKey: ["permit", id], queryFn: () => svc.getPermit(id), enabled: !!id });
}
export function useCreatePermit() {
  const qc = useQueryClient();
  const { activeOrgId } = useOrg();
  return useMutation({ mutationFn: svc.createPermit, onSuccess: () => qc.invalidateQueries({ queryKey: ["permits", activeOrgId] }) });
}
export function useUpdatePermit() {
  const qc = useQueryClient();
  const { activeOrgId } = useOrg();
  return useMutation({ mutationFn: ({ id, data }) => svc.updatePermit(id, data), onSuccess: () => qc.invalidateQueries({ queryKey: ["permits", activeOrgId] }) });
}

// ─── SOP Documents ────────────────────────────────────────────────────────────
export function useSOPDocuments(opts = {}) {
  const { activeOrgId } = useOrg();
  return useQuery({ queryKey: QK.sops(activeOrgId, opts), queryFn: () => svc.listSOPDocuments(activeOrgId, opts) });
}
export function useSOPDocument(id) {
  return useQuery({ queryKey: ["sop", id], queryFn: () => svc.getSOPDocument(id), enabled: !!id });
}
export function useCreateSOPDocument() {
  const qc = useQueryClient();
  const { activeOrgId } = useOrg();
  return useMutation({ mutationFn: svc.createSOPDocument, onSuccess: () => qc.invalidateQueries({ queryKey: ["sops", activeOrgId] }) });
}
export function useUpdateSOPDocument() {
  const qc = useQueryClient();
  const { activeOrgId } = useOrg();
  return useMutation({ mutationFn: ({ id, data }) => svc.updateSOPDocument(id, data), onSuccess: () => qc.invalidateQueries({ queryKey: ["sops", activeOrgId] }) });
}

// ─── SDS Documents ────────────────────────────────────────────────────────────
export function useSDSDocuments(opts = {}) {
  const { activeOrgId } = useOrg();
  return useQuery({ queryKey: QK.sds(activeOrgId, opts), queryFn: () => svc.listSDSDocuments(activeOrgId, opts) });
}
export function useSDSDocument(id) {
  return useQuery({ queryKey: ["sds", id], queryFn: () => svc.getSDSDocument(id), enabled: !!id });
}
export function useCreateSDSDocument() {
  const qc = useQueryClient();
  const { activeOrgId } = useOrg();
  return useMutation({ mutationFn: svc.createSDSDocument, onSuccess: () => qc.invalidateQueries({ queryKey: ["sds", activeOrgId] }) });
}

// ─── Incident Reports ─────────────────────────────────────────────────────────
export function useIncidentReports(opts = {}) {
  const { activeOrgId } = useOrg();
  return useQuery({ queryKey: QK.incidents(activeOrgId, opts), queryFn: () => svc.listIncidentReports(activeOrgId, opts) });
}
export function useIncidentReport(id) {
  return useQuery({ queryKey: ["incident", id], queryFn: () => svc.getIncidentReport(id), enabled: !!id });
}
export function useCreateIncidentReport() {
  const qc = useQueryClient();
  const { activeOrgId } = useOrg();
  return useMutation({ mutationFn: svc.createIncidentReport, onSuccess: () => qc.invalidateQueries({ queryKey: ["incidents", activeOrgId] }) });
}
export function useUpdateIncidentReport() {
  const qc = useQueryClient();
  const { activeOrgId } = useOrg();
  return useMutation({ mutationFn: ({ id, data }) => svc.updateIncidentReport(id, data), onSuccess: () => qc.invalidateQueries({ queryKey: ["incidents", activeOrgId] }) });
}

// ─── Document Shares & Comments & Audit ───────────────────────────────────────
export function useDocumentShares(documentId) {
  const { activeOrgId } = useOrg();
  return useQuery({ queryKey: QK.docShares(activeOrgId, documentId), queryFn: () => svc.listDocumentShares(activeOrgId, documentId), enabled: !!documentId });
}
export function useDocumentComments(documentId) {
  const { activeOrgId } = useOrg();
  return useQuery({ queryKey: QK.docComments(activeOrgId, documentId), queryFn: () => svc.listDocumentComments(activeOrgId, documentId), enabled: !!documentId });
}
export function useDocumentAudit(documentId) {
  const { activeOrgId } = useOrg();
  return useQuery({ queryKey: QK.docAudit(activeOrgId, documentId), queryFn: () => svc.listDocumentAudit(activeOrgId, documentId), enabled: !!documentId });
}

// ─── Dashboard KPIs ────────────────────────────────────────────────────────────
export function useDocumentKpis() {
  const { activeOrgId } = useOrg();
  return useQuery({ queryKey: QK.docKpis(activeOrgId), queryFn: () => svc.getDocumentKpis(activeOrgId) });
}