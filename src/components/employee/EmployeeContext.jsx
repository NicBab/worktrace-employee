import React, { createContext, useContext, useMemo, useState } from "react";
import { useTeam, useCurrentMember } from "@/lib/hooks/useOps";
import { useEmployeePermissions } from "@/lib/hooks/useEmployee";

const FIELD_ROLES = ["Technician", "Foreman", "Field Supervisor"];
const EmployeeCtx = createContext(null);

// Provides the employee whose portal is open. Defaults to the signed-in member
// when they are field staff, otherwise the first active field team member, and
// can be switched from the portal header (supervisors previewing their crews).
export function EmployeeProvider({ children }) {
  const { data: team } = useTeam();
  const { data: me } = useCurrentMember();
  const [memberId, setMemberId] = useState(null);

  const members = useMemo(
    () => (team || []).filter((m) => m.status === "active"),
    [team]
  );

  const defaultMember = useMemo(() => {
    if (!members.length) return me || null;
    const self = members.find((m) => m.id === me?.id);
    if (self && FIELD_ROLES.includes(self.role)) return self;
    return members.find((m) => FIELD_ROLES.includes(m.role)) || self || members[0];
  }, [members, me]);

  const member = useMemo(
    () => members.find((m) => m.id === memberId) || defaultMember,
    [members, memberId, defaultMember]
  );

  const { can, roleName } = useEmployeePermissions(member);

  const value = useMemo(
    () => ({
      member,
      members,
      setMemberId,
      can,
      roleName,
      signedInRole: me?.role || "",
      isFieldRole: FIELD_ROLES.includes(member?.role),
    }),
    [member, members, can, roleName, me]
  );

  return <EmployeeCtx.Provider value={value}>{children}</EmployeeCtx.Provider>;
}

export function useEmployeeContext() {
  const ctx = useContext(EmployeeCtx);
  if (!ctx) throw new Error("useEmployeeContext must be used inside EmployeeProvider");
  return ctx;
}