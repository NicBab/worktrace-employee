// Centralized analytics filter option loaders.
// Loads selectable values for all analytics dashboard filters.
// Supports cascading: selecting a customer restricts projects, locations, etc.

import { base44 } from "@/api/base44Client";

const toOption = (id, label) => ({ id, label });

// ─── Load All Filter Options ────────────────────────────────────────────────
export async function loadAnalyticsFilterOptions(orgId) {
  const [customers, projects, memberships, crews, workOrders] = await Promise.all([
    base44.entities.Customer.filter({ organizationId: orgId }, "name", 500),
    base44.entities.Project.filter({ organizationId: orgId }, "-created_date", 500),
    base44.entities.Membership.filter({ organizationId: orgId }, null, 500),
    base44.entities.Crew.filter({ organizationId: orgId }, "name", 500),
    base44.entities.WorkOrder.filter({ organizationId: orgId }, "-created_date", 500),
  ]);

  const customerOptions = (customers || []).map((c) => toOption(c.id, c.name));
  const projectOptions = (projects || []).map((p) => toOption(p.id, p.name));
  const employeeOptions = (memberships || []).map((m) => toOption(m.id, m.userFullName || m.userEmail || m.id));
  const teamOptions = (crews || []).map((c) => toOption(c.id, c.name));
  const woStatusOptions = [
    toOption("open", "Open"),
    toOption("assigned", "Assigned"),
    toOption("dispatched", "Dispatched"),
    toOption("in_progress", "In Progress"),
    toOption("on_hold", "On Hold"),
    toOption("completed", "Completed"),
    toOption("cancelled", "Cancelled"),
  ];

  // Locations from customer sites
  let locationOptions = [];
  try {
    const sites = await base44.entities.CustomerSite.filter({ organizationId: orgId }, "name", 500);
    locationOptions = (sites || []).map((s) => toOption(s.id, s.name || s.address || s.id));
  } catch (_) { /* CustomerSite may not exist */ }

  // Departments from project data
  const deptSet = new Set();
  (projects || []).forEach((p) => { if (p.department) deptSet.add(p.department); });
  (workOrders || []).forEach((w) => { if (w.department) deptSet.add(w.department); });
  const departmentOptions = Array.from(deptSet).map((d) => toOption(d, d));

  return {
    customers: customerOptions,
    projects: projectOptions,
    locations: locationOptions,
    departments: departmentOptions,
    teams: teamOptions,
    employees: employeeOptions,
    workOrderStatuses: woStatusOptions,
  };
}

// ─── Filter Projects by Customer ─────────────────────────────────────────────
export function filterProjectsByCustomer(allProjects, customerId) {
  if (!customerId) return allProjects;
  return allProjects.filter((p) => p.customerId === customerId);
}

// ─── Filter Work Orders by Project ──────────────────────────────────────────
export function filterWorkOrdersByProject(allWorkOrders, projectId) {
  if (!projectId) return allWorkOrders;
  return allWorkOrders.filter((w) => w.projectId === projectId);
}

// ─── Filter Work Orders by Customer ──────────────────────────────────────────
export function filterWorkOrdersByCustomer(allWorkOrders, customerId) {
  if (!customerId) return allWorkOrders;
  return allWorkOrders.filter((w) => w.customerId === customerId);
}