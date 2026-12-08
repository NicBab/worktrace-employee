import React, { useMemo } from "react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight, Calendar as CalIcon } from "lucide-react";
import WorkOrderCard from "@/components/ops/WorkOrderCard";
import { WOPriorityBadge } from "@/components/ops/StatusBadges";
import { WORK_ORDER_PRIORITIES } from "@/lib/ops/workOrderConfig";
import { formatDate, formatTime } from "@/lib/format";

// Day-view calendar with technician rows and time-based scheduling.
export default function DispatchCalendar({ workOrders, conflicts, selectedDate, onDateChange, onOpen }) {
  const HOURS = Array.from({ length: 12 }, (_, i) => i + 7); // 7 AM – 6 PM

  const dayWOs = useMemo(() => {
    return workOrders.filter((w) => {
      if (!w.scheduledStartAt) return false;
      const d = new Date(w.scheduledStartAt);
      const s = new Date(selectedDate);
      return d.getDate() === s.getDate() && d.getMonth() === s.getMonth() && d.getFullYear() === s.getFullYear();
    });
  }, [workOrders, selectedDate]);

  const technicians = useMemo(() => {
    const set = new Map();
    dayWOs.forEach((w) => {
      (w.assignedMemberNames || []).forEach((n, i) => {
        if (!set.has(n)) set.set(n, w.assignedMemberIds?.[i] || n);
      });
    });
    if (set.size === 0) set.set("Unassigned", "unassigned");
    return [...set.entries()].map(([name, id]) => ({ name, id }));
  }, [dayWOs]);

  const shiftDay = (delta) => {
    const d = new Date(selectedDate);
    d.setDate(d.getDate() + delta);
    onDateChange(d);
  };

  const topForTime = (iso) => {
    if (!iso) return 0;
    const d = new Date(iso);
    const h = d.getHours() + d.getMinutes() / 60;
    return Math.max(0, (h - 7) * 60);
  };

  const heightForDuration = (start, end) => {
    if (!start || !end) return 60;
    return Math.max(30, (new Date(end).getTime() - new Date(start).getTime()) / 60000);
  };

  const now = new Date();
  const isToday = now.toDateString() === selectedDate.toDateString();
  const nowTop = isToday ? Math.max(0, (now.getHours() + now.getMinutes() / 60 - 7) * 60) : null;

  return (
    <div className="wt-surface overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-border">
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => shiftDay(-1)}><ChevronLeft className="w-4 h-4" /></Button>
          <span className="text-sm font-medium min-w-[160px]">{selectedDate.toLocaleDateString("en-US", { weekday: "long", month: "short", day: "numeric", year: "numeric" })}</span>
          <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => shiftDay(1)}><ChevronRight className="w-4 h-4" /></Button>
        </div>
        <Button variant="outline" size="sm" className="h-8 gap-1" onClick={() => onDateChange(new Date())}><CalIcon className="w-3.5 h-3.5" /> Today</Button>
      </div>

      {dayWOs.length === 0 ? (
        <div className="py-16 text-center text-sm text-muted-foreground">No work orders scheduled for this day.</div>
      ) : (
        <div className="overflow-x-auto">
          <div className="flex min-w-[600px]">
            {/* Time column */}
            <div className="w-16 shrink-0 border-r border-border">
              <div className="h-8 border-b border-border" />
              {HOURS.map((h) => (
                <div key={h} className="h-[60px] text-right pr-2 text-[10px] text-muted-foreground relative">
                  <span className="absolute -top-1.5 right-2">{h > 12 ? h - 12 : h}{h >= 12 ? "PM" : "AM"}</span>
                </div>
              ))}
            </div>
            {/* Technician columns */}
            {technicians.map((tech) => {
              const techWOs = dayWOs.filter((w) => (w.assignedMemberNames || []).includes(tech.name) || (tech.id === "unassigned" && (!w.assignedMemberNames || w.assignedMemberNames.length === 0)));
              return (
                <div key={tech.id} className="flex-1 min-w-[180px] border-r border-border last:border-r-0 relative">
                  <div className="h-8 border-b border-border px-2 flex items-center"><p className="text-xs font-medium truncate">{tech.name}</p></div>
                  <div className="relative" style={{ height: HOURS.length * 60 }}>
                    {/* Hour lines */}
                    {HOURS.map((h) => <div key={h} className="h-[60px] border-b border-border/30" />)}
                    {/* Current time marker */}
                    {nowTop !== null && <div className="absolute left-0 right-0 z-20 border-t border-rose-400" style={{ top: nowTop }}><span className="absolute -top-2 left-1 text-[9px] text-rose-400 bg-background px-1">now</span></div>}
                    {/* Work order blocks */}
                    {techWOs.map((w) => (
                      <button key={w.id} onClick={() => onOpen(w.id)} className={cn("absolute left-1 right-1 rounded-md border p-1.5 text-left overflow-hidden z-10 hover:z-30 hover:shadow-lg transition-shadow", w.priority === "emergency" ? "border-rose-500/40 bg-rose-500/10" : "border-primary/30 bg-primary/5")} style={{ top: topForTime(w.scheduledStartAt), height: heightForDuration(w.scheduledStartAt, w.scheduledEndAt) }}>
                        <p className="text-[10px] font-mono text-primary truncate">{w.workOrderNumber}</p>
                        <p className="text-[10px] font-medium truncate leading-tight">{w.title}</p>
                        <p className="text-[9px] text-muted-foreground">{formatTime(w.scheduledStartAt)}</p>
                      </button>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}