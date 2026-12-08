import React, { useState, useEffect, useRef, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { X, Maximize2, ChevronLeft, ChevronRight, PanelRightClose, PanelRightOpen } from "lucide-react";
import { useWorkspacePreferences } from "@/lib/workspace/useWorkspacePreferences";

// Generic split-view layout: left list + right detail pane.
// URL state: ?selected=<id>. Pane width persisted per moduleKey.
//
// Props:
//   moduleKey, selectedId, onSelect(id|null), onExpand(),
//   list (ReactNode), detail (ReactNode | null),
//   records (array for prev/next), recordIdField="id"
export default function SplitView({
  moduleKey,
  selectedId,
  onSelect,
  onExpand,
  list,
  detail,
  records = [],
  recordIdField = "id",
}) {
  const navigate = useNavigate();
  const { splitViewPrefs, setSplitViewPref } = useWorkspacePreferences();
  const savedWidth = splitViewPrefs[moduleKey]?.width || 480;
  const savedEnabled = splitViewPrefs[moduleKey]?.enabled !== false;

  const [paneWidth, setPaneWidth] = useState(savedWidth);
  const [showPane, setShowPane] = useState(savedEnabled && !!selectedId);
  const containerRef = useRef(null);
  const resizeRef = useRef(null);

  useEffect(() => {
    setShowPane(savedEnabled && !!selectedId);
  }, [selectedId, savedEnabled]);

  const persistWidth = useCallback((w) => {
    setSplitViewPref(moduleKey, { width: w, enabled: true });
  }, [moduleKey, setSplitViewPref]);

  const startResize = (e) => {
    e.preventDefault();
    const startX = e.clientX;
    const startWidth = paneWidth;
    const onMove = (ev) => {
      const delta = startX - ev.clientX;
      const newWidth = Math.max(320, Math.min(800, startWidth + delta));
      setPaneWidth(newWidth);
    };
    const onUp = () => {
      document.removeEventListener("mousemove", onMove);
      document.removeEventListener("mouseup", onUp);
      document.body.style.cursor = "";
      document.body.style.userSelect = "";
      persistWidth(paneWidth);
    };
    document.addEventListener("mousemove", onMove);
    document.addEventListener("mouseup", onUp);
    document.body.style.cursor = "col-resize";
    document.body.style.userSelect = "none";
  };

  const closePane = () => {
    setShowPane(false);
    setSplitViewPref(moduleKey, { enabled: false });
    onSelect(null);
  };

  const expandPane = () => {
    if (onExpand) onExpand();
  };

  // Prev/next navigation
  const currentIndex = records.findIndex((r) => r[recordIdField] === selectedId);
  const goPrev = () => {
    if (currentIndex > 0) onSelect(records[currentIndex - 1][recordIdField]);
  };
  const goNext = () => {
    if (currentIndex >= 0 && currentIndex < records.length - 1) onSelect(records[currentIndex + 1][recordIdField]);
  };

  return (
    <div ref={containerRef} className="flex h-full gap-0 overflow-hidden">
      {/* List panel */}
      <div className={cn("flex-1 min-w-0 overflow-hidden", showPane && "shrink-0")}>
        {list}
      </div>

      {/* Resize handle */}
      {showPane && (
        <div
          ref={resizeRef}
          onMouseDown={startResize}
          className="w-1 cursor-col-resize bg-border hover:bg-primary/40 transition-colors shrink-0"
        />
      )}

      {/* Detail panel */}
      {showPane && (
        <div
          className="shrink-0 flex flex-col bg-card border-l border-border overflow-hidden"
          style={{ width: paneWidth }}
        >
          {/* Detail header */}
          <div className="flex items-center justify-between gap-2 px-3 py-2 border-b border-border bg-card/50">
            <div className="flex items-center gap-1">
              <Button variant="ghost" size="icon" className="h-7 w-7" onClick={goPrev} disabled={currentIndex <= 0} aria-label="Previous record">
                <ChevronLeft className="w-4 h-4" />
              </Button>
              <Button variant="ghost" size="icon" className="h-7 w-7" onClick={goNext} disabled={currentIndex >= records.length - 1} aria-label="Next record">
                <ChevronRight className="w-4 h-4" />
              </Button>
            </div>
            <div className="flex items-center gap-1">
              <Button variant="ghost" size="icon" className="h-7 w-7" onClick={expandPane} aria-label="Expand to full page">
                <Maximize2 className="w-3.5 h-3.5" />
              </Button>
              <Button variant="ghost" size="icon" className="h-7 w-7" onClick={closePane} aria-label="Close detail pane">
                <X className="w-4 h-4" />
              </Button>
            </div>
          </div>

          {/* Detail content */}
          <div className="flex-1 overflow-y-auto">
            {detail}
          </div>
        </div>
      )}
    </div>
  );
}