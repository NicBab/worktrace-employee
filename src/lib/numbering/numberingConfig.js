// Centralized document numbering engine.
//
// A convention is a template string plus the token values that feed it:
//   {prefix}  {initials}  {yy}  {yyyy}  {mm}  {type}  {seq}  {suffix}
//
// Everything else (dashes, slashes, literal letters) passes straight through,
// so all of these are pure configuration and never code:
//   NB26-0160      -> {prefix}{yy}-{seq}
//   NB26-JSA-0160  -> {prefix}{yy}-{type}-{seq}
//   NB-PO-0045     -> {prefix}-{type}-{seq}
//   PRJ-2026-1001  -> {prefix}-{yyyy}-{seq}
//   WO-260001      -> {prefix}-{yy}{seq}
//   EST-26-0050    -> {prefix}-{yy}-{seq}

export const DOCUMENT_TYPES = {
  project: {
    key: "project",
    label: "Projects",
    shortLabel: "Project",
    entity: "Project",
    numberField: "projectNumber",
    prefix: "PRJ",
    segment: "",
    paddingLength: 4,
    formatTemplate: "{prefix}-{yyyy}-{seq}",
  },
  work_order: {
    key: "work_order",
    label: "Work Orders",
    shortLabel: "Work Order",
    entity: "WorkOrder",
    numberField: "workOrderNumber",
    prefix: "WO",
    segment: "",
    paddingLength: 5,
    formatTemplate: "{prefix}-{yyyy}-{seq}",
  },
  purchase_order: {
    key: "purchase_order",
    label: "Purchase Orders",
    shortLabel: "Purchase Order",
    entity: "PurchaseOrder",
    numberField: "poNumber",
    prefix: "PO",
    segment: "",
    paddingLength: 5,
    formatTemplate: "{prefix}-{yyyy}-{seq}",
  },
  estimate: {
    key: "estimate",
    label: "Estimates",
    shortLabel: "Estimate",
    entity: "Estimate",
    numberField: "estimateNumber",
    prefix: "EST",
    segment: "",
    paddingLength: 6,
    formatTemplate: "{prefix}-{seq}",
  },
  invoice: {
    key: "invoice",
    label: "Invoices",
    shortLabel: "Invoice",
    entity: "Invoice",
    numberField: "invoiceNumber",
    prefix: "INV",
    segment: "",
    paddingLength: 6,
    formatTemplate: "{prefix}-{seq}",
  },
  expense: {
    key: "expense",
    label: "Expenses",
    shortLabel: "Expense",
    entity: "Expense",
    numberField: "expenseNumber",
    prefix: "EXP",
    segment: "",
    paddingLength: 5,
    formatTemplate: "{prefix}-{seq}",
  },
  dlr: {
    key: "dlr",
    label: "Daily Labor Reports",
    shortLabel: "DLR",
    entity: "DailyLaborReport",
    numberField: "dlrNumber",
    prefix: "DLR",
    segment: "",
    paddingLength: 5,
    formatTemplate: "{prefix}-{yyyy}-{seq}",
  },
  jsa: {
    key: "jsa",
    label: "Safety Reports",
    shortLabel: "Safety Report",
    entity: "JobSafetyAnalysis",
    numberField: "jsaNumber",
    prefix: "JSA",
    segment: "",
    paddingLength: 5,
    formatTemplate: "{prefix}-{yyyy}-{seq}",
  },
};

export const ORG_DOCUMENT_TYPES = [
  "project", "work_order", "purchase_order", "estimate", "invoice", "expense", "dlr", "jsa",
];

// Documents a field employee can number for themselves.
export const MEMBER_DOCUMENT_TYPES = ["dlr", "jsa", "purchase_order", "expense"];

export const NUMBER_TOKENS = [
  { token: "{prefix}", label: "Prefix" },
  { token: "{initials}", label: "Initials" },
  { token: "{yy}", label: "Year (2)" },
  { token: "{yyyy}", label: "Year (4)" },
  { token: "{mm}", label: "Month" },
  { token: "{type}", label: "Type code" },
  { token: "{seq}", label: "Sequence" },
  { token: "{suffix}", label: "Suffix" },
];

const TOKEN_RE = /\{(prefix|initials|yy|yyyy|mm|type|suffix|seq)\}/gi;

// Tokens are stored lowercase so a template typed as {PREFIX}{YY}-{SEQ}
// still renders; literal text is left exactly as typed.
export function normalizeTemplate(template) {
  return (template || "").replace(TOKEN_RE, (match, key) => `{${key.toLowerCase()}}`);
}

export function defaultNumberingConfig(documentType) {
  const def = DOCUMENT_TYPES[documentType] || {};
  return {
    prefix: def.prefix || "DOC",
    segment: def.segment || "",
    initials: "",
    suffix: "",
    formatTemplate: def.formatTemplate || "{prefix}-{seq}",
    startingNumber: 1,
    nextNumber: 1,
    paddingLength: def.paddingLength || 5,
    annualReset: false,
    autoSequence: true,
    allowEmployeeOverride: true,
  };
}

// Template implied by the original prefix / include-year fields, so settings
// saved before templates existed keep producing the same numbers.
function legacyTemplate(record) {
  const prefix = (record?.prefix || "").trim();
  if (record?.includeYear) return prefix ? `${prefix}-{yyyy}-{seq}` : "{yyyy}-{seq}";
  return prefix ? `${prefix}-{seq}` : "{seq}";
}

export function configFromRecord(record, documentType) {
  const base = defaultNumberingConfig(documentType);
  if (!record) return base;
  const hasTemplate = !!(record.formatTemplate || "").trim();
  return {
    ...base,
    prefix: record.prefix ?? base.prefix,
    segment: record.segment ?? base.segment,
    initials: record.initials ?? base.initials,
    suffix: record.suffix ?? base.suffix,
    formatTemplate: hasTemplate ? record.formatTemplate : legacyTemplate(record),
    startingNumber: record.startingNumber ?? base.startingNumber,
    nextNumber: record.nextNumber ?? base.nextNumber,
    paddingLength: record.paddingLength ?? base.paddingLength,
    annualReset: !!record.annualReset,
    autoSequence: record.autoSequence !== false,
    allowEmployeeOverride: record.allowEmployeeOverride !== false,
    isActive: record.isActive !== false,
  };
}

export function resolveTemplate(config) {
  const template = normalizeTemplate((config?.formatTemplate || "").trim());
  if (template) return template;
  const prefix = (config?.prefix || "").trim();
  return prefix ? `${prefix}-{seq}` : "{seq}";
}

export function memberInitials(member) {
  if (!member) return "";
  const full = (member.full_name || "").trim();
  const first = (member.firstName || full.split(" ")[0] || "").trim();
  const last = (member.lastName || full.split(" ").slice(-1)[0] || "").trim();
  return `${first.charAt(0)}${last.charAt(0)}`.toUpperCase();
}

export function buildContext({ config = {}, member, date = new Date(), fallbackInitials = "" } = {}) {
  const d = date instanceof Date ? date : new Date(date);
  const initials = ((config.initials || "").trim() || memberInitials(member) || fallbackInitials).toUpperCase();
  return {
    prefix: (config.prefix || "").trim().toUpperCase(),
    initials,
    yy: String(d.getFullYear()).slice(-2),
    yyyy: String(d.getFullYear()),
    mm: String(d.getMonth() + 1).padStart(2, "0"),
    type: (config.segment || "").trim().toUpperCase(),
    suffix: (config.suffix || "").trim().toUpperCase(),
  };
}

function render(template, ctx, sequence, padding) {
  const padded = sequence == null ? "" : String(sequence).padStart(padding, "0");
  return template.replace(TOKEN_RE, (match, key) => {
    const token = key.toLowerCase();
    if (token === "seq") return padded;
    return ctx[token] || "";
  });
}

export function formatDocumentNumber(config, sequence, { member, date = new Date(), fallbackInitials } = {}) {
  const template = resolveTemplate(config);
  const padding = Number(config?.paddingLength) || 5;
  const ctx = buildContext({ config, member, date, fallbackInitials });
  let value = render(template, ctx, sequence, padding);
  if (!template.includes("{seq}")) {
    const padded = String(sequence).padStart(padding, "0");
    value = `${value}${value && !/[-_/]$/.test(value) ? "-" : ""}${padded}`;
  }
  return value.toUpperCase();
}

export function previewDocumentNumber(config, { member, date = new Date() } = {}) {
  const start = Number(config?.startingNumber) || 1;
  const next = Math.max(start, Number(config?.nextNumber) || start);
  return formatDocumentNumber(config, next, { member, date, fallbackInitials: "EM" });
}

// The literal text before and after the {seq} token for the active convention.
function sequenceAffixes(config, ctx) {
  const template = resolveTemplate(config);
  const index = template.indexOf("{seq}");
  if (index === -1) return { before: render(template, ctx), after: "" };
  return {
    before: render(template.slice(0, index), ctx),
    after: render(template.slice(index + 5), ctx),
  };
}

// Reads the sequence back out of an existing number that follows this convention.
export function matchSequence(value, config, ctx) {
  if (typeof value !== "string" || !value) return null;
  const { before, after } = sequenceAffixes(config, ctx);
  if (!value.startsWith(before) || !value.endsWith(after)) return null;
  const middle = value.slice(before.length, value.length - (after.length || 0));
  if (!/^\d+$/.test(middle)) return null;
  return parseInt(middle, 10);
}

// Highest sequence already used among numbers that follow this exact convention.
export function highestSequence(numbers = [], config, ctx) {
  let max = 0;
  numbers.forEach((value) => {
    const seq = matchSequence(value, config, ctx);
    if (seq !== null && seq > max) max = seq;
  });
  return max;
}