import React from "react";
import { registerPreview } from "@/lib/workspace/previewRegistry";
import StatusBadge from "@/components/shared/StatusBadge";
import PriorityBadge from "@/components/shared/PriorityBadge";
import { formatDate } from "@/lib/format";

// Preview renderers for major WorkTrace entity types.
// Each renderer: { render({record}), getTitle(record), getSub(record), getPath(record) }
// Import this file once at app init to register all renderers.

// ── Work Order Preview ─────────────────────────────────────
registerPreview("work-order", {
  getTitle: (r) => r.title || r.workOrderNumber,
  getSub: (r) => r.workOrderNumber,
  getPath: (r) => `/work-orders/${r.id}`,
  render: ({ record: w }) => (
    <div className="space-y-3">
      <div className="flex items-center gap-2">
        {w.status && <StatusBadge status={w.status} />}
        {w.priority && <PriorityBadge priority={w.priority} />}
      </div>
      <PreviewField label="Customer" value={w.customerName} />
      <PreviewField label="Site" value={w.siteName} />
      <PreviewField label="Assigned" value={w.crewName || w.assignedToName} />
      <PreviewField label="Scheduled" value={w.scheduledDate ? formatDate(w.scheduledDate) : "—"} />
      {w.description && (
        <div>
          <p className="text-[10px] font-medium text-muted-foreground uppercase mb-1">Description</p>
          <p className="text-sm text-foreground line-clamp-3">{w.description}</p>
        </div>
      )}
    </div>
  ),
});

// ── Customer Preview ────────────────────────────────────────
registerPreview("customer", {
  getTitle: (r) => r.name,
  getSub: (r) => r.customerNumber,
  getPath: (r) => `/customers/${r.id}`,
  render: ({ record: c }) => (
    <div className="space-y-3">
      {c.status && <StatusBadge status={c.status} />}
      <PreviewField label="Account Manager" value={c.accountManagerName} />
      <PreviewField label="Phone" value={c.phone} />
      <PreviewField label="Email" value={c.email} />
      <PreviewField label="Address" value={[c.address, c.city, c.state].filter(Boolean).join(", ")} />
      {c.notes && (
        <div>
          <p className="text-[10px] font-medium text-muted-foreground uppercase mb-1">Notes</p>
          <p className="text-sm text-foreground line-clamp-3">{c.notes}</p>
        </div>
      )}
    </div>
  ),
});

// ── Project Preview ────────────────────────────────────────
registerPreview("project", {
  getTitle: (r) => r.name,
  getSub: (r) => r.projectNumber,
  getPath: (r) => `/projects/${r.id}`,
  render: ({ record: p }) => (
    <div className="space-y-3">
      {p.status && <StatusBadge status={p.status} />}
      <PreviewField label="Customer" value={p.customerName} />
      <PreviewField label="Project Manager" value={p.projectManagerName} />
      <PreviewField label="Start Date" value={p.startDate ? formatDate(p.startDate) : "—"} />
      <PreviewField label="End Date" value={p.endDate ? formatDate(p.endDate) : "—"} />
      <PreviewField label="Progress" value={p.progress ? `${p.progress}%` : "—"} />
      {p.description && (
        <div>
          <p className="text-[10px] font-medium text-muted-foreground uppercase mb-1">Description</p>
          <p className="text-sm text-foreground line-clamp-3">{p.description}</p>
        </div>
      )}
    </div>
  ),
});

// ── Helper ─────────────────────────────────────────────────
function PreviewField({ label, value }) {
  if (!value) return null;
  return (
    <div className="flex items-start justify-between gap-3">
      <span className="text-[10px] font-medium text-muted-foreground uppercase shrink-0 pt-0.5">{label}</span>
      <span className="text-sm text-foreground text-right">{value}</span>
    </div>
  );
}

// Marker export so this module is included via import
export const previewRenderersRegistered = true;