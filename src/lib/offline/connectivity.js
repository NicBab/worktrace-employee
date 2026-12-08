// Connectivity detection — tracks online/offline/weak-connection state.
// Uses navigator.connection where available for effectiveType (4g/3g/2g/slow-2g).

export const CONNECTION_STATE = {
  ONLINE: "online",
  WEAK: "weak",
  OFFLINE: "offline",
};

let listeners = new Set();
let currentState = {
  online: navigator.onLine,
  effectiveType: null,
  state: navigator.onLine ? CONNECTION_STATE.ONLINE : CONNECTION_STATE.OFFLINE,
};

function computeState() {
  if (!navigator.onLine) return CONNECTION_STATE.OFFLINE;
  const conn = navigator.connection;
  if (conn) {
    const et = conn.effectiveType;
    if (et === "slow-2g" || et === "2g") return CONNECTION_STATE.WEAK;
    if (conn.saveData) return CONNECTION_STATE.WEAK;
    if (conn.downlinkMax && conn.downlinkMax < 0.5) return CONNECTION_STATE.WEAK;
  }
  return CONNECTION_STATE.ONLINE;
}

function update() {
  const prevState = currentState.state;
  currentState = {
    online: navigator.onLine,
    effectiveType: navigator.connection?.effectiveType || null,
    state: computeState(),
  };
  if (currentState.state !== prevState) {
    listeners.forEach((fn) => fn(currentState));
  }
}

if (typeof window !== "undefined") {
  window.addEventListener("online", update);
  window.addEventListener("offline", update);
  if (navigator.connection) {
    navigator.connection.addEventListener("change", update);
  }
}

export function getConnectivity() {
  return currentState;
}

export function onConnectivityChange(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function isOnline() {
  return currentState.state !== CONNECTION_STATE.OFFLINE;
}

export function isWeakConnection() {
  return currentState.state === CONNECTION_STATE.WEAK;
}