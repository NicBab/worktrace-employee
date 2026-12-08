// Numbering service — resolves the active convention for a document type and
// reserves the next number. Organization records apply to everyone; a member
// record overrides one document type for one employee, when the organization
// allows overrides. Reserved numbers are stored on the record itself, so
// changing a convention never rewrites history.

import { base44 } from "@/api/base44Client";
import {
  DOCUMENT_TYPES, configFromRecord, formatDocumentNumber, buildContext,
  highestSequence, resolveTemplate,
} from "./numberingConfig";

const { entities: E } = base44;

export async function listNumberingSettings(orgId) {
  return E.NumberingSettings.filter({ organizationId: orgId }, "documentType", 200);
}

export async function getNumberingConfig(orgId, documentType, memberId) {
  const all = await listNumberingSettings(orgId);

  const orgRecord =
    all.find(
      (r) =>
        r.documentType === documentType &&
        (r.scope || "organization") === "organization" &&
        r.isActive !== false
    ) || null;

  const memberRecord = memberId
    ? all.find(
        (r) =>
          r.documentType === documentType &&
          r.scope === "member" &&
          r.memberId === memberId &&
          r.isActive !== false
      ) || null
    : null;

  const overrideAllowed = !orgRecord || orgRecord.allowEmployeeOverride !== false;
  const applied = memberRecord && overrideAllowed ? memberRecord : null;
  const record = applied || orgRecord || null;

  return {
    ...configFromRecord(record, documentType),
    record,
    orgRecord,
    memberRecord,
    overrideAllowed,
    scope: applied ? "member" : orgRecord ? "organization" : "default",
  };
}

async function memberForInitials(memberId) {
  if (!memberId) return null;
  try {
    return await E.Membership.get(memberId);
  } catch {
    return null;
  }
}

// Returns the next formatted document number and advances the stored sequence.
export async function reserveDocumentNumber({ organizationId, documentType, memberId, date = new Date() }) {
  const def = DOCUMENT_TYPES[documentType];
  if (!def) throw new Error(`Unknown document type: ${documentType}`);

  const config = await getNumberingConfig(organizationId, documentType, memberId);

  const needsInitials = resolveTemplate(config).includes("{initials}") && !(config.initials || "").trim();
  const member = needsInitials ? await memberForInitials(memberId) : null;
  const ctx = buildContext({ config, member, date });

  const existing = await E[def.entity].filter({ organizationId }, "-created_date", 500);
  const numbers = existing.map((r) => r[def.numberField]).filter(Boolean);

  const used = highestSequence(numbers, config, ctx);
  const year = new Date(date).getFullYear();
  const resetDue =
    config.annualReset && !!config.record && Number(config.record.resetYear) !== year;

  const start = Number(config.startingNumber) || 1;
  let next = Math.max(start, used + 1);
  if (!resetDue) next = Math.max(next, Number(config.nextNumber) || start);

  // Never hand out an identifier that already exists in this scope.
  let value = formatDocumentNumber(config, next, { member, date });
  let guard = 0;
  while (numbers.includes(value) && guard < 1000) {
    next += 1;
    value = formatDocumentNumber(config, next, { member, date });
    guard += 1;
  }

  if (config.record && config.autoSequence) {
    await E.NumberingSettings.update(config.record.id, {
      nextNumber: next + 1,
      resetYear: year,
    });
  }

  return value;
}

// Creates or updates one convention record (organization or member scope).
export async function saveNumberingSetting({
  organizationId, documentType, scope = "organization", memberId, memberName, ...values
}) {
  const all = await listNumberingSettings(organizationId);

  if (scope === "member") {
    const orgRecord = all.find(
      (r) =>
        r.documentType === documentType &&
        (r.scope || "organization") === "organization" &&
        r.isActive !== false
    );
    if (orgRecord && orgRecord.allowEmployeeOverride === false) {
      throw new Error("Your administrator has locked numbering for this document type.");
    }
  }

  const existing = all.find(
    (r) =>
      r.documentType === documentType &&
      (r.scope || "organization") === scope &&
      (scope !== "member" || r.memberId === memberId)
  );

  const startingNumber = Number(values.startingNumber) || 1;
  const payload = {
    organizationId,
    documentType,
    scope,
    memberId: scope === "member" ? memberId : undefined,
    memberName: scope === "member" ? memberName : undefined,
    formatTemplate: (values.formatTemplate || "").trim(),
    prefix: (values.prefix || "").trim().toUpperCase(),
    segment: (values.segment || "").trim().toUpperCase(),
    initials: (values.initials || "").trim().toUpperCase(),
    suffix: (values.suffix || "").trim().toUpperCase(),
    startingNumber,
    nextNumber: Number(values.nextNumber) || startingNumber,
    paddingLength: Number(values.paddingLength) || 5,
    includeYear: /\{yy/i.test(values.formatTemplate || ""),
    annualReset: !!values.annualReset,
    autoSequence: values.autoSequence !== false,
    allowEmployeeOverride: values.allowEmployeeOverride !== false,
    isActive: values.isActive !== false,
  };

  if (existing) return E.NumberingSettings.update(existing.id, payload);
  return E.NumberingSettings.create(payload);
}