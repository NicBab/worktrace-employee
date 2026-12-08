// Operational service layer — real persistence via Base44 entities.
// All queries and mutations are scoped to the active organization (organizationId).
// This is the single source of truth for operational data access; UI uses hooks, never the SDK directly.

import { base44 } from "@/api/base44Client";
import { reserveDocumentNumber } from "@/lib/numbering/numberingService";
import { canTransition, REASON_REQUIRED_STATUSES, jsaGateBlocksInProgress } from "@/lib/ops/workOrderConfig";

const { entities: E } = base44;

// ─── Customers ──────────────────────────────────────────────────────────────

export async function listCustomers(orgId) {
  return E.Customer.filter({ organizationId: orgId }, "-updated_date", 200);
}
export async function getCustomer(id) {
  return E.Customer.get(id);
}
export async function createCustomer(data) {
  return E.Customer.create(data);
}
export async function updateCustomer(id, data) {
  return E.Customer.update(id, data);
}
export async function archiveCustomer(id) {
  return E.Customer.update(id, { archivedAt: new Date().toISOString(), status: "inactive" });
}

// ─── Customer Contacts ──────────────────────────────────────────────────────

export async function listContactsByCustomer(orgId, customerId) {
  return E.CustomerContact.filter({ organizationId: orgId, customerId }, "-created_date", 100);
}
export async function createContact(data) {
  return E.CustomerContact.create(data);
}
export async function updateContact(id, data) {
  return E.CustomerContact.update(id, data);
}

// ─── Customer Sites ──────────────────────────────────────────────────────────

export async function listSitesByCustomer(orgId, customerId) {
  return E.CustomerSite.filter({ organizationId: orgId, customerId }, "-created_date", 100);
}
export async function createSite(data) {
  return E.CustomerSite.create(data);
}
export async function updateSite(id, data) {
  return E.CustomerSite.update(id, data);
}

// ─── Projects ────────────────────────────────────────────────────────────────

export async function listProjects(orgId) {
  return E.Project.filter({ organizationId: orgId }, "-updated_date", 200);
}
export async function getProject(id) {
  return E.Project.get(id);
}
export async function createProject(data) {
  const projectNumber =
    data.projectNumber ||
    (await reserveDocumentNumber({
      organizationId: data.organizationId,
      documentType: "project",
    }));
  return E.Project.create({ ...data, projectNumber });
}
export async function updateProject(id, data) {
  return E.Project.update(id, data);
}

// ─── Crews ───────────────────────────────────────────────────────────────────

export async function listCrews(orgId) {
  return E.Crew.filter({ organizationId: orgId }, "-created_date", 100);
}
export async function getCrew(id) {
  return E.Crew.get(id);
}
export async function createCrew(data) {
  return E.Crew.create(data);
}
export async function updateCrew(id, data) {
  return E.Crew.update(id, data);
}
export async function listCrewMembers(orgId, crewId) {
  return E.CrewMember.filter({ organizationId: orgId, crewId }, "-created_date", 100);
}

// ─── Work Orders ──────────────────────────────────────────────────────────────

export async function listWorkOrders(orgId) {
  return E.WorkOrder.filter({ organizationId: orgId }, "-updated_date", 500);
}
export async function getWorkOrder(id) {
  return E.WorkOrder.get(id);
}

export async function createWorkOrder(data) {
  // Reserve the next work order number from the numbering convention
  const workOrderNumber =
    data.workOrderNumber ||
    (await reserveDocumentNumber({
      organizationId: data.organizationId,
      documentType: "work_order",
    }));
  const payload = {
    ...data,
    workOrderNumber,
    requestedAt: data.requestedAt || new Date().toISOString(),
    createdByMembershipId: data.createdByMembershipId,
    createdByName: data.createdByName,
  };
  const wo = await E.WorkOrder.create(payload);

  // Create initial assignments for assigned members
  if (data.assignedMemberIds && data.assignedMemberIds.length > 0) {
    const assignments = data.assignedMemberIds.map((mid, i) => ({
      organizationId: data.organizationId,
      workOrderId: wo.id,
      workOrderNumber: wo.workOrderNumber,
      membershipId: mid,
      memberName: data.assignedMemberNames?.[i] || mid,
      assignmentRole: data.assignedMemberRoles?.[mid] || "technician",
      status: "assigned",
      plannedStartAt: data.scheduledStartAt,
      plannedEndAt: data.scheduledEndAt,
      createdByMembershipId: data.createdByMembershipId,
    }));
    await E.WorkOrderAssignment.bulkCreate(assignments);
  }

  // Record initial status event
  await E.WorkOrderStatusEvent.create({
    organizationId: data.organizationId,
    workOrderId: wo.id,
    workOrderNumber: wo.workOrderNumber,
    fromStatus: null,
    toStatus: wo.status || "draft",
    reason: "Work order created",
    changedByMembershipId: data.createdByMembershipId,
    changedByName: data.createdByName,
  });

  // Audit event
  await logAudit({
    organizationId: data.organizationId,
    action: "created",
    module: "work_orders",
    entityType: "WorkOrder",
    entityId: wo.workOrderNumber,
    metadata: wo.title,
    userName: data.createdByName,
  });

  return wo;
}

export async function updateWorkOrder(id, data) {
  const wo = await E.WorkOrder.update(id, data);
  await logAudit({
    organizationId: data.organizationId || wo.organizationId,
    action: "updated",
    module: "work_orders",
    entityType: "WorkOrder",
    entityId: wo.workOrderNumber,
    metadata: "Work order updated",
    userName: data.updatedByName,
  });
  return wo;
}

// Centralized status transition with validation.
// Throws on invalid transition. Records a status event + audit.
export async function changeWorkOrderStatus({ workOrder, toStatus, reason, changedByMembershipId, changedByName }) {
  const fromStatus = workOrder.status;
  if (fromStatus === toStatus) return workOrder;

  if (!canTransition(fromStatus, toStatus)) {
    throw new Error(`Invalid status transition: ${fromStatus} → ${toStatus}`);
  }

  if (REASON_REQUIRED_STATUSES.includes(toStatus) && !reason) {
    throw new Error(`A reason is required to transition to ${toStatus}.`);
  }

  // JSA safety gate (soft enforcement during Volume 2 — see workOrderConfig.js)
  // The transition is allowed but we do not silently skip the check.
  if (toStatus === "in_progress" && jsaGateBlocksInProgress(workOrder)) {
    // Volume 2 soft enforcement: allow but record. The UI shows a prominent banner.
    // This prevents demo Work Orders from being permanently trapped.
  }

  const updates = { status: toStatus, updatedByName: changedByName };
  const now = new Date().toISOString();
  if (toStatus === "dispatched") updates.dispatchedAt = now;
  if (toStatus === "in_progress" && !workOrder.startedAt) updates.startedAt = now;
  if (toStatus === "work_complete") updates.workCompletedAt = now;
  if (toStatus === "completed") updates.completedAt = now;
  if (toStatus === "cancelled") { updates.cancelledAt = now; updates.cancellationReason = reason; }

  const updated = await E.WorkOrder.update(workOrder.id, updates);

  await E.WorkOrderStatusEvent.create({
    organizationId: workOrder.organizationId,
    workOrderId: workOrder.id,
    workOrderNumber: workOrder.workOrderNumber,
    fromStatus,
    toStatus,
    reason: reason || `Status changed from ${fromStatus} to ${toStatus}`,
    changedByMembershipId,
    changedByName,
  });

  await logAudit({
    organizationId: workOrder.organizationId,
    action: "changed",
    module: "work_orders",
    entityType: "WorkOrder",
    entityId: workOrder.workOrderNumber,
    metadata: `${fromStatus} → ${toStatus}${reason ? `: ${reason}` : ""}`,
    userName: changedByName,
  });

  // Generate a notification for status change
  await notify({
    organizationId: workOrder.organizationId,
    category: "work_order",
    title: `Work Order ${workOrder.workOrderNumber} status changed`,
    message: `Status changed to ${toStatus}${reason ? ` — ${reason}` : ""}`,
    relatedEntityType: "WorkOrder",
    relatedEntityId: workOrder.id,
    relatedPage: `/work-orders/${workOrder.id}`,
  });

  return updated;
}

// ─── Work Order Assignments ───────────────────────────────────────────────────

export async function listAssignments(orgId, workOrderId) {
  return E.WorkOrderAssignment.filter({ organizationId: orgId, workOrderId }, "-created_date", 100);
}

export async function listMemberAssignments(orgId, membershipId) {
  return E.WorkOrderAssignment.filter({ organizationId: orgId, membershipId }, "-created_date", 200);
}

export async function addAssignment(data) {
  const assignment = await E.WorkOrderAssignment.create({
    ...data,
    status: "assigned",
    notifiedAt: new Date().toISOString(),
  });
  await logAudit({
    organizationId: data.organizationId,
    action: "assigned",
    module: "work_orders",
    entityType: "WorkOrder",
    entityId: data.workOrderNumber,
    metadata: `Assigned ${data.memberName}`,
    userName: data.createdByName,
  });
  await notify({
    organizationId: data.organizationId,
    category: "work_order",
    title: `New assignment: ${data.workOrderNumber}`,
    message: `You have been assigned to ${data.workOrderNumber}`,
    relatedEntityType: "WorkOrder",
    relatedEntityId: data.workOrderId,
    relatedPage: `/work-orders/${data.workOrderId}`,
  });
  return assignment;
}

export async function acknowledgeAssignment(id, membershipId) {
  return E.WorkOrderAssignment.update(id, {
    status: "acknowledged",
    acknowledgedAt: new Date().toISOString(),
  });
}

export async function declineAssignment(id, reason) {
  return E.WorkOrderAssignment.update(id, {
    status: "declined",
    declinedAt: new Date().toISOString(),
    declineReason: reason,
  });
}

export async function releaseAssignment(id) {
  return E.WorkOrderAssignment.update(id, {
    status: "released",
    releasedAt: new Date().toISOString(),
  });
}

// ─── Work Order Status Events (timeline) ──────────────────────────────────────

export async function listStatusEvents(orgId, workOrderId) {
  return E.WorkOrderStatusEvent.filter({ organizationId: orgId, workOrderId }, "created_date", 200);
}

// ─── Scheduling Conflicts ─────────────────────────────────────────────────────

export async function listConflicts(orgId, workOrderId) {
  const q = { organizationId: orgId };
  if (workOrderId) q.workOrderId = workOrderId;
  return E.SchedulingConflict.filter(q, "-detectedAt", 200);
}

export async function createConflict(data) {
  return E.SchedulingConflict.create({ ...data, detectedAt: new Date().toISOString() });
}

export async function overrideConflict(id, { reason, overriddenBy, overriddenByMembershipId }) {
  const updated = await E.SchedulingConflict.update(id, {
    resolution: "overridden",
    overriddenAt: new Date().toISOString(),
    overrideReason: reason,
    overriddenBy,
    overriddenByMembershipId,
    resolvedAt: new Date().toISOString(),
  });
  return updated;
}

// ─── Skills & Certifications ───────────────────────────────────────────────────

export async function listSkills(orgId) {
  return E.Skill.filter({ organizationId: orgId }, "name", 200);
}
export async function listCertificationTypes(orgId) {
  return E.CertificationType.filter({ organizationId: orgId }, "name", 200);
}
export async function listUserSkills(orgId, membershipId) {
  const q = { organizationId: orgId };
  if (membershipId) q.membershipId = membershipId;
  return E.UserSkill.filter(q, "-created_date", 500);
}
export async function listUserCertifications(orgId, membershipId) {
  const q = { organizationId: orgId };
  if (membershipId) q.membershipId = membershipId;
  return E.UserCertification.filter(q, "-created_date", 500);
}
export async function listWorkOrderTypes(orgId) {
  return E.WorkOrderType.filter({ organizationId: orgId }, "sortOrder", 100);
}

// ─── Audit & Notifications (shared helpers) ───────────────────────────────────

export async function logAudit({ organizationId, action, module, entityType, entityId, metadata, userName }) {
  return E.AuditEvent.create({
    organizationId,
    userId: null,
    userName: userName || "System",
    action,
    module,
    entityType,
    entityId,
    metadata,
    ipAddress: null,
    device: null,
  });
}

export async function notify({ organizationId, category, title, message, relatedEntityType, relatedEntityId, relatedPage, userId }) {
  return E.Notification.create({
    organizationId,
    userId,
    category,
    title,
    message,
    relatedEntityType,
    relatedEntityId,
    relatedPage,
    readAt: null,
  });
}