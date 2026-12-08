"use client";
import React, { useMemo } from "react";
import { Link } from "@/lib/navigation";
import { format, startOfWeek, endOfWeek } from "date-fns";
import {
  ClipboardList, FileText, ShieldCheck, Wallet, Wrench, ArrowRight, Clock,
} from "lucide-react";
import SectionCard from "@/components/shared/SectionCard";
import { WOStatusBadge } from "@/components/ops/StatusBadges";
import { useEmployeeContext } from "@/components/employee/EmployeeContext";
import {
  useAssignedWorkOrders, useMemberDlrs, useMemberJsas, useMemberExpenses, useMemberLaborEntries,
} from "@/lib/hooks/useEmployee";
import { formatCurrency, formatDate, formatTime } from "@/lib/format";

const ACTIVE_STATUSES = ["dispatched", "in_progress", "scheduled", "waiting"];

export default function EmployeeHome() {
  const { member, can } = useEmployeeContext();

  const week = useMemo(() => {
    const now = new Date();
    return {
      from: format(startOfWeek(now, { weekStartsOn: 1 }), "yyyy-MM-dd"),
      to: format(endOfWeek(now, { weekStartsOn: 1 }), "yyyy-MM-dd"),
    };
  }, []);

  const { data: assigned } = useAssignedWorkOrders(member?.id);
  const { data: dlrs } = useMemberDlrs(member?.id);
  const { data: jsas } = useMemberJsas(member?.id);
  const { data: expenses } = useMemberExpenses(member?.id);
  const { data: labor } = useMemberLaborEntries(member?.id, week);

  const openJobs = (assigned || []).filter((wo) => ACTIVE_STATUSES.includes(wo.status));
  const openReports = [
    ...(dlrs || []).filter((r) => ["draft", "in_progress", "crew_complete", "revision_required"].includes(r.status)),
    ...(jsas || []).filter((r) => ["draft", "in_progress", "revision_required"].includes(r.status)),
  ];
  const pendingExpenses = (expenses || []).filter((e) => ["submitted", "draft"].includes(e.approvalStatus));
  const pendingTotal = pendingExpenses.reduce((sum, e) => sum + Number(e.amount || 0), 0);
  const weekHours = (labor || []).reduce((sum, e) => sum + Number(e.totalHours || 0), 0);

  const upcoming = [...openJobs]
    .sort((a, b) => String(a.scheduledStartAt || "").localeCompare(String(b.scheduledStartAt || "")))
    .slice(0, 5);

  const actions = [
    { label: "Daily Labor Report", to: "/employee/reports?new=dlr", icon: FileText, allowed: can("dlr", "create") },
    { label: "Safety Report", to: "/employee/reports?new=jsa", icon: ShieldCheck, allowed: can("safety", "create") },
    { label: "Submit Expense", to: "/employee/expenses?new=expense", icon: Wallet, allowed: can("expenses", "create") },
    { label: "Check Out Tool", to: "/employee/tools", icon: Wrench, allowed: can("tools", "checkout") || can("assets", "checkout") },
  ].filter((a) => a.allowed);

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-semibold">
          {greeting()}, {member?.firstName || "there"}
        </h1>
        <p className="text-sm text-muted-foreground">
          {member?.role} · Week of {formatDate(week.from, "MMM d")} – {formatDate(week.to, "MMM d")}
        </p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <Stat label="Active jobs" value={openJobs.length} icon={ClipboardList} />
        <Stat label="Hours this week" value={weekHours.toFixed(1)} icon={Clock} />
        <Stat label="Open reports" value={openReports.length} icon={FileText} />
        <Stat label="Pending expenses" value={formatCurrency(pendingTotal)} icon={Wallet} />
      </div>

      {actions.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {actions.map(({ label, to, icon: Icon }) => (
            <Link
              key={to}
              to={to}
              className="wt-surface p-3 flex flex-col gap-2 hover:border-primary/40 hover:bg-accent/30 transition-colors"
            >
              <Icon className="w-4 h-4 text-primary" />
              <span className="text-xs font-medium leading-tight">{label}</span>
            </Link>
          ))}
        </div>
      )}

      <SectionCard
        title="My work"
        description="Assigned jobs in dispatch and on site"
        actions={
          <Link to="/employee/work" className="text-xs text-primary hover:underline inline-flex items-center gap-1">
            View all <ArrowRight className="w-3 h-3" />
          </Link>
        }
        noBodyPadding
      >
        {upcoming.length === 0 ? (
          <p className="px-4 py-8 text-center text-sm text-muted-foreground">No active assignments.</p>
        ) : (
          <div className="divide-y divide-border">
            {upcoming.map((wo) => (
              <Link key={wo.id} to={`/mobile/work-orders/${wo.id}`} className="block px-4 py-3 hover:bg-accent/40 transition-colors">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs font-medium text-primary">{wo.workOrderNumber}</span>
                  <WOStatusBadge status={wo.status} />
                  {wo.scheduledStartAt && (
                    <span className="ml-auto text-[11px] text-muted-foreground">
                      {formatDate(wo.scheduledStartAt)} · {formatTime(wo.scheduledStartAt)}
                    </span>
                  )}
                </div>
                <p className="text-sm mt-0.5 truncate">{wo.title || "Untitled job"}</p>
                <p className="text-xs text-muted-foreground truncate">
                  {wo.customerName || "No customer"}{wo.siteName ? ` · ${wo.siteName}` : ""}
                </p>
              </Link>
            ))}
          </div>
        )}
      </SectionCard>
    </div>
  );
}

function Stat({ label, value, icon: Icon }) {
  return (
    <div className="wt-surface p-3">
      <div className="flex items-center gap-1.5 text-muted-foreground">
        <Icon className="w-3.5 h-3.5" />
        <span className="text-[11px] uppercase tracking-wide">{label}</span>
      </div>
      <p className="mt-1 text-xl font-semibold tabular-nums">{value}</p>
    </div>
  );
}

function greeting() {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 18) return "Good afternoon";
  return "Good evening";
}