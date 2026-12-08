import React, { useState, useEffect } from "react";
import { cn } from "@/lib/utils";
import { RefreshCw, Download, Info, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { DATE_RANGE_PRESETS } from "@/lib/analytics/analyticsConfig";
import { useQuery } from "@tanstack/react-query";
import { loadAnalyticsFilterOptions } from "@/lib/analytics/analyticsFilters";
import { useOrg } from "@/lib/org/OrgContext";

export default function AnalyticsToolbar({
  range,
  onRangeChange,
  dataThrough,
  onRefresh,
  isRefreshing,
  onExport,
  filters = {},
  onFiltersChange,
}) {
  const { activeOrgId } = useOrg();
  const [showFilters, setShowFilters] = useState(false);

  const { data: filterOptions } = useQuery({
    queryKey: ["analytics-filter-options", activeOrgId],
    queryFn: () => loadAnalyticsFilterOptions(activeOrgId),
    enabled: !!activeOrgId && !!onFiltersChange,
    staleTime: 120000,
  });

  const formattedThrough = dataThrough ? new Date(dataThrough).toLocaleString("en-US", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" }) : "—";

  const opts = filterOptions || {};
  const hasActiveFilters = Object.values(filters).some((v) => v);

  // Cascade: when customer changes, filter projects
  const filteredProjects = filters.customerId
    ? (opts.projects || []).filter((p) => p.id && true) // projects are already loaded; we'd need customerId on project options
    : (opts.projects || []);

  const updateFilter = (key, value) => {
    const newFilters = { ...filters };
    if (value) newFilters[key] = value;
    else delete newFilters[key];
    // Clear dependent filters
    if (key === "customerId") {
      delete newFilters.projectId;
    }
    onFiltersChange(newFilters);
  };

  const clearFilters = () => onFiltersChange({});

  return (
    <div className="space-y-2">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div className="flex items-center gap-2 flex-wrap">
          <Select value={range} onValueChange={onRangeChange}>
            <SelectTrigger className="h-8 w-36 text-xs"><SelectValue /></SelectTrigger>
            <SelectContent>
              {DATE_RANGE_PRESETS.map((p) => <SelectItem key={p.key} value={p.key}>{p.label}</SelectItem>)}
            </SelectContent>
          </Select>
          {onFiltersChange && (
            <Button variant={showFilters ? "secondary" : "outline"} size="sm" className="h-8 text-xs gap-1.5" onClick={() => setShowFilters(!showFilters)}>
              Filters {hasActiveFilters && <span className="ml-1 inline-flex items-center justify-center w-4 h-4 rounded-full bg-primary text-primary-foreground text-[9px] font-bold">{Object.values(filters).filter(Boolean).length}</span>}
            </Button>
          )}
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <Info className="w-3 h-3" />
            <span>Data through: <span className="text-foreground font-medium">{formattedThrough}</span></span>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {onExport && (
            <Button variant="outline" size="sm" onClick={onExport} className="gap-1.5">
              <Download className="w-3.5 h-3.5" /> Export
            </Button>
          )}
          {onRefresh && (
            <Button variant="outline" size="sm" onClick={onRefresh} disabled={isRefreshing} className="gap-1.5">
              <RefreshCw className={cn("w-3.5 h-3.5", isRefreshing && "animate-spin")} />
              {isRefreshing ? "Refreshing..." : "Refresh"}
            </Button>
          )}
        </div>
      </div>

      {showFilters && onFiltersChange && (
        <div className="flex flex-wrap items-center gap-2 p-3 rounded-lg border border-border bg-muted/20">
          <Select value={filters.customerId || ""} onValueChange={(v) => updateFilter("customerId", v === "__all" ? "" : v)}>
            <SelectTrigger className="h-8 w-40 text-xs"><SelectValue placeholder="All Customers" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="__all">All Customers</SelectItem>
              {(opts.customers || []).map((c) => <SelectItem key={c.id} value={c.id}>{c.label}</SelectItem>)}
            </SelectContent>
          </Select>

          <Select value={filters.projectId || ""} onValueChange={(v) => updateFilter("projectId", v === "__all" ? "" : v)}>
            <SelectTrigger className="h-8 w-40 text-xs"><SelectValue placeholder="All Projects" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="__all">All Projects</SelectItem>
              {(opts.projects || []).map((p) => <SelectItem key={p.id} value={p.id}>{p.label}</SelectItem>)}
            </SelectContent>
          </Select>

          {(opts.departments || []).length > 0 && (
            <Select value={filters.department || ""} onValueChange={(v) => updateFilter("department", v === "__all" ? "" : v)}>
              <SelectTrigger className="h-8 w-36 text-xs"><SelectValue placeholder="All Depts" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="__all">All Departments</SelectItem>
                {(opts.departments || []).map((d) => <SelectItem key={d.id} value={d.id}>{d.label}</SelectItem>)}
              </SelectContent>
            </Select>
          )}

          {(opts.teams || []).length > 0 && (
            <Select value={filters.teamId || ""} onValueChange={(v) => updateFilter("teamId", v === "__all" ? "" : v)}>
              <SelectTrigger className="h-8 w-36 text-xs"><SelectValue placeholder="All Teams" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="__all">All Teams</SelectItem>
                {(opts.teams || []).map((t) => <SelectItem key={t.id} value={t.id}>{t.label}</SelectItem>)}
              </SelectContent>
            </Select>
          )}

          <Select value={filters.employeeId || ""} onValueChange={(v) => updateFilter("employeeId", v === "__all" ? "" : v)}>
            <SelectTrigger className="h-8 w-40 text-xs"><SelectValue placeholder="All Employees" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="__all">All Employees</SelectItem>
              {(opts.employees || []).map((e) => <SelectItem key={e.id} value={e.id}>{e.label}</SelectItem>)}
            </SelectContent>
          </Select>

          <Select value={filters.woStatus || ""} onValueChange={(v) => updateFilter("woStatus", v === "__all" ? "" : v)}>
            <SelectTrigger className="h-8 w-36 text-xs"><SelectValue placeholder="WO Status" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="__all">All WO Statuses</SelectItem>
              {(opts.workOrderStatuses || []).map((s) => <SelectItem key={s.id} value={s.id}>{s.label}</SelectItem>)}
            </SelectContent>
          </Select>

          {hasActiveFilters && (
            <Button variant="ghost" size="sm" className="h-8 text-xs gap-1 text-muted-foreground" onClick={clearFilters}>
              <X className="w-3 h-3" /> Clear
            </Button>
          )}
        </div>
      )}
    </div>
  );
}