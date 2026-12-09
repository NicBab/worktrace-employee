// React Query hooks for operational data.
// Pages consume these hooks — never call the SDK or service directly from a component.
// All queries are scoped to the active organization via useOrg().

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useOrg } from "@/lib/org/OrgContext";
import { useAuth } from "@/lib/AuthContext";
import { DEMO_TEAM } from "@/lib/data/demoData";
import * as svc from "@/lib/services/opsService";

// ─── Query keys ────────────────────────────────────────────────────────────────

const QK = {
  customers: (orgId) => ["customers", orgId],
  customer: (id) => ["customer", id],
  contacts: (orgId, customerId) => ["contacts", orgId, customerId],
  sites: (orgId, customerId) => ["sites", orgId, customerId],
  projects: (orgId) => ["projects", orgId],
  project: (id) => ["project", id],
  crews: (orgId) => ["crews", orgId],
  crew: (id) => ["crew", id],
  crewMembers: (orgId, crewId) => ["crewMembers", orgId, crewId],
  workOrders: (orgId) => ["workOrders", orgId],
  workOrder: (id) => ["workOrder", id],
  assignments: (orgId, woId) => ["assignments", orgId, woId],
  statusEvents: (orgId, woId) => ["statusEvents", orgId, woId],
  conflicts: (orgId, woId) => ["conflicts", orgId, woId],
  skills: (orgId) => ["skills", orgId],
  certTypes: (orgId) => ["certTypes", orgId],
  userSkills: (orgId, mid) => ["userSkills", orgId, mid],
  userCerts: (orgId, mid) => ["userCerts", orgId, mid],
  woTypes: (orgId) => ["woTypes", orgId],
};

// ─── Current member (matches signed-in user to demo team) ─────────────────────

export function useCurrentMember() {
  const { user, memberships } = useAuth();
  const { activeOrgId, membershipRoleName } = useOrg();
  const membership = memberships.find(m => m.organizationId === activeOrgId);
  return useQuery({
    queryKey: ["currentMember", user?.id, membership?.id, membershipRoleName],
    queryFn: () => ({ ...user, id: membership.id, userId: user.id, organizationId: activeOrgId, role: membershipRoleName, status: "active" }),
    enabled: !!user && !!membership,
  });
}

// ─── Customers ──────────────────────────────────────────────────────────────────

export function useCustomers() {
  const { activeOrgId } = useOrg();
  return useQuery({ queryKey: QK.customers(activeOrgId), queryFn: () => svc.listCustomers(activeOrgId) });
}
export function useCustomer(id) {
  return useQuery({ queryKey: QK.customer(id), queryFn: () => svc.getCustomer(id), enabled: !!id });
}
export function useContacts(customerId) {
  const { activeOrgId } = useOrg();
  return useQuery({ queryKey: QK.contacts(activeOrgId, customerId), queryFn: () => svc.listContactsByCustomer(activeOrgId, customerId), enabled: !!customerId });
}
export function useSites(customerId) {
  const { activeOrgId } = useOrg();
  return useQuery({ queryKey: QK.sites(activeOrgId, customerId), queryFn: () => svc.listSitesByCustomer(activeOrgId, customerId), enabled: !!customerId });
}
export function useCreateCustomer() {
  const qc = useQueryClient();
  const { activeOrgId } = useOrg();
  return useMutation({
    mutationFn: (data) => svc.createCustomer({ ...data, organizationId: activeOrgId }),
    onSuccess: () => { qc.invalidateQueries({ queryKey: QK.customers(activeOrgId) }); },
  });
}
export function useUpdateCustomer() {
  const qc = useQueryClient();
  const { activeOrgId } = useOrg();
  return useMutation({
    mutationFn: ({ id, data }) => svc.updateCustomer(id, data),
    onSuccess: () => { qc.invalidateQueries({ queryKey: QK.customers(activeOrgId) }); },
  });
}
export function useCreateContact() {
  const qc = useQueryClient();
  const { activeOrgId } = useOrg();
  return useMutation({
    mutationFn: ({ customerId, data }) => svc.createContact({ ...data, organizationId: activeOrgId, customerId }),
    onSuccess: (_r, { customerId }) => { qc.invalidateQueries({ queryKey: QK.contacts(activeOrgId, customerId) }); },
  });
}
export function useCreateSite() {
  const qc = useQueryClient();
  const { activeOrgId } = useOrg();
  return useMutation({
    mutationFn: ({ customerId, data }) => svc.createSite({ ...data, organizationId: activeOrgId, customerId }),
    onSuccess: (_r, { customerId }) => { qc.invalidateQueries({ queryKey: QK.sites(activeOrgId, customerId) }); },
  });
}

// ─── Projects ──────────────────────────────────────────────────────────────────

export function useProjects() {
  const { activeOrgId } = useOrg();
  return useQuery({ queryKey: QK.projects(activeOrgId), queryFn: () => svc.listProjects(activeOrgId) });
}
export function useProject(id) {
  return useQuery({ queryKey: QK.project(id), queryFn: () => svc.getProject(id), enabled: !!id });
}
export function useCreateProject() {
  const qc = useQueryClient();
  const { activeOrgId } = useOrg();
  return useMutation({
    mutationFn: (data) => svc.createProject({ ...data, organizationId: activeOrgId }),
    onSuccess: () => { qc.invalidateQueries({ queryKey: QK.projects(activeOrgId) }); },
  });
}
export function useUpdateProject() {
  const qc = useQueryClient();
  const { activeOrgId } = useOrg();
  return useMutation({
    mutationFn: ({ id, data }) => svc.updateProject(id, data),
    onSuccess: () => { qc.invalidateQueries({ queryKey: QK.projects(activeOrgId) }); },
  });
}

// ─── Crews ──────────────────────────────────────────────────────────────────────

export function useCrews() {
  const { activeOrgId } = useOrg();
  return useQuery({ queryKey: QK.crews(activeOrgId), queryFn: () => svc.listCrews(activeOrgId) });
}
export function useCrew(id) {
  return useQuery({ queryKey: QK.crew(id), queryFn: () => svc.getCrew(id), enabled: !!id });
}
export function useCrewMembers(crewId) {
  const { activeOrgId } = useOrg();
  return useQuery({ queryKey: QK.crewMembers(activeOrgId, crewId), queryFn: () => svc.listCrewMembers(activeOrgId, crewId), enabled: !!crewId });
}
export function useCreateCrew() {
  const qc = useQueryClient();
  const { activeOrgId } = useOrg();
  return useMutation({
    mutationFn: (data) => svc.createCrew({ ...data, organizationId: activeOrgId }),
    onSuccess: () => { qc.invalidateQueries({ queryKey: QK.crews(activeOrgId) }); },
  });
}

// ─── Work Orders ─────────────────────────────────────────────────────────────────

export function useWorkOrders() {
  const { activeOrgId } = useOrg();
  return useQuery({ queryKey: QK.workOrders(activeOrgId), queryFn: () => svc.listWorkOrders(activeOrgId) });
}
export function useWorkOrder(id) {
  return useQuery({ queryKey: QK.workOrder(id), queryFn: () => svc.getWorkOrder(id), enabled: !!id });
}
export function useAssignments(workOrderId) {
  const { activeOrgId } = useOrg();
  return useQuery({ queryKey: QK.assignments(activeOrgId, workOrderId), queryFn: () => svc.listAssignments(activeOrgId, workOrderId), enabled: !!workOrderId });
}
export function useStatusEvents(workOrderId) {
  const { activeOrgId } = useOrg();
  return useQuery({ queryKey: QK.statusEvents(activeOrgId, workOrderId), queryFn: () => svc.listStatusEvents(activeOrgId, workOrderId), enabled: !!workOrderId });
}
export function useMemberAssignments(membershipId) {
  const { activeOrgId } = useOrg();
  return useQuery({ queryKey: ["memberAssignments", activeOrgId, membershipId], queryFn: () => svc.listMemberAssignments(activeOrgId, membershipId), enabled: !!membershipId });
}
export function useConflicts(workOrderId) {
  const { activeOrgId } = useOrg();
  return useQuery({ queryKey: QK.conflicts(activeOrgId, workOrderId), queryFn: () => svc.listConflicts(activeOrgId, workOrderId) });
}
export function useWorkOrderTypes() {
  const { activeOrgId } = useOrg();
  return useQuery({ queryKey: QK.woTypes(activeOrgId), queryFn: () => svc.listWorkOrderTypes(activeOrgId) });
}
export function useCreateWorkOrder() {
  const qc = useQueryClient();
  const { activeOrgId } = useOrg();
  return useMutation({
    mutationFn: (data) => svc.createWorkOrder({ ...data, organizationId: activeOrgId }),
    onSuccess: () => { qc.invalidateQueries({ queryKey: QK.workOrders(activeOrgId) }); },
  });
}
export function useUpdateWorkOrder() {
  const qc = useQueryClient();
  const { activeOrgId } = useOrg();
  return useMutation({
    mutationFn: ({ id, data }) => svc.updateWorkOrder(id, data),
    onSuccess: (_r, { id }) => {
      qc.invalidateQueries({ queryKey: QK.workOrders(activeOrgId) });
      qc.invalidateQueries({ queryKey: QK.workOrder(id) });
    },
  });
}
export function useChangeWorkOrderStatus() {
  const qc = useQueryClient();
  const { activeOrgId } = useOrg();
  return useMutation({
    mutationFn: (params) => svc.changeWorkOrderStatus(params),
    onSuccess: (_r, { workOrder }) => {
      qc.invalidateQueries({ queryKey: QK.workOrders(activeOrgId) });
      qc.invalidateQueries({ queryKey: QK.workOrder(workOrder.id) });
      qc.invalidateQueries({ queryKey: QK.statusEvents(activeOrgId, workOrder.id) });
    },
  });
}
export function useAddAssignment() {
  const qc = useQueryClient();
  const { activeOrgId } = useOrg();
  return useMutation({
    mutationFn: (data) => svc.addAssignment({ ...data, organizationId: activeOrgId }),
    onSuccess: (_r, { workOrderId }) => {
      qc.invalidateQueries({ queryKey: QK.assignments(activeOrgId, workOrderId) });
      qc.invalidateQueries({ queryKey: QK.workOrders(activeOrgId) });
    },
  });
}
export function useAcknowledgeAssignment() {
  const qc = useQueryClient();
  const { activeOrgId } = useOrg();
  return useMutation({
    mutationFn: ({ id, workOrderId }) => svc.acknowledgeAssignment(id).then(() => workOrderId),
    onSuccess: (_r, { workOrderId }) => {
      qc.invalidateQueries({ queryKey: QK.assignments(activeOrgId, workOrderId) });
      qc.invalidateQueries({ queryKey: QK.workOrders(activeOrgId) });
    },
  });
}
export function useDeclineAssignment() {
  const qc = useQueryClient();
  const { activeOrgId } = useOrg();
  return useMutation({
    mutationFn: ({ id, reason, workOrderId }) => svc.declineAssignment(id, reason).then(() => workOrderId),
    onSuccess: (_r, { workOrderId }) => {
      qc.invalidateQueries({ queryKey: QK.assignments(activeOrgId, workOrderId) });
      qc.invalidateQueries({ queryKey: QK.workOrders(activeOrgId) });
    },
  });
}
export function useOverrideConflict() {
  const qc = useQueryClient();
  const { activeOrgId } = useOrg();
  return useMutation({
    mutationFn: ({ id, reason, overriddenBy, overriddenByMembershipId, workOrderId }) =>
      svc.overrideConflict(id, { reason, overriddenBy, overriddenByMembershipId }).then(() => workOrderId),
    onSuccess: (_r, { workOrderId }) => {
      qc.invalidateQueries({ queryKey: QK.conflicts(activeOrgId, workOrderId) });
      qc.invalidateQueries({ queryKey: QK.workOrders(activeOrgId) });
    },
  });
}

// ─── Skills & Certifications ────────────────────────────────────────────────────

export function useSkills() {
  const { activeOrgId } = useOrg();
  return useQuery({ queryKey: QK.skills(activeOrgId), queryFn: () => svc.listSkills(activeOrgId) });
}
export function useCertificationTypes() {
  const { activeOrgId } = useOrg();
  return useQuery({ queryKey: QK.certTypes(activeOrgId), queryFn: () => svc.listCertificationTypes(activeOrgId) });
}
export function useUserSkills(membershipId) {
  const { activeOrgId } = useOrg();
  return useQuery({ queryKey: QK.userSkills(activeOrgId, membershipId), queryFn: () => svc.listUserSkills(activeOrgId, membershipId), enabled: !!membershipId });
}
export function useUserCerts(membershipId) {
  const { activeOrgId } = useOrg();
  return useQuery({ queryKey: QK.userCerts(activeOrgId, membershipId), queryFn: () => svc.listUserCertifications(activeOrgId, membershipId), enabled: !!membershipId });
}

// ─── Team (demo data — no real User records can be created) ─────────────────────

export function useTeam() {
  return useQuery({ queryKey: ["team"], queryFn: () => DEMO_TEAM });
}