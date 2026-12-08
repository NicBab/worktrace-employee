import React, { useState, useRef, useCallback, useMemo, useEffect } from "react";
import { cn } from "@/lib/utils";
import { ChevronUp, ChevronDown, ChevronsUpDown, GripVertical, Pin, PinOff, Settings2, Save, LayoutGrid, Download, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSeparator, DropdownMenuLabel } from "@/components/ui/dropdown-menu";
import { useWorkspacePreferences } from "@/lib/workspace/useWorkspacePreferences";

// Enterprise table with column resize, reorder, hide/show, pin, sort, selection, and saved layouts.
//
// Column shape: {
//   key, header, render?(row), sortable?, accessor?(row),
//   width?, minWidth?, hideable?, pinSide?("left"|"right"|null), defaultHidden?,
//   alwaysVisible?  // cannot be hidden
// }
//
// Props:
//   tableKey, columns, data, loading, empty, onRowClick, rowKey,
//   selectable, onSelectionChange, onSort, sortConfig,
//   toolbarActions, onExport, density

const DEFAULT_COL_WIDTH = 160;
const MIN_COL_WIDTH = 60;
const DRAG_HANDLE_WIDTH = 8;

export default function EnterpriseTable({
  tableKey,
  columns: columnDefs,
  data = [],
  loading,
  empty,
  onRowClick,
  rowKey = "id",
  selectable = false,
  onSelectionChange,
  onSort,
  sortConfig,
  toolbarActions,
  onExport,
  density: densityOverride,
}) {
  const { tableLayouts, saveTableLayout, deleteTableLayout, setActiveTableLayout } = useWorkspacePreferences();
  const savedLayouts = tableLayouts[tableKey] || { activeLayoutId: null, layouts: {} };

  // Merge column defs with saved layout
  // colState stores only layout props (width, hidden, pinSide, order).
  // Render/accessor/header/sortable come from columnDefs — merged at render time.
  const [colState, setColState] = useState(() => initColState(columnDefs, savedLayouts, savedLayouts.activeLayoutId));
  const [selectedIds, setSelectedIds] = useState(new Set());
  const [dragOverCol, setDragOverCol] = useState(null);
  const resizeRef = useRef(null);

  // Reload when column defs change (e.g. different page)
  useEffect(() => {
    setColState(initColState(columnDefs, savedLayouts, savedLayouts.activeLayoutId));
  }, [columnDefs]);

  // Notify selection changes
  useEffect(() => {
    if (onSelectionChange) {
      const selectedRows = data.filter((r) => selectedIds.has(r[rowKey]));
      onSelectionChange(selectedRows, selectedIds);
    }
  }, [selectedIds, data, rowKey]);

  // Map column defs by key for merging layout state with definitions
  const defMap = useMemo(() => {
    const m = {};
    columnDefs.forEach((d) => { m[d.key] = d; });
    return m;
  }, [columnDefs]);

  const visibleCols = useMemo(() => colState.filter((c) => !c.hidden), [colState]);
  const pinnedLeft = useMemo(() => visibleCols.filter((c) => c.pinSide === "left"), [visibleCols]);
  const pinnedRight = useMemo(() => visibleCols.filter((c) => c.pinSide === "right"), [visibleCols]);
  const unpinned = useMemo(() => visibleCols.filter((c) => !c.pinSide), [visibleCols]);
  // Merge layout state with full column definitions (render, header, sortable, accessor, etc.)
  const orderedVisible = useMemo(() =>
    [...pinnedLeft, ...unpinned, ...pinnedRight].map((c) => ({ ...defMap[c.key], ...c })),
    [pinnedLeft, unpinned, pinnedRight, defMap]
  );

  // ── Column resize ──────────────────────────────────────────
  const startResize = useCallback((e, colKey) => {
    e.preventDefault();
    e.stopPropagation();
    const startX = e.clientX;
    const col = colState.find((c) => c.key === colKey);
    const startWidth = col?.width || DEFAULT_COL_WIDTH;

    const onMove = (ev) => {
      const delta = ev.clientX - startX;
      const newWidth = Math.max(col?.minWidth || MIN_COL_WIDTH, startWidth + delta);
      setColState((prev) => prev.map((c) => (c.key === colKey ? { ...c, width: newWidth } : c)));
    };
    const onUp = () => {
      document.removeEventListener("mousemove", onMove);
      document.removeEventListener("mouseup", onUp);
      document.body.style.cursor = "";
      document.body.style.userSelect = "";
      persistLayout();
    };
    document.addEventListener("mousemove", onMove);
    document.addEventListener("mouseup", onUp);
    document.body.style.cursor = "col-resize";
    document.body.style.userSelect = "none";
  }, [colState]);

  // ── Column reorder (HTML5 drag-and-drop) ───────────────────
  const dragColRef = useRef(null);
  const onDragStart = (e, colKey) => {
    dragColRef.current = colKey;
    e.dataTransfer.effectAllowed = "move";
  };
  const onDragOver = (e, colKey) => {
    e.preventDefault();
    setDragOverCol(colKey);
  };
  const onDrop = (e, targetKey) => {
    e.preventDefault();
    const sourceKey = dragColRef.current;
    dragColRef.current = null;
    setDragOverCol(null);
    if (!sourceKey || sourceKey === targetKey) return;
    setColState((prev) => {
      const cols = [...prev];
      const fromIdx = cols.findIndex((c) => c.key === sourceKey);
      const toIdx = cols.findIndex((c) => c.key === targetKey);
      if (fromIdx === -1 || toIdx === -1) return prev;
      const [moved] = cols.splice(fromIdx, 1);
      cols.splice(toIdx, 0, moved);
      return cols;
    });
    setTimeout(persistLayout, 0);
  };

  // ── Column visibility ─────────────────────────────────────
  const toggleColumnHidden = (colKey) => {
    setColState((prev) => prev.map((c) => c.key === colKey ? { ...c, hidden: !c.hidden } : c));
    setTimeout(persistLayout, 0);
  };

  // ── Column pinning ─────────────────────────────────────────
  const togglePin = (colKey) => {
    setColState((prev) => prev.map((c) => {
      if (c.key !== colKey) return c;
      const newSide = c.pinSide === "left" ? null : "left";
      return { ...c, pinSide: newSide };
    }));
    setTimeout(persistLayout, 0);
  };

  // ── Reset layout ──────────────────────────────────────────
  const resetLayout = () => {
    setColState(columnDefs.map((c) => ({
      key: c.key,
      width: c.width || DEFAULT_COL_WIDTH,
      hidden: c.defaultHidden || false,
      pinSide: c.pinSide || null,
    })));
    setTimeout(persistLayout, 0);
  };

  // ── Persist current layout ────────────────────────────────
  function persistLayout() {
    setColState((current) => {
      const config = {
        columns: current.map((c) => ({ key: c.key, width: c.width, hidden: c.hidden, pinSide: c.pinSide })),
      };
      // Update active layout if one is selected
      const activeId = savedLayouts.activeLayoutId;
      if (activeId && savedLayouts.layouts[activeId]) {
        saveTableLayout(tableKey, { ...savedLayouts.layouts[activeId], config });
      }
      return current;
    });
  }

  // ── Save as new layout ────────────────────────────────────
  const saveAsLayout = () => {
    const name = window.prompt("Layout name:", "My Layout");
    if (!name) return;
    const config = {
      columns: colState.map((c) => ({ key: c.key, width: c.width, hidden: c.hidden, pinSide: c.pinSide })),
    };
    saveTableLayout(tableKey, { name, config });
  };

  // ── Load a saved layout ───────────────────────────────────
  const loadLayout = (layoutId) => {
    setActiveTableLayout(tableKey, layoutId);
    const layout = savedLayouts.layouts[layoutId];
    if (layout) {
      setColState(initColState(columnDefs, { activeLayoutId: layoutId, layouts: savedLayouts.layouts }, layoutId));
    }
  };

  // ── Selection ─────────────────────────────────────────────
  const allSelected = data.length > 0 && data.every((r) => selectedIds.has(r[rowKey]));
  const someSelected = data.some((r) => selectedIds.has(r[rowKey])) && !allSelected;

  const toggleSelectAll = () => {
    if (allSelected) setSelectedIds(new Set());
    else setSelectedIds(new Set(data.map((r) => r[rowKey])));
  };

  const toggleRow = (id) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  // ── Sort ───────────────────────────────────────────────────
  const handleSort = (col) => {
    if (!col.sortable || !onSort) return;
    const key = col.key;
    let direction = "asc";
    if (sortConfig?.key === key) {
      direction = sortConfig.direction === "asc" ? "desc" : "asc";
    }
    onSort({ key, direction });
  };

  // ── Export ─────────────────────────────────────────────────
  const handleExport = () => {
    if (onExport) { onExport(); return; }
    // Default CSV export
    const headers = orderedVisible.map((c) => c.header || c.key);
    const accessors = orderedVisible.map((c) => c.accessor || ((row) => row[c.key]));
    const rows = data.map((row) => accessors.map((a) => {
      const val = a(row);
      const str = val == null ? "" : typeof val === "object" ? JSON.stringify(val) : String(val);
      return `"${str.replace(/"/g, '""')}"`;
    }));
    const csv = [headers.map((h) => `"${h}"`).join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${tableKey}-export.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const density = densityOverride || document.documentElement.getAttribute("data-density") || "default";
  const rowHeightClass = density === "compact" ? "py-1.5" : density === "comfortable" ? "py-4" : "py-2.5";
  const headerHeightClass = density === "compact" ? "py-1.5" : density === "comfortable" ? "py-3" : "py-2.5";

  // Compute sticky offsets for pinned columns
  const leftOffsets = useMemo(() => {
    const offsets = {};
    let acc = 0;
    pinnedLeft.forEach((c) => { offsets[c.key] = acc; acc += c.width || DEFAULT_COL_WIDTH; });
    return offsets;
  }, [pinnedLeft]);
  const rightOffsets = useMemo(() => {
    const offsets = {};
    let acc = 0;
    [...pinnedRight].reverse().forEach((c) => { offsets[c.key] = acc; acc += c.width || DEFAULT_COL_WIDTH; });
    return offsets;
  }, [pinnedRight]);

  const renderHeaderCell = (col, index) => {
    const isPinned = col.pinSide === "left" || col.pinSide === "right";
    const stickyStyle = {};
    if (col.pinSide === "left") {
      stickyStyle.left = `${leftOffsets[col.key] || 0}px`;
      stickyStyle.zIndex = 2;
    } else if (col.pinSide === "right") {
      stickyStyle.right = `${rightOffsets[col.key] || 0}px`;
      stickyStyle.zIndex = 2;
    }

    return (
      <th
        key={col.key}
        style={{ width: col.width || DEFAULT_COL_WIDTH, ...stickyStyle }}
        className={cn(
          "text-left font-medium text-xs text-muted-foreground whitespace-nowrap border-b border-border bg-card relative group/th",
          col.pinSide && "sticky bg-card",
          headerHeightClass,
          col.headerClassName
        )}
        draggable={!col.pinSide}
        onDragStart={(e) => onDragStart(e, col.key)}
        onDragOver={(e) => onDragOver(e, col.key)}
        onDrop={(e) => onDrop(e, col.key)}
        onDragEnd={() => setDragOverCol(null)}
      >
        <div className={cn("flex items-center gap-1", dragOverCol === col.key && "bg-accent/30 rounded")}>
          {selectable && index === 0 && (
            <Checkbox
              checked={allSelected || (someSelected && "indeterminate")}
              onCheckedChange={toggleSelectAll}
              className="mr-1"
              aria-label="Select all"
            />
          )}
          {col.sortable ? (
            <button
              onClick={() => handleSort(col)}
              className="flex items-center gap-1 hover:text-foreground transition-colors"
            >
              {col.header}
              {sortConfig?.key === col.key ? (
                sortConfig.direction === "asc" ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />
              ) : (
                <ChevronsUpDown className="w-3 h-3 opacity-40" />
              )}
            </button>
          ) : (
            <span>{col.header}</span>
          )}
        </div>
        {/* Resize handle */}
        <div
          className="absolute right-0 top-0 h-full w-1 cursor-col-resize hover:bg-primary/40 transition-colors"
          onMouseDown={(e) => startResize(e, col.key)}
        />
      </th>
    );
  };

  const renderCell = (row, col, index) => {
    const isPinned = col.pinSide === "left" || col.pinSide === "right";
    const stickyStyle = {};
    if (col.pinSide === "left") {
      stickyStyle.left = `${leftOffsets[col.key] || 0}px`;
      stickyStyle.zIndex = 1;
    } else if (col.pinSide === "right") {
      stickyStyle.right = `${rightOffsets[col.key] || 0}px`;
      stickyStyle.zIndex = 1;
    }
    return (
      <td
        key={col.key}
        style={stickyStyle}
        className={cn(
          "px-4 align-middle border-b border-border/40",
          col.pinSide && "sticky bg-card",
          rowHeightClass,
          col.className
        )}
      >
        {selectable && index === 0 && (
          <Checkbox
            checked={selectedIds.has(row[rowKey])}
            onCheckedChange={() => toggleRow(row[rowKey])}
            className="mr-2"
            onClick={(e) => e.stopPropagation()}
            aria-label={`Select row`}
          />
        )}
        {col.render ? col.render(row) : (row[col.key] ?? "—")}
      </td>
    );
  };

  return (
    <div className="flex flex-col h-full">
      {/* Toolbar */}
      <div className="flex items-center justify-between gap-2 px-1 pb-2">
        <div className="flex items-center gap-2">
          {selectable && selectedIds.size > 0 && (
            <span className="text-xs text-muted-foreground">{selectedIds.size} selected</span>
          )}
        </div>
        <div className="flex items-center gap-1.5">
          {/* Saved layouts */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="sm" className="h-7 gap-1.5 text-xs">
                <LayoutGrid className="w-3.5 h-3.5" />
                {savedLayouts.activeLayoutId ? savedLayouts.layouts[savedLayouts.activeLayoutId]?.name : "Layout"}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-48">
              <DropdownMenuLabel>Saved Layouts</DropdownMenuLabel>
              <DropdownMenuItem onClick={resetLayout}>
                <RotateCcw className="w-3.5 h-3.5 mr-2" /> Reset to Default
              </DropdownMenuItem>
              {Object.values(savedLayouts.layouts || {}).map((layout) => (
                <DropdownMenuItem key={layout.id} onClick={() => loadLayout(layout.id)}>
                  <span className="flex-1 truncate">{layout.name}</span>
                  {savedLayouts.activeLayoutId === layout.id && <span className="text-primary">●</span>}
                </DropdownMenuItem>
              ))}
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={saveAsLayout}>
                <Save className="w-3.5 h-3.5 mr-2" /> Save Current As…
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          {/* Column manager */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="sm" className="h-7 gap-1.5 text-xs">
                <Settings2 className="w-3.5 h-3.5" /> Columns
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
              <DropdownMenuLabel>Columns</DropdownMenuLabel>
              {colState.map((col) => {
                const def = defMap[col.key] || {};
                return (
                <div key={col.key} className="flex items-center gap-2 px-2 py-1">
                  <Checkbox
                    checked={!col.hidden}
                    onCheckedChange={() => toggleColumnHidden(col.key)}
                    disabled={def.alwaysVisible}
                  />
                  <span className="text-sm flex-1 truncate">{def.header || col.key}</span>
                  {def.hideable !== false && !def.alwaysVisible && (
                    <button
                      onClick={() => togglePin(col.key)}
                      className="text-muted-foreground hover:text-foreground"
                      title={col.pinSide === "left" ? "Unpin" : "Pin left"}
                    >
                      {col.pinSide === "left" ? <PinOff className="w-3 h-3" /> : <Pin className="w-3 h-3" />}
                    </button>
                  )}
                </div>
                );
              })}
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={resetLayout}>
                <RotateCcw className="w-3.5 h-3.5 mr-2" /> Reset to Default
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          {/* Export */}
          <Button variant="ghost" size="sm" className="h-7 gap-1.5 text-xs" onClick={handleExport}>
            <Download className="w-3.5 h-3.5" /> Export
          </Button>

          {toolbarActions}
        </div>
      </div>

      {/* Table */}
      <div className="flex-1 overflow-auto wt-surface">
        <table className="w-full text-sm border-collapse">
          <thead className="sticky top-0 z-10">
            <tr>
              {orderedVisible.map((col, i) => renderHeaderCell(col, i))}
            </tr>
          </thead>
          <tbody>
            {loading ? (
              Array.from({ length: 8 }).map((_, ri) => (
                <tr key={ri} className="border-b border-border/40">
                  {orderedVisible.map((col, ci) => (
                    <td key={col.key} className={cn("px-4", rowHeightClass)}>
                      <div className="h-3.5 w-full max-w-[120px] animate-pulse rounded bg-muted/50" style={{ animationDelay: `${ri * 40}ms` }} />
                    </td>
                  ))}
                </tr>
              ))
            ) : data.length === 0 ? (
              <tr>
                <td colSpan={orderedVisible.length} className="text-center">
                  {empty}
                </td>
              </tr>
            ) : (
              data.map((row) => (
                <tr
                  key={row[rowKey]}
                  onClick={onRowClick ? () => onRowClick(row) : undefined}
                  className={cn(
                    "border-b border-border/40 transition-colors",
                    onRowClick && "cursor-pointer hover:bg-muted/20",
                    selectedIds.has(row[rowKey]) && "bg-primary/5"
                  )}
                >
                  {orderedVisible.map((col, i) => renderCell(row, col, i))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// Initialize column layout state from definitions + saved layout.
// Stores only layout props (key, width, hidden, pinSide, order).
function initColState(defs, savedLayouts, activeLayoutId) {
  const layout = activeLayoutId ? savedLayouts.layouts?.[activeLayoutId] : null;
  const savedCols = layout?.config?.columns;
  if (!savedCols) {
    return defs.map((c) => ({
      key: c.key,
      width: c.width || DEFAULT_COL_WIDTH,
      hidden: c.defaultHidden || false,
      pinSide: c.pinSide || null,
    }));
  }
  const savedMap = {};
  savedCols.forEach((sc) => { savedMap[sc.key] = sc; });
  // Preserve order from saved if all keys match, otherwise use def order
  const merged = defs.map((c) => {
    const saved = savedMap[c.key];
    return {
      key: c.key,
      width: saved?.width || c.width || DEFAULT_COL_WIDTH,
      hidden: saved?.hidden ?? c.defaultHidden ?? false,
      pinSide: saved?.pinSide ?? c.pinSide ?? null,
    };
  });
  // If saved has all the same keys, use saved order
  if (savedCols.length === defs.length && savedCols.every((sc) => defs.find((d) => d.key === sc.key))) {
    const ordered = [];
    savedCols.forEach((sc) => {
      const def = defs.find((d) => d.key === sc.key);
      if (def) ordered.push({ key: sc.key, width: sc.width, hidden: sc.hidden, pinSide: sc.pinSide });
    });
    return ordered;
  }
  return merged;
}