// React Query hooks for financial operations (Volume 5).
// Pages consume these hooks — never call the SDK or service directly from a component.

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useOrg } from "@/lib/org/OrgContext";
import * as svc from "@/lib/services/financeService";

const QK = {
  finSettings: (orgId) => ["finSettings", orgId],
  paymentTerms: (orgId) => ["paymentTerms", orgId],
  costCodes: (orgId) => ["costCodes", orgId],
  taxCategories: (orgId) => ["taxCategories", orgId],
  rateBooks: (orgId) => ["rateBooks", orgId],
  rateBook: (id) => ["rateBook", id],
  laborClassifications: (orgId) => ["laborClassifications", orgId],
  laborRates: (orgId, rbId) => ["laborRates", orgId, rbId],
  materialPricing: (orgId, rbId) => ["materialPricing", orgId, rbId],
  equipmentRates: (orgId, rbId) => ["equipmentRates", orgId, rbId],
  travelRates: (orgId, rbId) => ["travelRates", orgId, rbId],
  expenses: (orgId, opts) => ["expenses", orgId, opts],
  expense: (id) => ["expense", id],
  estimates: (orgId, opts) => ["estimates", orgId, opts],
  estimate: (id) => ["estimate", id],
  estimateSections: (estId) => ["estimateSections", estId],
  estimateLines: (estId) => ["estimateLines", estId],
  estimateApprovals: (estId) => ["estimateApprovals", estId],
  estimateResponses: (estId) => ["estimateResponses", estId],
  changeOrders: (orgId, opts) => ["changeOrders", orgId, opts],
  changeOrder: (id) => ["changeOrder", id],
  changeOrderLines: (coId) => ["changeOrderLines", coId],
  costLedger: (orgId, opts) => ["costLedger", orgId, opts],
  projectBudgets: (orgId, projId) => ["projectBudgets", orgId, projId],
  billingProfiles: (orgId, opts) => ["billingProfiles", orgId, opts],
  billingCandidates: (orgId, opts) => ["billingCandidates", orgId, opts],
  billingCandidate: (id) => ["billingCandidate", id],
  billingBatches: (orgId) => ["billingBatches", orgId],
  invoices: (orgId, opts) => ["invoices", orgId, opts],
  invoice: (id) => ["invoice", id],
  invoiceLines: (invId) => ["invoiceLines", invId],
  invoiceApprovals: (invId) => ["invoiceApprovals", invId],
  payments: (orgId, opts) => ["payments", orgId, opts],
  payment: (id) => ["payment", id],
  paymentAllocations: (payId) => ["paymentAllocations", payId],
  creditMemos: (orgId, opts) => ["creditMemos", orgId, opts],
  creditMemo: (id) => ["creditMemo", id],
  creditMemoLines: (cmId) => ["creditMemoLines", cmId],
  milestones: (orgId, projId) => ["milestones", orgId, projId],
  scheduleOfValues: (orgId, projId) => ["sov", orgId, projId],
  accountingConnections: (orgId) => ["accConnections", orgId],
  accountingMappings: (orgId, connId) => ["accMappings", orgId, connId],
  accountingSyncJobs: (orgId, opts) => ["accSyncJobs", orgId, opts],
  finKpis: (orgId) => ["finKpis", orgId],
  customerFinSummary: (orgId, custId) => ["custFinSummary", orgId, custId],
  projectFinSummary: (orgId, projId) => ["projFinSummary", orgId, projId],
};

// ─── Financial Settings ──────────────────────────────────────────────────────

export function useFinancialSettings() {
  const { activeOrgId } = useOrg();
  return useQuery({ queryKey: QK.finSettings(activeOrgId), queryFn: () => svc.getFinancialSettings(activeOrgId) });
}
export function useSaveFinancialSettings() {
  const qc = useQueryClient();
  const { activeOrgId } = useOrg();
  return useMutation({ mutationFn: (data) => svc.saveFinancialSettings(activeOrgId, data), onSuccess: () => qc.invalidateQueries({ queryKey: QK.finSettings(activeOrgId) }) });
}

// ─── Payment Terms ───────────────────────────────────────────────────────────

export function usePaymentTerms() {
  const { activeOrgId } = useOrg();
  return useQuery({ queryKey: QK.paymentTerms(activeOrgId), queryFn: () => svc.listPaymentTerms(activeOrgId) });
}
export function useCreatePaymentTerm() {
  const qc = useQueryClient();
  const { activeOrgId } = useOrg();
  return useMutation({ mutationFn: svc.createPaymentTerm, onSuccess: () => qc.invalidateQueries({ queryKey: QK.paymentTerms(activeOrgId) }) });
}
export function useUpdatePaymentTerm() {
  const qc = useQueryClient();
  const { activeOrgId } = useOrg();
  return useMutation({ mutationFn: ({ id, data }) => svc.updatePaymentTerm(id, data), onSuccess: () => qc.invalidateQueries({ queryKey: QK.paymentTerms(activeOrgId) }) });
}
export function useDeletePaymentTerm() {
  const qc = useQueryClient();
  const { activeOrgId } = useOrg();
  return useMutation({ mutationFn: svc.deletePaymentTerm, onSuccess: () => qc.invalidateQueries({ queryKey: QK.paymentTerms(activeOrgId) }) });
}

// ─── Cost Codes ──────────────────────────────────────────────────────────────

export function useCostCodes() {
  const { activeOrgId } = useOrg();
  return useQuery({ queryKey: QK.costCodes(activeOrgId), queryFn: () => svc.listCostCodes(activeOrgId) });
}
export function useCreateCostCode() {
  const qc = useQueryClient();
  const { activeOrgId } = useOrg();
  return useMutation({ mutationFn: svc.createCostCode, onSuccess: () => qc.invalidateQueries({ queryKey: QK.costCodes(activeOrgId) }) });
}
export function useUpdateCostCode() {
  const qc = useQueryClient();
  const { activeOrgId } = useOrg();
  return useMutation({ mutationFn: ({ id, data }) => svc.updateCostCode(id, data), onSuccess: () => qc.invalidateQueries({ queryKey: QK.costCodes(activeOrgId) }) });
}

// ─── Tax Categories ───────────────────────────────────────────────────────────

export function useTaxCategories() {
  const { activeOrgId } = useOrg();
  return useQuery({ queryKey: QK.taxCategories(activeOrgId), queryFn: () => svc.listTaxCategories(activeOrgId) });
}
export function useCreateTaxCategory() {
  const qc = useQueryClient();
  const { activeOrgId } = useOrg();
  return useMutation({ mutationFn: svc.createTaxCategory, onSuccess: () => qc.invalidateQueries({ queryKey: QK.taxCategories(activeOrgId) }) });
}

// ─── Rate Books ──────────────────────────────────────────────────────────────

export function useRateBooks() {
  const { activeOrgId } = useOrg();
  return useQuery({ queryKey: QK.rateBooks(activeOrgId), queryFn: () => svc.listRateBooks(activeOrgId) });
}
export function useRateBook(id) {
  return useQuery({ queryKey: QK.rateBook(id), queryFn: () => svc.getRateBook(id), enabled: !!id });
}
export function useCreateRateBook() {
  const qc = useQueryClient();
  const { activeOrgId } = useOrg();
  return useMutation({ mutationFn: svc.createRateBook, onSuccess: () => qc.invalidateQueries({ queryKey: QK.rateBooks(activeOrgId) }) });
}
export function useUpdateRateBook() {
  const qc = useQueryClient();
  const { activeOrgId } = useOrg();
  return useMutation({ mutationFn: ({ id, data }) => svc.updateRateBook(id, data), onSuccess: () => qc.invalidateQueries({ queryKey: QK.rateBooks(activeOrgId) }) });
}

// ─── Labor Classifications ───────────────────────────────────────────────────

export function useLaborClassifications() {
  const { activeOrgId } = useOrg();
  return useQuery({ queryKey: QK.laborClassifications(activeOrgId), queryFn: () => svc.listLaborClassifications(activeOrgId) });
}
export function useCreateLaborClassification() {
  const qc = useQueryClient();
  const { activeOrgId } = useOrg();
  return useMutation({ mutationFn: svc.createLaborClassification, onSuccess: () => qc.invalidateQueries({ queryKey: QK.laborClassifications(activeOrgId) }) });
}

// ─── Labor Rates ─────────────────────────────────────────────────────────────

export function useLaborRates(rateBookId) {
  const { activeOrgId } = useOrg();
  return useQuery({ queryKey: QK.laborRates(activeOrgId, rateBookId), queryFn: () => svc.listLaborRates(activeOrgId, rateBookId), enabled: !!activeOrgId });
}
export function useCreateLaborRate() {
  const qc = useQueryClient();
  const { activeOrgId } = useOrg();
  return useMutation({ mutationFn: svc.createLaborRate, onSuccess: () => qc.invalidateQueries({ queryKey: QK.laborRates(activeOrgId) }) });
}
export function useUpdateLaborRate() {
  const qc = useQueryClient();
  const { activeOrgId } = useOrg();
  return useMutation({ mutationFn: ({ id, data }) => svc.updateLaborRate(id, data), onSuccess: () => qc.invalidateQueries({ queryKey: QK.laborRates(activeOrgId) }) });
}
export function useDeleteLaborRate() {
  const qc = useQueryClient();
  const { activeOrgId } = useOrg();
  return useMutation({ mutationFn: svc.deleteLaborRate, onSuccess: () => qc.invalidateQueries({ queryKey: QK.laborRates(activeOrgId) }) });
}

// ─── Material Pricing ────────────────────────────────────────────────────────

export function useMaterialPricingRules(rateBookId) {
  const { activeOrgId } = useOrg();
  return useQuery({ queryKey: QK.materialPricing(activeOrgId, rateBookId), queryFn: () => svc.listMaterialPricingRules(activeOrgId, rateBookId) });
}
export function useCreateMaterialPricingRule() {
  const qc = useQueryClient();
  const { activeOrgId } = useOrg();
  return useMutation({ mutationFn: svc.createMaterialPricingRule, onSuccess: () => qc.invalidateQueries({ queryKey: QK.materialPricing(activeOrgId) }) });
}

// ─── Equipment Rates ─────────────────────────────────────────────────────────

export function useEquipmentRates(rateBookId) {
  const { activeOrgId } = useOrg();
  return useQuery({ queryKey: QK.equipmentRates(activeOrgId, rateBookId), queryFn: () => svc.listEquipmentRates(activeOrgId, rateBookId) });
}
export function useCreateEquipmentRate() {
  const qc = useQueryClient();
  const { activeOrgId } = useOrg();
  return useMutation({ mutationFn: svc.createEquipmentRate, onSuccess: () => qc.invalidateQueries({ queryKey: QK.equipmentRates(activeOrgId) }) });
}

// ─── Travel Rates ────────────────────────────────────────────────────────────

export function useTravelRates(rateBookId) {
  const { activeOrgId } = useOrg();
  return useQuery({ queryKey: QK.travelRates(activeOrgId, rateBookId), queryFn: () => svc.listTravelRates(activeOrgId, rateBookId) });
}
export function useCreateTravelRate() {
  const qc = useQueryClient();
  const { activeOrgId } = useOrg();
  return useMutation({ mutationFn: svc.createTravelRate, onSuccess: () => qc.invalidateQueries({ queryKey: QK.travelRates(activeOrgId) }) });
}

// ─── Expenses ────────────────────────────────────────────────────────────────

export function useExpenses(opts = {}) {
  const { activeOrgId } = useOrg();
  return useQuery({ queryKey: QK.expenses(activeOrgId, opts), queryFn: () => svc.listExpenses(activeOrgId, opts) });
}
export function useExpense(id) {
  return useQuery({ queryKey: QK.expense(id), queryFn: () => svc.getExpense(id), enabled: !!id });
}
function invalidateExpenseData(qc, orgId) {
  qc.invalidateQueries({ queryKey: QK.expenses(orgId) });
  qc.invalidateQueries({ queryKey: QK.costLedger(orgId) });
  qc.invalidateQueries({ queryKey: QK.finKpis(orgId) });
}
export function useCreateExpense() {
  const qc = useQueryClient();
  const { activeOrgId } = useOrg();
  return useMutation({ mutationFn: svc.createExpense, onSuccess: () => invalidateExpenseData(qc, activeOrgId) });
}
export function useUpdateExpense() {
  const qc = useQueryClient();
  const { activeOrgId } = useOrg();
  return useMutation({ mutationFn: ({ id, data }) => svc.updateExpense(id, data), onSuccess: () => invalidateExpenseData(qc, activeOrgId) });
}
export function useApproveExpense() {
  const qc = useQueryClient();
  const { activeOrgId } = useOrg();
  return useMutation({ mutationFn: ({ id, data }) => svc.approveExpense(id, data), onSuccess: () => invalidateExpenseData(qc, activeOrgId) });
}
export function useRejectExpense() {
  const qc = useQueryClient();
  const { activeOrgId } = useOrg();
  return useMutation({ mutationFn: ({ id, data }) => svc.rejectExpense(id, data), onSuccess: () => invalidateExpenseData(qc, activeOrgId) });
}

// ─── Estimates ───────────────────────────────────────────────────────────────

export function useEstimates(opts = {}) {
  const { activeOrgId } = useOrg();
  return useQuery({ queryKey: QK.estimates(activeOrgId, opts), queryFn: () => svc.listEstimates(activeOrgId, opts) });
}
export function useEstimate(id) {
  return useQuery({ queryKey: QK.estimate(id), queryFn: () => svc.getEstimate(id), enabled: !!id });
}
export function useEstimateSections(estimateId) {
  return useQuery({ queryKey: QK.estimateSections(estimateId), queryFn: () => svc.getEstimateSections(estimateId), enabled: !!estimateId });
}
export function useEstimateLines(estimateId) {
  return useQuery({ queryKey: QK.estimateLines(estimateId), queryFn: () => svc.getEstimateLines(estimateId), enabled: !!estimateId });
}
export function useEstimateApprovals(estimateId) {
  return useQuery({ queryKey: QK.estimateApprovals(estimateId), queryFn: () => svc.getEstimateApprovals(estimateId), enabled: !!estimateId });
}
export function useEstimateResponses(estimateId) {
  return useQuery({ queryKey: QK.estimateResponses(estimateId), queryFn: () => svc.getEstimateResponses(estimateId), enabled: !!estimateId });
}
export function useCreateEstimate() {
  const qc = useQueryClient();
  const { activeOrgId } = useOrg();
  return useMutation({ mutationFn: svc.createEstimate, onSuccess: () => qc.invalidateQueries({ queryKey: QK.estimates(activeOrgId) }) });
}
export function useUpdateEstimate() {
  const qc = useQueryClient();
  const { activeOrgId } = useOrg();
  return useMutation({ mutationFn: ({ id, data }) => svc.updateEstimate(id, data), onSuccess: () => { qc.invalidateQueries({ queryKey: QK.estimates(activeOrgId) }); qc.invalidateQueries({ queryKey: ["estimate"] }); } });
}
export function useReviseEstimate() {
  const qc = useQueryClient();
  const { activeOrgId } = useOrg();
  return useMutation({ mutationFn: ({ id, data }) => svc.reviseEstimate(id, data), onSuccess: () => qc.invalidateQueries({ queryKey: QK.estimates(activeOrgId) }) });
}
export function useApproveEstimateForSending() {
  const qc = useQueryClient();
  const { activeOrgId } = useOrg();
  return useMutation({ mutationFn: ({ id, data }) => svc.approveEstimateForSending(id, data), onSuccess: () => qc.invalidateQueries({ queryKey: QK.estimates(activeOrgId) }) });
}
export function useSendEstimate() {
  const qc = useQueryClient();
  const { activeOrgId } = useOrg();
  return useMutation({ mutationFn: ({ id, data }) => svc.sendEstimate(id, data), onSuccess: () => qc.invalidateQueries({ queryKey: QK.estimates(activeOrgId) }) });
}
export function useAcceptEstimate() {
  const qc = useQueryClient();
  const { activeOrgId } = useOrg();
  return useMutation({ mutationFn: ({ id, data }) => svc.acceptEstimate(id, data), onSuccess: () => qc.invalidateQueries({ queryKey: QK.estimates(activeOrgId) }) });
}
export function useConvertEstimate() {
  const qc = useQueryClient();
  const { activeOrgId } = useOrg();
  return useMutation({ mutationFn: ({ id, data }) => svc.convertEstimate(id, data), onSuccess: () => qc.invalidateQueries({ queryKey: QK.estimates(activeOrgId) }) });
}
export function useCreateEstimateSection() {
  const qc = useQueryClient();
  return useMutation({ mutationFn: svc.createEstimateSection, onSuccess: (data) => qc.invalidateQueries({ queryKey: QK.estimateSections(data.estimateId) }) });
}
export function useUpdateEstimateSection() {
  const qc = useQueryClient();
  return useMutation({ mutationFn: ({ id, data }) => svc.updateEstimateSection(id, data), onSuccess: (data) => qc.invalidateQueries({ queryKey: QK.estimateSections(data.estimateId) }) });
}
export function useDeleteEstimateSection() {
  const qc = useQueryClient();
  return useMutation({ mutationFn: svc.deleteEstimateSection, onSuccess: () => qc.invalidateQueries({ queryKey: ["estimateSections"] }) });
}
export function useCreateEstimateLine() {
  const qc = useQueryClient();
  return useMutation({ mutationFn: svc.createEstimateLine, onSuccess: (data) => { qc.invalidateQueries({ queryKey: QK.estimateLines(data.estimateId) }); qc.invalidateQueries({ queryKey: ["estimate"] }); } });
}
export function useUpdateEstimateLine() {
  const qc = useQueryClient();
  return useMutation({ mutationFn: ({ id, data }) => svc.updateEstimateLine(id, data), onSuccess: (data) => { qc.invalidateQueries({ queryKey: QK.estimateLines(data.estimateId) }); qc.invalidateQueries({ queryKey: ["estimate"] }); } });
}
export function useDeleteEstimateLine() {
  const qc = useQueryClient();
  return useMutation({ mutationFn: svc.deleteEstimateLine, onSuccess: () => qc.invalidateQueries({ queryKey: ["estimateLines"] }) });
}

// ─── Change Orders ───────────────────────────────────────────────────────────

export function useChangeOrders(opts = {}) {
  const { activeOrgId } = useOrg();
  return useQuery({ queryKey: QK.changeOrders(activeOrgId, opts), queryFn: () => svc.listChangeOrders(activeOrgId, opts) });
}
export function useChangeOrder(id) {
  return useQuery({ queryKey: QK.changeOrder(id), queryFn: () => svc.getChangeOrder(id), enabled: !!id });
}
export function useChangeOrderLines(coId) {
  return useQuery({ queryKey: QK.changeOrderLines(coId), queryFn: () => svc.getChangeOrderLines(coId), enabled: !!coId });
}
export function useCreateChangeOrder() {
  const qc = useQueryClient();
  const { activeOrgId } = useOrg();
  return useMutation({ mutationFn: svc.createChangeOrder, onSuccess: () => qc.invalidateQueries({ queryKey: QK.changeOrders(activeOrgId) }) });
}
export function useUpdateChangeOrder() {
  const qc = useQueryClient();
  const { activeOrgId } = useOrg();
  return useMutation({ mutationFn: ({ id, data }) => svc.updateChangeOrder(id, data), onSuccess: () => qc.invalidateQueries({ queryKey: QK.changeOrders(activeOrgId) }) });
}
export function useApplyChangeOrder() {
  const qc = useQueryClient();
  const { activeOrgId } = useOrg();
  return useMutation({ mutationFn: ({ id, data }) => svc.applyChangeOrder(id, data), onSuccess: () => qc.invalidateQueries({ queryKey: QK.changeOrders(activeOrgId) }) });
}

// ─── Cost Ledger ─────────────────────────────────────────────────────────────

export function useCostLedger(opts = {}) {
  const { activeOrgId } = useOrg();
  return useQuery({ queryKey: QK.costLedger(activeOrgId, opts), queryFn: () => svc.listCostLedgerEntries(activeOrgId, opts) });
}
export function usePostCostEntry() {
  const qc = useQueryClient();
  const { activeOrgId } = useOrg();
  return useMutation({ mutationFn: svc.postCostEntry, onSuccess: () => qc.invalidateQueries({ queryKey: QK.costLedger(activeOrgId) }) });
}

// ─── Project Budgets ─────────────────────────────────────────────────────────

export function useProjectBudgets(projectId) {
  const { activeOrgId } = useOrg();
  return useQuery({ queryKey: QK.projectBudgets(activeOrgId, projectId), queryFn: () => svc.listProjectBudgets(activeOrgId, projectId), enabled: !!activeOrgId });
}

// ─── Billing Profiles ────────────────────────────────────────────────────────

export function useBillingProfiles(opts = {}) {
  const { activeOrgId } = useOrg();
  return useQuery({ queryKey: QK.billingProfiles(activeOrgId, opts), queryFn: () => svc.listBillingProfiles(activeOrgId, opts) });
}

// ─── Billing Candidates ──────────────────────────────────────────────────────

export function useBillingCandidates(opts = {}) {
  const { activeOrgId } = useOrg();
  return useQuery({ queryKey: QK.billingCandidates(activeOrgId, opts), queryFn: () => svc.listBillingCandidates(activeOrgId, opts) });
}
export function useBillingCandidate(id) {
  return useQuery({ queryKey: QK.billingCandidate(id), queryFn: () => svc.getBillingCandidate(id), enabled: !!id });
}
export function useUpdateBillingCandidate() {
  const qc = useQueryClient();
  const { activeOrgId } = useOrg();
  return useMutation({ mutationFn: ({ id, data }) => svc.updateBillingCandidate(id, data), onSuccess: () => qc.invalidateQueries({ queryKey: QK.billingCandidates(activeOrgId) }) });
}
export function useApproveBillingCandidate() {
  const qc = useQueryClient();
  const { activeOrgId } = useOrg();
  return useMutation({ mutationFn: ({ id, data }) => svc.approveBillingCandidate(id, data), onSuccess: () => qc.invalidateQueries({ queryKey: QK.billingCandidates(activeOrgId) }) });
}
export function useHoldBillingCandidate() {
  const qc = useQueryClient();
  const { activeOrgId } = useOrg();
  return useMutation({ mutationFn: ({ id, data }) => svc.holdBillingCandidate(id, data), onSuccess: () => qc.invalidateQueries({ queryKey: QK.billingCandidates(activeOrgId) }) });
}

// ─── Invoices ────────────────────────────────────────────────────────────────

export function useInvoices(opts = {}) {
  const { activeOrgId } = useOrg();
  return useQuery({ queryKey: QK.invoices(activeOrgId, opts), queryFn: () => svc.listInvoices(activeOrgId, opts) });
}
export function useInvoice(id) {
  return useQuery({ queryKey: QK.invoice(id), queryFn: () => svc.getInvoice(id), enabled: !!id });
}
export function useInvoiceLines(invoiceId) {
  return useQuery({ queryKey: QK.invoiceLines(invoiceId), queryFn: () => svc.getInvoiceLines(invoiceId), enabled: !!invoiceId });
}
export function useInvoiceApprovals(invoiceId) {
  return useQuery({ queryKey: QK.invoiceApprovals(invoiceId), queryFn: () => svc.getInvoiceApprovals(invoiceId), enabled: !!invoiceId });
}
export function useCreateInvoice() {
  const qc = useQueryClient();
  const { activeOrgId } = useOrg();
  return useMutation({ mutationFn: svc.createInvoice, onSuccess: () => qc.invalidateQueries({ queryKey: QK.invoices(activeOrgId) }) });
}
export function useUpdateInvoice() {
  const qc = useQueryClient();
  const { activeOrgId } = useOrg();
  return useMutation({ mutationFn: ({ id, data }) => svc.updateInvoice(id, data), onSuccess: () => { qc.invalidateQueries({ queryKey: QK.invoices(activeOrgId) }); qc.invalidateQueries({ queryKey: ["invoice"] }); } });
}
export function useApproveInvoice() {
  const qc = useQueryClient();
  const { activeOrgId } = useOrg();
  return useMutation({ mutationFn: ({ id, data }) => svc.approveInvoice(id, data), onSuccess: () => qc.invalidateQueries({ queryKey: QK.invoices(activeOrgId) }) });
}
export function useSendInvoice() {
  const qc = useQueryClient();
  const { activeOrgId } = useOrg();
  return useMutation({ mutationFn: ({ id, data }) => svc.sendInvoice(id, data), onSuccess: () => qc.invalidateQueries({ queryKey: QK.invoices(activeOrgId) }) });
}
export function useVoidInvoice() {
  const qc = useQueryClient();
  const { activeOrgId } = useOrg();
  return useMutation({ mutationFn: ({ id, data }) => svc.voidInvoice(id, data), onSuccess: () => qc.invalidateQueries({ queryKey: QK.invoices(activeOrgId) }) });
}
export function useCreateInvoiceLine() {
  const qc = useQueryClient();
  return useMutation({ mutationFn: svc.createInvoiceLine, onSuccess: (data) => { qc.invalidateQueries({ queryKey: QK.invoiceLines(data.invoiceId) }); qc.invalidateQueries({ queryKey: ["invoice"] }); } });
}
export function useUpdateInvoiceLine() {
  const qc = useQueryClient();
  return useMutation({ mutationFn: ({ id, data }) => svc.updateInvoiceLine(id, data), onSuccess: (data) => { qc.invalidateQueries({ queryKey: QK.invoiceLines(data.invoiceId) }); qc.invalidateQueries({ queryKey: ["invoice"] }); } });
}
export function useDeleteInvoiceLine() {
  const qc = useQueryClient();
  return useMutation({ mutationFn: svc.deleteInvoiceLine, onSuccess: () => qc.invalidateQueries({ queryKey: ["invoiceLines", "invoice"] }) });
}

// ─── Payments ────────────────────────────────────────────────────────────────

export function usePayments(opts = {}) {
  const { activeOrgId } = useOrg();
  return useQuery({ queryKey: QK.payments(activeOrgId, opts), queryFn: () => svc.listPayments(activeOrgId, opts) });
}
export function usePayment(id) {
  return useQuery({ queryKey: QK.payment(id), queryFn: () => svc.getPayment(id), enabled: !!id });
}
export function usePaymentAllocations(paymentId) {
  return useQuery({ queryKey: QK.paymentAllocations(paymentId), queryFn: () => svc.getPaymentAllocations(paymentId), enabled: !!paymentId });
}
export function useCreatePayment() {
  const qc = useQueryClient();
  const { activeOrgId } = useOrg();
  return useMutation({ mutationFn: svc.createPayment, onSuccess: () => { qc.invalidateQueries({ queryKey: QK.payments(activeOrgId) }); qc.invalidateQueries({ queryKey: QK.invoices(activeOrgId) }); } });
}
export function useAllocatePayment() {
  const qc = useQueryClient();
  const { activeOrgId } = useOrg();
  return useMutation({ mutationFn: ({ paymentId, data }) => svc.allocatePayment(paymentId, data), onSuccess: () => { qc.invalidateQueries({ queryKey: QK.payments(activeOrgId) }); qc.invalidateQueries({ queryKey: QK.invoices(activeOrgId) }); qc.invalidateQueries({ queryKey: ["paymentAllocations"] }); } });
}
export function useReverseAllocation() {
  const qc = useQueryClient();
  const { activeOrgId } = useOrg();
  return useMutation({ mutationFn: ({ allocationId, data }) => svc.reverseAllocation(allocationId, data), onSuccess: () => { qc.invalidateQueries({ queryKey: QK.payments(activeOrgId) }); qc.invalidateQueries({ queryKey: QK.invoices(activeOrgId) }); } });
}

// ─── Credit Memos ────────────────────────────────────────────────────────────

export function useCreditMemos(opts = {}) {
  const { activeOrgId } = useOrg();
  return useQuery({ queryKey: QK.creditMemos(activeOrgId, opts), queryFn: () => svc.listCreditMemos(activeOrgId, opts) });
}
export function useCreditMemo(id) {
  return useQuery({ queryKey: QK.creditMemo(id), queryFn: () => svc.getCreditMemo(id), enabled: !!id });
}
export function useCreditMemoLines(creditMemoId) {
  return useQuery({ queryKey: QK.creditMemoLines(creditMemoId), queryFn: () => svc.getCreditMemoLines(creditMemoId), enabled: !!creditMemoId });
}
export function useCreateCreditMemo() {
  const qc = useQueryClient();
  const { activeOrgId } = useOrg();
  return useMutation({ mutationFn: svc.createCreditMemo, onSuccess: () => qc.invalidateQueries({ queryKey: QK.creditMemos(activeOrgId) }) });
}
export function useApproveCreditMemo() {
  const qc = useQueryClient();
  const { activeOrgId } = useOrg();
  return useMutation({ mutationFn: ({ id, data }) => svc.approveCreditMemo(id, data), onSuccess: () => qc.invalidateQueries({ queryKey: QK.creditMemos(activeOrgId) }) });
}
export function useIssueCreditMemo() {
  const qc = useQueryClient();
  const { activeOrgId } = useOrg();
  return useMutation({ mutationFn: (id) => svc.issueCreditMemo(id), onSuccess: () => qc.invalidateQueries({ queryKey: QK.creditMemos(activeOrgId) }) });
}
export function useApplyCreditMemo() {
  const qc = useQueryClient();
  const { activeOrgId } = useOrg();
  return useMutation({ mutationFn: ({ creditMemoId, data }) => svc.applyCreditMemo(creditMemoId, data), onSuccess: () => { qc.invalidateQueries({ queryKey: QK.creditMemos(activeOrgId) }); qc.invalidateQueries({ queryKey: QK.invoices(activeOrgId) }); } });
}

// ─── Milestones ───────────────────────────────────────────────────────────────

export function useMilestones(projectId) {
  const { activeOrgId } = useOrg();
  return useQuery({ queryKey: QK.milestones(activeOrgId, projectId), queryFn: () => svc.listMilestones(activeOrgId, projectId), enabled: !!activeOrgId });
}
export function useCreateMilestone() {
  const qc = useQueryClient();
  const { activeOrgId } = useOrg();
  return useMutation({ mutationFn: svc.createMilestone, onSuccess: () => qc.invalidateQueries({ queryKey: ["milestones"] }) });
}
export function useUpdateMilestone() {
  const qc = useQueryClient();
  return useMutation({ mutationFn: ({ id, data }) => svc.updateMilestone(id, data), onSuccess: () => qc.invalidateQueries({ queryKey: ["milestones"] }) });
}

// ─── Accounting ──────────────────────────────────────────────────────────────

export function useAccountingConnections() {
  const { activeOrgId } = useOrg();
  return useQuery({ queryKey: QK.accountingConnections(activeOrgId), queryFn: () => svc.listAccountingConnections(activeOrgId) });
}
export function useCreateAccountingConnection() {
  const qc = useQueryClient();
  const { activeOrgId } = useOrg();
  return useMutation({ mutationFn: svc.createAccountingConnection, onSuccess: () => qc.invalidateQueries({ queryKey: QK.accountingConnections(activeOrgId) }) });
}
export function useUpdateAccountingConnection() {
  const qc = useQueryClient();
  const { activeOrgId } = useOrg();
  return useMutation({ mutationFn: ({ id, data }) => svc.updateAccountingConnection(id, data), onSuccess: () => qc.invalidateQueries({ queryKey: QK.accountingConnections(activeOrgId) }) });
}
export function useAccountingMappings(connectionId) {
  const { activeOrgId } = useOrg();
  return useQuery({ queryKey: QK.accountingMappings(activeOrgId, connectionId), queryFn: () => svc.listAccountingMappings(activeOrgId, connectionId) });
}
export function useAccountingSyncJobs(opts = {}) {
  const { activeOrgId } = useOrg();
  return useQuery({ queryKey: QK.accountingSyncJobs(activeOrgId, opts), queryFn: () => svc.listAccountingSyncJobs(activeOrgId, opts) });
}

// ─── Dashboard KPIs ──────────────────────────────────────────────────────────

export function useFinancialKpis() {
  const { activeOrgId } = useOrg();
  return useQuery({ queryKey: QK.finKpis(activeOrgId), queryFn: () => svc.getFinancialKpis(activeOrgId) });
}
export function useCustomerFinancialSummary(customerId) {
  const { activeOrgId } = useOrg();
  return useQuery({ queryKey: QK.customerFinSummary(activeOrgId, customerId), queryFn: () => svc.getCustomerFinancialSummary(activeOrgId, customerId), enabled: !!customerId });
}
export function useProjectFinancialSummary(projectId) {
  const { activeOrgId } = useOrg();
  return useQuery({ queryKey: QK.projectFinSummary(activeOrgId, projectId), queryFn: () => svc.getProjectFinancialSummary(activeOrgId, projectId), enabled: !!projectId });
}