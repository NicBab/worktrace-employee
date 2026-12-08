// Shared search / filter / sort helpers for the DLR and JSA report browsers.
// Kept UI-free so both modules combine filters identically.

export function emptyReportFilters() {
  return {
    employee: "",
    jobNumber: "",
    customerName: "",
    projectName: "",
    reportType: "",
    status: "",
    dateFrom: "",
    dateTo: "",
  };
}

export function countActiveFilters(filters) {
  return Object.values(filters || {}).filter(Boolean).length;
}

export function distinctValues(list, field) {
  const set = new Set();
  (list || []).forEach((r) => {
    const v = r?.[field];
    if (v) set.add(v);
  });
  return [...set].sort((a, b) => String(a).localeCompare(String(b)));
}

// Employee names can live on several fields depending on how the report was created.
export function reportEmployeeNames(list, fields) {
  const set = new Set();
  (list || []).forEach((r) => fields.forEach((f) => { if (r?.[f]) set.add(r[f]); }));
  return [...set].sort((a, b) => String(a).localeCompare(String(b)));
}

export function matchesSearch(record, term, fields) {
  const t = (term || "").trim().toLowerCase();
  if (!t) return true;
  return fields.some((f) => String(record?.[f] || "").toLowerCase().includes(t));
}

export function matchesEmployee(record, employee, fields) {
  if (!employee) return true;
  return fields.some((f) => record?.[f] === employee);
}

export function withinDateRange(dateStr, from, to) {
  if (!from && !to) return true;
  if (!dateStr) return false;
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return false;
  if (from && d < new Date(`${from}T00:00:00`)) return false;
  if (to && d > new Date(`${to}T23:59:59`)) return false;
  return true;
}

export function matchesReportType(record, reportType) {
  if (!reportType) return true;
  const isRevision = Number(record?.version || 1) > 1;
  return reportType === "revision" ? isRevision : !isRevision;
}

export const REPORT_TYPE_OPTIONS = [
  { value: "original", label: "Original" },
  { value: "revision", label: "Revision" },
];

export const REPORT_SORT_OPTIONS = [
  { value: "date", label: "Date" },
  { value: "employee", label: "Employee" },
  { value: "customer", label: "Customer" },
  { value: "job", label: "Job #" },
];

export function sortReports(list, sortKey = "date", direction = "desc") {
  const dir = direction === "asc" ? 1 : -1;
  const valueOf = (r) => {
    switch (sortKey) {
      case "employee":
        return r.foremanName || r.fieldSupervisorName || r.createdByName || "";
      case "customer":
        return r.customerName || "";
      case "job":
        return r.workOrderNumber || "";
      default:
        return r.workDate || r.created_date || "";
    }
  };
  return [...(list || [])].sort((a, b) => {
    const av = valueOf(a);
    const bv = valueOf(b);
    if (sortKey === "date") {
      return (new Date(av || 0).getTime() - new Date(bv || 0).getTime()) * dir;
    }
    return String(av).localeCompare(String(bv)) * dir;
  });
}