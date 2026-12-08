import React from "react";
import { cn } from "@/lib/utils";
import { useSyncCounts } from "@/lib/offline/useSyncCounts";
import { useConnectivity } from "@/lib/offline/useConnectivity";
import { Wifi, WifiOff, AlertTriangle, RefreshCw } from "lucide-react";

export function SyncStatusBadge() {
  const conn = useConnectivity();
  const counts = useSyncCounts();
  const pending = counts.pending + counts.waitingDependency + counts.failed;
  const uploading = counts.syncing;

  const config = {
    online: { icon: Wifi, color: "text-success", label: "Online" },
    weak: { icon: AlertTriangle, color: "text-warning", label: "Weak" },
    offline: { icon: WifiOff, color: "text-destructive", label: "Offline" },
  };
  const { icon: Icon, color, label } = config[conn.state] || config.offline;

  return (
    <div className="flex items-center gap-2">
      {uploading > 0 && (
        <span className="flex items-center gap-1 text-[10px] text-primary">
          <RefreshCw className="w-3 h-3 animate-spin" />
          {uploading}
        </span>
      )}
      {pending > 0 && (
        <span className="text-[10px] text-muted-foreground">{pending} pending</span>
      )}
      <span className={cn("flex items-center gap-1 text-[10px] font-medium", color)}>
        <Icon className="w-3 h-3" />
        {label}
      </span>
    </div>
  );
}