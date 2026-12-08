import React, { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Search, ClipboardList, FolderKanban, FileText, ShieldCheck, Loader2, Plus, Check,
} from "lucide-react";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { toast } from "@/components/ui/use-toast";
import { useWorkOrders, useProjects, useCustomers, useCurrentMember } from "@/lib/hooks/useOps";
import { useDlrs, useJsas, useCreateDlr, useCreateJsa } from "@/lib/hooks/useField";
import {
  todayISO, jobKey, workOrderJob, projectJob, buildReportPayload,
  findOpenDuplicate, nextReportSequence,
} from "@/lib/reports/reportCreation";

const REPORT_META = {
  dlr: { title: "New Daily Labor Report", noun: "DLR", route: "/dlr/", icon: FileText },
  jsa: { title: "New Safety Report", noun: "JSA", route: "/safety/jsa/", icon: ShieldCheck },
};

const MODES = [
  { key: "work_order", label: "Work Order", icon: ClipboardList },
  { key: "project", label: "Project", icon: FolderKanban },
];

// Starts a DLR or JSA from any job without going through the work order screen.
// The picker body only mounts while open, so its job queries stay lazy.
export default function CreateReportDialog({
  open,
  onOpenChange,
  reportType = "dlr",
  defaultMode = "work_order",
  defaultJobId = "",
  member = null,
}) {
  const meta = REPORT_META[reportType] || REPORT_META.dlr;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg max-h-[92vh] overflow-y-auto flex flex-col gap-3 p-0">
        <ReportPicker
          reportType={reportType}
          meta={meta}
          defaultMode={defaultMode}
          defaultJobId={defaultJobId}
          member={member}
          onClose={() => onOpenChange(false)}
        />
      </DialogContent>
    </Dialog>
  );
}

function ReportPicker({ reportType, meta, defaultMode, defaultJobId, onClose, member }) {
  const navigate = useNavigate();
  const Icon = meta.icon;

  const { data: workOrders } = useWorkOrders();
  const { data: projects } = useProjects();
  const { data: customers } = useCustomers();
  const { data: me } = useCurrentMember();
  const actingMember = member || me;
  const { data: dlrs } = useDlrs();
  const { data: jsas } = useJsas();
  const createDlr = useCreateDlr();
  const createJsa = useCreateJsa();

  const [mode, setMode] = useState(defaultMode);
  const [query, setQuery] = useState("");
  const [selectedKey, setSelectedKey] = useState(
    defaultJobId ? jobKey(defaultMode, defaultJobId) : ""
  );

  const customerName = (customerId) =>
    (customers || []).find((c) => c.id === customerId)?.name || "";

  const jobs = useMemo(() => {
    if (mode === "project") {
      return (projects || []).map((p) => projectJob(p, customerName(p.customerId)));
    }
    return (workOrders || []).map(workOrderJob);
  }, [mode, workOrders, projects, customers]);

  const matches = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = q
      ? jobs.filter((job) =>
          [job.jobNumber, job.jobName, job.customerName, job.projectName]
            .filter(Boolean)
            .some((value) => String(value).toLowerCase().includes(q))
        )
      : jobs;
    return list.slice(0, 60);
  }, [jobs, query]);

  const selected = useMemo(
    () => jobs.find((job) => job.key === selectedKey) || null,
    [jobs, selectedKey]
  );

  const saving = createDlr.isPending || createJsa.isPending;

  const handleCreate = () => {
    if (!selected) return;
    const workDate = todayISO();
    const existingReports = reportType === "jsa" ? jsas : dlrs;

    const duplicate = findOpenDuplicate(existingReports, selected, workDate);
    if (duplicate) {
      toast({
        title: `${meta.noun} already started`,
        description: "Opening the report that is already in progress for this job today.",
      });
      onClose();
      navigate(`${meta.route}${duplicate.id}`);
      return;
    }

    const payload = buildReportPayload(selected, {
      reportType,
      member: actingMember,
      workDate,
      reportSequence: reportType === "dlr" ? nextReportSequence(dlrs, selected, workDate) : undefined,
    });

    const mutation = reportType === "jsa" ? createJsa : createDlr;
    mutation.mutate(payload, {
      onSuccess: (record) => {
        toast({
          title: `${meta.noun} ${record.dlrNumber || record.jsaNumber || ""} created`,
          description: `${selected.jobNumber || selected.jobName} · ${selected.customerName || "No customer"}`,
        });
        onClose();
        navigate(`${meta.route}${record.id}`);
      },
      onError: (error) =>
        toast({
          title: "Could not create report",
          description: error?.message || "Please try again",
          variant: "destructive",
        }),
    });
  };

  return (
    <>
      <div className="px-5 pt-5">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-base">
            <Icon className="w-4 h-4 text-primary" /> {meta.title}
          </DialogTitle>
          <DialogDescription className="text-xs">
            Pick a work order or project. Customer, job name, and job details fill in automatically.
          </DialogDescription>
        </DialogHeader>
      </div>

      <div className="px-5 grid grid-cols-2 gap-2">
        {MODES.map(({ key, label, icon: ModeIcon }) => (
          <button
            key={key}
            onClick={() => { setMode(key); setSelectedKey(""); setQuery(""); }}
            className={cn(
              "flex items-center justify-center gap-2 h-11 rounded-lg border text-sm font-medium transition-colors",
              mode === key
                ? "border-primary/40 bg-primary/10 text-primary"
                : "border-border bg-card text-muted-foreground hover:bg-accent/50"
            )}
          >
            <ModeIcon className="w-4 h-4" /> {label}
          </button>
        ))}
      </div>

      <div className="px-5">
        <div className="relative">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={mode === "project" ? "Search project #, name, or customer…" : "Search job #, name, or customer…"}
            className="pl-8 h-10"
          />
        </div>
      </div>

      <div className="px-5 flex-1 min-h-0">
        <div className="max-h-[38vh] overflow-y-auto rounded-lg border border-border divide-y divide-border">
          {matches.length === 0 ? (
            <p className="px-3 py-6 text-center text-xs text-muted-foreground">
              No matching {mode === "project" ? "projects" : "work orders"}.
            </p>
          ) : (
            matches.map((job) => (
              <button
                key={job.key}
                onClick={() => setSelectedKey(job.key)}
                className={cn(
                  "w-full text-left px-3 py-2.5 flex items-center gap-2 transition-colors",
                  selectedKey === job.key ? "bg-primary/10" : "hover:bg-accent/50"
                )}
              >
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-mono font-medium text-primary truncate">{job.jobNumber || "—"}</p>
                  <p className="text-sm truncate">{job.jobName || "Untitled job"}</p>
                  <p className="text-xs text-muted-foreground truncate">{job.customerName || "No customer"}</p>
                </div>
                {selectedKey === job.key && <Check className="w-4 h-4 text-primary shrink-0" />}
              </button>
            ))
          )}
        </div>
      </div>

      {selected && (
        <div className="mx-5 rounded-lg border border-border bg-muted/30 p-3 space-y-1.5">
          <SummaryRow label="Job number" value={selected.jobNumber} mono />
          <SummaryRow label="Job name" value={selected.jobName} />
          <SummaryRow label="Customer" value={selected.customerName} />
          {selected.mode === "work_order" && selected.projectName && (
            <SummaryRow label="Project" value={selected.projectName} />
          )}
          {selected.mode === "project" && selected.projectNumber && (
            <SummaryRow label="Project #" value={selected.projectNumber} mono />
          )}
          <SummaryRow label="Site" value={selected.siteName} />
        </div>
      )}

      <DialogFooter className="p-5 pt-0 flex-row gap-2 sm:justify-end">
        <Button variant="outline" className="flex-1 sm:flex-none h-10" onClick={onClose}>
          Cancel
        </Button>
        <Button className="flex-1 sm:flex-none h-10" onClick={handleCreate} disabled={!selected || saving}>
          {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
          {saving ? "Creating…" : `Create ${meta.noun}`}
        </Button>
      </DialogFooter>
    </>
  );
}

function SummaryRow({ label, value, mono }) {
  return (
    <div className="flex items-baseline justify-between gap-3 text-xs">
      <span className="text-muted-foreground shrink-0">{label}</span>
      <span className={cn("text-right truncate", mono && "font-mono")}>{value || "—"}</span>
    </div>
  );
}