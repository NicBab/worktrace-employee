// React Query hooks for field-execution data (Volume 3).
// Pages consume these hooks — never call the SDK or service directly from a component.
// All queries are scoped to the active organization via useOrg().

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useOrg } from "@/lib/org/OrgContext";
import * as fsvc from "@/lib/services/fieldService";

const QK = {
  sessions: (orgId, woId) => ["sessions", orgId, woId],
  session: (id) => ["session", id],
  jsas: (orgId, woId) => ["jsas", orgId, woId],
  jsa: (id) => ["jsa", id],
  workSteps: (orgId, jsaId) => ["workSteps", orgId, jsaId],
  hazards: (orgId, jsaId) => ["hazards", orgId, jsaId],
  acks: (orgId, jsaId) => ["jsaAcks", orgId, jsaId],
  dlrs: (orgId, woId) => ["dlrs", orgId, woId],
  dlr: (id) => ["dlr", id],
  laborEntries: (orgId, dlrId) => ["laborEntries", orgId, dlrId],
  materialEntries: (orgId, dlrId) => ["materialEntries", orgId, dlrId],
  equipmentEntries: (orgId, dlrId) => ["equipmentEntries", orgId, dlrId],
  delayEntries: (orgId, dlrId) => ["delayEntries", orgId, dlrId],
  signatures: (orgId, entityType, entityId) => ["signatures", orgId, entityType, entityId],
  attachments: (orgId, filters) => ["attachments", orgId, filters],
  genDocs: (orgId, entityType, entityId) => ["genDocs", orgId, entityType, entityId],
  deliveries: (orgId, genDocId) => ["deliveries", orgId, genDocId],
  safetyEvents: (orgId, woId) => ["safetyEvents", orgId, woId],
  hazardTypes: (orgId) => ["hazardTypes", orgId],
  ppeTypes: (orgId) => ["ppeTypes", orgId],
  jsaTemplates: (orgId) => ["jsaTemplates", orgId],
};

// ─── Execution Sessions ───────────────────────────────────────────────────────

export function useSessions(workOrderId) {
  const { activeOrgId } = useOrg();
  return useQuery({
    queryKey: QK.sessions(activeOrgId, workOrderId),
    queryFn: () => fsvc.listSessions(activeOrgId, workOrderId),
    enabled: !!workOrderId,
  });
}

export function useSession(id) {
  return useQuery({ queryKey: QK.session(id), queryFn: () => fsvc.getSession(id), enabled: !!id });
}

export function useCreateSession() {
  const qc = useQueryClient();
  const { activeOrgId } = useOrg();
  return useMutation({
    mutationFn: (data) => fsvc.createSession({ ...data, organizationId: activeOrgId }),
    onSuccess: (_r, { workOrderId }) => {
      qc.invalidateQueries({ queryKey: QK.sessions(activeOrgId, workOrderId) });
    },
  });
}

export function useUpdateSessionStatus() {
  const qc = useQueryClient();
  const { activeOrgId } = useOrg();
  return useMutation({
    mutationFn: ({ id, ...params }) => fsvc.updateSessionStatus(id, { ...params, organizationId: activeOrgId }),
    onSuccess: (_r, { id, workOrderId }) => {
      qc.invalidateQueries({ queryKey: QK.session(id) });
      if (workOrderId) qc.invalidateQueries({ queryKey: QK.sessions(activeOrgId, workOrderId) });
    },
  });
}

// ─── JSA ──────────────────────────────────────────────────────────────────────

// Accepts a work order id or a params object ({ workOrderId, customerId, projectId }).
export function useJsas(params) {
  const { activeOrgId } = useOrg();
  return useQuery({
    queryKey: QK.jsas(activeOrgId, params),
    queryFn: () => fsvc.listJsas(activeOrgId, params),
  });
}

export function useJsa(id) {
  return useQuery({ queryKey: QK.jsa(id), queryFn: () => fsvc.getJsa(id), enabled: !!id });
}

export function useCreateJsa() {
  const qc = useQueryClient();
  const { activeOrgId } = useOrg();
  return useMutation({
    mutationFn: (data) => fsvc.createJsa({ ...data, organizationId: activeOrgId }),
    onSuccess: (_r, { workOrderId }) => {
      qc.invalidateQueries({ queryKey: QK.jsas(activeOrgId, workOrderId) });
      qc.invalidateQueries({ queryKey: ["jsas", activeOrgId] });
    },
  });
}

export function useUpdateJsa() {
  const qc = useQueryClient();
  const { activeOrgId } = useOrg();
  return useMutation({
    mutationFn: ({ id, data }) => fsvc.updateJsa(id, data),
    onSuccess: (_r, { id }) => {
      qc.invalidateQueries({ queryKey: QK.jsa(id) });
      qc.invalidateQueries({ queryKey: QK.jsas(activeOrgId) });
    },
  });
}

export function useSubmitJsa() {
  const qc = useQueryClient();
  const { activeOrgId } = useOrg();
  return useMutation({
    mutationFn: ({ id, ...params }) => fsvc.submitJsaForReview(id, { ...params, organizationId: activeOrgId }),
    onSuccess: (_r, { id }) => {
      qc.invalidateQueries({ queryKey: QK.jsa(id) });
      qc.invalidateQueries({ queryKey: QK.jsas(activeOrgId) });
    },
  });
}

export function useApproveJsa() {
  const qc = useQueryClient();
  const { activeOrgId } = useOrg();
  return useMutation({
    mutationFn: ({ id, ...params }) => fsvc.approveJsa(id, { ...params, organizationId: activeOrgId }),
    onSuccess: (_r, { id }) => {
      qc.invalidateQueries({ queryKey: QK.jsa(id) });
      qc.invalidateQueries({ queryKey: QK.jsas(activeOrgId) });
      qc.invalidateQueries({ queryKey: ["workOrders", activeOrgId] });
    },
  });
}

export function useRequestJsaRevision() {
  const qc = useQueryClient();
  const { activeOrgId } = useOrg();
   return useMutation({
    mutationFn: ({ id, ...params }) => fsvc.requestJsaRevision(id, { ...params, organizationId: activeOrgId }),
    onSuccess: (_r, { id }) => {
      qc.invalidateQueries({ queryKey: QK.jsa(id) });
      qc.invalidateQueries({ queryKey: QK.jsas(activeOrgId) });
    },
  });
}

export function useRejectJsa() {
  const qc = useQueryClient();
  const { activeOrgId } = useOrg();
  return useMutation({
    mutationFn: ({ id, ...params }) => fsvc.rejectJsa(id, { ...params, organizationId: activeOrgId }),
    onSuccess: (_r, { id }) => {
      qc.invalidateQueries({ queryKey: QK.jsa(id) });
      qc.invalidateQueries({ queryKey: QK.jsas(activeOrgId) });
    },
  });
}

export function useCreateJsaAmendment() {
  const qc = useQueryClient();
  const { activeOrgId } = useOrg();
  return useMutation({
    mutationFn: ({ originalId, ...params }) => fsvc.createJsaAmendment(originalId, { ...params, organizationId: activeOrgId }),
    onSuccess: (_r, { originalId }) => {
      qc.invalidateQueries({ queryKey: QK.jsa(originalId) });
      qc.invalidateQueries({ queryKey: QK.jsas(activeOrgId) });
      qc.invalidateQueries({ queryKey: ["workOrders", activeOrgId] });
    },
  });
}

// ─── JSA Work Steps ───────────────────────────────────────────────────────────

export function useWorkSteps(jsaId) {
  const { activeOrgId } = useOrg();
  return useQuery({
    queryKey: QK.workSteps(activeOrgId, jsaId),
    queryFn: () => fsvc.listWorkSteps(activeOrgId, jsaId),
    enabled: !!jsaId,
  });
}

export function useCreateWorkStep() {
  const qc = useQueryClient();
  const { activeOrgId } = useOrg();
  return useMutation({
    mutationFn: (data) => fsvc.createWorkStep({ ...data, organizationId: activeOrgId }),
    onSuccess: (_r, { jsaId }) => qc.invalidateQueries({ queryKey: QK.workSteps(activeOrgId, jsaId) }),
  });
}

export function useUpdateWorkStep() {
  const qc = useQueryClient();
  const { activeOrgId } = useOrg();
  return useMutation({
    mutationFn: ({ id, data }) => fsvc.updateWorkStep(id, data),
    onSuccess: (_r, { jsaId }) => qc.invalidateQueries({ queryKey: QK.workSteps(activeOrgId, jsaId) }),
  });
}

export function useDeleteWorkStep() {
  const qc = useQueryClient();
  const { activeOrgId } = useOrg();
  return useMutation({
    mutationFn: ({ id, jsaId }) => fsvc.deleteWorkStep(id).then(() => jsaId),
    onSuccess: (_r, jsaId) => qc.invalidateQueries({ queryKey: QK.workSteps(activeOrgId, jsaId) }),
  });
}

// ─── JSA Hazards ──────────────────────────────────────────────────────────────

export function useHazards(jsaId) {
  const { activeOrgId } = useOrg();
  return useQuery({
    queryKey: QK.hazards(activeOrgId, jsaId),
    queryFn: () => fsvc.listHazards(activeOrgId, jsaId),
    enabled: !!jsaId,
  });
}

export function useCreateHazard() {
  const qc = useQueryClient();
  const { activeOrgId } = useOrg();
  return useMutation({
    mutationFn: (data) => fsvc.createHazard({ ...data, organizationId: activeOrgId }),
    onSuccess: (_r, { jsaId }) => qc.invalidateQueries({ queryKey: QK.hazards(activeOrgId, jsaId) }),
  });
}

export function useUpdateHazard() {
  const qc = useQueryClient();
  const { activeOrgId } = useOrg();
  return useMutation({
    mutationFn: ({ id, data, jsaId }) => fsvc.updateHazard(id, data).then(() => jsaId),
    onSuccess: (_r, jsaId) => qc.invalidateQueries({ queryKey: QK.hazards(activeOrgId, jsaId) }),
  });
}

export function useDeleteHazard() {
  const qc = useQueryClient();
  const { activeOrgId } = useOrg();
  return useMutation({
    mutationFn: ({ id, jsaId }) => fsvc.deleteHazard(id).then(() => jsaId),
    onSuccess: (_r, jsaId) => qc.invalidateQueries({ queryKey: QK.hazards(activeOrgId, jsaId) }),
  });
}

// ─── JSA Acknowledgments ──────────────────────────────────────────────────────

export function useAcknowledgments(jsaId) {
  const { activeOrgId } = useOrg();
  return useQuery({
    queryKey: QK.acks(activeOrgId, jsaId),
    queryFn: () => fsvc.listAcknowledgments(activeOrgId, jsaId),
    enabled: !!jsaId,
  });
}

export function useCreateAcknowledgment() {
  const qc = useQueryClient();
  const { activeOrgId } = useOrg();
  return useMutation({
    mutationFn: (data) => fsvc.createAcknowledgment({ ...data, organizationId: activeOrgId }),
    onSuccess: (_r, { jsaId }) => qc.invalidateQueries({ queryKey: QK.acks(activeOrgId, jsaId) }),
  });
}

// ─── DLR ──────────────────────────────────────────────────────────────────────

// Accepts a work order id or a params object ({ workOrderId, customerId, projectId }).
export function useDlrs(params) {
  const { activeOrgId } = useOrg();
  return useQuery({
    queryKey: QK.dlrs(activeOrgId, params),
    queryFn: () => fsvc.listDlrs(activeOrgId, params),
  });
}

export function useDlr(id) {
  return useQuery({ queryKey: QK.dlr(id), queryFn: () => fsvc.getDlr(id), enabled: !!id });
}

export function useCreateDlr() {
  const qc = useQueryClient();
  const { activeOrgId } = useOrg();
  return useMutation({
    mutationFn: (data) => fsvc.createDlr({ ...data, organizationId: activeOrgId }),
    onSuccess: (_r, { workOrderId }) => {
      qc.invalidateQueries({ queryKey: QK.dlrs(activeOrgId, workOrderId) });
      qc.invalidateQueries({ queryKey: ["dlrs", activeOrgId] });
    },
  });
}

export function useUpdateDlr() {
  const qc = useQueryClient();
  const { activeOrgId } = useOrg();
  return useMutation({
    mutationFn: ({ id, data }) => fsvc.updateDlr(id, data),
    onSuccess: (_r, { id }) => {
      qc.invalidateQueries({ queryKey: QK.dlr(id) });
      qc.invalidateQueries({ queryKey: QK.dlrs(activeOrgId) });
    },
  });
}

export function useSubmitDlr() {
  const qc = useQueryClient();
  const { activeOrgId } = useOrg();
  return useMutation({
    mutationFn: ({ id, ...params }) => fsvc.submitDlrForReview(id, { ...params, organizationId: activeOrgId }),
    onSuccess: (_r, { id }) => {
      qc.invalidateQueries({ queryKey: QK.dlr(id) });
      qc.invalidateQueries({ queryKey: QK.dlrs(activeOrgId) });
    },
  });
}

export function useApproveDlr() {
  const qc = useQueryClient();
  const { activeOrgId } = useOrg();
  return useMutation({
    mutationFn: ({ id, ...params }) => fsvc.approveDlr(id, { ...params, organizationId: activeOrgId }),
    onSuccess: (_r, { id }) => {
      qc.invalidateQueries({ queryKey: QK.dlr(id) });
      qc.invalidateQueries({ queryKey: QK.dlrs(activeOrgId) });
    },
  });
}

export function useRequestDlrRevision() {
  const qc = useQueryClient();
  const { activeOrgId } = useOrg();
  return useMutation({
    mutationFn: ({ id, ...params }) => fsvc.requestDlrRevision(id, { ...params, organizationId: activeOrgId }),
    onSuccess: (_r, { id }) => {
      qc.invalidateQueries({ queryKey: QK.dlr(id) });
      qc.invalidateQueries({ queryKey: QK.dlrs(activeOrgId) });
    },
  });
}

export function useRejectDlr() {
  const qc = useQueryClient();
  const { activeOrgId } = useOrg();
  return useMutation({
    mutationFn: ({ id, ...params }) => fsvc.rejectDlr(id, { ...params, organizationId: activeOrgId }),
    onSuccess: (_r, { id }) => {
      qc.invalidateQueries({ queryKey: QK.dlr(id) });
      qc.invalidateQueries({ queryKey: QK.dlrs(activeOrgId) });
    },
  });
}

// ─── DLR Labor Entries ────────────────────────────────────────────────────────

export function useLaborEntries(dlrId) {
  const { activeOrgId } = useOrg();
  return useQuery({
    queryKey: QK.laborEntries(activeOrgId, dlrId),
    queryFn: () => fsvc.listLaborEntries(activeOrgId, dlrId),
    enabled: !!dlrId,
  });
}

export function useCreateLaborEntry() {
  const qc = useQueryClient();
  const { activeOrgId } = useOrg();
  return useMutation({
    mutationFn: (data) => fsvc.createLaborEntry({ ...data, organizationId: activeOrgId }),
    onSuccess: (_r, { dlrId }) => {
      qc.invalidateQueries({ queryKey: QK.laborEntries(activeOrgId, dlrId) });
      fsvc.recalcDlrTotals(dlrId, activeOrgId);
      qc.invalidateQueries({ queryKey: QK.dlr(dlrId) });
    },
  });
}

export function useUpdateLaborEntry() {
  const qc = useQueryClient();
  const { activeOrgId } = useOrg();
  return useMutation({
    mutationFn: ({ id, data, dlrId }) => fsvc.updateLaborEntry(id, data).then(() => dlrId),
    onSuccess: (_r, dlrId) => {
      qc.invalidateQueries({ queryKey: QK.laborEntries(activeOrgId, dlrId) });
      fsvc.recalcDlrTotals(dlrId, activeOrgId);
      qc.invalidateQueries({ queryKey: QK.dlr(dlrId) });
    },
  });
}

export function useDeleteLaborEntry() {
  const qc = useQueryClient();
  const { activeOrgId } = useOrg();
  return useMutation({
    mutationFn: ({ id, dlrId }) => fsvc.deleteLaborEntry(id).then(() => dlrId),
    onSuccess: (_r, dlrId) => {
      qc.invalidateQueries({ queryKey: QK.laborEntries(activeOrgId, dlrId) });
      fsvc.recalcDlrTotals(dlrId, activeOrgId);
      qc.invalidateQueries({ queryKey: QK.dlr(dlrId) });
    },
  });
}

// ─── DLR Material Entries ────────────────────────────────────────────────────

export function useMaterialEntries(dlrId) {
  const { activeOrgId } = useOrg();
  return useQuery({
    queryKey: QK.materialEntries(activeOrgId, dlrId),
    queryFn: () => fsvc.listMaterialEntries(activeOrgId, dlrId),
    enabled: !!dlrId,
  });
}

export function useCreateMaterialEntry() {
  const qc = useQueryClient();
  const { activeOrgId } = useOrg();
  return useMutation({
    mutationFn: (data) => fsvc.createMaterialEntry({ ...data, organizationId: activeOrgId }),
    onSuccess: (_r, { dlrId }) => qc.invalidateQueries({ queryKey: QK.materialEntries(activeOrgId, dlrId) }),
  });
}

export function useDeleteMaterialEntry() {
  const qc = useQueryClient();
  const { activeOrgId } = useOrg();
  return useMutation({
    mutationFn: ({ id, dlrId }) => fsvc.deleteMaterialEntry(id).then(() => dlrId),
    onSuccess: (_r, dlrId) => qc.invalidateQueries({ queryKey: QK.materialEntries(activeOrgId, dlrId) }),
  });
}

// ─── DLR Equipment Entries ───────────────────────────────────────────────────

export function useEquipmentEntries(dlrId) {
  const { activeOrgId } = useOrg();
  return useQuery({
    queryKey: QK.equipmentEntries(activeOrgId, dlrId),
    queryFn: () => fsvc.listEquipmentEntries(activeOrgId, dlrId),
    enabled: !!dlrId,
  });
}

export function useCreateEquipmentEntry() {
  const qc = useQueryClient();
  const { activeOrgId } = useOrg();
  return useMutation({
    mutationFn: (data) => fsvc.createEquipmentEntry({ ...data, organizationId: activeOrgId }),
    onSuccess: (_r, { dlrId }) => qc.invalidateQueries({ queryKey: QK.equipmentEntries(activeOrgId, dlrId) }),
  });
}

export function useDeleteEquipmentEntry() {
  const qc = useQueryClient();
  const { activeOrgId } = useOrg();
  return useMutation({
    mutationFn: ({ id, dlrId }) => fsvc.deleteEquipmentEntry(id).then(() => dlrId),
    onSuccess: (_r, dlrId) => qc.invalidateQueries({ queryKey: QK.equipmentEntries(activeOrgId, dlrId) }),
  });
}

// ─── DLR Delay Entries ────────────────────────────────────────────────────────

export function useDelayEntries(dlrId) {
  const { activeOrgId } = useOrg();
  return useQuery({
    queryKey: QK.delayEntries(activeOrgId, dlrId),
    queryFn: () => fsvc.listDelayEntries(activeOrgId, dlrId),
    enabled: !!dlrId,
  });
}

export function useCreateDelayEntry() {
  const qc = useQueryClient();
  const { activeOrgId } = useOrg();
  return useMutation({
    mutationFn: (data) => fsvc.createDelayEntry({ ...data, organizationId: activeOrgId }),
    onSuccess: (_r, { dlrId }) => qc.invalidateQueries({ queryKey: QK.delayEntries(activeOrgId, dlrId) }),
  });
}

export function useDeleteDelayEntry() {
  const qc = useQueryClient();
  const { activeOrgId } = useOrg();
  return useMutation({
    mutationFn: ({ id, dlrId }) => fsvc.deleteDelayEntry(id).then(() => dlrId),
    onSuccess: (_r, dlrId) => qc.invalidateQueries({ queryKey: QK.delayEntries(activeOrgId, dlrId) }),
  });
}

// ─── Signatures ───────────────────────────────────────────────────────────────

export function useSignatures(entityType, entityId) {
  const { activeOrgId } = useOrg();
  return useQuery({
    queryKey: QK.signatures(activeOrgId, entityType, entityId),
    queryFn: () => fsvc.listSignatures(activeOrgId, entityType, entityId),
    enabled: !!entityType && !!entityId,
  });
}

export function useCreateSignature() {
  const qc = useQueryClient();
  const { activeOrgId } = useOrg();
  return useMutation({
    mutationFn: (data) => fsvc.createSignature({ ...data, organizationId: activeOrgId }),
    onSuccess: (_r, { entityType, entityId }) =>
      qc.invalidateQueries({ queryKey: QK.signatures(activeOrgId, entityType, entityId) }),
  });
}

// ─── Field Attachments ────────────────────────────────────────────────────────

export function useAttachments(filters = {}) {
  const { activeOrgId } = useOrg();
  return useQuery({
    queryKey: QK.attachments(activeOrgId, filters),
    queryFn: () => fsvc.listAttachments(activeOrgId, filters),
  });
}

export function useCreateAttachment() {
  const qc = useQueryClient();
  const { activeOrgId } = useOrg();
  return useMutation({
    mutationFn: (data) => fsvc.createAttachment({ ...data, organizationId: activeOrgId }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["attachments", activeOrgId] }),
  });
}

export function useDeleteAttachment() {
  const qc = useQueryClient();
  const { activeOrgId } = useOrg();
  return useMutation({
    mutationFn: (id) => fsvc.deleteAttachment(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["attachments", activeOrgId] }),
  });
}

// ─── Generated Documents ──────────────────────────────────────────────────────

export function useGeneratedDocuments(entityType, entityId) {
  const { activeOrgId } = useOrg();
  return useQuery({
    queryKey: QK.genDocs(activeOrgId, entityType, entityId),
    queryFn: () => fsvc.listGeneratedDocuments(activeOrgId, entityType, entityId),
    enabled: !!entityType && !!entityId,
  });
}

export function useCreatePdfJob() {
  const qc = useQueryClient();
  const { activeOrgId } = useOrg();
  return useMutation({
    mutationFn: (data) => fsvc.createPdfJob({ ...data, organizationId: activeOrgId }),
    onSuccess: (_r, { entityType, entityId }) =>
      qc.invalidateQueries({ queryKey: QK.genDocs(activeOrgId, entityType, entityId) }),
  });
}

export function useUpdatePdfJob() {
  const qc = useQueryClient();
  const { activeOrgId } = useOrg();
  return useMutation({
    mutationFn: ({ id, ...params }) => fsvc.updatePdfJob(id, params),
    onSuccess: (_r, { entityType, entityId }) =>
      qc.invalidateQueries({ queryKey: QK.genDocs(activeOrgId, entityType, entityId) }),
  });
}

// ─── Document Delivery ────────────────────────────────────────────────────────

export function useDeliveries(generatedDocumentId) {
  const { activeOrgId } = useOrg();
  return useQuery({
    queryKey: QK.deliveries(activeOrgId, generatedDocumentId),
    queryFn: () => fsvc.listDeliveries(activeOrgId, generatedDocumentId),
    enabled: !!generatedDocumentId,
  });
}

export function useCreateDelivery() {
  const qc = useQueryClient();
  const { activeOrgId } = useOrg();
  return useMutation({
    mutationFn: (data) => fsvc.createDelivery({ ...data, organizationId: activeOrgId }),
    onSuccess: (_r, { generatedDocumentId }) =>
      qc.invalidateQueries({ queryKey: QK.deliveries(activeOrgId, generatedDocumentId) }),
  });
}

// ─── Safety Events ────────────────────────────────────────────────────────────

export function useSafetyEvents(workOrderId) {
  const { activeOrgId } = useOrg();
  return useQuery({
    queryKey: QK.safetyEvents(activeOrgId, workOrderId),
    queryFn: () => fsvc.listSafetyEvents(activeOrgId, workOrderId),
  });
}

export function useCreateSafetyEvent() {
  const qc = useQueryClient();
  const { activeOrgId } = useOrg();
  return useMutation({
    mutationFn: (data) => fsvc.createSafetyEvent({ ...data, organizationId: activeOrgId }),
    onSuccess: () => qc.invalidateQueries({ queryKey: QK.safetyEvents(activeOrgId) }),
  });
}

// ─── Libraries ────────────────────────────────────────────────────────────────

export function useHazardTypes() {
  const { activeOrgId } = useOrg();
  return useQuery({ queryKey: QK.hazardTypes(activeOrgId), queryFn: () => fsvc.listHazardTypes(activeOrgId) });
}

export function usePpeTypes() {
  const { activeOrgId } = useOrg();
  return useQuery({ queryKey: QK.ppeTypes(activeOrgId), queryFn: () => fsvc.listPpeTypes(activeOrgId) });
}

export function useJsaTemplates() {
  const { activeOrgId } = useOrg();
  return useQuery({ queryKey: QK.jsaTemplates(activeOrgId), queryFn: () => fsvc.listJsaTemplates(activeOrgId) });
}