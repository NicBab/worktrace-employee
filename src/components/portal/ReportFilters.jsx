import React from "react";
import { X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectTrigger, SelectContent, SelectItem, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { SIGNOFF_STATUSES } from "@/lib/portal/reportSignoff";

const ALL = "__all__";

function FilterSelect({ label, value, onChange, placeholder, options }) {
  return (
    <div className="space-y-1">
      <Label className="text-[11px] text-muted-foreground">{label}</Label>
      <Select value={value || ALL} onValueChange={(v) => onChange(v === ALL ? "" : v)}>
        <SelectTrigger className="h-9 text-sm">
          <SelectValue placeholder={placeholder} />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value={ALL}>{placeholder}</SelectItem>
          {options.map((o) => (
            <SelectItem key={o.value} value={o.value}>
              {o.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}

// Filters shared by the customer portal report tabs.
export default function ReportFilters({ value, onChange, options }) {
  const set = (key) => (v) => onChange({ ...value, [key]: v });
  const hasFilters = Object.values(value).some(Boolean);

  return (
    <div className="p-3 border-b border-border space-y-2">
      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-2">
        <div className="space-y-1">
          <Label className="text-[11px] text-muted-foreground">From</Label>
          <Input type="date" value={value.from} onChange={(e) => set("from")(e.target.value)} className="h-9 text-sm" />
        </div>
        <div className="space-y-1">
          <Label className="text-[11px] text-muted-foreground">To</Label>
          <Input type="date" value={value.to} onChange={(e) => set("to")(e.target.value)} className="h-9 text-sm" />
        </div>
        <FilterSelect
          label="Employee"
          value={value.employee}
          onChange={set("employee")}
          placeholder="All employees"
          options={(options.employees || []).map((e) => ({ value: e, label: e }))}
        />
        <FilterSelect
          label="Job number"
          value={value.job}
          onChange={set("job")}
          placeholder="All jobs"
          options={(options.jobs || []).map((j) => ({ value: j, label: j }))}
        />
        <FilterSelect
          label="Project"
          value={value.project}
          onChange={set("project")}
          placeholder="All projects"
          options={(options.projects || []).map((p) => ({ value: p, label: p }))}
        />
        <FilterSelect
          label="Approval status"
          value={value.status}
          onChange={set("status")}
          placeholder="All statuses"
          options={SIGNOFF_STATUSES.map((s) => ({ value: s.key, label: s.label }))}
        />
      </div>
      {hasFilters && (
        <div className="flex justify-end">
          <Button
            variant="ghost"
            size="sm"
            className="h-7 text-xs text-muted-foreground"
            onClick={() => onChange({ from: "", to: "", employee: "", job: "", project: "", status: "" })}
          >
            <X className="w-3.5 h-3.5" /> Clear filters
          </Button>
        </div>
      )}
    </div>
  );
}