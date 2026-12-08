import React, { useState } from "react";
import AnalyticsWorkspace from "@/components/analytics/AnalyticsWorkspace";
import { TableSkeleton } from "@/components/shared/States";
import SectionCard from "@/components/shared/SectionCard";
import EmptyState from "@/components/shared/EmptyState";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Progress } from "@/components/ui/progress";
import { Plus, Trash2, Target } from "lucide-react";
import { useGoals, useCreateGoal, useUpdateGoal, useDeleteGoal } from "@/lib/hooks/useAnalytics";
import { formatDate, formatCurrency, formatNumber, formatPercent } from "@/lib/format";
import { cn } from "@/lib/utils";

const statusColors = {
  not_started: "text-muted-foreground bg-muted",
  on_track: "text-green-400 bg-green-500/10",
  at_risk: "text-amber-400 bg-amber-500/10",
  off_track: "text-red-400 bg-red-500/10",
  achieved: "text-blue-400 bg-blue-500/10",
  missed: "text-red-400 bg-red-500/10",
  paused: "text-muted-foreground bg-muted",
};

const METRIC_KEYS = [
  "invoiced_revenue", "cash_collected", "gross_margin", "wo_completion_rate",
  "wo_on_time_completion_rate", "wo_overdue_count", "jsa_compliance_rate",
  "incident_count", "overtime_percentage", "inventory_value", "low_stock_count",
  "asset_utilization_rate", "ar_outstanding", "dso", "total_worked_hours",
];

export default function GoalsAndTargets() {
  const { data: goals, isLoading } = useGoals();
  const deleteGoal = useDeleteGoal();
  const [showCreate, setShowCreate] = useState(false);

  return (
    <AnalyticsWorkspace title="Goals & Targets" description="Track KPI targets and progress toward business objectives">
      <div className="flex items-center justify-end">
        <Button size="sm" onClick={() => setShowCreate(true)} className="gap-1.5"><Plus className="w-3.5 h-3.5" /> New Goal</Button>
      </div>

      {isLoading ? <TableSkeleton rows={4} cols={3} /> : (goals || []).length === 0 ? (
        <SectionCard><EmptyState icon={Target} title="No goals set" description="Create goals to track progress toward your KPI targets" action={<Button size="sm" onClick={() => setShowCreate(true)} className="gap-1.5"><Plus className="w-3.5 h-3.5" /> New Goal</Button>} /></SectionCard>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {(goals || []).map((goal) => {
            const progress = Math.min(100, Math.max(0, (goal.targetValue ? (goal.status === "achieved" ? 100 : 50) : 0)));
            return (
              <SectionCard key={goal.id} title={goal.name} description={goal.description}
                actions={<Button variant="ghost" size="icon" className="h-7 w-7 text-muted-foreground hover:text-destructive" onClick={() => deleteGoal.mutate(goal.id)}><Trash2 className="w-3.5 h-3.5" /></Button>}>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-xs text-muted-foreground">Target ({goal.targetType.replace(/_/g, " ")})</p>
                      <p className="text-lg font-semibold tabular-nums">{formatNumber(goal.targetValue)}</p>
                    </div>
                    <span className={cn("text-xs px-2 py-0.5 rounded-full", statusColors[goal.status] || statusColors.not_started)}>{goal.status.replace(/_/g, " ")}</span>
                  </div>
                  <Progress value={progress} className="h-2" />
                  <div className="flex items-center justify-between text-xs text-muted-foreground">
                    <span>Start: {formatDate(goal.startDate)}</span>
                    <span>End: {formatDate(goal.endDate)}</span>
                  </div>
                  {goal.scopeName && <p className="text-xs text-muted-foreground">Scope: {goal.scopeName}</p>}
                </div>
              </SectionCard>
            );
          })}
        </div>
      )}

      <CreateGoalDialog open={showCreate} onOpenChange={setShowCreate} />
    </AnalyticsWorkspace>
  );
}

function CreateGoalDialog({ open, onOpenChange }) {
  const createGoal = useCreateGoal();
  const [name, setName] = useState("");
  const [metricKey, setMetricKey] = useState(METRIC_KEYS[0]);
  const [targetType, setTargetType] = useState("minimum");
  const [targetValue, setTargetValue] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [scopeType, setScopeType] = useState("organization");

  const handleCreate = () => {
    if (!name.trim() || !targetValue) return;
    createGoal.mutate({
      name, metricKey, targetType, targetValue: Number(targetValue),
      startDate: startDate || undefined, endDate: endDate || undefined, scopeType,
    }, { onSuccess: () => { onOpenChange(false); setName(""); setTargetValue(""); } });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader><DialogTitle>Create Goal</DialogTitle></DialogHeader>
        <div className="space-y-3 py-2">
          <div className="space-y-1.5"><Label>Goal Name</Label><Input value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Achieve 90% WO Completion Rate" /></div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5"><Label>Metric</Label>
              <Select value={metricKey} onValueChange={setMetricKey}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent>{METRIC_KEYS.map((k) => <SelectItem key={k} value={k}>{k.replace(/_/g, " ")}</SelectItem>)}</SelectContent></Select>
            </div>
            <div className="space-y-1.5"><Label>Target Type</Label>
              <Select value={targetType} onValueChange={setTargetType}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent>
                <SelectItem value="minimum">Minimum (≥)</SelectItem><SelectItem value="maximum">Maximum (≤)</SelectItem><SelectItem value="exact">Exact (=)</SelectItem>
              </SelectContent></Select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5"><Label>Target Value</Label><Input type="number" value={targetValue} onChange={(e) => setTargetValue(e.target.value)} placeholder="e.g. 90" /></div>
            <div className="space-y-1.5"><Label>Scope</Label>
              <Select value={scopeType} onValueChange={setScopeType}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent>
                <SelectItem value="organization">Organization</SelectItem><SelectItem value="customer">Customer</SelectItem><SelectItem value="project">Project</SelectItem><SelectItem value="department">Department</SelectItem>
              </SelectContent></Select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5"><Label>Start Date</Label><Input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} /></div>
            <div className="space-y-1.5"><Label>End Date</Label><Input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} /></div>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button onClick={handleCreate} disabled={!name.trim() || !targetValue || createGoal.isPending}>Create Goal</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}