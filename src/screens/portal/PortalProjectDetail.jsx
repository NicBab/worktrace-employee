import React from "react";
import { useParams, Link } from "react-router-dom";
import { FolderKanban } from "lucide-react";
import PageHeader from "@/components/shared/PageHeader";
import SectionCard from "@/components/shared/SectionCard";
import EmptyState from "@/components/shared/EmptyState";
import { TableSkeleton } from "@/components/shared/States";
import { Badge } from "@/components/ui/badge";
import { useProject } from "@/lib/hooks/useOps";
import { useWorkOrders } from "@/lib/hooks/useOps";
import { usePortalCustomer } from "@/lib/hooks/usePortal";
import { formatDate } from "@/lib/format";

export default function PortalProjectDetail() {
  const { id } = useParams();
  const { data: project, isLoading } = useProject(id);
  const { data: workOrders } = useWorkOrders();
  const customer = usePortalCustomer();

  if (isLoading) return <TableSkeleton rows={6} cols={3} />;
  if (!project) return <EmptyState icon={FolderKanban} title="Project not found" />;

  const projectWOs = (workOrders || []).filter(w => w.projectId === id);

  return (
    <div className="space-y-4 max-w-4xl">
      <PageHeader
        title={project.name}
        description={project.projectNumber}
        icon={FolderKanban}
        breadcrumbs={[{ label: "Projects", to: "/portal/projects" }, { label: project.projectNumber }]}
        actions={<Badge variant="secondary">{project.status}</Badge>}
      />

      <SectionCard title="Project Details">
        <dl className="grid grid-cols-2 gap-3 text-sm">
          <div><dt className="text-xs text-muted-foreground">Status</dt><dd><Badge variant="secondary">{project.status}</Badge></dd></div>
          <div><dt className="text-xs text-muted-foreground">Start Date</dt><dd>{project.startDate ? formatDate(project.startDate) : "—"}</dd></div>
          <div><dt className="text-xs text-muted-foreground">End Date</dt><dd>{project.endDate ? formatDate(project.endDate) : "—"}</dd></div>
          <div><dt className="text-xs text-muted-foreground">Customer</dt><dd>{project.customerName || customer?.name || "—"}</dd></div>
          {project.description && <div className="col-span-2"><dt className="text-xs text-muted-foreground">Description</dt><dd>{project.description}</dd></div>}
        </dl>
      </SectionCard>

      <SectionCard title={`Work Orders (${projectWOs.length})`} noBodyPadding>
        {projectWOs.length === 0 ? (
          <EmptyState icon={FolderKanban} title="No work orders in this project" />
        ) : (
          <div className="divide-y divide-border">
            {projectWOs.map(wo => (
              <Link key={wo.id} to={`/portal/work-orders/${wo.id}`} className="flex items-center justify-between p-3 hover:bg-accent/50 transition-colors">
                <div>
                  <p className="text-sm font-medium">{wo.title}</p>
                  <p className="text-[10px] text-muted-foreground font-mono">{wo.workOrderNumber}</p>
                </div>
                <Badge variant="secondary" className="text-[10px]">{wo.status}</Badge>
              </Link>
            ))}
          </div>
        )}
      </SectionCard>
    </div>
  );
}