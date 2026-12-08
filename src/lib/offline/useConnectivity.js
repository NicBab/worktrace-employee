import { useSyncExternalStore } from "react";
import { getConnectivity, onConnectivityChange } from "./connectivity";

// React hook that subscribes to connectivity state.
// Returns { online, effectiveType, state } where state is 'online' | 'weak' | 'offline'.
export function useConnectivity() {
  return useSyncExternalStore(
    (cb) => onConnectivityChange(cb),
    () => getConnectivity(),
    () => getConnectivity()
  );
}