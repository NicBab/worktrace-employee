"use client";
import React, { useEffect, useState, useMemo } from "react";
import { useNavigate } from "@/lib/navigation";
import { Search, ChevronRight, RefreshCw } from "lucide-react";
import { useCurrentMember, useWorkOrders } from "@/lib/hooks/useOps";
import { useConnectivity } from "@/lib/offline/useConnectivity";
import { getCachedWorkOrders, searchCached } from "@/lib/offline/prefetchService";
import { WOStatusBadge, WOPriorityBadge } from "@/components/ops/StatusBadges";
import { formatTime } from "@/lib/format";
import { Input } from "@/components/ui/input";

export default function MobileJobs() {
  const navigate = useNavigate();
  const conn = useConnectivity();
  const { data: me } = useCurrentMember();
  const { data: serverWOs } = useWorkOrders();
  const [cachedWOs, setCachedWOs] = useState([]);
  const [query, setQuery] = useState("");

  useEffect(() => {
    if (me?.id) getCachedWorkOrders(me.id).then(setCachedWOs);
  }, [me?.id]);

  const workOrders = useMemo(() => {
    if (conn.state !== "offline" && serverWOs) return serverWOs;
    return cachedWOs;
  }, [conn.state, serverWOs, cachedWOs]);

  const myWOs = useMemo(() => {
    if (!workOrders || !me) return [];
    return workOrders.filter(
      (w) => (w.assignedMemberIds || []).includes(me.id) || w.fieldSupervisorMembershipId === me.id
    );
  }, [workOrders, me]);

  const filtered = useMemo(() => {
    if (!query.trim()) return myWOs;
    const q = query.toLowerCase();
    return myWOs.filter((w) =>
      [w.title, w.workOrderNumber, w.customerName, w.siteName].filter(Boolean).join(" ").toLowerCase().includes(q)
    );
  }, [myWOs, query]);

  const isOfflineSearch = conn.state === "offline";

  return (
    <div className="px-4 py-3 space-y-3">
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={isOfflineSearch ? "Search cached jobs…" : "Search jobs…"}
          className="pl-9 h-10"
        />
        {isOfflineSearch && (
          <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] text-muted-foreground">cached</span>
        )}
      </div>

      {filtered.length === 0 ? (
        <div className="text-center py-12 text-sm text-muted-foreground">
          {query ? "No matching jobs" : "No jobs assigned"}
        </div>
      ) : (
        <div className="space-y-2">
          {filtered.map((wo) => (
            <button
              key={wo.id}
              onClick={() => navigate(`/mobile/work-orders/${wo.id}`)}
              className="w-full flex items-center gap-3 rounded-lg border border-border bg-card p-3 text-left active:bg-accent transition-colors min-h-[56px]"
            >
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2 mb-0.5">
                  <span className="text-[10px] font-mono text-primary">{wo.workOrderNumber}</span>
                  <WOPriorityBadge priority={wo.priority} />
                </div>
                <p className="text-sm font-medium truncate">{wo.title}</p>
                <p className="text-xs text-muted-foreground truncate">
                  {wo.customerName} · {wo.scheduledStartAt ? formatTime(wo.scheduledStartAt) : "Unscheduled"}
                </p>
              </div>
              <WOStatusBadge status={wo.status} />
              <ChevronRight className="w-4 h-4 text-muted-foreground shrink-0" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}