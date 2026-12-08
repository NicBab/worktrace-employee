"use client";
import React, { useEffect, useState } from "react";
import { useNavigate } from "@/lib/navigation";
import {
  RefreshCw, CheckCircle2, XCircle, AlertTriangle, Clock, Upload,
  Wifi, WifiOff, Trash2, RotateCcw, Server, HardDrive, ChevronDown, ChevronUp,
} from "lucide-react";
import { useConnectivity } from "@/lib/offline/useConnectivity";
import { useSyncCounts, refreshCounts } from "@/lib/offline/useSyncCounts";
import { processSyncQueue, getUnresolvedConflicts, resolveConflict } from "@/lib/offline/syncEngine";
import { getAllOperations, cancelOperation, clearSyncedOperations } from "@/lib/offline/syncQueue";
import { SYNC_STATUS } from "@/lib/offline/fieldDB";
import { useCurrentMember } from "@/lib/hooks/useOps";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

const STATUS_CONFIG = {
  [SYNC_STATUS.PENDING]: { icon: Clock, color: "text-muted-foreground", label: "Pending" },
  [SYNC_STATUS.WAITING_DEPENDENCY]: { icon: Clock, color: "text-muted-foreground", label: "Waiting" },
  [SYNC_STATUS.SYNCING]: { icon: Upload, color: "text-primary", label: "Uploading" },
  [SYNC_STATUS.SYNCED]: { icon: CheckCircle2, color: "text-success", label: "Synced" },
  [SYNC_STATUS.FAILED]: { icon: XCircle, color: "text-destructive", label: "Failed" },
  [SYNC_STATUS.CONFLICT]: { icon: AlertTriangle, color: "text-warning", label: "Conflict" },
  [SYNC_STATUS.CANCELLED]: { icon: XCircle, color: "text-muted-foreground", label: "Cancelled" },
};

export default function MobileSyncCenter() {
  const navigate = useNavigate();
  const conn = useConnectivity();
  const counts = useSyncCounts();
  const { data: me } = useCurrentMember();
  const [ops, setOps] = useState([]);
  const [conflicts, setConflicts] = useState([]);
  const [syncing, setSyncing] = useState(false);
  const [expandedConflict, setExpandedConflict] = useState(null);
  const [resolutionNotes, setResolutionNotes] = useState({});

  const loadData = async () => {
    const [allOps, allConflicts] = await Promise.all([getAllOperations(), getUnresolvedConflicts()]);
    setOps(allOps);
    setConflicts(allConflicts);
  };

  useEffect(() => {
    loadData();
    const interval = setInterval(loadData, 3000);
    return () => clearInterval(interval);
  }, []);

  const handleSync = async () => {
    if (conn.state === "offline") return;
    setSyncing(true);
    await processSyncQueue();
    await loadData();
    await refreshCounts();
    setSyncing(false);
  };

  const handleClearSynced = async () => {
    await clearSyncedOperations();
    await loadData();
    await refreshCounts();
  };

  const pending = counts.pending + counts.waitingDependency;
  const failed = counts.failed;

  return (
    <div className="px-4 py-3 space-y-4">
      {/* Connection state */}
      <div className={cn(
        "rounded-xl border p-4 flex items-center gap-3",
        conn.state === "offline" ? "border-destructive/30 bg-destructive/5" : "border-success/30 bg-success/5"
      )}>
        {conn.state === "offline" ? (
          <WifiOff className="w-5 h-5 text-destructive" />
        ) : (
          <Wifi className="w-5 h-5 text-success" />
        )}
        <div className="flex-1">
          <p className="text-sm font-medium">
            {conn.state === "offline" ? "Offline" : conn.state === "weak" ? "Weak Connection" : "Online"}
          </p>
          {pending > 0 && (
            <p className="text-xs text-muted-foreground">{pending} changes waiting to sync</p>
          )}
        </div>
        {conn.state !== "offline" && pending > 0 && (
          <Button size="sm" onClick={handleSync} disabled={syncing}>
            <RefreshCw className={cn("w-3.5 h-3.5", syncing && "animate-spin")} /> Sync Now
          </Button>
        )}
      </div>

      {/* Summary counts */}
      <div className="grid grid-cols-4 gap-2">
        <CountCard icon={Clock} label="Pending" value={pending} color="text-muted-foreground" />
        <CountCard icon={Upload} label="Syncing" value={counts.syncing} color="text-primary" />
        <CountCard icon={CheckCircle2} label="Synced" value={counts.synced} color="text-success" />
        <CountCard icon={XCircle} label="Failed" value={failed} color="text-destructive" />
      </div>

      {/* Conflicts */}
      {conflicts.length > 0 && (
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-warning" />
            <span className="text-sm font-medium">{conflicts.length} Conflict{conflicts.length !== 1 ? "s" : ""}</span>
          </div>
          {conflicts.map((conflict) => {
            const isExpanded = expandedConflict === conflict.id;
            const note = resolutionNotes[conflict.id] || "";
            return (
              <div key={conflict.id} className="rounded-xl border border-warning/30 bg-warning/5 overflow-hidden">
                {/* Conflict header — tap to expand */}
                <button
                  onClick={() => setExpandedConflict(isExpanded ? null : conflict.id)}
                  className="w-full flex items-center gap-2 p-3 text-left"
                >
                  <AlertTriangle className="w-4 h-4 text-warning shrink-0" />
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium truncate">
                      {conflict.entityType?.replace(/_/g, " ")}
                    </p>
                    <p className="text-[10px] text-muted-foreground">
                      {conflict.conflictType === "version_mismatch" ? "Server has a newer version" : "Version conflict"}
                    </p>
                  </div>
                  {isExpanded ? <ChevronUp className="w-4 h-4 text-muted-foreground" /> : <ChevronDown className="w-4 h-4 text-muted-foreground" />}
                </button>

                {/* Expanded conflict — resolution UI */}
                {isExpanded && (
                  <div className="px-3 pb-3 space-y-3 border-t border-warning/20">
                    {/* Local vs Server comparison */}
                    <div className="grid grid-cols-2 gap-2 pt-3">
                      <div className="rounded-lg border border-border bg-card p-2.5">
                        <div className="flex items-center gap-1.5 mb-1">
                          <HardDrive className="w-3.5 h-3.5 text-primary" />
                          <span className="text-[10px] font-medium uppercase tracking-wider text-primary">Your Version</span>
                        </div>
                        <p className="text-[10px] text-muted-foreground">
                          {conflict.localVersion ? `v${conflict.localVersion}` : "Draft"}
                        </p>
                      </div>
                      <div className="rounded-lg border border-border bg-card p-2.5">
                        <div className="flex items-center gap-1.5 mb-1">
                          <Server className="w-3.5 h-3.5 text-muted-foreground" />
                          <span className="text-[10px] font-medium uppercase tracking-wider text-muted-foreground">Server</span>
                        </div>
                        <p className="text-[10px] text-muted-foreground">
                          {conflict.serverVersion ? `v${conflict.serverVersion}` : "Latest"}
                        </p>
                      </div>
                    </div>

                    {/* Resolution note */}
                    <Textarea
                      value={note}
                      onChange={(e) => setResolutionNotes((prev) => ({ ...prev, [conflict.id]: e.target.value }))}
                      placeholder="Resolution note (optional)…"
                      rows={2}
                      className="resize-none text-sm h-20"
                    />

                    {/* Resolution actions */}
                    <div className="grid grid-cols-2 gap-2">
                      <Button
                        variant="outline"
                        className="h-12 gap-1.5"
                        onClick={async () => {
                          await resolveConflict(conflict.id, "keep_server", note, me?.id);
                          await loadData();
                          await refreshCounts();
                          setExpandedConflict(null);
                        }}
                      >
                        <Server className="w-4 h-4" /> Keep Server
                      </Button>
                      <Button
                        className="h-12 gap-1.5"
                        onClick={async () => {
                          await resolveConflict(conflict.id, "keep_local", note, me?.id);
                          await loadData();
                          await refreshCounts();
                          setExpandedConflict(null);
                        }}
                      >
                        <HardDrive className="w-4 h-4" /> Keep Mine
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Operations list */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <h2 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Sync Queue</h2>
          {counts.synced > 0 && (
            <button onClick={handleClearSynced} className="text-[10px] text-muted-foreground hover:text-foreground flex items-center gap-1">
              <Trash2 className="w-3 h-3" /> Clear synced
            </button>
          )}
        </div>
        {ops.length === 0 ? (
          <p className="text-center py-8 text-sm text-muted-foreground">No pending operations</p>
        ) : (
          <div className="space-y-2">
            {ops.slice(0, 50).map((op) => {
              const cfg = STATUS_CONFIG[op.status] || STATUS_CONFIG[SYNC_STATUS.PENDING];
              const Icon = cfg.icon;
              return (
                <div key={op.id} className="flex items-center gap-3 rounded-lg border border-border bg-card p-3">
                  <Icon className={cn("w-4 h-4 shrink-0", cfg.color)} />
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-medium truncate">
                      {op.operationType.replace(/_/g, " ")} · {op.entityType.replace(/_/g, " ")}
                    </p>
                    <p className="text-[10px] text-muted-foreground">
                      {cfg.label}
                      {op.retryCount > 0 && ` · retry ${op.retryCount}`}
                      {op.failureMessage && ` · ${op.failureMessage}`}
                    </p>
                  </div>
                  {op.status === SYNC_STATUS.FAILED && (
                    <button onClick={() => { cancelOperation(op.id).then(loadData); }} className="text-[10px] text-muted-foreground hover:text-destructive">
                      Cancel
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

function CountCard({ icon: Icon, label, value, color }) {
  return (
    <div className="rounded-lg border border-border bg-card p-2.5 text-center">
      <Icon className={cn("w-4 h-4 mx-auto mb-1", color)} />
      <p className={cn("text-lg font-semibold", color)}>{value}</p>
      <p className="text-[9px] text-muted-foreground uppercase tracking-wider">{label}</p>
    </div>
  );
}