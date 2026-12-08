import React from "react";
import { Link } from "react-router-dom";
import { cn } from "@/lib/utils";
import { WOStatusBadge, WOPriorityBadge } from "@/components/ops/StatusBadges";
import { AlertTriangle, Clock, MapPin, Users } from "lucide-react";
import { formatDate, formatTime } from "@/lib/format";

// Compact Work Order card used in Kanban, Unscheduled Queue, and dispatch lists.
export default function WorkOrderCard({ wo, conflicts = [], onClick, draggable = false, onDragStart, compact }) {
  const conflictCount = conflicts.filter((c) => c.workOrderId === wo.id).length;
  return (
    <div
      onClick={onClick}
      draggable={draggable}
      onDragStart={onDragStart}
      className={cn(
        "wt-surface p-3 cursor-pointer hover:border-primary/40 transition-colors text-left w-full",
        wo.priority === "emergency" && "border-rose-500/30"
      )}
    >
      <div className="flex items-center justify-between gap-2 mb-1.5">
        <span className="text-xs font-mono font-medium text-primary">{wo.workOrderNumber}</span>
        <WOPriorityBadge priority={wo.priority} />
      </div>
      <p className="text-sm font-medium leading-snug mb-2 line-clamp-2">{wo.title}</p>
      <div className="space-y-1">
        {!compact && (
          <p className="text-xs text-muted-foreground truncate flex items-center gap-1">
            <Users className="w-3 h-3 shrink-0" /> {wo.customerName || "—"}
          </p>
        )}
        {!compact && wo.siteName && (
          <p className="text-xs text-muted-foreground truncate flex items-center gap-1">
            <MapPin className="w-3 h-3 shrink-0" /> {wo.siteName}
          </p>
        )}
        {wo.scheduledStartAt && (
          <p className="text-xs text-muted-foreground flex items-center gap-1">
            <Clock className="w-3 h-3 shrink-0" />
            {formatDate(wo.scheduledStartAt)} · {formatTime(wo.scheduledStartAt)}
          </p>
        )}
      </div>
      <div className="flex items-center justify-between gap-2 mt-2 pt-2 border-t border-border/50">
        <WOStatusBadge status={wo.status} />
        <div className="flex items-center gap-1.5">
          {wo.assignedCrewName && (
            <span className="h-2 w-2 rounded-full" style={{ backgroundColor: wo.crewColor || "#3b82f6" }} title={wo.assignedCrewName} />
          )}
          {conflictCount > 0 && (
            <span className="inline-flex items-center gap-0.5 text-[10px] text-amber-400">
              <AlertTriangle className="w-3 h-3" /> {conflictCount}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}