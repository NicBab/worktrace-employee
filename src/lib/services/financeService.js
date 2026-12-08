// Financial operations service layer — real persistence via Base44 entities.
// All queries and mutations are scoped to the active organization (organizationId).
// Monetary calculations use the centralized money utilities to avoid floating-point errors.

import { base44 } from "@/api/base44Client";
import {
  toCents, toDollars, calculateExtended, calculateMarginPercent,
  recalculateInvoiceTotals, recalculateEstimateTotals, calculateBalanceDue,
} from "@/lib/finance/money";
import { reserveDocumentNumber } from "@/lib/numbering/numberingService";

const { entities: E } = base44;

// ─── Shared helpers ───────────────────────────────────────────────────────────

async function logAudit({ organizationId, action, module, entityType, entityId, metadata, userName }) {
  try {
    return await E.AuditEvent.create({
      organizationId, userId: null, userName: userName || "System",
      action, module, entityType, entityId, metadata,
      ipAddress: null, device: null,
    });
  } catch { /* audit failures should never break the main operation */ }
}

function genNumber(prefix, padding = 6) {
  const year = new Date().getFullYear();
  const random = Math.floor(Math.random() * Math.pow(10, padding)).toString().padStart(padding, "0");
  return `${prefix}-${year}-${random}`;
}

export function genEstimateNumber(settings) {
  return genNumber(settings?.estimateNumberPrefix || "EST", settings?.estimateNumberPadding || 6);
}
export function genChangeOrderNumber(settings) {
  return genNumber(settings?.changeOrderNumberPrefix || "CO", 6);
}
export function genInvoiceNumber(settings) {
  return genNumber(settings?.invoiceNumberPrefix || "INV", settings?.invoiceNumberPadding || 6);
}
export function genCreditMemoNumber(settings) {
  return genNumber(settings?.creditMemoNumberPrefix || "CM", 6);
}
export function genPaymentNumber(settings) {
  return genNumber(settings?.paymentNumberPrefix || "PMT", 6);
}
export function genBillingBatchNumber(settings) {
  return genNumber(settings?.billingBatchNumberPrefix || "BAT", 6);
}

// ─── Financial Settings ──────────────────────────────────────────────────────

export async function getFinancialSettings(orgId) {
  const results = await E.FinancialSettings.filter({ organizationId: orgId }, "-updated_date", 1);
  return results[0] || null;
}

export async function saveFinancialSettings(orgId, data) {
  const existing = await getFinancialSettings(orgId);
  if (existing) {
    const updated = await E.FinancialSettings.update(existing.id, { ...data, organizationId: orgId });
    await logAudit({ organizationId: orgId, action: "financial_settings_updated", module: "financialSettings", entityType: "FinancialSettings", entityId: updated.id, userName: data.updatedByName });
    return updated;
  }
  const created = await E.FinancialSettings.create({ ...data, organizationId: orgId });
  await logAudit({ organizationId: orgId, action: "financial_settings_created", module: "financialSettings", entityType: "FinancialSettings", entityId: created.id, userName: data.createdByName });
  return created;
}

// ─── Payment Terms ───────────────────────────────────────────────────────────

export async function listPaymentTerms(orgId) {
  return E.PaymentTerm.filter({ organizationId: orgId }, "name", 100);
}
export async function createPaymentTerm(data) {
  const created = await E.PaymentTerm.create(data);
  await logAudit({ organizationId: data.organizationId, action: "payment_term_created", module: "financialSettings", entityType: "PaymentTerm", entityId: created.id });
  return created;
}
export async function updatePaymentTerm(id, data) {
  return E.PaymentTerm.update(id, data);
}
export async function deletePaymentTerm(id) {
  return E.PaymentTerm.delete(id);
}

// ─── Cost Codes ───────────────────────────────────────────────────────────────

export async function listCostCodes(orgId) {
  return E.CostCode.filter({ organizationId: orgId }, "code", 500);
}
export async function createCostCode(data) {
  return E.CostCode.create(data);
}
export async function updateCostCode(id, data) {
  return E.CostCode.update(id, data);
}
export async function deleteCostCode(id) {
  return E.CostCode.delete(id);
}

// ─── Tax Categories ──────────────────────────────────────────────────────────

export async function listTaxCategories(orgId) {
  return E.TaxCategory.filter({ organizationId: orgId }, "name", 100);
}
export async function createTaxCategory(data) {
  return E.TaxCategory.create(data);
}
export async function updateTaxCategory(id, data) {
  return E.TaxCategory.update(id, data);
}

// ─── Rate Books ──────────────────────────────────────────────────────────────

export async function listRateBooks(orgId) {
  return E.RateBook.filter({ organizationId: orgId }, "-updated_date", 200);
}
export async function getRateBook(id) {
  return E.RateBook.get(id);
}
export async function createRateBook(data) {
  const created = await E.RateBook.create(data);
  await logAudit({ organizationId: data.organizationId, action: "rate_book_created", module: "financialSettings", entityType: "RateBook", entityId: created.id, metadata: { name: data.name, version: data.version } });
  return created;
}
export async function updateRateBook(id, data) {
  const updated = await E.RateBook.update(id, data);
  await logAudit({ organizationId: data.organizationId, action: "rate_book_updated", module: "financialSettings", entityType: "RateBook", entityId: id });
  return updated;
}

// ─── Labor Classifications ──────────────────────────────────────────────────

export async function listLaborClassifications(orgId) {
  return E.LaborClassification.filter({ organizationId: orgId }, "sortOrder", 100);
}
export async function createLaborClassification(data) {
  return E.LaborClassification.create(data);
}
export async function updateLaborClassification(id, data) {
  return E.LaborClassification.update(id, data);
}

// ─── Labor Rates ──────────────────────────────────────────────────────────────

export async function listLaborRates(orgId, rateBookId) {
  const q = { organizationId: orgId };
  if (rateBookId) q.rateBookId = rateBookId;
  return E.LaborRate.filter(q, "-updated_date", 500);
}
export async function createLaborRate(data) {
  const created = await E.LaborRate.create(data);
  await logAudit({ organizationId: data.organizationId, action: "labor_rate_created", module: "financialSettings", entityType: "LaborRate", entityId: created.id, metadata: { classification: data.laborClassificationName } });
  return created;
}
export async function updateLaborRate(id, data) {
  return E.LaborRate.update(id, data);
}
export async function deleteLaborRate(id) {
  return E.LaborRate.delete(id);
}

// ─── Material Pricing Rules ──────────────────────────────────────────────────

export async function listMaterialPricingRules(orgId, rateBookId) {
  const q = { organizationId: orgId };
  if (rateBookId) q.rateBookId = rateBookId;
  return E.MaterialPricingRule.filter(q, "-updated_date", 500);
}
export async function createMaterialPricingRule(data) {
  return E.MaterialPricingRule.create(data);
}
export async function updateMaterialPricingRule(id, data) {
  return E.MaterialPricingRule.update(id, data);
}

// ─── Equipment Rates ─────────────────────────────────────────────────────────

export async function listEquipmentRates(orgId, rateBookId) {
  const q = { organizationId: orgId };
  if (rateBookId) q.rateBookId = rateBookId;
  return E.EquipmentRate.filter(q, "-updated_date", 500);
}
export async function createEquipmentRate(data) {
  return E.EquipmentRate.create(data);
}
export async function updateEquipmentRate(id, data) {
  return E.EquipmentRate.update(id, data);
}

// ─── Travel Rates ────────────────────────────────────────────────────────────

export async function listTravelRates(orgId, rateBookId) {
  const q = { organizationId: orgId };
  if (rateBookId) q.rateBookId = rateBookId;
  return E.TravelRate.filter(q, "rateType", 500);
}
export async function createTravelRate(data) {
  return E.TravelRate.create(data);
}
export async function updateTravelRate(id, data) {
  return E.TravelRate.update(id, data);
}

// ─── Expenses ────────────────────────────────────────────────────────────────

export async function listExpenses(orgId, opts = {}) {
  const q = { organizationId: orgId };
  if (opts.category) q.category = opts.category;
  if (opts.approvalStatus) q.approvalStatus = opts.approvalStatus;
  if (opts.workOrderId) q.workOrderId = opts.workOrderId;
  if (opts.projectId) q.projectId = opts.projectId;
  if (opts.customerId) q.customerId = opts.customerId;
  if (opts.membershipId) q.membershipId = opts.membershipId;
  return E.Expense.filter(q, "-expenseDate", 200);
}
export async function getExpense(id) {
  return E.Expense.get(id);
}

// Keeps ONE cost-ledger entry in sync with an expense so job costing and the job's
// financial summary reflect it with no manual entry and no duplicate records.
// Keyed on sourceType + sourceId, so repeated approvals or edits update in place.
async function syncExpenseCostEntry(expense, status) {
  if (!expense || (!expense.workOrderId && !expense.projectId)) return null;
  const amount = Number(expense.amount || 0);
  const payload = {
    organizationId: expense.organizationId,
    customerId: expense.customerId || null,
    customerName: expense.customerName || null,
    projectId: expense.projectId || null,
    projectName: expense.projectName || null,
    workOrderId: expense.workOrderId || null,
    workOrderNumber: expense.workOrderNumber || null,
    sourceType: "expense",
    sourceId: expense.id,
    sourceDescription: expense.description?.trim() || `${expense.category || "other"} expense`,
    quantity: 1,
    unit: "ea",
    unitCost: amount,
    extendedCost: amount,
    currency: expense.currency || "USD",
    costDate: expense.expenseDate || null,
    postingDate: new Date().toISOString(),
    status,
    membershipId: expense.membershipId || null,
    memberName: expense.memberName || null,
    notes: expense.expenseNumber || null,
  };
  const existing = await E.CostLedgerEntry.filter(
    { organizationId: expense.organizationId, sourceType: "expense", sourceId: expense.id },
    "-created_date",
    1
  );
  if (existing[0]) return E.CostLedgerEntry.update(existing[0].id, payload);
  return E.CostLedgerEntry.create(payload);
}

export async function createExpense(data) {
  if (!data.expenseNumber) {
    data.expenseNumber = await reserveDocumentNumber({
      organizationId: data.organizationId,
      documentType: "expense",
      memberId: data.membershipId,
    });
  }
  if (!data.approvalStatus) data.approvalStatus = "submitted";
  const created = await E.Expense.create(data);
  // Submitted expenses land on the job as pending cost until an approver acts.
  await syncExpenseCostEntry(created, "pending");
  await logAudit({ organizationId: data.organizationId, action: "expense_created", module: "billing", entityType: "Expense", entityId: created.id, metadata: { amount: data.amount, category: data.category, workOrderNumber: data.workOrderNumber } });
  return created;
}
export async function updateExpense(id, data) {
  return E.Expense.update(id, data);
}
export async function approveExpense(id, data) {
  const updated = await E.Expense.update(id, {
    approvalStatus: "approved",
    approvedByMembershipId: data.approvedByMembershipId,
    approvedByName: data.approvedByName,
    approvedAt: new Date().toISOString(),
  });
  await syncExpenseCostEntry(updated, "posted");
  await logAudit({ organizationId: data.organizationId, action: "expense_approved", module: "billing", entityType: "Expense", entityId: id });
  return updated;
}
export async function rejectExpense(id, data) {
  const updated = await E.Expense.update(id, {
    approvalStatus: "rejected",
    rejectionReason: data.rejectionReason || null,
    approvedByMembershipId: data.approvedByMembershipId,
    approvedByName: data.approvedByName,
    approvedAt: new Date().toISOString(),
  });
  // Rejected cost must drop out of both pending and approved job totals.
  await syncExpenseCostEntry(updated, "reversed");
  await logAudit({ organizationId: data.organizationId, action: "expense_rejected", module: "billing", entityType: "Expense", entityId: id, metadata: { reason: data.rejectionReason } });
  return updated;
}
export async function postExpenseToBilling(id, data) {
  const updated = await E.Expense.update(id, { billingStatus: "in_review", approvalStatus: "posted_to_billing" });
  return updated;
}

// ─── Estimates ───────────────────────────────────────────────────────────────

export async function listEstimates(orgId, opts = {}) {
  const q = { organizationId: orgId };
  if (opts.status) q.status = opts.status;
  if (opts.customerId) q.customerId = opts.customerId;
  return E.Estimate.filter(q, "-updated_date", 200);
}
export async function getEstimate(id) {
  return E.Estimate.get(id);
}
export async function getEstimateSections(estimateId) {
  return E.EstimateSection.filter({ estimateId }, "sortOrder", 100);
}
export async function getEstimateLines(estimateId) {
  return E.EstimateLine.filter({ estimateId }, "sortOrder", 500);
}
export async function getEstimateApprovals(estimateId) {
  return E.EstimateApproval.filter({ estimateId }, "-created_date", 50);
}
export async function getEstimateResponses(estimateId) {
  return E.EstimateCustomerResponse.filter({ estimateId }, "-created_date", 50);
}

export async function createEstimate(data) {
  const settings = await getFinancialSettings(data.organizationId);
  if (!data.estimateNumber) {
    data.estimateNumber = await reserveDocumentNumber({
      organizationId: data.organizationId,
      documentType: "estimate",
    });
  }
  if (!data.currency) data.currency = settings?.defaultCurrency || "USD";
  if (!data.billingMethod) data.billingMethod = settings?.defaultBillingMethod || "time_and_material";
  if (!data.expirationDate && data.issueDate) {
    const expDays = settings?.defaultEstimateExpirationDays || 30;
    const d = new Date(data.issueDate);
    d.setDate(d.getDate() + expDays);
    data.expirationDate = d.toISOString().split("T")[0];
  }
  const created = await E.Estimate.create(data);
  await logAudit({ organizationId: data.organizationId, action: "estimate_created", module: "estimates", entityType: "Estimate", entityId: created.id, metadata: { number: data.estimateNumber, total: data.total } });
  return created;
}

export async function updateEstimate(id, data) {
  // Recalculate totals from lines if lines are provided
  if (data.lines) {
    const totals = recalculateEstimateTotals(data.lines, data.discountAmount || 0, data.taxAmount || 0);
    data = { ...data, ...totals };
    delete data.lines;
  }
  return E.Estimate.update(id, data);
}

export async function reviseEstimate(id, data) {
  const original = await E.Estimate.get(id);
  if (original.isImmutable) throw new Error("Cannot revise an accepted estimate — create a new version");
  const newVersion = (original.version || 1) + 1;
  const revised = await E.Estimate.create({
    ...original,
    id: undefined,
    created_date: undefined,
    updated_date: undefined,
    version: newVersion,
    status: "draft",
    isImmutable: false,
    supersedesEstimateId: id,
    ...data,
  });
  await E.Estimate.update(id, { status: "superseded", supersededById: revised.id });
  await logAudit({ organizationId: data.organizationId || original.organizationId, action: "estimate_revised", module: "estimates", entityType: "Estimate", entityId: revised.id, metadata: { fromVersion: original.version, toVersion: newVersion } });
  return revised;
}

export async function approveEstimateForSending(id, data) {
  const updated = await E.Estimate.update(id, {
    status: "approved_for_sending",
    approvedByMembershipId: data.approvedByMembershipId,
    approvedByName: data.approvedByName,
    approvedAt: new Date().toISOString(),
  });
  await E.EstimateApproval.create({
    organizationId: data.organizationId, estimateId: id, estimateNumber: data.estimateNumber,
    reviewerMembershipId: data.approvedByMembershipId, reviewerName: data.approvedByName,
    action: "approve", comments: data.comments,
  });
  await logAudit({ organizationId: data.organizationId, action: "estimate_approved_for_sending", module: "estimates", entityType: "Estimate", entityId: id });
  return updated;
}

export async function sendEstimate(id, data) {
  const updated = await E.Estimate.update(id, { status: "sent", sentAt: new Date().toISOString() });
  await logAudit({ organizationId: data.organizationId, action: "estimate_sent", module: "estimates", entityType: "Estimate", entityId: id });
  return updated;
}

export async function acceptEstimate(id, data) {
  const estimate = await E.Estimate.get(id);
  // Make the accepted version immutable
  const updated = await E.Estimate.update(id, {
    status: "accepted",
    acceptedAt: new Date().toISOString(),
    isImmutable: true,
    acceptedOptionsJson: data.selectedOptionsJson || null,
  });
  await E.EstimateCustomerResponse.create({
    organizationId: data.organizationId, estimateId: id, estimateNumber: data.estimateNumber,
    estimateVersion: estimate.version, action: data.action || "accept",
    externalSignerName: data.signerName, externalSignerTitle: data.signerTitle,
    externalSignerCompany: data.signerCompany, externalSignerEmail: data.signerEmail,
    signatureDataUrl: data.signatureDataUrl, comments: data.comments,
    selectedOptionsJson: data.selectedOptionsJson, termsVersion: data.termsVersion,
    ipAddress: data.ipAddress, respondedAt: new Date().toISOString(),
  });
  await logAudit({ organizationId: data.organizationId, action: "estimate_accepted", module: "estimates", entityType: "Estimate", entityId: id });
  return updated;
}

export async function convertEstimate(id, data) {
  const estimate = await E.Estimate.get(id);
  const updated = await E.Estimate.update(id, {
    status: "converted",
    convertedAt: new Date().toISOString(),
    convertedToProjectId: data.projectId,
    convertedToWorkOrderId: data.workOrderId,
  });
  await logAudit({ organizationId: data.organizationId, action: "estimate_converted", module: "estimates", entityType: "Estimate", entityId: id, metadata: { projectId: data.projectId, workOrderId: data.workOrderId } });
  return updated;
}

// ─── Estimate Sections & Lines ───────────────────────────────────────────────

export async function createEstimateSection(data) {
  return E.EstimateSection.create(data);
}
export async function updateEstimateSection(id, data) {
  return E.EstimateSection.update(id, data);
}
export async function deleteEstimateSection(id) {
  return E.EstimateSection.delete(id);
}
export async function createEstimateLine(data) {
  // Calculate extended values
  data.extendedCost = data.extendedCost || (Number(data.quantity || 0) * Number(data.unitCost || 0));
  data.extendedPrice = data.extendedPrice || calculateExtended(data.quantity, data.unitPrice, data.discountAmount);
  return E.EstimateLine.create(data);
}
export async function updateEstimateLine(id, data) {
  if (data.quantity != null || data.unitPrice != null || data.discountAmount != null || data.unitCost != null) {
    const existing = await E.EstimateLine.get(id);
    const merged = { ...existing, ...data };
    data.extendedCost = Number(merged.quantity || 0) * Number(merged.unitCost || 0);
    data.extendedPrice = calculateExtended(merged.quantity, merged.unitPrice, merged.discountAmount);
  }
  return E.EstimateLine.update(id, data);
}
export async function deleteEstimateLine(id) {
  return E.EstimateLine.delete(id);
}

// ─── Change Orders ───────────────────────────────────────────────────────────

export async function listChangeOrders(orgId, opts = {}) {
  const q = { organizationId: orgId };
  if (opts.status) q.status = opts.status;
  if (opts.customerId) q.customerId = opts.customerId;
  if (opts.projectId) q.projectId = opts.projectId;
  return E.ChangeOrder.filter(q, "-updated_date", 200);
}
export async function getChangeOrder(id) {
  return E.ChangeOrder.get(id);
}
export async function getChangeOrderLines(changeOrderId) {
  return E.ChangeOrderLine.filter({ changeOrderId }, "sortOrder", 200);
}
export async function createChangeOrder(data) {
  const settings = await getFinancialSettings(data.organizationId);
  if (!data.changeOrderNumber) data.changeOrderNumber = genChangeOrderNumber(settings);
  if (!data.currency) data.currency = settings?.defaultCurrency || "USD";
  const created = await E.ChangeOrder.create(data);
  await logAudit({ organizationId: data.organizationId, action: "change_order_created", module: "changeOrders", entityType: "ChangeOrder", entityId: created.id });
  return created;
}
export async function updateChangeOrder(id, data) {
  return E.ChangeOrder.update(id, data);
}
export async function applyChangeOrder(id, data) {
  const co = await E.ChangeOrder.get(id);
  const updated = await E.ChangeOrder.update(id, {
    status: "applied",
    appliedAt: new Date().toISOString(),
    appliedByMembershipId: data.appliedByMembershipId,
    appliedByName: data.appliedByName,
    isImmutable: true,
  });
  await logAudit({ organizationId: data.organizationId, action: "change_order_applied", module: "changeOrders", entityType: "ChangeOrder", entityId: id, metadata: { priceImpact: co.priceImpact, costImpact: co.estimatedCostImpact } });
  return updated;
}

// ─── Cost Ledger ─────────────────────────────────────────────────────────────

export async function listCostLedgerEntries(orgId, opts = {}) {
  const q = { organizationId: orgId };
  if (opts.projectId) q.projectId = opts.projectId;
  if (opts.workOrderId) q.workOrderId = opts.workOrderId;
  if (opts.customerId) q.customerId = opts.customerId;
  if (opts.sourceType) q.sourceType = opts.sourceType;
  return E.CostLedgerEntry.filter(q, "-postingDate", 500);
}
export async function postCostEntry(data) {
  const created = await E.CostLedgerEntry.create({
    ...data,
    postingDate: new Date().toISOString(),
    status: "posted",
  });
  await logAudit({ organizationId: data.organizationId, action: "cost_posted", module: "jobCosting", entityType: "CostLedgerEntry", entityId: created.id, metadata: { sourceType: data.sourceType, extendedCost: data.extendedCost } });
  return created;
}
export async function reverseCostEntry(id, data) {
  const original = await E.CostLedgerEntry.get(id);
  const reversal = await E.CostLedgerEntry.create({
    ...original,
    id: undefined, created_date: undefined, updated_date: undefined,
    isReversal: true,
    reversesEntryId: id,
    extendedCost: -(original.extendedCost),
    quantity: -(original.quantity || 0),
    status: "posted",
    postingDate: new Date().toISOString(),
    notes: `Reversal: ${data.reason || ""}`,
  });
  await E.CostLedgerEntry.update(id, { status: "reversed", reversedByEntryId: reversal.id });
  await logAudit({ organizationId: data.organizationId, action: "cost_reversed", module: "jobCosting", entityType: "CostLedgerEntry", entityId: reversal.id, metadata: { originalEntryId: id } });
  return reversal;
}

// ─── Project Budgets ─────────────────────────────────────────────────────────

export async function listProjectBudgets(orgId, projectId) {
  const q = { organizationId: orgId };
  if (projectId) q.projectId = projectId;
  return E.ProjectBudget.filter(q, "costCodeName", 500);
}
export async function upsertProjectBudget(data) {
  const existing = await E.ProjectBudget.filter({ organizationId: data.organizationId, projectId: data.projectId, costCodeId: data.costCodeId }, "-updated_date", 1);
  if (existing[0]) {
    const revised = (data.revisedBudget || data.originalBudget || 0);
    return E.ProjectBudget.update(existing[0].id, { ...data, revisedBudget: revised, remainingBudget: revised - (data.actualCost || 0) });
  }
  const revised = (data.revisedBudget || data.originalBudget || 0);
  return E.ProjectBudget.create({ ...data, revisedBudget: revised, remainingBudget: revised });
}

// ─── Billing Profiles ────────────────────────────────────────────────────────

export async function listBillingProfiles(orgId, opts = {}) {
  const q = { organizationId: orgId };
  if (opts.customerId) q.customerId = opts.customerId;
  if (opts.projectId) q.projectId = opts.projectId;
  if (opts.workOrderId) q.workOrderId = opts.workOrderId;
  return E.BillingProfile.filter(q, "-updated_date", 200);
}
export async function createBillingProfile(data) {
  return E.BillingProfile.create(data);
}
export async function updateBillingProfile(id, data) {
  return E.BillingProfile.update(id, data);
}

// ─── Billing Candidates ──────────────────────────────────────────────────────

export async function listBillingCandidates(orgId, opts = {}) {
  const q = { organizationId: orgId };
  if (opts.status) q.status = opts.status;
  if (opts.customerId) q.customerId = opts.customerId;
  if (opts.projectId) q.projectId = opts.projectId;
  if (opts.workOrderId) q.workOrderId = opts.workOrderId;
  if (opts.dlrId) q.dlrId = opts.dlrId;
  return E.BillingCandidate.filter(q, "-serviceDate", 500);
}
export async function getBillingCandidate(id) {
  return E.BillingCandidate.get(id);
}
export async function createBillingCandidate(data) {
  // Calculate derived fields
  const adjQty = data.adjustedQuantity || data.quantity || 0;
  const adjPrice = data.adjustedUnitPrice || data.calculatedUnitPrice || 0;
  data.adjustedQuantity = adjQty;
  data.adjustedUnitPrice = adjPrice;
  data.extendedCost = Number(data.quantity || 0) * Number(data.unitCost || 0);
  data.proposedAmount = calculateExtended(adjQty, adjPrice);
  data.marginPercent = calculateMarginPercent(data.proposedAmount, data.extendedCost);
  return E.BillingCandidate.create(data);
}
export async function updateBillingCandidate(id, data) {
  if (data.adjustedQuantity != null || data.adjustedUnitPrice != null) {
    const existing = await E.BillingCandidate.get(id);
    const merged = { ...existing, ...data };
    data.proposedAmount = calculateExtended(merged.adjustedQuantity, merged.adjustedUnitPrice);
    data.extendedCost = Number(merged.quantity || 0) * Number(merged.unitCost || 0);
    data.marginPercent = calculateMarginPercent(data.proposedAmount, data.extendedCost);
  }
  return E.BillingCandidate.update(id, data);
}
export async function approveBillingCandidate(id, data) {
  const updated = await E.BillingCandidate.update(id, {
    status: "approved_for_invoice",
    approvedByMembershipId: data.approvedByMembershipId,
    approvedByName: data.approvedByName,
    approvedAt: new Date().toISOString(),
    adjustmentReason: data.adjustmentReason || null,
  });
  await logAudit({ organizationId: data.organizationId, action: "billing_candidate_approved", module: "billingReview", entityType: "BillingCandidate", entityId: id });
  return updated;
}
export async function holdBillingCandidate(id, data) {
  return E.BillingCandidate.update(id, { status: "held", holdReason: data.holdReason });
}

// ─── Billing Batches ─────────────────────────────────────────────────────────

export async function listBillingBatches(orgId) {
  return E.BillingBatch.filter({ organizationId: orgId }, "-created_date", 100);
}
export async function createBillingBatch(data) {
  const settings = await getFinancialSettings(data.organizationId);
  if (!data.batchNumber) data.batchNumber = genBillingBatchNumber(settings);
  return E.BillingBatch.create(data);
}

// ─── Invoices ────────────────────────────────────────────────────────────────

export async function listInvoices(orgId, opts = {}) {
  const q = { organizationId: orgId };
  if (opts.status) q.status = opts.status;
  if (opts.customerId) q.customerId = opts.customerId;
  if (opts.projectId) q.projectId = opts.projectId;
  return E.Invoice.filter(q, "-invoiceDate", 200);
}
export async function getInvoice(id) {
  return E.Invoice.get(id);
}
export async function getInvoiceLines(invoiceId) {
  return E.InvoiceLine.filter({ invoiceId }, "sortOrder", 500);
}
export async function getInvoiceApprovals(invoiceId) {
  return E.InvoiceApproval.filter({ invoiceId }, "-created_date", 50);
}

export async function createInvoice(data) {
  const settings = await getFinancialSettings(data.organizationId);
  if (!data.invoiceNumber) {
    data.invoiceNumber = await reserveDocumentNumber({
      organizationId: data.organizationId,
      documentType: "invoice",
    });
  }
  if (!data.currency) data.currency = settings?.defaultCurrency || "USD";
  if (!data.invoiceDate) data.invoiceDate = new Date().toISOString().split("T")[0];
  if (!data.dueDate) {
    const dueDays = settings?.defaultEstimateExpirationDays ? 30 : 30;
    const d = new Date(data.invoiceDate);
    d.setDate(d.getDate() + dueDays);
    data.dueDate = d.toISOString().split("T")[0];
  }
  const created = await E.Invoice.create(data);
  await logAudit({ organizationId: data.organizationId, action: "invoice_created", module: "invoices", entityType: "Invoice", entityId: created.id, metadata: { number: data.invoiceNumber, total: data.total } });
  return created;
}

export async function updateInvoice(id, data) {
  // Recalculate totals if lines are provided
  if (data.lines) {
    const totals = recalculateInvoiceTotals(data.lines, data.discountAmount || 0, data.retainageAmount || 0);
    data = { ...data, ...totals };
    delete data.lines;
  }
  // Recalculate balance
  if (data.total != null || data.amountPaid != null || data.creditApplied != null) {
    const existing = data.total != null ? data : await E.Invoice.get(id);
    const total = data.total ?? existing.total;
    const paid = data.amountPaid ?? existing.amountPaid ?? 0;
    const credit = data.creditApplied ?? existing.creditApplied ?? 0;
    data.balanceDue = calculateBalanceDue(total, paid, credit);
  }
  return E.Invoice.update(id, data);
}

export async function approveInvoice(id, data) {
  const updated = await E.Invoice.update(id, {
    status: "approved",
    approvedByMembershipId: data.approvedByMembershipId,
    approvedByName: data.approvedByName,
    approvedAt: new Date().toISOString(),
  });
  await E.InvoiceApproval.create({
    organizationId: data.organizationId, invoiceId: id, invoiceNumber: data.invoiceNumber,
    reviewerMembershipId: data.approvedByMembershipId, reviewerName: data.approvedByName,
    action: "approve", comments: data.comments,
  });
  await logAudit({ organizationId: data.organizationId, action: "invoice_approved", module: "invoices", entityType: "Invoice", entityId: id });
  return updated;
}

export async function sendInvoice(id, data) {
  const updated = await E.Invoice.update(id, {
    status: "sent",
    sentAt: new Date().toISOString(),
    deliveryStatus: "sent",
    deliveryRecipient: data.recipient,
    deliverySentAt: new Date().toISOString(),
  });
  await logAudit({ organizationId: data.organizationId, action: "invoice_sent", module: "invoices", entityType: "Invoice", entityId: id });
  return updated;
}

export async function voidInvoice(id, data) {
  const updated = await E.Invoice.update(id, {
    status: "voided",
    voidedAt: new Date().toISOString(),
    voidReason: data.reason,
    voidedByMembershipId: data.voidedByMembershipId,
    voidedByName: data.voidedByName,
  });
  await logAudit({ organizationId: data.organizationId, action: "invoice_voided", module: "invoices", entityType: "Invoice", entityId: id, metadata: { reason: data.reason } });
  return updated;
}

// ─── Invoice Lines ───────────────────────────────────────────────────────────

export async function createInvoiceLine(data) {
  data.extendedAmount = data.extendedAmount || calculateExtended(data.quantity, data.unitPrice, data.discountAmount);
  data.taxAmount = data.taxAmount || 0;
  data.internalCost = data.internalCost || (Number(data.quantity || 0) * Number(data.unitCost || 0));
  data.marginPercent = calculateMarginPercent(data.extendedAmount, data.internalCost);
  const created = await E.InvoiceLine.create(data);
  // Update invoice totals
  await recalcInvoiceTotals(data.invoiceId, data.organizationId);
  return created;
}
export async function updateInvoiceLine(id, data) {
  if (data.quantity != null || data.unitPrice != null || data.discountAmount != null) {
    const existing = await E.InvoiceLine.get(id);
    const merged = { ...existing, ...data };
    data.extendedAmount = calculateExtended(merged.quantity, merged.unitPrice, merged.discountAmount);
    data.marginPercent = calculateMarginPercent(data.extendedAmount, merged.internalCost);
  }
  const updated = await E.InvoiceLine.update(id, data);
  await recalcInvoiceTotals(updated.invoiceId, data.organizationId || updated.organizationId);
  return updated;
}
export async function deleteInvoiceLine(id) {
  const line = await E.InvoiceLine.get(id);
  await E.InvoiceLine.delete(id);
  if (line.invoiceId) await recalcInvoiceTotals(line.invoiceId, line.organizationId);
}

async function recalcInvoiceTotals(invoiceId, orgId) {
  const lines = await E.InvoiceLine.filter({ invoiceId }, "sortOrder", 500);
  const invoice = await E.Invoice.get(invoiceId);
  const totals = recalculateInvoiceTotals(lines, invoice.discountAmount || 0, invoice.retainageAmount || 0);
  const balance = calculateBalanceDue(totals.total, invoice.amountPaid || 0, invoice.creditApplied || 0);
  await E.Invoice.update(invoiceId, { ...totals, balanceDue: balance });
}

// ─── Payments ────────────────────────────────────────────────────────────────

export async function listPayments(orgId, opts = {}) {
  const q = { organizationId: orgId };
  if (opts.customerId) q.customerId = opts.customerId;
  if (opts.status) q.status = opts.status;
  return E.Payment.filter(q, "-paymentDate", 200);
}
export async function getPayment(id) {
  return E.Payment.get(id);
}
export async function getPaymentAllocations(paymentId) {
  return E.PaymentAllocation.filter({ paymentId }, "-appliedAt", 100);
}

export async function createPayment(data) {
  const settings = await getFinancialSettings(data.organizationId);
  if (!data.paymentNumber) data.paymentNumber = genPaymentNumber(settings);
  data.unallocatedAmount = data.amount;
  const created = await E.Payment.create(data);
  await logAudit({ organizationId: data.organizationId, action: "payment_recorded", module: "payments", entityType: "Payment", entityId: created.id, metadata: { amount: data.amount, method: data.method } });
  return created;
}

export async function allocatePayment(paymentId, data) {
  const payment = await E.Payment.get(paymentId);
  const invoice = await E.Invoice.get(data.invoiceId);
  const currentAllocated = Number(payment.allocatedAmount || 0);
  const newAllocated = currentAllocated + Number(data.amount);
  const remaining = Number(payment.amount) - newAllocated;

  // Update payment
  let payStatus = "partially_allocated";
  if (remaining <= 0) payStatus = "fully_allocated";
  await E.Payment.update(paymentId, {
    allocatedAmount: newAllocated,
    unallocatedAmount: Math.max(0, remaining),
    status: remaining <= 0 ? "fully_allocated" : "partially_allocated",
  });

  // Create allocation record
  const alloc = await E.PaymentAllocation.create({
    organizationId: data.organizationId,
    paymentId, paymentNumber: payment.paymentNumber,
    invoiceId: data.invoiceId, invoiceNumber: invoice.invoiceNumber,
    amount: data.amount,
    appliedAt: new Date().toISOString(),
    appliedByMembershipId: data.appliedByMembershipId,
    appliedByName: data.appliedByName,
  });

  // Update invoice
  const newAmountPaid = Number(invoice.amountPaid || 0) + Number(data.amount);
  const balance = calculateBalanceDue(invoice.total, newAmountPaid, invoice.creditApplied || 0);
  let invStatus = invoice.status;
  if (balance <= 0) invStatus = "paid";
  else if (newAmountPaid > 0) invStatus = "partially_paid";
  await E.Invoice.update(data.invoiceId, { amountPaid: newAmountPaid, balanceDue: balance, status: invStatus });

  await logAudit({ organizationId: data.organizationId, action: "payment_allocated", module: "payments", entityType: "PaymentAllocation", entityId: alloc.id, metadata: { paymentId, invoiceId: data.invoiceId, amount: data.amount } });
  return alloc;
}

export async function reverseAllocation(allocationId, data) {
  const alloc = await E.PaymentAllocation.get(allocationId);
  const payment = await E.Payment.get(alloc.paymentId);
  const invoice = await E.Invoice.get(alloc.invoiceId);

  // Create reversal allocation
  await E.PaymentAllocation.create({
    ...alloc,
    id: undefined, created_date: undefined, updated_date: undefined,
    amount: -alloc.amount,
    isReversal: true,
    reversesAllocationId: allocationId,
    appliedAt: new Date().toISOString(),
    appliedByMembershipId: data.reversedByMembershipId,
    appliedByName: data.reversedByName,
    notes: `Reversed: ${data.reason || ""}`,
  });

  // Reverse payment
  const newAllocated = Number(payment.allocatedAmount || 0) - Number(alloc.amount);
  const newUnallocated = Number(payment.amount) - newAllocated;
  await E.Payment.update(alloc.paymentId, {
    allocatedAmount: newAllocated,
    unallocatedAmount: Math.max(0, newUnallocated),
    status: newAllocated <= 0 ? "confirmed" : "partially_allocated",
  });

  // Reverse invoice
  const newAmountPaid = Number(invoice.amountPaid || 0) - Number(alloc.amount);
  const balance = calculateBalanceDue(invoice.total, newAmountPaid, invoice.creditApplied || 0);
  let invStatus = invoice.status;
  if (newAmountPaid <= 0) invStatus = "sent";
  else invStatus = "partially_paid";
  await E.Invoice.update(alloc.invoiceId, { amountPaid: Math.max(0, newAmountPaid), balanceDue: balance, status: invStatus });

  await logAudit({ organizationId: data.organizationId, action: "payment_reversed", module: "payments", entityType: "PaymentAllocation", entityId: allocationId });
}

// ─── Credit Memos ────────────────────────────────────────────────────────────

export async function listCreditMemos(orgId, opts = {}) {
  const q = { organizationId: orgId };
  if (opts.customerId) q.customerId = opts.customerId;
  if (opts.status) q.status = opts.status;
  return E.CreditMemo.filter(q, "-creditDate", 200);
}
export async function getCreditMemo(id) {
  return E.CreditMemo.get(id);
}
export async function getCreditMemoLines(creditMemoId) {
  return E.CreditMemoLine.filter({ creditMemoId }, "sortOrder", 200);
}

export async function createCreditMemo(data) {
  const settings = await getFinancialSettings(data.organizationId);
  if (!data.creditMemoNumber) data.creditMemoNumber = genCreditMemoNumber(settings);
  if (!data.currency) data.currency = settings?.defaultCurrency || "USD";
  if (!data.creditDate) data.creditDate = new Date().toISOString().split("T")[0];
  data.remainingAmount = data.total;
  const created = await E.CreditMemo.create(data);
  await logAudit({ organizationId: data.organizationId, action: "credit_memo_created", module: "credits", entityType: "CreditMemo", entityId: created.id });
  return created;
}

export async function approveCreditMemo(id, data) {
  const updated = await E.CreditMemo.update(id, {
    status: "approved",
    approvedByMembershipId: data.approvedByMembershipId,
    approvedByName: data.approvedByName,
    approvedAt: new Date().toISOString(),
  });
  await logAudit({ organizationId: data.organizationId, action: "credit_memo_approved", module: "credits", entityType: "CreditMemo", entityId: id });
  return updated;
}

export async function issueCreditMemo(id) {
  const updated = await E.CreditMemo.update(id, { status: "issued", issuedAt: new Date().toISOString() });
  await logAudit({ organizationId: updated.organizationId, action: "credit_memo_issued", module: "credits", entityType: "CreditMemo", entityId: id });
  return updated;
}

export async function applyCreditMemo(creditMemoId, data) {
  const memo = await E.CreditMemo.get(creditMemoId);
  const invoice = await E.Invoice.get(data.invoiceId);
  const newApplied = Number(memo.appliedAmount || 0) + Number(data.amount);
  const newRemaining = Number(memo.total) - newApplied;
  let cmStatus = "partially_applied";
  if (newRemaining <= 0) cmStatus = "fully_applied";

  await E.CreditApplication.create({
    organizationId: data.organizationId,
    creditMemoId, creditMemoNumber: memo.creditMemoNumber,
    invoiceId: data.invoiceId, invoiceNumber: invoice.invoiceNumber,
    amount: data.amount,
    appliedAt: new Date().toISOString(),
    appliedByMembershipId: data.appliedByMembershipId,
    appliedByName: data.appliedByName,
  });

  await E.CreditMemo.update(creditMemoId, { appliedAmount: newApplied, remainingAmount: Math.max(0, newRemaining), status: cmStatus });

  const newCreditApplied = Number(invoice.creditApplied || 0) + Number(data.amount);
  const balance = calculateBalanceDue(invoice.total, invoice.amountPaid || 0, newCreditApplied);
  let invStatus = invoice.status;
  if (balance <= 0) invStatus = "paid";
  await E.Invoice.update(data.invoiceId, { creditApplied: newCreditApplied, balanceDue: balance, status: invStatus });

  await logAudit({ organizationId: data.organizationId, action: "credit_applied", module: "credits", entityType: "CreditApplication", entityId: creditMemoId, metadata: { invoiceId: data.invoiceId, amount: data.amount } });
}

// ─── Billing Milestones ───────────────────────────────────────────────────────

export async function listMilestones(orgId, projectId) {
  const q = { organizationId: orgId };
  if (projectId) q.projectId = projectId;
  return E.BillingMilestone.filter(q, "sequence", 200);
}
export async function createMilestone(data) {
  return E.BillingMilestone.create(data);
}
export async function updateMilestone(id, data) {
  return E.BillingMilestone.update(id, data);
}

// ─── Schedule of Values ──────────────────────────────────────────────────────

export async function listScheduleOfValues(orgId, projectId) {
  const q = { organizationId: orgId };
  if (projectId) q.projectId = projectId;
  return E.ScheduleOfValueLine.filter(q, "lineNumber", 200);
}
export async function createScheduleOfValueLine(data) {
  return E.ScheduleOfValueLine.create(data);
}
export async function updateScheduleOfValueLine(id, data) {
  return E.ScheduleOfValueLine.update(id, data);
}

// ─── Accounting Integration ──────────────────────────────────────────────────

export async function listAccountingConnections(orgId) {
  return E.AccountingConnection.filter({ organizationId: orgId }, "-updated_date", 20);
}
export async function getAccountingConnection(id) {
  return E.AccountingConnection.get(id);
}
export async function createAccountingConnection(data) {
  return E.AccountingConnection.create(data);
}
export async function updateAccountingConnection(id, data) {
  return E.AccountingConnection.update(id, data);
}

export async function listAccountingMappings(orgId, connectionId) {
  const q = { organizationId: orgId };
  if (connectionId) q.accountingConnectionId = connectionId;
  return E.AccountingEntityMapping.filter(q, "entityType", 500);
}
export async function createAccountingMapping(data) {
  return E.AccountingEntityMapping.create(data);
}
export async function updateAccountingMapping(id, data) {
  return E.AccountingEntityMapping.update(id, data);
}

export async function listAccountingSyncJobs(orgId, opts = {}) {
  const q = { organizationId: orgId };
  if (opts.connectionId) q.accountingConnectionId = opts.connectionId;
  if (opts.status) q.status = opts.status;
  return E.AccountingSyncJob.filter(q, "-lastAttemptAt", 200);
}
export async function createSyncJob(data) {
  if (!data.idempotencyKey) data.idempotencyKey = `${data.entityType}-${data.localEntityId || "bulk"}-${Date.now()}`;
  data.lastAttemptAt = new Date().toISOString();
  data.attemptCount = 1;
  return E.AccountingSyncJob.create(data);
}
export async function updateSyncJob(id, data) {
  return E.AccountingSyncJob.update(id, data);
}

// ─── Financial Dashboard KPIs ────────────────────────────────────────────────

export async function getFinancialKpis(orgId) {
  const [invoices, estimates, payments, changeOrders, candidates] = await Promise.all([
    E.Invoice.filter({ organizationId: orgId }, "-invoiceDate", 500),
    E.Estimate.filter({ organizationId: orgId }, "-updated_date", 200),
    E.Payment.filter({ organizationId: orgId }, "-paymentDate", 200),
    E.ChangeOrder.filter({ organizationId: orgId }, "-updated_date", 200),
    E.BillingCandidate.filter({ organizationId: orgId }, "-serviceDate", 500),
  ]);

  const now = new Date();
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);

  const unbilledRevenue = candidates
    .filter(c => c.status === "ready_for_review" || c.status === "in_review" || c.status === "approved_for_invoice")
    .reduce((sum, c) => sum + toCents(c.proposedAmount || 0), 0);

  const invoicesSent = invoices.filter(i => i.status === "sent" || i.status === "viewed" || i.status === "partially_paid" || i.status === "overdue" || i.status === "disputed");
  const arTotal = invoicesSent.reduce((sum, i) => sum + toCents(i.balanceDue || 0), 0);
  const pastDue = invoicesSent.filter(i => i.dueDate && new Date(i.dueDate) < now && (i.balanceDue || 0) > 0);
  const pastDueTotal = pastDue.reduce((sum, i) => sum + toCents(i.balanceDue || 0), 0);

  const paymentsThisMonth = payments.filter(p => p.status !== "voided" && p.status !== "reversed" && p.paymentDate && new Date(p.paymentDate) >= monthStart);
  const paymentsTotal = paymentsThisMonth.reduce((sum, p) => sum + toCents(p.amount || 0), 0);

  const estimatesAwaiting = estimates.filter(e => e.status === "sent" || e.status === "viewed" || e.status === "changes_requested");
  const cosPending = changeOrders.filter(co => co.status === "draft" || co.status === "internal_review" || co.status === "sent");

  const totalRevenue = invoices.filter(i => i.status === "paid" || i.status === "partially_paid").reduce((sum, i) => sum + toCents(i.amountPaid || 0), 0);
  const totalCost = invoices.filter(i => i.status === "paid" || i.status === "partially_paid").reduce((sum, i) => sum + toCents(i.totalCost || 0), 0);
  const grossMargin = totalRevenue > 0 ? Math.round(((toDollars(totalRevenue) - toDollars(totalCost)) / toDollars(totalRevenue)) * 10000) / 100 : 0;

  return {
    unbilledRevenue: toDollars(unbilledRevenue),
    invoicesSentCount: invoicesSent.length,
    accountsReceivable: toDollars(arTotal),
    pastDue: toDollars(pastDueTotal),
    pastDueCount: pastDue.length,
    paymentsThisMonth: toDollars(paymentsTotal),
    grossMargin,
    estimatesAwaitingResponse: estimatesAwaiting.length,
    changeOrdersPending: cosPending.length,
    billingCandidatesReady: candidates.filter(c => c.status === "ready_for_review").length,
    billingCandidatesApproved: candidates.filter(c => c.status === "approved_for_invoice").length,
    failedSyncs: invoices.filter(i => i.accountingSyncStatus === "failed").length,
  };
}

// ─── Customer Financial Summary ──────────────────────────────────────────────

export async function getCustomerFinancialSummary(orgId, customerId) {
  const [invoices, estimates, changeOrders, payments, creditMemos] = await Promise.all([
    E.Invoice.filter({ organizationId: orgId, customerId }, "-invoiceDate", 200),
    E.Estimate.filter({ organizationId: orgId, customerId }, "-updated_date", 200),
    E.ChangeOrder.filter({ organizationId: orgId, customerId }, "-updated_date", 200),
    E.Payment.filter({ organizationId: orgId, customerId }, "-paymentDate", 200),
    E.CreditMemo.filter({ organizationId: orgId, customerId }, "-creditDate", 200),
  ]);

  const openInvoices = invoices.filter(i => i.balanceDue > 0 && i.status !== "voided" && i.status !== "written_off");
  const totalBalance = openInvoices.reduce((sum, i) => sum + toCents(i.balanceDue || 0), 0);
  const pastDue = openInvoices.filter(i => i.dueDate && new Date(i.dueDate) < new Date());
  const pastDueBalance = pastDue.reduce((sum, i) => sum + toCents(i.balanceDue || 0), 0);
  const unbilled = estimates.filter(e => e.status === "accepted" || e.status === "converted")
    .reduce((sum, e) => sum + toCents(e.total || 0), 0);
  const openEstimates = estimates.filter(e => e.status === "sent" || e.status === "viewed" || e.status === "changes_requested" || e.status === "draft");
  const acceptedEstimates = estimates.filter(e => e.status === "accepted" || e.status === "converted");
  const openChangeOrders = changeOrders.filter(co => co.status !== "applied" && co.status !== "cancelled" && co.status !== "rejected");
  const availableCredits = creditMemos.filter(cm => cm.status === "issued" || cm.status === "partially_applied")
    .reduce((sum, cm) => sum + toCents(cm.remainingAmount || 0), 0);
  const recentPayments = payments.filter(p => p.status !== "voided" && p.status !== "reversed").slice(0, 5);

  return {
    currentBalance: toDollars(totalBalance),
    pastDueBalance: toDollars(pastDueBalance),
    unbilledAmount: toDollars(unbilled),
    openEstimatesCount: openEstimates.length,
    acceptedEstimatesCount: acceptedEstimates.length,
    openChangeOrdersCount: openChangeOrders.length,
    openInvoicesCount: openInvoices.length,
    availableCredits: toDollars(availableCredits),
    recentPayments,
    openInvoices: openInvoices.slice(0, 10),
    openEstimates: openEstimates.slice(0, 5),
    openChangeOrders: openChangeOrders.slice(0, 5),
  };
}

// ─── Project Financial Summary ───────────────────────────────────────────────

export async function getProjectFinancialSummary(orgId, projectId) {
  const [costEntries, budgets, invoices, milestones, billingProfile] = await Promise.all([
    E.CostLedgerEntry.filter({ organizationId: orgId, projectId }, "-postingDate", 500),
    E.ProjectBudget.filter({ organizationId: orgId, projectId }, "costCodeName", 500),
    E.Invoice.filter({ organizationId: orgId, projectId }, "-invoiceDate", 200),
    E.BillingMilestone.filter({ organizationId: orgId, projectId }, "sequence", 200),
    E.BillingProfile.filter({ organizationId: orgId, projectId }, "-updated_date", 1),
  ]);

  const actualCost = costEntries.filter(e => e.status === "posted" && !e.isReversal).reduce((sum, e) => sum + toCents(e.extendedCost || 0), 0);
  const totalBudget = budgets.reduce((sum, b) => sum + toCents(b.revisedBudget || 0), 0);
  const billedAmount = invoices.filter(i => i.status !== "voided" && i.status !== "draft").reduce((sum, i) => sum + toCents(i.total || 0), 0);
  const paidAmount = invoices.filter(i => i.status !== "voided").reduce((sum, i) => sum + toCents(i.amountPaid || 0), 0);
  const unbilled = toDollars(actualCost) - toDollars(billedAmount);
  const grossProfit = toDollars(billedAmount) - toDollars(actualCost);
  const grossMargin = billedAmount > 0 ? Math.round((grossProfit / toDollars(billedAmount)) * 10000) / 100 : 0;
  const contractValue = billingProfile[0]?.contractValue || 0;
  const nteAmount = billingProfile[0]?.notToExceedAmount || 0;
  const nteUsage = nteAmount > 0 ? Math.round((toDollars(billedAmount) / nteAmount) * 10000) / 100 : 0;

  return {
    contractValue,
    actualCost: toDollars(actualCost),
    totalBudget: toDollars(totalBudget),
    billedAmount: toDollars(billedAmount),
    paidAmount: toDollars(paidAmount),
    unbilledAmount: unbilled,
    grossProfit,
    grossMargin,
    nteAmount,
    nteUsage,
    billingMethod: billingProfile[0]?.billingMethod || "time_and_material",
    milestones,
    costEntries: costEntries.filter(e => e.status === "posted" && !e.isReversal).slice(0, 20),
    budgetByCode: budgets,
  };
}