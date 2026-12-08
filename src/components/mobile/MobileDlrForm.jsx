import React, { useState, useMemo, useEffect } from "react";
import {
  Clock, Plus, X, FileText, Loader2, User, Timer,
  ChevronRight, Trash2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { useConnectivity } from "@/lib/offline/useConnectivity";
import { enqueueOperation, generateLocalId } from "@/lib/offline/syncQueue";
import { processSyncQueue } from "@/lib/offline/syncEngine";
import { getCachedCrewMembers } from "@/lib/offline/prefetchService";
import { toast } from "@/components/ui/use-toast";
import { formatDate } from "@/lib/format";

const SHIFT_OPTIONS = ["day", "night", "swing", "split"];

function nowTime() {
  const d = new Date();
  return d.toTimeString().slice(0, 5); // HH:MM
}

function calcHours(start, end, breakMin = 0) {
  if (!start || !end) return 0;
  const [sh, sm] = start.split(":").map(Number);
  const [eh, em] = end.split(":").map(Number);
  let mins = eh * 60 + em - (sh * 60 + sm) - breakMin;
  if (mins < 0) mins += 24 * 60; // overnight
  return Math.max(0, Math.round((mins / 60) * 100) / 100);
}

export default function MobileDlrForm({ workOrder, member, onSaved }) {
  const conn = useConnectivity();
  const [saving, setSaving] = useState(false);
  const [crewMembers, setCrewMembers] = useState([]);

  // DLR header
  const [workDate, setWorkDate] = useState(new Date().toISOString().split("T")[0]);
  const [shift, setShift] = useState("day");
  const [arrival, setArrival] = useState("");
  const [workStart, setWorkStart] = useState("");
  const [workStop, setWorkStop] = useState("");
  const [departed, setDeparted] = useState("");

  // Summary
  const [workSummary, setWorkSummary] = useState("");
  const [progressNotes, setProgressNotes] = useState("");
  const [tasksCompleted, setTasksCompleted] = useState("");
  const [tasksRemaining, setTasksRemaining] = useState("");
  const [completionPercent, setCompletionPercent] = useState(0);

  // Labor entries
  const [laborEntries, setLaborEntries] = useState([]);

  useEffect(() => {
    // Load cached crew members for offline
    if (workOrder?.assignedCrewId) {
      getCachedCrewMembers(workOrder.assignedCrewId).then(setCrewMembers);
    }
  }, [workOrder?.assignedCrewId]);

  const addLaborEntry = (crewMember) => {
    const id = `labor_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    setLaborEntries((prev) => [
      ...prev,
      {
        id,
        membershipId: crewMember?.id || null,
        memberName: crewMember ? `${crewMember.firstName || ""} ${crewMember.lastName || ""}`.trim() : "Unknown",
        crewRole: crewMember?.role || "",
        workDate,
        startedAt: workStart,
        endedAt: workStop,
        breakMinutes: 0,
        regularHours: 0,
        overtimeHours: 0,
        totalHours: 0,
        costCode: "",
        billableStatus: "billable",
        notes: "",
      },
    ]);
  };

  const updateLaborEntry = (id, updates) => {
    setLaborEntries((prev) => prev.map((e) => (e.id === id ? { ...e, ...updates } : e)));
  };

  const removeLaborEntry = (id) => {
    setLaborEntries((prev) => prev.filter((e) => e.id !== id));
  };

  const recalcEntry = (entry) => {
    const total = calcHours(entry.startedAt, entry.endedAt, entry.breakMinutes);
    let regular = total;
    let overtime = 0;
    if (regular > 8) {
      overtime = Math.round((regular - 8) * 100) / 100;
      regular = 8;
    }
    return { ...entry, regularHours: regular, overtimeHours: overtime, totalHours: total };
  };

  const totalLaborHours = useMemo(
    () => laborEntries.reduce((sum, e) => sum + (e.totalHours || 0), 0),
    [laborEntries]
  );

  const canSubmit = workDate && workSummary.trim() && laborEntries.length > 0;

  const handleSubmit = async () => {
    setSaving(true);
    try {
      const localDlrId = generateLocalId();
      const dlrData = {
        localId: localDlrId,
        organizationId: workOrder.organizationId,
        workOrderId: workOrder.id,
        workOrderNumber: workOrder.workOrderNumber,
        projectId: workOrder.projectId,
        projectName: workOrder.projectName,
        customerId: workOrder.customerId,
        customerName: workOrder.customerName,
        siteId: workOrder.siteId,
        siteName: workOrder.siteName,
        crewId: workOrder.assignedCrewId,
        crewName: workOrder.assignedCrewName,
        foremanMembershipId: member?.id,
        foremanName: member ? `${member.firstName} ${member.lastName}` : "",
        fieldSupervisorMembershipId: workOrder.fieldSupervisorMembershipId,
        fieldSupervisorName: workOrder.fieldSupervisorName,
        workDate,
        shift,
        arrivalAt: arrival ? `${workDate}T${arrival}:00` : null,
        workStartedAt: workStart ? `${workDate}T${workStart}:00` : null,
        workStoppedAt: workStop ? `${workDate}T${workStop}:00` : null,
        departedAt: departed ? `${workDate}T${departed}:00` : null,
        workSummary,
        progressNotes,
        tasksCompleted,
        tasksRemaining,
        completionPercent: Number(completionPercent) || 0,
        totalLaborHours,
        headcount: laborEntries.length,
        status: "in_progress",
        version: 1,
        createdByMembershipId: member?.id,
        createdByName: member ? `${member.firstName} ${member.lastName}` : "Field User",
      };

      if (conn.state === "offline") {
        // Queue DLR creation + labor entries as dependent operations
        const dlrOp = await enqueueOperation({
          entityType: "dlr",
          localEntityId: localDlrId,
          operationType: "create",
          payload: dlrData,
          priority: 4,
        });

        for (const entry of laborEntries) {
          await enqueueOperation({
            entityType: "dlr_labor_entry",
            localEntityId: entry.id,
            operationType: "create",
            payload: {
              ...entry,
              organizationId: workOrder.organizationId,
              dlrId: localDlrId,
            },
            dependencyIds: [dlrOp.id],
            priority: 5,
          });
        }

        toast({ title: "DLR saved offline", description: `${laborEntries.length} labor entries queued` });
      } else {
        // Online — create directly
        const { base44 } = await import("@/api/base44Client");
        const created = await base44.entities.DailyLaborReport.create(dlrData);
        for (const entry of laborEntries) {
          await base44.entities.DlrLaborEntry.create({
            ...entry,
            organizationId: workOrder.organizationId,
            dlrId: created.id,
          });
        }
        toast({ title: "DLR created", description: `${laborEntries.length} labor entries recorded` });
        processSyncQueue();
      }

      onSaved?.();
    } catch (err) {
      toast({ title: "Save failed", description: err?.message || "Please try again", variant: "destructive" });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-4">
      {/* Date & Shift */}
      <div className="grid grid-cols-2 gap-2">
        <div>
          <label className="text-xs font-medium text-muted-foreground mb-1 block">Work Date</label>
          <Input type="date" value={workDate} onChange={(e) => setWorkDate(e.target.value)} className="h-12" />
        </div>
        <div>
          <label className="text-xs font-medium text-muted-foreground mb-1 block">Shift</label>
          <select
            value={shift}
            onChange={(e) => setShift(e.target.value)}
            className="flex h-12 w-full rounded-md border border-input bg-transparent px-3 text-sm"
          >
            {SHIFT_OPTIONS.map((s) => <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>)}
          </select>
        </div>
      </div>

      {/* Times */}
      <div className="rounded-lg border border-border bg-card p-3 space-y-2">
        <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
          <Clock className="w-3.5 h-3.5" /> Times
        </div>
        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="text-[10px] text-muted-foreground uppercase">Arrival</label>
            <Input type="time" value={arrival} onChange={(e) => setArrival(e.target.value)} className="h-10" />
          </div>
          <div>
            <label className="text-[10px] text-muted-foreground uppercase">Work Start</label>
            <Input type="time" value={workStart} onChange={(e) => setWorkStart(e.target.value)} className="h-10" />
          </div>
          <div>
            <label className="text-[10px] text-muted-foreground uppercase">Work Stop</label>
            <Input type="time" value={workStop} onChange={(e) => setWorkStop(e.target.value)} className="h-10" />
          </div>
          <div>
            <label className="text-[10px] text-muted-foreground uppercase">Departed</label>
            <Input type="time" value={departed} onChange={(e) => setDeparted(e.target.value)} className="h-10" />
          </div>
        </div>
      </div>

      {/* Summary */}
      <div className="space-y-2">
        <div>
          <label className="text-xs font-medium text-muted-foreground mb-1 block">Work Summary</label>
          <Textarea
            value={workSummary}
            onChange={(e) => setWorkSummary(e.target.value)}
            placeholder="What was accomplished today…"
            rows={3}
            className="resize-none"
          />
        </div>
        <div>
          <label className="text-xs font-medium text-muted-foreground mb-1 block">Progress Notes</label>
          <Textarea
            value={progressNotes}
            onChange={(e) => setProgressNotes(e.target.value)}
            placeholder="Progress, issues, observations…"
            rows={2}
            className="resize-none"
          />
        </div>
        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="text-xs font-medium text-muted-foreground mb-1 block">Tasks Completed</label>
            <Textarea
              value={tasksCompleted}
              onChange={(e) => setTasksCompleted(e.target.value)}
              placeholder="Completed tasks…"
              rows={2}
              className="resize-none text-sm"
            />
          </div>
          <div>
            <label className="text-xs font-medium text-muted-foreground mb-1 block">Tasks Remaining</label>
            <Textarea
              value={tasksRemaining}
              onChange={(e) => setTasksRemaining(e.target.value)}
              placeholder="Remaining tasks…"
              rows={2}
              className="resize-none text-sm"
            />
          </div>
        </div>
        <div>
          <label className="text-xs font-medium text-muted-foreground mb-1 block">Completion: {completionPercent}%</label>
          <input
            type="range"
            min="0"
            max="100"
            step="5"
            value={completionPercent}
            onChange={(e) => setCompletionPercent(e.target.value)}
            className="w-full h-8 accent-primary"
          />
        </div>
      </div>

      {/* Labor Entries */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-sm font-medium">
            <User className="w-4 h-4 text-primary" /> Labor ({laborEntries.length})
          </div>
          <span className="text-xs text-muted-foreground">Total: {totalLaborHours.toFixed(1)}h</span>
        </div>

        {/* Add from crew */}
        {crewMembers.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {crewMembers.slice(0, 6).map((cm) => (
              <button
                key={cm.id}
                onClick={() => addLaborEntry(cm)}
                className="inline-flex items-center gap-1 rounded-full border border-border bg-card px-3 py-1.5 text-xs active:bg-accent"
              >
                <Plus className="w-3 h-3" />
                {cm.firstName} {cm.lastName}
              </button>
            ))}
          </div>
        )}
        <Button variant="outline" size="sm" className="w-full h-10" onClick={() => addLaborEntry(null)}>
          <Plus className="w-4 h-4" /> Add Labor Entry
        </Button>

        {/* Labor list */}
        {laborEntries.map((entry) => (
          <div key={entry.id} className="rounded-lg border border-border bg-card p-3 space-y-2">
            <div className="flex items-center justify-between">
              <Input
                value={entry.memberName}
                onChange={(e) => updateLaborEntry(entry.id, { memberName: e.target.value })}
                placeholder="Worker name"
                className="h-9 text-sm font-medium"
              />
              <button onClick={() => removeLaborEntry(entry.id)} className="text-muted-foreground hover:text-destructive shrink-0 ml-2">
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
            <div className="grid grid-cols-3 gap-2">
              <div>
                <label className="text-[10px] text-muted-foreground uppercase">Start</label>
                <Input
                  type="time"
                  value={entry.startedAt || ""}
                  onChange={(e) => {
                    const updated = recalcEntry({ ...entry, startedAt: e.target.value });
                    updateLaborEntry(entry.id, updated);
                  }}
                  className="h-9 text-sm"
                />
              </div>
              <div>
                <label className="text-[10px] text-muted-foreground uppercase">End</label>
                <Input
                  type="time"
                  value={entry.endedAt || ""}
                  onChange={(e) => {
                    const updated = recalcEntry({ ...entry, endedAt: e.target.value });
                    updateLaborEntry(entry.id, updated);
                  }}
                  className="h-9 text-sm"
                />
              </div>
              <div>
                <label className="text-[10px] text-muted-foreground uppercase">Break</label>
                <Input
                  type="number"
                  value={entry.breakMinutes}
                  onChange={(e) => {
                    const updated = recalcEntry({ ...entry, breakMinutes: Number(e.target.value) || 0 });
                    updateLaborEntry(entry.id, updated);
                  }}
                  className="h-9 text-sm"
                  placeholder="min"
                />
              </div>
            </div>
            <div className="flex items-center justify-between text-xs">
              <span className="text-muted-foreground">Cost Code</span>
              <Input
                value={entry.costCode}
                onChange={(e) => updateLaborEntry(entry.id, { costCode: e.target.value })}
                placeholder="e.g. 1001"
                className="h-8 w-32 text-sm"
              />
            </div>
            <div className="flex items-center gap-2 text-xs">
              <Timer className="w-3.5 h-3.5 text-muted-foreground" />
              <span className="font-medium">{entry.totalHours.toFixed(1)}h total</span>
              <span className="text-muted-foreground">· {entry.regularHours.toFixed(1)}h reg · {entry.overtimeHours.toFixed(1)}h OT</span>
            </div>
          </div>
        ))}

        {laborEntries.length === 0 && (
          <div className="text-center py-4 text-sm text-muted-foreground">
            Add at least one labor entry to submit.
          </div>
        )}
      </div>

      {/* Submit */}
      {conn.state === "offline" && (
        <div className="flex items-center gap-1.5 text-xs text-warning bg-warning/10 rounded-md px-3 py-2">
          <Clock className="w-3.5 h-3.5" /> Will be saved offline and synced when connection returns
        </div>
      )}
      <Button
        className="w-full h-12"
        onClick={handleSubmit}
        disabled={saving || !canSubmit}
      >
        {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <FileText className="w-4 h-4" />}
        {saving ? "Saving…" : "Submit DLR"}
      </Button>
    </div>
  );
}