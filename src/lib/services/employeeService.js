// Employee portal data access — assigned work, authorized projects, personal
// reports, spend, tool activity, and labor history for one membership.

import { base44 } from "@/api/base44Client";

const { entities: E } = base44;

export async function listAssignedWorkOrders(orgId, membershipId) {
  if (!membershipId) return [];
  const assignments = await E.WorkOrderAssignment.filter(
    { organizationId: orgId, membershipId },
    "-created_date",
    200
  );
  const ids = [...new Set(assignments.map((a) => a.workOrderId).filter(Boolean))];
  if (!ids.length) return [];

  const orders = await E.WorkOrder.filter(
    { organizationId: orgId, id: { $in: ids } },
    "-scheduledStartAt",
    200
  );
  const byId = new Map(orders.map((o) => [o.id, o]));

  return assignments
    .map((a) => {
      const order = byId.get(a.workOrderId);
      if (!order) return null;
      return {
        ...order,
        assignmentId: a.id,
        assignmentStatus: a.status,
        assignmentRole: a.assignmentRole,
        plannedStartAt: a.plannedStartAt,
        plannedEndAt: a.plannedEndAt,
      };
    })
    .filter(Boolean);
}

export async function listAuthorizedProjects(orgId, membershipId) {
  if (!membershipId) return [];
  const memberships = await E.ProjectMember.filter(
    { organizationId: orgId, membershipId },
    "-created_date",
    200
  );
  const ids = new Set(memberships.map((m) => m.projectId).filter(Boolean));

  // Projects reached through assigned work are also authorized work.
  const assigned = await listAssignedWorkOrders(orgId, membershipId);
  assigned.forEach((wo) => {
    if (wo.projectId) ids.add(wo.projectId);
  });

  if (!ids.size) return [];
  return E.Project.filter(
    { organizationId: orgId, id: { $in: [...ids] } },
    "-updated_date",
    200
  );
}

export async function listMemberDlrs(orgId, membershipId) {
  if (!membershipId) return [];
  return E.DailyLaborReport.filter(
    { organizationId: orgId, createdByMembershipId: membershipId },
    "-workDate",
    300
  );
}

export async function listMemberJsas(orgId, membershipId) {
  if (!membershipId) return [];
  return E.JobSafetyAnalysis.filter(
    { organizationId: orgId, createdByMembershipId: membershipId },
    "-workDate",
    300
  );
}

export async function listMemberCheckouts(orgId, membershipId) {
  if (!membershipId) return [];
  return E.ToolCheckout.filter(
    { organizationId: orgId, checkedOutByMembershipId: membershipId },
    "-checkedOutAt",
    200
  );
}

export async function listMemberPurchaseOrders(orgId, membershipId) {
  if (!membershipId) return [];
  return E.PurchaseOrder.filter(
    { organizationId: orgId, requestedByMembershipId: membershipId },
    "-created_date",
    200
  );
}

export async function listMemberLaborEntries(orgId, membershipId, range = {}) {
  if (!membershipId) return [];
  const query = { organizationId: orgId, membershipId };
  if (range.from || range.to) {
    query.workDate = {};
    if (range.from) query.workDate.$gte = range.from;
    if (range.to) query.workDate.$lte = range.to;
  }
  return E.DlrLaborEntry.filter(query, "-workDate", 500);
}

export async function listLaborRates(orgId) {
  return E.LaborRate.filter({ organizationId: orgId, isActive: true }, "-effectiveFrom", 300);
}