import React from "react";
import { useParams, Link } from "react-router-dom";
import { ClipboardList, Download, Calendar, User } from "lucide-react";
import PageHeader from "@/components/shared/PageHeader";
import SectionCard from "@/components/shared/SectionCard";
import EmptyState from "@/components/shared/EmptyState";
import { TableSkeleton } from "@/components/shared/States";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useWorkOrder, useAssignments } from "@/lib/hooks/useOps";
import { useEntityDocuments } from "@/lib/hooks/useDocuments";
import { formatDate, relativeTime } from "@/lib/format";

export default function PortalWorkOrderDetail() {
  const { id } = useParams();
  const { data: wo, isLoading } = useWorkOrder(id);
  const { data: assignments } = useAssignments(id);
  const { data: docs } = useEntityDocuments("work_order", id);

  if (isLoading) return <TableSkeleton rows={8} cols={3} />;
  if (!wo) return <EmptyState icon={ClipboardList} title="Work order not found" />;

  return (
    <div className="space-y-4 max-w-4xl">
      <PageHeader
        title={wo.title}
        description={wo.workOrderNumber}
        icon={ClipboardList}
        breadcrumbs={[{ label: "Work Orders", to: "/portal/work-orders" }, { label: wo.workOrderNumber }]}
        actions={<Badge variant="secondary">{wo.status}</Badge>}
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <SectionCard title="Details">
          <dl className="grid grid-cols-2 gap-3 text-sm">
            <div><dt className="text-xs text-muted-foreground">Status</dt><dd><Badge variant="secondary">{wo.status}</Badge></dd></div>
            <div><dt className="text-xs text-muted-foreground">Priority</dt><dd><Badge variant={wo.priority === "emergency" ? "destructive" : "secondary"}>{wo.priority || "—"}</Badge></dd></div>
            <div><dt className="text-xs text-muted-foreground">Scheduled</dt><dd>{wo.scheduledStart ? formatDate(wo.scheduledStart) : "Unscheduled"}</dd></div>
            <div><dt className="text-xs text-muted-foreground">Project</dt><dd>{wo.projectName || "—"}</dd></div>
            <div><dt className="text-xs text-muted-foreground">Description</dt><dd className="col-span-2">{wo.description || "No description provided"}</dd></div>
          </dl>
        </SectionCard>

        <SectionCard title="Assigned Crew">
          {(assignments || []).length === 0 ? (
            <EmptyState icon={User} title="No crew assigned yet" />
          ) : (
            <div className="space-y-2">
              {(assignments || []).map(a => (
                <div key={a.id} className="flex items-center justify-between text-sm">
                  <span className="font-medium">{a.memberName || a.crewName || "—"}</span>
                  <Badge variant="outline" className="text-[10px]">{a.role || "Crew"}</Badge>
                </div>
              ))}
            </div>
          )}
        </SectionCard>
      </div>

      <SectionCard title="Documents" noBodyPadding>
        {(docs || []).length === 0 ? (
          <EmptyState icon={ClipboardList} title="No documents attached" />
        ) : (
          <div className="divide-y divide-border">
            {(docs || []).map(d => (
              <Link key={d.id} to={`/portal/documents/${d.documentId || d.id}`} className="flex items-center justify-between p-3 hover:bg-accent/50 transition-colors">
                <div>
                  <p className="text-sm font-medium">{d.documentTitle || d.title || "Document"}</p>
                  <p className="text-[10px] text-muted-foreground">{relativeTime(d.created_date)}</p>
                </div>
                <Download className="w-4 h-4 text-muted-foreground" />
              </Link>
            ))}
          </div>
        )}
      </SectionCard>
    </div>
  );
}