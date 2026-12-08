// Category repository: CRUD operations for document categories.
// Also provides seeding of default categories for an organization.

import { base44 } from "@/api/base44Client";

// ─── Default Category Seeds ──────────────────────────────────────────────────
export const DEFAULT_CATEGORIES = [
  { name: "Contract", code: "CONTRACT", icon: "FileSignature", description: "Contracts and agreements" },
  { name: "Proposal", code: "PROPOSAL", icon: "FileText", description: "Project proposals" },
  { name: "Estimate", code: "ESTIMATE", icon: "Calculator", description: "Cost estimates" },
  { name: "Change Order", code: "CHANGE_ORDER", icon: "FileDiff", description: "Change orders" },
  { name: "Purchase Order", code: "PURCHASE_ORDER", icon: "ShoppingCart", description: "Purchase orders" },
  { name: "Invoice", code: "INVOICE", icon: "Receipt", description: "Invoices and billing" },
  { name: "Daily Labor Report", code: "DLR", icon: "ClipboardList", description: "Daily labor reports" },
  { name: "Job Safety Analysis", code: "JSA", icon: "ShieldCheck", description: "JSA documents" },
  { name: "Safety Procedure", code: "SAFETY_PROC", icon: "HardHat", description: "Safety procedures" },
  { name: "Standard Operating Procedure", code: "SOP", icon: "BookOpen", description: "Standard operating procedures" },
  { name: "Inspection", code: "INSPECTION", icon: "Search", description: "Inspection reports" },
  { name: "Permit", code: "PERMIT", icon: "FileCheck", description: "Permits" },
  { name: "Certification", code: "CERTIFICATION", icon: "Award", description: "Certifications" },
  { name: "Training Record", code: "TRAINING", icon: "GraduationCap", description: "Training records" },
  { name: "Equipment Manual", code: "EQUIP_MANUAL", icon: "Wrench", description: "Equipment manuals" },
  { name: "Calibration Certificate", code: "CALIBRATION", icon: "Gauge", description: "Calibration certificates" },
  { name: "Warranty", code: "WARRANTY", icon: "Shield", description: "Warranty documents" },
  { name: "Drawing", code: "DRAWING", icon: "PenTool", description: "Engineering drawings" },
  { name: "Photograph", code: "PHOTO", icon: "Camera", description: "Site photographs" },
  { name: "Customer Correspondence", code: "CUSTOMER_CORR", icon: "Mail", description: "Customer correspondence" },
  { name: "Project Closeout", code: "CLOSEOUT", icon: "FolderCheck", description: "Project closeout documents" },
  { name: "Other", code: "OTHER", icon: "File", description: "Other documents" },
];

// ─── List Categories ─────────────────────────────────────────────────────────
export async function listCategories(orgId, opts = {}) {
  const query = { organizationId: orgId };
  if (opts.activeOnly !== false) query.isActive = true;
  const sortField = opts.sort || "sortOrder";
  const items = await base44.entities.DocumentCategory.filter(query, sortField, 500);
  return items;
}

export async function getCategory(id) {
  return await base44.entities.DocumentCategory.get(id);
}

// ─── Create Category ─────────────────────────────────────────────────────────
export async function createCategory(data) {
  // Auto-generate code from name if not provided
  if (!data.code) {
    data.code = data.name.toUpperCase().replace(/[^A-Z0-9]+/g, "_").replace(/^_|_$/g, "");
  }
  // Auto-generate sortOrder if not provided
  if (data.sortOrder === undefined) {
    const existing = await base44.entities.DocumentCategory.filter({ organizationId: data.organizationId }, null, 1, "-sortOrder");
    data.sortOrder = existing.length > 0 ? (existing[0].sortOrder || 0) + 10 : 0;
  }
  return await base44.entities.DocumentCategory.create(data);
}

export async function updateCategory(id, data) {
  return await base44.entities.DocumentCategory.update(id, data);
}

export async function archiveCategory(id) {
  return await base44.entities.DocumentCategory.update(id, { isActive: false });
}

export async function unarchiveCategory(id) {
  return await base44.entities.DocumentCategory.update(id, { isActive: true });
}

// ─── Seed Default Categories ─────────────────────────────────────────────────
export async function seedDefaultCategories(orgId) {
  const existing = await base44.entities.DocumentCategory.filter({ organizationId: orgId }, null, 500);
  if (existing.length > 0) return { skipped: true, count: existing.length };

  const records = DEFAULT_CATEGORIES.map((c, i) => ({
    organizationId: orgId,
    name: c.name,
    code: c.code,
    description: c.description,
    iconName: c.icon,
    isActive: true,
    isPortalVisible: true,
    requiresApproval: false,
    requiresExpirationDate: false,
    sortOrder: i * 10,
  }));

  await base44.entities.DocumentCategory.bulkCreate(records);
  return { created: records.length };
}

// ─── Check if Category Has Documents ───────────────────────────────────────
export async function categoryHasDocuments(orgId, categoryId) {
  const docs = await base44.entities.Document.filter({
    organizationId: orgId,
    categoryId,
    isDeleted: false,
  }, null, 1);
  return docs.length > 0;
}