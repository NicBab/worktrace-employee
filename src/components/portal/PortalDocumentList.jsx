import React, { useMemo } from "react";
import { Link } from "react-router-dom";
import { FolderOpen, Download } from "lucide-react";
import SectionCard from "@/components/shared/SectionCard";
import EmptyState from "@/components/shared/EmptyState";
import SearchInput from "@/components/shared/SearchInput";
import { TableSkeleton } from "@/components/shared/States";
import { Badge } from "@/components/ui/badge";
import { useDocuments } from "@/lib/hooks/useDocuments";
import { usePortalCustomer } from "@/lib/hooks/usePortal";
import { relativeTime } from "@/lib/format";

export default function PortalDocumentList() {
  const customer = usePortalCustomer();
  const [search, setSearch] = React.useState("");
  const { data: documents, isLoading } = useDocuments({ search });

  const filtered = useMemo(() => {
    return (documents || []).filter(
      (d) => d.customerId === customer?.id || !d.customerId || d.confidentialityLevel !== "internal"
    );
  }, [documents, customer]);

  return (
    <SectionCard
      title={`${filtered.length} documents`}
      actions={
        <SearchInput
          value={search}
          onChange={setSearch}
          placeholder="Search documents..."
          className="w-44 sm:w-56"
        />
      }
      noBodyPadding
    >
      {isLoading ? (
        <TableSkeleton rows={6} cols={3} />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={FolderOpen}
          title="No documents available"
          description="Documents shared with you will appear here."
        />
      ) : (
        <div className="divide-y divide-border">
          {filtered.map((doc) => (
            <div key={doc.id} className="flex items-center justify-between p-4 gap-3">
              <Link to={`/portal/documents/${doc.id}`} className="flex-1 min-w-0">
                <p className="font-medium text-foreground hover:text-primary truncate">{doc.title}</p>
                <p className="text-xs text-muted-foreground font-mono mt-0.5">
                  {doc.documentNumber} · {relativeTime(doc.created_date)}
                </p>
              </Link>
              <div className="flex items-center gap-2 shrink-0">
                <Badge variant="secondary" className="text-[10px]">
                  {doc.fileType || "File"}
                </Badge>
                {doc.fileUrl && (
                  <button
                    onClick={() => window.open(doc.fileUrl, "_blank")}
                    className="text-muted-foreground hover:text-foreground"
                    aria-label="Download document"
                  >
                    <Download className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </SectionCard>
  );
}