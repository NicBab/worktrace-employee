// Centralized workspace preference store — single source of truth for all personalization.
// Pub/sub + localStorage persistence. All workspace features (favorites, pinned, recent,
// table layouts, split-view prefs, default landing page) read/write through this store.
//
// Model:
// {
//   favorites: [{ entityType, entityId, label, sub, path, addedAt }],
//   pinnedItems: [{ entityType, entityId, label, sub, path, pinnedAt }],
//   recentItems: [{ entityType, entityId, label, sub, path, visitedAt }],
//   tableLayouts: { [tableKey]: { activeLayoutId, layouts: { [id]: { id, name, config, isShared? } } } },
//   defaultLandingPage: string | null,
//   splitViewPrefs: { [moduleKey]: { width, enabled } },
//   dashboardLayout: object | null,
// }

const STORAGE_KEY = "wt-workspace-prefs-v12";
const MAX_RECENT = 20;

let state = loadState();
const listeners = new Set();

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return { ...defaultState(), ...JSON.parse(raw) };
  } catch {}
  return defaultState();
}

function defaultState() {
  return {
    favorites: [],
    pinnedItems: [],
    recentItems: [],
    tableLayouts: {},
    defaultLandingPage: null,
    splitViewPrefs: {},
    dashboardLayout: null,
  };
}

function persist() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {}
}

function emit() {
  listeners.forEach((l) => l(state));
}

function setState(updater) {
  state = { ...state, ...updater(state) };
  persist();
  emit();
}

export function getPreferences() {
  return state;
}

export function subscribe(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function updatePreferences(updater) {
  setState((prev) => updater(prev));
}

// ── Favorites ──────────────────────────────────────────────
export function toggleFavorite(item) {
  setState((prev) => {
    const exists = prev.favorites.find(
      (f) => f.entityType === item.entityType && f.entityId === item.entityId
    );
    return {
      favorites: exists
        ? prev.favorites.filter(
            (f) => !(f.entityType === item.entityType && f.entityId === item.entityId)
          )
        : [{ ...item, addedAt: Date.now() }, ...prev.favorites],
    };
  });
}

export function isFavorite(entityType, entityId) {
  return state.favorites.some(
    (f) => f.entityType === entityType && f.entityId === entityId
  );
}

// ── Pinned Items ───────────────────────────────────────────
export function togglePin(item) {
  setState((prev) => {
    const exists = prev.pinnedItems.find(
      (p) => p.entityType === item.entityType && p.entityId === item.entityId
    );
    return {
      pinnedItems: exists
        ? prev.pinnedItems.filter(
            (p) => !(p.entityType === item.entityType && p.entityId === item.entityId)
          )
        : [...prev.pinnedItems, { ...item, pinnedAt: Date.now() }],
    };
  });
}

// ── Recent Items ───────────────────────────────────────────
export function addRecent(item) {
  setState((prev) => {
    const filtered = prev.recentItems.filter(
      (r) => !(r.entityType === item.entityType && r.entityId === item.entityId)
    );
    return {
      recentItems: [{ ...item, visitedAt: Date.now() }, ...filtered].slice(0, MAX_RECENT),
    };
  });
}

export function clearRecent() {
  setState(() => ({ recentItems: [] }));
}

// ── Table Layouts ──────────────────────────────────────────
export function getTableLayouts(tableKey) {
  return state.tableLayouts[tableKey] || { activeLayoutId: null, layouts: {} };
}

export function saveTableLayout(tableKey, layout) {
  const id = layout.id || `layout_${Date.now()}`;
  const finalLayout = { ...layout, id };
  setState((prev) => {
    const current = prev.tableLayouts[tableKey] || { activeLayoutId: null, layouts: {} };
    return {
      tableLayouts: {
        ...prev.tableLayouts,
        [tableKey]: {
          ...current,
          activeLayoutId: id,
          layouts: { ...current.layouts, [id]: finalLayout },
        },
      },
    };
  });
  return id;
}

export function deleteTableLayout(tableKey, layoutId) {
  setState((prev) => {
    const current = prev.tableLayouts[tableKey];
    if (!current) return {};
    const layouts = { ...current.layouts };
    delete layouts[layoutId];
    return {
      tableLayouts: {
        ...prev.tableLayouts,
        [tableKey]: {
          activeLayoutId: current.activeLayoutId === layoutId ? null : current.activeLayoutId,
          layouts,
        },
      },
    };
  });
}

export function setActiveTableLayout(tableKey, layoutId) {
  setState((prev) => {
    const current = prev.tableLayouts[tableKey] || { activeLayoutId: null, layouts: {} };
    return {
      tableLayouts: {
        ...prev.tableLayouts,
        [tableKey]: { ...current, activeLayoutId: layoutId },
      },
    };
  });
}

// ── Split View Preferences ─────────────────────────────────
export function setSplitViewPref(moduleKey, prefs) {
  setState((prev) => ({
    splitViewPrefs: {
      ...prev.splitViewPrefs,
      [moduleKey]: { ...prev.splitViewPrefs[moduleKey], ...prefs },
    },
  }));
}

// ── Default Landing Page ───────────────────────────────────
export function setDefaultLandingPage(path) {
  setState(() => ({ defaultLandingPage: path }));
}

// ── Dashboard Layout ───────────────────────────────────────
export function setDashboardLayout(layout) {
  setState(() => ({ dashboardLayout: layout }));
}

// ── Reset ──────────────────────────────────────────────────
export function resetWorkspacePreferences() {
  state = defaultState();
  persist();
  emit();
}