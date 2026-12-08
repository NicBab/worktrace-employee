import React from "react";
import { useNavigate } from "@/lib/navigation";
import { WOStatusBadge, WOPriorityBadge } from "@/components/ops/StatusBadges";
import FavoriteButton from "@/components/workspace/FavoriteButton";
import { formatDate, formatTime, relativeTime } from "@/lib/format";
import { Clock, MapPin, Users, FileText, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";

// Compact work order detail rendered inside the SplitView detail pane.
export default function WorkOrderSplitDetail({ workOrder }) {
  const navigate = useNavigate();
  if (!workOrder) return <p className="text-sm text-muted-foreground p-6 text-center">Select a work order to preview.</p>;

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="px-4 py-3 border-b border-border">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <p className="text-xs font-mono text-primary mb-0.5">{workOrder.workOrderNumber}</p>
            <h2 className="text-base font-semibold text-foreground truncate">{workOrder.title}</h2>
          </div>
          <FavoriteButton entityType="work-order" record={workOrder} path={`/work-orders/${workOrder.id}`} label={workOrder.title} sub={workOrder.workOrderNumber} />
        </div>
        <div className="flex items-center gap-2 mt-2">
          <WOStatusBadge status={workOrder.status} />
          <WOPriorityBadge priority={workOrder.priority} />
        </div>
      </div>

      {/* Body */}
      <div className="flex-1 overflow-y-auto px-4 py-3 space-y-4">
        <DetailRow icon={Users} label="Customer" value={workOrder.customerName} />
        <DetailRow icon={MapPin} label="Site" value={workOrder.siteName} />
        <DetailRow icon={Clock} label="Scheduled" value={workOrder.scheduledStartAt ? `${formatDate(workOrder.scheduledStartAt)} · ${formatTime(workOrder.scheduledStartAt)}` : "Unscheduled"} />
        <DetailRow icon={Users} label="Crew" value={workOrder.assignedCrewName} />
        <DetailRow icon={FileText} label="Updated" value={relativeTime(workOrder.updated_date || workOrder.created_date)} />

        {workOrder.description && (
          <div>
            <p className="text-[10px] font-medium text-muted-foreground uppercase mb-1">Description</p>
            <p className="text-sm text-foreground line-clamp-4">{workOrder.description}</p>
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="px-4 py-3 border-t border-border">
        <Button variant="outline" size="sm" className="w-full gap-2" onClick={() => navigate(`/work-orders/${workOrder.id}`)}>
          <ExternalLink className="w-3.5 h-3.5" /> Open Full Detail
        </Button>
      </div>
    </div>
  );
}

function DetailRow({ icon: Icon, label, value }) {
  return (
    <div className="flex items-start gap-2.5">
      <Icon className="w-3.5 h-3.5 text-muted-foreground shrink-0 mt-0.5" />
      <div className="min-w-0">
        <p className="text-[10px] font-medium text-muted-foreground uppercase">{label}</p>
        <p className="text-sm text-foreground truncate">{value || "—"}</p>
      </div>
    </div>
  );
}