import React from "react";
import { useParams, Link } from "react-router-dom";
import { FolderOpen, Download, History } from "lucide-react";
import PageHeader from "@/components/shared/PageHeader";
import SectionCard from "@/components/shared/SectionCard";
import EmptyState from "@/components/shared/EmptyState";
import { TableSkeleton } from "@/components/shared/States";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useDocument, useDocumentVersions } from "@/lib/hooks/useDocuments";
import { formatDate, relativeTime } from "@/lib/format";

export default function PortalDocumentDetail() {
  const { id } = useParams();
  const { data: doc, isLoading } = useDocument(id);
  const { data: versions } = useDocumentVersions(id);

  if (isLoading) return <TableSkeleton rows={6} cols={3} />;
  if (!doc) return <EmptyState icon={FolderOpen} title="Document not found" />;

  return (
    <div className="space-y-4 max-w-4xl">
      <PageHeader
        title={doc.title}
        description={doc.documentNumber}
        icon={FolderOpen}
        breadcrumbs={[{ label: "Documents", to: "/portal/documents" }, { label: doc.documentNumber }]}
        actions={
          doc.fileUrl && (
            <Button variant="outline" onClick={() => window.open(doc.fileUrl, "_blank")}>
              <Download className="w-4 h-4" /> Download
            </Button>
          )
        }
      />

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <div className="wt-surface p-3"><p className="text-xs text-muted-foreground">Status</p><div className="mt-1"><Badge variant="secondary">{doc.status}</Badge></div></div>
        <div className="wt-surface p-3"><p className="text-xs text-muted-foreground">Version</p><p className="text-sm font-medium mt-1">v{doc.currentVersion} of {doc.versionCount}</p></div>
        <div className="wt-surface p-3"><p className="text-xs text-muted-foreground">File Type</p><p className="text-sm font-medium mt-1">{doc.fileType || "—"}</p></div>
        <div className="wt-surface p-3"><p className="text-xs text-muted-foreground">Uploaded</p><p className="text-sm font-medium mt-1">{relativeTime(doc.created_date)}</p></div>
      </div>

      {doc.description && (
        <SectionCard title="Description">
          <p className="text-sm text-muted-foreground">{doc.description}</p>
        </SectionCard>
      )}

      <SectionCard title="Version History" noBodyPadding>
        {(versions || []).length === 0 ? (
          <EmptyState icon={History} title="No version history" />
        ) : (
          <div className="divide-y divide-border">
            {(versions || []).map(v => (
              <div key={v.id} className="p-4 flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium">Version {v.versionNumber}{v.isCurrent && " (Current)"}</p>
                  <p className="text-xs text-muted-foreground">{v.uploadedByName || "—"} · {formatDate(v.created_date)}</p>
                </div>
                {v.fileUrl && <button onClick={() => window.open(v.fileUrl, "_blank")} className="text-muted-foreground hover:text-foreground"><Download className="w-4 h-4" /></button>}
              </div>
            ))}
          </div>
        )}
      </SectionCard>
    </div>
  );
}