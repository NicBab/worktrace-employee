import React from "react";
import { Search, X, SlidersHorizontal } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { countActiveFilters, REPORT_SORT_OPTIONS } from "@/lib/reports/reportFilters";

const selectClass =
  "h-9 w-full rounded-md border border-input bg-transparent px-2 text-xs text-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring";

function FilterSelect({ label, value, onChange, options }) {
  return (
    <label className="block">
      <span className="sr-only">{label}</span>
      <select
        value={value || ""}
        onChange={(e) => onChange(e.target.value)}
        className={cn(selectClass, value && "border-primary/40 text-primary")}
        title={label}
      >
        <option value="">{label}</option>
        {options.map((o) => (
          <option key={o.value} value={o.value}>{o.label}</option>
        ))}
      </select>
    </label>
  );
}

export default function ReportFilterBar({
  search,
  onSearchChange,
  filters,
  onFilterChange,
  onClear,
  employees = [],
  jobs = [],
  customers = [],
  projects = [],
  reportTypes = [],
  statuses = [],
  sortKey,
  sortDirection,
  onSortChange,
  children,
}) {
  const activeCount = countActiveFilters(filters);
  const set = (patch) => onFilterChange({ ...filters, ...patch });

  return (
    <div className="wt-surface p-3 space-y-2.5">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
          <Input
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search reports by employee, job #, customer, project…"
            className="h-9 pl-9 pr-8"
          />
          {search && (
            <button
              type="button"
              onClick={() => onSearchChange("")}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
              aria-label="Clear search"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1.5">
            <span className="text-xs text-muted-foreground hidden sm:inline">Sort</span>
            <select
              value={sortKey}
              onChange={(e) => onSortChange(e.target.value, sortDirection)}
              className={cn(selectClass, "w-auto min-w-[92px]")}
              aria-label="Sort by"
            >
              {REPORT_SORT_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>{o.label}</option>
              ))}
            </select>
            <button
              type="button"
              onClick={() => onSortChange(sortKey, sortDirection === "asc" ? "desc" : "asc")}
              className="h-9 rounded-md border border-input px-2 text-xs text-muted-foreground hover:bg-accent"
              aria-label={sortDirection === "asc" ? "Sort descending" : "Sort ascending"}
            >
              {sortDirection === "asc" ? "↑" : "↓"}
            </button>
          </div>
          {children}
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-2">
        <FilterSelect
          label="Employee"
          value={filters.employee}
          onChange={(v) => set({ employee: v })}
          options={employees.map((e) => ({ value: e, label: e }))}
        />
        <FilterSelect
          label="Job #"
          value={filters.jobNumber}
          onChange={(v) => set({ jobNumber: v })}
          options={jobs.map((e) => ({ value: e, label: e }))}
        />
        <FilterSelect
          label="Customer"
          value={filters.customerName}
          onChange={(v) => set({ customerName: v })}
          options={customers.map((e) => ({ value: e, label: e }))}
        />
        <FilterSelect
          label="Project"
          value={filters.projectName}
          onChange={(v) => set({ projectName: v })}
          options={projects.map((e) => ({ value: e, label: e }))}
        />
        <FilterSelect
          label="Report Type"
          value={filters.reportType}
          onChange={(v) => set({ reportType: v })}
          options={reportTypes}
        />
        <FilterSelect
          label="Status"
          value={filters.status}
          onChange={(v) => set({ status: v })}
          options={statuses}
        />
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <input
          type="date"
          value={filters.dateFrom}
          onChange={(e) => set({ dateFrom: e.target.value })}
          className={cn(selectClass, "w-auto", filters.dateFrom && "border-primary/40 text-primary")}
          aria-label="From date"
        />
        <span className="text-xs text-muted-foreground">to</span>
        <input
          type="date"
          value={filters.dateTo}
          onChange={(e) => set({ dateTo: e.target.value })}
          className={cn(selectClass, "w-auto", filters.dateTo && "border-primary/40 text-primary")}
          aria-label="To date"
        />

        <div className="ml-auto flex items-center gap-2">
          {activeCount > 0 && (
            <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
              <SlidersHorizontal className="w-3.5 h-3.5" /> {activeCount} filter{activeCount === 1 ? "" : "s"} applied
            </span>
          )}
          <Button variant="ghost" size="sm" className="h-8 text-xs" onClick={onClear} disabled={activeCount === 0 && !search}>
            <X className="w-3.5 h-3.5" /> Clear Filters
          </Button>
        </div>
      </div>
    </div>
  );
}