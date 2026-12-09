import React, { createContext, useContext } from "react";
import { useCurrentMember } from "@/lib/hooks/useOps";
import { useEmployeePermissions } from "@/lib/hooks/useEmployee";
const EmployeeCtx = createContext(null);
export function EmployeeProvider({children}) {
 const {data:member}=useCurrentMember();
 const {can,roleName}=useEmployeePermissions(member);
 return <EmployeeCtx.Provider value={{member,members:member?[member]:[],setMemberId:()=>{},can,roleName,signedInRole:member?.role||"",isFieldRole:["Technician","Foreman","Field Supervisor"].includes(member?.role)}}>{children}</EmployeeCtx.Provider>;
}
export function useEmployeeContext(){const ctx=useContext(EmployeeCtx);if(!ctx)throw new Error("EmployeeProvider required");return ctx;}
