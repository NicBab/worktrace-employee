import { useSyncExternalStore } from "react";
import { getSyncCounts } from "@/lib/offline/syncQueue";

// React hook for sync operation counts. Uses an external store so the Sync Center
// and the status badge update reactively when operations change status.
let counts = { pending: 0, waitingDependency: 0, syncing: 0, synced: 0, failed: 0, conflict: 0, cancelled: 0, total: 0 };
let listeners = new Set();

export async function refreshCounts() {
  counts = await getSyncCounts();
  listeners.forEach((fn) => fn(counts));
}

export function subscribeSyncCounts(fn) {
  listeners.add(fn);
  refreshCounts();
  return () => listeners.delete(fn);
}

export function useSyncCounts() {
  return useSyncExternalStore(
    (cb) => subscribeSyncCounts(cb),
    () => counts,
    () => counts
  );
}