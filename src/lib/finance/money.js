// Centralized financial calculation utilities.
// All monetary calculations use integer cents internally to avoid floating-point errors.
// Values are stored as decimal numbers in the database; this module converts to cents,
// performs arithmetic, and converts back.

const CENT_MULTIPLIER = 100;

/** Convert a decimal dollar amount to integer cents. */
export function toCents(dollars) {
  if (dollars == null || isNaN(dollars)) return 0;
  return Math.round(Number(dollars) * CENT_MULTIPLIER);
}

/** Convert integer cents back to a decimal dollar amount. */
export function toDollars(cents) {
  if (cents == null || isNaN(cents)) return 0;
  return Number(cents) / CENT_MULTIPLIER;
}

/** Add two or more decimal amounts safely. */
export function addMoney(...amounts) {
  const totalCents = amounts.reduce((sum, a) => sum + toCents(a), 0);
  return toDollars(totalCents);
}

/** Subtract b from a (a - b) safely. */
export function subtractMoney(a, b) {
  return toDollars(toCents(a) - toCents(b));
}

/** Multiply quantity by unit price safely. */
export function multiplyMoney(quantity, unitPrice) {
  return toDollars(Math.round(toCents(unitPrice) * Number(quantity || 0)));
}

/** Calculate extended amount: quantity × unitPrice − discountAmount. */
export function calculateExtended(quantity, unitPrice, discountAmount = 0) {
  const gross = multiplyMoney(quantity, unitPrice);
  return subtractMoney(gross, discountAmount);
}

/** Calculate margin: (extendedPrice - extendedCost) / extendedPrice × 100. */
export function calculateMarginPercent(extendedPrice, extendedCost) {
  const priceCents = toCents(extendedPrice);
  if (priceCents === 0) return 0;
  const costCents = toCents(extendedCost);
  return Math.round(((priceCents - costCents) / priceCents) * 10000) / 100;
}

/** Calculate markup percent: (unitPrice - unitCost) / unitCost × 100. */
export function calculateMarkupPercent(unitPrice, unitCost) {
  const costCents = toCents(unitCost);
  if (costCents === 0) return 0;
  const priceCents = toCents(unitPrice);
  return Math.round(((priceCents - costCents) / costCents) * 10000) / 100;
}

/** Apply a markup percentage to a cost to get the price. */
export function applyMarkup(cost, markupPercent) {
  const costCents = toCents(cost);
  const markupCents = Math.round(costCents * (Number(markupPercent || 0) / 100));
  return toDollars(costCents + markupCents);
}

/** Calculate tax: extendedAmount × taxRate / 100. */
export function calculateTax(extendedAmount, taxRate) {
  const amountCents = toCents(extendedAmount);
  return toDollars(Math.round(amountCents * (Number(taxRate || 0) / 100)));
}

/** Calculate retainage: total × retainagePercent / 100. */
export function calculateRetainage(total, retainagePercent) {
  return toDollars(Math.round(toCents(total) * (Number(retainagePercent || 0) / 100)));
}

/** Calculate balance due: total - amountPaid - creditApplied. */
export function calculateBalanceDue(total, amountPaid = 0, creditApplied = 0) {
  return toDollars(toCents(total) - toCents(amountPaid) - toCents(creditApplied));
}

/** Calculate profit: extendedPrice - extendedCost. */
export function calculateProfit(extendedPrice, extendedCost) {
  return toDollars(toCents(extendedPrice) - toCents(extendedCost));
}

/** Sum an array of money values. */
export function sumMoney(values) {
  return toDollars(values.reduce((sum, v) => sum + toCents(v), 0));
}

/** Recalculate invoice totals from lines. Returns { subtotal, discountAmount, taxAmount, total, totalCost, marginPercent }. */
export function recalculateInvoiceTotals(lines = [], invoiceDiscount = 0, retainageAmount = 0) {
  let subtotalCents = 0;
  let taxCents = 0;
  let costCents = 0;

  for (const line of lines) {
    subtotalCents += toCents(line.extendedAmount || calculateExtended(line.quantity, line.unitPrice, line.discountAmount));
    taxCents += toCents(line.taxAmount || 0);
    costCents += toCents(line.internalCost || 0);
  }

  const discountCents = toCents(invoiceDiscount);
  const retainageCents = toCents(retainageAmount);
  const totalCents = subtotalCents - discountCents + taxCents - retainageCents;

  const total = toDollars(totalCents);
  const subtotal = toDollars(subtotalCents);
  const totalCost = toDollars(costCents);
  const marginPercent = totalCents > 0 ? calculateMarginPercent(total, totalCost) : 0;

  return {
    subtotal,
    discountAmount: toDollars(discountCents),
    taxAmount: toDollars(taxCents),
    retainageAmount: toDollars(retainageCents),
    total,
    totalCost,
    marginPercent,
  };
}

/** Recalculate estimate totals from lines. Returns { subtotal, total, estimatedCost, expectedProfit, expectedMarginPercent }. */
export function recalculateEstimateTotals(lines = [], discountAmount = 0, taxAmount = 0) {
  let priceCents = 0;
  let costCents = 0;

  for (const line of lines) {
    if (!line.customerVisible && line.lineType !== "informational") continue;
    priceCents += toCents(line.extendedPrice || calculateExtended(line.quantity, line.unitPrice, line.discountAmount));
    costCents += toCents(line.extendedCost || multiplyMoney(line.quantity, line.unitCost));
  }

  const discountCents = toCents(discountAmount);
  const taxCents = toCents(taxAmount);
  const totalCents = priceCents - discountCents + taxCents;

  const total = toDollars(totalCents);
  const subtotal = toDollars(priceCents);
  const estimatedCost = toDollars(costCents);
  const expectedProfit = toDollars(totalCents - costCents);
  const expectedMarginPercent = totalCents > 0 ? calculateMarginPercent(total, estimatedCost) : 0;

  return { subtotal, discountAmount: toDollars(discountCents), taxAmount: toDollars(taxCents), total, estimatedCost, expectedProfit, expectedMarginPercent };
}

/** Check billing readiness for a candidate. Returns { ready, reasons[] }. */
export function checkBillingReadiness(candidate, settings = {}) {
  const reasons = [];
  if (settings.requireSignedDlr && candidate.dlrId && !candidate.dlrSigned) {
    reasons.push("Signed DLR required");
  }
  if (settings.requireCustomerPo && !candidate.customerPoNumber) {
    reasons.push("Customer PO required");
  }
  if (!candidate.calculatedUnitPrice && !candidate.adjustedUnitPrice) {
    reasons.push("Missing rate — no pricing resolved");
  }
  if (candidate.marginPercent < (settings.negativeMarginWarningThreshold || 0)) {
    reasons.push(`Negative margin (${candidate.marginPercent.toFixed(1)}%)`);
  }
  return { ready: reasons.length === 0, reasons };
}