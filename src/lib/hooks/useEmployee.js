// React Query hooks for the employee portal. Permissions derive from the
// viewing member's role so each employee sees only what their role allows.

import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { useOrg } from "@/lib/org/OrgContext";
import { rolePermissionsFor, hasPermission } from "@/lib/permissions";
import * as svc from "@/lib/services/employeeService";
import * as financeSvc from "@/lib/services/financeService";
import * as resourceSvc from "@/lib/services/resourceService";

const QK = {
  assigned: (orgId, memberId) => ["employee", "assigned", orgId, memberId],
  projects: (orgId, memberId) => ["employee", "projects", orgId, memberId],
  dlrs: (orgId, memberId) => ["employee", "dlrs", orgId, memberId],
  jsas: (orgId, memberId) => ["employee", "jsas", orgId, memberId],
  checkouts: (orgId, memberId) => ["toolCheckouts", orgId, { membershipId: memberId }],
  pos: (orgId, memberId) => ["employee", "pos", orgId, memberId],
  labor: (orgId, memberId, range) => ["employee", "labor", orgId, memberId, range],
  rates: (orgId) => ["laborRates", orgId],
  expenses: (orgId, memberId) => ["expenses", orgId, { membershipId: memberId }],
};

export function useAssignedWorkOrders(membershipId) {
  const { activeOrgId } = useOrg();
  return useQuery({
    queryKey: QK.assigned(activeOrgId, membershipId),
    queryFn: () => svc.listAssignedWorkOrders(activeOrgId, membershipId),
    enabled: !!membershipId,
  });
}

export function useAuthorizedProjects(membershipId) {
  const { activeOrgId } = useOrg();
  return useQuery({
    queryKey: QK.projects(activeOrgId, membershipId),
    queryFn: () => svc.listAuthorizedProjects(activeOrgId, membershipId),
    enabled: !!membershipId,
  });
}

export function useMemberDlrs(membershipId) {
  const { activeOrgId } = useOrg();
  return useQuery({
    queryKey: QK.dlrs(activeOrgId, membershipId),
    queryFn: () => svc.listMemberDlrs(activeOrgId, membershipId),
    enabled: !!membershipId,
  });
}

export function useMemberJsas(membershipId) {
  const { activeOrgId } = useOrg();
  return useQuery({
    queryKey: QK.jsas(activeOrgId, membershipId),
    queryFn: () => svc.listMemberJsas(activeOrgId, membershipId),
    enabled: !!membershipId,
  });
}

export function useMemberExpenses(membershipId) {
  const { activeOrgId } = useOrg();
  return useQuery({
    queryKey: QK.expenses(activeOrgId, membershipId),
    queryFn: () => financeSvc.listExpenses(activeOrgId, { membershipId }),
    enabled: !!membershipId,
  });
}

export function useMemberCheckouts(membershipId) {
  const { activeOrgId } = useOrg();
  return useQuery({
    queryKey: QK.checkouts(activeOrgId, membershipId),
    queryFn: () => resourceSvc.listToolCheckouts(activeOrgId, { membershipId }),
    enabled: !!membershipId,
  });
}

export function useMemberPurchaseOrders(membershipId) {
  const { activeOrgId } = useOrg();
  return useQuery({
    queryKey: QK.pos(activeOrgId, membershipId),
    queryFn: () => svc.listMemberPurchaseOrders(activeOrgId, membershipId),
    enabled: !!membershipId,
  });
}

export function useMemberLaborEntries(membershipId, range) {
  const { activeOrgId } = useOrg();
  return useQuery({
    queryKey: QK.labor(activeOrgId, membershipId, range),
    queryFn: () => svc.listMemberLaborEntries(activeOrgId, membershipId, range),
    enabled: !!membershipId,
  });
}

export function useLaborRates() {
  const { activeOrgId } = useOrg();
  return useQuery({ queryKey: QK.rates(activeOrgId), queryFn: () => svc.listLaborRates(activeOrgId) });
}

export function useEmployeePermissions(member) {
  return useMemo(() => {
    const permissions = rolePermissionsFor(member?.role);
    return {
      permissions,
      can: (module, action) => hasPermission(permissions, module, action),
      roleName: member?.role || "",
    };
  }, [member]);
}