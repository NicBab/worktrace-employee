import React from "react";
import { NavLink, Outlet, Link } from "react-router-dom";
import {
  HardHat, Home, ClipboardList, FileText, Wallet, Wrench, Clock, ArrowLeft, ShieldAlert,
} from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useOrg } from "@/lib/org/OrgContext";
import { EmployeeProvider, useEmployeeContext } from "@/components/employee/EmployeeContext";
import { cn } from "@/lib/utils";

const NAV = [
  { label: "Home", to: "/employee", icon: Home, end: true },
  { label: "My Work", to: "/employee/work", icon: ClipboardList },
  { label: "Reports", to: "/employee/reports", icon: FileText },
  { label: "Expenses", to: "/employee/expenses", icon: Wallet },
  { label: "Tools", to: "/employee/tools", icon: Wrench },
  { label: "Time & Pay", to: "/employee/pay", icon: Clock },
];

const BLOCKED_ROLES = ["Customer Portal User", "Read-Only Auditor"];

export default function EmployeeLayout() {
  return (
    <EmployeeProvider>
      <EmployeeShell />
    </EmployeeProvider>
  );
}

function EmployeeShell() {
  const { activeOrg } = useOrg();
  const { member, members, setMemberId, signedInRole } = useEmployeeContext();

  if (BLOCKED_ROLES.includes(signedInRole)) {
    return (
      <div className="min-h-screen grid place-items-center bg-background p-6">
        <div className="wt-surface p-8 max-w-md text-center space-y-3">
          <div className="grid place-items-center h-11 w-11 rounded-xl bg-destructive/10 text-destructive mx-auto">
            <ShieldAlert className="w-5 h-5" />
          </div>
          <h1 className="text-base font-medium">Employee portal access required</h1>
          <p className="text-sm text-muted-foreground">
            Your role ({signedInRole}) does not include field workspace access. Contact your administrator.
          </p>
          <Link to="/" className="inline-block text-sm text-primary hover:underline">Return to dashboard</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-30 border-b border-border bg-sidebar/95 backdrop-blur">
        <div className="mx-auto max-w-7xl px-4 lg:px-6 h-14 flex items-center gap-3">
          <span className="grid place-items-center h-8 w-8 rounded-lg bg-primary text-primary-foreground shrink-0">
            <HardHat className="w-4 h-4" />
          </span>
          <div className="min-w-0">
            <p className="text-sm font-semibold leading-tight truncate">WorkTrace</p>
            <p className="text-[11px] text-muted-foreground leading-tight truncate">
              Employee Portal · {activeOrg?.name}
            </p>
          </div>

          <div className="ml-auto flex items-center gap-2">
            <Select value={member?.id || ""} onValueChange={setMemberId}>
              <SelectTrigger className="h-8 w-[190px] text-xs">
                <SelectValue placeholder="Viewing as" />
              </SelectTrigger>
              <SelectContent>
                {members.map((m) => (
                  <SelectItem key={m.id} value={m.id} className="text-xs">
                    {m.firstName} {m.lastName} · {m.role}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Link
              to="/"
              className="hidden sm:inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Office
            </Link>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-4 lg:px-6 py-5 grid gap-5 lg:grid-cols-[210px_minmax(0,1fr)]">
        <nav className="lg:sticky lg:top-[4.75rem] lg:self-start">
          <div className="flex lg:flex-col gap-1 overflow-x-auto pb-1 lg:pb-0">
            {NAV.map(({ label, to, icon: Icon, end }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                className={({ isActive }) =>
                  cn(
                    "flex items-center gap-2 rounded-lg px-3 py-2 text-sm whitespace-nowrap transition-colors",
                    isActive
                      ? "bg-primary/10 text-primary font-medium"
                      : "text-muted-foreground hover:bg-accent/50 hover:text-foreground"
                  )
                }
              >
                <Icon className="w-4 h-4 shrink-0" /> {label}
              </NavLink>
            ))}
          </div>
        </nav>

        <main className="min-w-0 wt-animate-in">
          <Outlet />
        </main>
      </div>
    </div>
  );
}