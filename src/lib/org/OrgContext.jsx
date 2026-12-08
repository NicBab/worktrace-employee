import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { useAuth } from "@/lib/AuthContext";
import { DEMO_ORGANIZATIONS, DEMO_TEAM } from "@/lib/data/demoData";
import { SYSTEM_ROLES, rolePermissionsFor, hasPermission } from "@/lib/permissions";
import { isFeatureEntitled, isModuleEntitled, seatSummary } from "@/lib/entitlements";

const OrgContext = createContext();

// Centralized organization context: active org, memberships, role, permissions, entitlements.
// In a future sprint, memberships will be loaded from the Membership entity scoped to the
// current user; for now we derive from demo data keyed to the signed-in user.
export function OrgProvider({ children }) {
  const { user } = useAuth();
  const [activeOrgId, setActiveOrgId] = useState(() => localStorage.getItem("wt-active-org") || DEMO_ORGANIZATIONS[0].id);

  useEffect(() => {
    localStorage.setItem("wt-active-org", activeOrgId);
  }, [activeOrgId]);

  // Derive a role for the signed-in user within the active org. Demo: current user is Owner.
  const membershipRoleName = useMemo(() => {
    if (user?.role === "admin" || !user) return "Owner";
    return "Owner";
  }, [user]);

  // Plan changes made from the Subscription page persist per organization.
  const [planOverrides, setPlanOverrides] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("wt-plan-overrides") || "{}");
    } catch {
      return {};
    }
  });

  const organizations = useMemo(
    () =>
      DEMO_ORGANIZATIONS.map((o) =>
        planOverrides[o.id] ? { ...o, subscriptionPlan: planOverrides[o.id] } : o
      ),
    [planOverrides]
  );

  const activeOrg = useMemo(
    () => organizations.find((o) => o.id === activeOrgId) || organizations[0],
    [organizations, activeOrgId]
  );

  const activeUserCount = useMemo(
    () => DEMO_TEAM.filter((m) => m.status === "active").length,
    []
  );

  const seats = useMemo(
    () => seatSummary(activeOrg.subscriptionPlan, activeUserCount),
    [activeOrg, activeUserCount]
  );

  const changePlan = useCallback(
    (planKey) => {
      setPlanOverrides((prev) => {
        const next = { ...prev, [activeOrgId]: planKey };
        localStorage.setItem("wt-plan-overrides", JSON.stringify(next));
        return next;
      });
    },
    [activeOrgId]
  );

  const permissions = useMemo(() => rolePermissionsFor(membershipRoleName), [membershipRoleName]);

  const value = useMemo(
    () => ({
      organizations,
      activeOrg,
      activeOrgId,
      setActiveOrgId,
      teamMembers: DEMO_TEAM,
      activeUserCount,
      seats,
      changePlan,
      membershipRoleName,
      permissions,
      can: (module, action) => hasPermission(permissions, module, action),
      canUseFeature: (featureKey) => isFeatureEntitled(activeOrg.subscriptionPlan, featureKey),
      isModuleEntitled: (moduleKey) => isModuleEntitled(activeOrg.subscriptionPlan, moduleKey),
      isOwnerOrAdmin: ["Owner", "Administrator"].includes(membershipRoleName),
      roles: SYSTEM_ROLES,
    }),
    [organizations, activeOrg, activeOrgId, activeUserCount, seats, changePlan, permissions, membershipRoleName]
  );

  return <OrgContext.Provider value={value}>{children}</OrgContext.Provider>;
}

export function useOrg() {
  const ctx = useContext(OrgContext);
  if (!ctx) throw new Error("useOrg must be used within OrgProvider");
  return ctx;
}