import React from "react";
import { PenLine, Type, History } from "lucide-react";
import SectionCard from "@/components/shared/SectionCard";
import SignoffBadge from "@/components/portal/SignoffBadge";
import SignatureImage from "@/components/portal/SignatureImage";
import { formatDate, formatTime } from "@/lib/format";

// Immutable history of every customer decision recorded against a report.
export default function SignoffTrail({ records }) {
  const rows = records || [];
  return (
    <SectionCard title="Audit Trail" description="Every customer decision recorded on this document" noBodyPadding>
      {rows.length === 0 ? (
        <div className="p-4 flex items-center gap-2 text-sm text-muted-foreground">
          <History className="w-4 h-4" /> No signatures captured yet.
        </div>
      ) : (
        <ol className="divide-y divide-border">
          {rows.map((r) => (
            <li key={r.id} className="p-4 flex flex-col sm:flex-row sm:items-start gap-3">
              <div className="grid place-items-center h-8 w-8 rounded-lg bg-muted text-muted-foreground shrink-0">
                {r.captureMethod === "typed" ? <Type className="w-4 h-4" /> : <PenLine className="w-4 h-4" />}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="text-sm font-medium">
                    {r.externalSignerName || r.internalSignerName || "Signer"}
                    {r.externalSignerTitle ? ` · ${r.externalSignerTitle}` : ""}
                  </p>
                  <SignoffBadge status={r.decision === "rejected" ? "rejected" : "signed"} />
                </div>
                <p className="text-xs text-muted-foreground mt-0.5">
                  {r.captureMethod === "typed" ? "Typed electronic signature" : "Drawn electronic signature"}
                  {r.signedAt ? ` · ${formatDate(r.signedAt)} at ${formatTime(r.signedAt)}` : ""}
                  {r.documentNumber ? ` · ${r.documentNumber}` : ""}
                </p>
                {r.comments && (
                  <p className="text-xs text-foreground/90 mt-2 whitespace-pre-wrap rounded-md border border-border bg-muted/30 p-2">
                    {r.comments}
                  </p>
                )}
                {r.signatureImageFileUrl && (
                  <SignatureImage fileUri={r.signatureImageFileUrl} className="mt-2" />
                )}
              </div>
            </li>
          ))}
        </ol>
      )}
    </SectionCard>
  );
}