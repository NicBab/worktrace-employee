import React from "react";
import { Link } from "react-router-dom";
import { FileText, ShieldCheck, ChevronRight } from "lucide-react";
import SectionCard from "@/components/shared/SectionCard";
import EmptyState from "@/components/shared/EmptyState";
import { DlrStatusBadge, JsaStatusBadge } from "@/components/field/FieldStatusBadges";
import { formatDate, formatNumber } from "@/lib/format";

// Shows the DLRs and JSAs that belong to a job, customer, or project record.
export default function RelatedReportsCard({ dlrs = [], jsas = [], isLoading = false }) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
      <SectionCard
        title="Daily Labor Reports"
        description={`${dlrs.length} report(s)`}
        noBodyPadding
      >
        {isLoading ? (
          <p className="px-4 py-6 text-xs text-muted-foreground">Loading reports…</p>
        ) : dlrs.length === 0 ? (
          <EmptyState icon={FileText} title="No DLRs" description="No daily labor reports linked to this record." />
        ) : (
          <div className="divide-y divide-border">
            {dlrs.map((d) => (
              <Link key={d.id} to={`/dlr/${d.id}`} className="flex items-center gap-3 px-4 py-3 hover:bg-accent/50 transition-colors">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 mb-0.5">
                    <span className="text-xs font-mono font-medium text-primary">{d.dlrNumber}</span>
                    <DlrStatusBadge status={d.status} />
                  </div>
                  <p className="text-xs text-muted-foreground truncate">
                    {formatDate(d.workDate)} · {d.foremanName || d.createdByName || "—"} · {formatNumber(d.totalLaborHours || 0)} hrs
                  </p>
                </div>
                <ChevronRight className="w-4 h-4 text-muted-foreground shrink-0" />
              </Link>
            ))}
          </div>
        )}
      </SectionCard>

      <SectionCard
        title="Safety Reports"
        description={`${jsas.length} report(s)`}
        noBodyPadding
      >
        {isLoading ? (
          <p className="px-4 py-6 text-xs text-muted-foreground">Loading reports…</p>
        ) : jsas.length === 0 ? (
          <EmptyState icon={ShieldCheck} title="No JSAs" description="No job safety analyses linked to this record." />
        ) : (
          <div className="divide-y divide-border">
            {jsas.map((j) => (
              <Link key={j.id} to={`/safety/jsa/${j.id}`} className="flex items-center gap-3 px-4 py-3 hover:bg-accent/50 transition-colors">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 mb-0.5">
                    <span className="text-xs font-mono font-medium text-primary">{j.jsaNumber}</span>
                    <JsaStatusBadge status={j.status} />
                  </div>
                  <p className="text-xs text-muted-foreground truncate">
                    {formatDate(j.workDate)} · {j.jobDescription || j.workOrderNumber || "—"}
                  </p>
                </div>
                <ChevronRight className="w-4 h-4 text-muted-foreground shrink-0" />
              </Link>
            ))}
          </div>
        )}
      </SectionCard>
    </div>
  );
}