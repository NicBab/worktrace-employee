import React from "react";
import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

// Shared filter row for employee portal lists: text search, status, and date range.
export default function EmployeeFilterBar({
  search, onSearch, placeholder = "Search…",
  status, onStatus, statusOptions = [],
  from, to, onFrom, onTo,
  children,
}) {
  return (
    <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center p-3 border-b border-border">
      <div className="relative flex-1 min-w-[180px]">
        <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
        <Input
          value={search}
          onChange={(e) => onSearch(e.target.value)}
          placeholder={placeholder}
          className="h-8 pl-8 text-xs"
        />
      </div>

      {statusOptions.length > 0 && (
        <Select value={status || "all"} onValueChange={(v) => onStatus(v === "all" ? "" : v)}>
          <SelectTrigger className="h-8 w-[150px] text-xs">
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all" className="text-xs">All statuses</SelectItem>
            {statusOptions.map((opt) => (
              <SelectItem key={opt.value} value={opt.value} className="text-xs">
                {opt.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      )}

      {onFrom && (
        <div className="flex items-center gap-1.5">
          <Input type="date" value={from} onChange={(e) => onFrom(e.target.value)} className="h-8 w-[135px] text-xs" aria-label="From date" />
          <span className="text-xs text-muted-foreground">to</span>
          <Input type="date" value={to} onChange={(e) => onTo(e.target.value)} className="h-8 w-[135px] text-xs" aria-label="To date" />
        </div>
      )}

      {children}
    </div>
  );
}