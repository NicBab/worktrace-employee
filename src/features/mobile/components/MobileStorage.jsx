"use client";
import React, { useEffect, useState } from "react";
import { Database, Trash2, HardHat, Camera, FileText, RefreshCw, AlertTriangle } from "lucide-react";
import { getOfflineStorageStats, clearCompletedJobCache } from "@/lib/offline/prefetchService";
import { clearSyncedOperations } from "@/lib/offline/syncQueue";
import { formatBytes } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/use-toast";

export default function MobileStorage() {
  const [stats, setStats] = useState(null);
  const [clearing, setClearing] = useState(false);

  const load = () => getOfflineStorageStats().then(setStats);
  useEffect(() => { load(); }, []);

  const handleClearCompleted = async () => {
    setClearing(true);
    const count = await clearCompletedJobCache();
    await clearSyncedOperations();
    await load();
    setClearing(false);
    toast({ title: `Cleared ${count} completed job${count !== 1 ? "s" : ""}` });
  };

  if (!stats) return <div className="flex items-center justify-center h-full"><RefreshCw className="w-5 h-5 animate-spin text-primary" /></div>;

  const usagePercent = stats.storageQuota > 0 ? (stats.storageUsage / stats.storageQuota) * 100 : 0;

  return (
    <div className="px-4 py-3 space-y-4">
      <h2 className="text-sm font-semibold">Offline Storage</h2>

      {/* Storage usage */}
      <div className="rounded-xl border border-border bg-card p-4">
        <div className="flex items-center gap-2 mb-3">
          <Database className="w-4 h-4 text-primary" />
          <span className="text-sm font-medium">Device Storage</span>
        </div>
        <div className="space-y-2">
          <StorageRow icon={HardHat} label="Job Data" value={`${stats.workOrders} jobs`} />
          <StorageRow icon={Camera} label="Photos" value={`${stats.photos} queued`} />
          <StorageRow icon={FileText} label="Documents" value={`${stats.documents} cached`} />
        </div>
        {stats.storageUsage > 0 && (
          <div className="mt-3 pt-3 border-t border-border">
            <div className="flex justify-between text-xs mb-1">
              <span className="text-muted-foreground">Total Used</span>
              <span className="font-medium">{formatBytes(stats.storageUsage)}</span>
            </div>
            <div className="h-1.5 rounded-full bg-muted overflow-hidden">
              <div className="h-full bg-primary rounded-full" style={{ width: `${Math.min(usagePercent, 100)}%` }} />
            </div>
          </div>
        )}
      </div>

      {/* Cleanup */}
      <div className="rounded-xl border border-border bg-card p-4">
        <h3 className="text-sm font-medium mb-1">Cleanup</h3>
        <p className="text-xs text-muted-foreground mb-3">
          Remove completed job caches and synced records. Unsynced data is never removed.
        </p>
        <Button variant="outline" className="w-full h-12 gap-2" onClick={handleClearCompleted} disabled={clearing}>
          <Trash2 className="w-4 h-4" /> Clear Completed Jobs
        </Button>
      </div>

      {/* Safety note */}
      <div className="flex items-start gap-2 rounded-lg border border-border bg-muted/30 p-3">
        <AlertTriangle className="w-4 h-4 text-muted-foreground shrink-0 mt-0.5" />
        <p className="text-xs text-muted-foreground">
          Unsynced records (pending, failed, conflict) are always preserved. Only synced and completed data is cleaned up.
        </p>
      </div>
    </div>
  );
}

function StorageRow({ icon: Icon, label, value }) {
  return (
    <div className="flex items-center gap-3 py-1.5">
      <Icon className="w-4 h-4 text-muted-foreground shrink-0" />
      <span className="text-sm flex-1">{label}</span>
      <span className="text-xs text-muted-foreground">{value}</span>
    </div>
  );
}