"use client";
import React, { useMemo, useState } from "react";
import { format, startOfWeek, endOfWeek, startOfMonth, endOfMonth, subWeeks } from "date-fns";
import { Clock, Wallet, TrendingUp } from "lucide-react";
import SectionCard from "@/components/shared/SectionCard";
import { Input } from "@/components/ui/input";
import EmployeeNumberingCard from "@/components/employee/EmployeeNumberingCard";
import { useEmployeeContext } from "@/components/employee/EmployeeContext";
import { useMemberLaborEntries, useMemberExpenses, useLaborRates } from "@/lib/hooks/useEmployee";
import { formatCurrency, formatDate } from "@/lib/format";
import { cn } from "@/lib/utils";

const PRESETS = [
  { key: "this_week", label: "This week" },
  { key: "last_week", label: "Last week" },
  { key: "this_month", label: "This month" },
  { key: "custom", label: "Custom" },
];

function rangeFor(key) {
  const now = new Date();
  if (key === "last_week") {
    const start = startOfWeek(subWeeks(now, 1), { weekStartsOn: 1 });
    return { from: format(start, "yyyy-MM-dd"), to: format(endOfWeek(start, { weekStartsOn: 1 }), "yyyy-MM-dd") };
  }
  if (key === "this_month") {
    return { from: format(startOfMonth(now), "yyyy-MM-dd"), to: format(endOfMonth(now), "yyyy-MM-dd") };
  }
  return {
    from: format(startOfWeek(now, { weekStartsOn: 1 }), "yyyy-MM-dd"),
    to: format(endOfWeek(now, { weekStartsOn: 1 }), "yyyy-MM-dd"),
  };
}

export default function EmployeePay() {
  const { member } = useEmployeeContext();
  const [preset, setPreset] = useState("this_week");
  const [range, setRange] = useState(() => rangeFor("this_week"));

  const { data: labor } = useMemberLaborEntries(member?.id, range);
  const { data: expenses } = useMemberExpenses(member?.id);
  const { data: rates } = useLaborRates();

  const applyPreset = (key) => {
    setPreset(key);
    if (key !== "custom") setRange(rangeFor(key));
  };

  const rateFor = (entry) => {
    const list = rates || [];
    return (
      list.find((r) => r.membershipId === member?.id) ||
      list.find(
        (r) =>
          (r.laborClassificationName || "").toLowerCase() ===
          (entry.laborClassification || "").toLowerCase()
      ) ||
      null
    );
  };

  const totals = useMemo(() => {
    const base = { regular: 0, overtime: 0, doubleTime: 0, total: 0, earnings: 0, rated: false };
    (labor || []).forEach((entry) => {
      base.regular += Number(entry.regularHours || 0);
      base.overtime += Number(entry.overtimeHours || 0);
      base.doubleTime += Number(entry.doubleTimeHours || 0);
      base.total += Number(entry.totalHours || 0);
      const rate = rateFor(entry);
      if (rate) {
        base.rated = true;
        base.earnings +=
          Number(entry.regularHours || 0) * Number(rate.regularUnitPrice || 0) +
          Number(entry.overtimeHours || 0) * Number(rate.overtimeUnitPrice || 0) +
          Number(entry.doubleTimeHours || 0) * Number(rate.doubleTimeUnitPrice || 0);
      }
    });
    return base;
  }, [labor, rates, member]);

  const reimbursements = (expenses || []).filter(
    (e) =>
      ["approved", "reimbursed"].includes(e.approvalStatus) &&
      (!range.from || String(e.expenseDate || "") >= range.from) &&
      (!range.to || String(e.expenseDate || "") <= range.to)
  );
  const reimbursementTotal = reimbursements.reduce((sum, e) => sum + Number(e.amount || 0), 0);

  const rows = [...(labor || [])].sort((a, b) => String(b.workDate).localeCompare(String(a.workDate)));

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-semibold">Time & Pay</h1>
        <p className="text-sm text-muted-foreground">Your hours, overtime, reimbursements, and earnings.</p>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {PRESETS.map((p) => (
          <button
            key={p.key}
            onClick={() => applyPreset(p.key)}
            className={cn(
              "h-8 px-3 rounded-lg border text-xs transition-colors",
              preset === p.key
                ? "border-primary/40 bg-primary/10 text-primary font-medium"
                : "border-border text-muted-foreground hover:bg-accent/50"
            )}
          >
            {p.label}
          </button>
        ))}
        {preset === "custom" && (
          <div className="flex items-center gap-1.5">
            <Input type="date" value={range.from} onChange={(e) => setRange((r) => ({ ...r, from: e.target.value }))} className="h-8 w-[135px] text-xs" />
            <span className="text-xs text-muted-foreground">to</span>
            <Input type="date" value={range.to} onChange={(e) => setRange((r) => ({ ...r, to: e.target.value }))} className="h-8 w-[135px] text-xs" />
          </div>
        )}
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <Kpi label="Total hours" value={totals.total.toFixed(1)} icon={Clock} />
        <Kpi label="Overtime" value={totals.overtime.toFixed(1)} icon={Clock} />
        <Kpi label="Reimbursements" value={formatCurrency(reimbursementTotal)} icon={Wallet} />
        <Kpi
          label="Est. earnings"
          value={totals.rated ? formatCurrency(totals.earnings) : "—"}
          icon={TrendingUp}
          hint={totals.rated ? undefined : "No labor rate on file"}
        />
      </div>

      <SectionCard
        title="Labor history"
        description={`${formatDate(range.from, "MMM d")} – ${formatDate(range.to, "MMM d, yyyy")}`}
        noBodyPadding
      >
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs text-muted-foreground border-b border-border">
                <th className="px-3 py-2 font-medium">Date</th>
                <th className="px-3 py-2 font-medium">Classification</th>
                <th className="px-3 py-2 font-medium text-right">Regular</th>
                <th className="px-3 py-2 font-medium text-right">OT</th>
                <th className="px-3 py-2 font-medium text-right">DT</th>
                <th className="px-3 py-2 font-medium text-right">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {rows.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-10 text-center text-sm text-muted-foreground">
                    No labor entries in this period.
                  </td>
                </tr>
              ) : (
                rows.map((entry) => (
                  <tr key={entry.id} className="hover:bg-accent/30 transition-colors">
                    <td className="px-3 py-2.5 text-xs text-muted-foreground">{formatDate(entry.workDate, "MMM d, yyyy")}</td>
                    <td className="px-3 py-2.5 text-xs">{entry.laborClassification || entry.crewRole || "—"}</td>
                    <td className="px-3 py-2.5 text-xs text-right tabular-nums">{Number(entry.regularHours || 0).toFixed(1)}</td>
                    <td className="px-3 py-2.5 text-xs text-right tabular-nums">{Number(entry.overtimeHours || 0).toFixed(1)}</td>
                    <td className="px-3 py-2.5 text-xs text-right tabular-nums">{Number(entry.doubleTimeHours || 0).toFixed(1)}</td>
                    <td className="px-3 py-2.5 text-xs text-right tabular-nums font-medium">{Number(entry.totalHours || 0).toFixed(1)}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </SectionCard>

      <EmployeeNumberingCard />
    </div>
  );
}

function Kpi({ label, value, icon: Icon, hint }) {
  return (
    <div className="wt-surface p-3">
      <div className="flex items-center gap-1.5 text-muted-foreground">
        <Icon className="w-3.5 h-3.5" />
        <span className="text-[11px] uppercase tracking-wide">{label}</span>
      </div>
      <p className="mt-1 text-xl font-semibold tabular-nums">{value}</p>
      {hint && <p className="text-[11px] text-muted-foreground mt-0.5">{hint}</p>}
    </div>
  );
}