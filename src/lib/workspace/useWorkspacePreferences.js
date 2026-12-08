import { useSyncExternalStore, useCallback } from "react";
import {
  getPreferences,
  subscribe,
  toggleFavorite,
  isFavorite,
  togglePin,
  addRecent,
  clearRecent,
  saveTableLayout,
  deleteTableLayout,
  setActiveTableLayout,
  getTableLayouts,
  setSplitViewPref,
  setDefaultLandingPage,
  setDashboardLayout,
  resetWorkspacePreferences,
} from "./preferencesStore";

// React hook for the centralized workspace preference store.
// Uses useSyncExternalStore for tear-free reads.
export function useWorkspacePreferences() {
  const prefs = useSyncExternalStore(subscribe, getPreferences, getPreferences);

  const toggleFav = useCallback((item) => toggleFavorite(item), []);
  const checkFav = useCallback(
    (entityType, entityId) => isFavorite(entityType, entityId),
    []
  );
  const togglePinned = useCallback((item) => togglePin(item), []);
  const trackRecent = useCallback((item) => addRecent(item), []);
  const clearRecents = useCallback(() => clearRecent(), []);
  const saveLayout = useCallback((tableKey, layout) => saveTableLayout(tableKey, layout), []);
  const removeLayout = useCallback((tableKey, layoutId) => deleteTableLayout(tableKey, layoutId), []);
  const activateLayout = useCallback((tableKey, layoutId) => setActiveTableLayout(tableKey, layoutId), []);
  const setSplitPref = useCallback((moduleKey, prefs) => setSplitViewPref(moduleKey, prefs), []);
  const setLandingPage = useCallback((path) => setDefaultLandingPage(path), []);
  const setDashboard = useCallback((layout) => setDashboardLayout(layout), []);
  const reset = useCallback(() => resetWorkspacePreferences(), []);

  return {
    preferences: prefs,
    favorites: prefs.favorites,
    pinnedItems: prefs.pinnedItems,
    recentItems: prefs.recentItems,
    tableLayouts: prefs.tableLayouts,
    defaultLandingPage: prefs.defaultLandingPage,
    splitViewPrefs: prefs.splitViewPrefs,
    dashboardLayout: prefs.dashboardLayout,
    toggleFavorite: toggleFav,
    isFavorite: checkFav,
    togglePin: togglePinned,
    addRecent: trackRecent,
    clearRecent: clearRecents,
    saveTableLayout: saveLayout,
    deleteTableLayout: removeLayout,
    setActiveTableLayout: activateLayout,
    getTableLayouts,
    setSplitViewPref: setSplitPref,
    setDefaultLandingPage: setLandingPage,
    setDashboardLayout: setDashboard,
    resetWorkspacePreferences: reset,
  };
}