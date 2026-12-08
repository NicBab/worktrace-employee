import React, { useState } from "react";
import { useNavigate } from "@/lib/navigation";
import { Star, Pin, Clock, X, ChevronRight, Trash2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { useWorkspacePreferences } from "@/lib/workspace/useWorkspacePreferences";
import { fireUndoableToast } from "@/lib/workspace/undoQueue.jsx";

// Compact panel showing favorites, pinned items, and recent records.
// Designed for sidebar bottom or a workspace panel.
export default function WorkspacePanel({ variant = "sidebar" }) {
  const navigate = useNavigate();
  const { favorites, pinnedItems, recentItems, togglePin, toggleFavorite, clearRecent } = useWorkspacePreferences();
  const [tab, setTab] = useState("favorites");

  const tabs = [
    { key: "favorites", label: "Favorites", icon: Star, count: favorites.length },
    { key: "pinned", label: "Pinned", icon: Pin, count: pinnedItems.length },
    { key: "recent", label: "Recent", icon: Clock, count: recentItems.length },
  ];

  const items = tab === "favorites" ? favorites : tab === "pinned" ? pinnedItems : recentItems;

  const handleRemove = (item) => {
    if (tab === "favorites") {
      toggleFavorite(item);
      fireUndoableToast({
        description: "Favorite removed",
        undo: () => toggleFavorite(item),
      });
    } else if (tab === "pinned") {
      togglePin(item);
      fireUndoableToast({
        description: "Pin removed",
        undo: () => togglePin(item),
      });
    }
  };

  return (
    <div className="flex flex-col">
      {/* Tabs */}
      <div className="flex items-center gap-1 px-2 py-1.5 border-b border-border">
        {tabs.map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.key}
              onClick={() => setTab(t.key)}
              className={cn(
                "flex items-center gap-1.5 px-2 py-1 rounded text-[11px] font-medium transition-colors",
                tab === t.key ? "bg-accent text-foreground" : "text-muted-foreground hover:text-foreground"
              )}
            >
              <Icon className="w-3 h-3" />
              {t.label}
              {t.count > 0 && <span className="text-[9px] opacity-70">{t.count}</span>}
            </button>
          );
        })}
      </div>

      {/* Items */}
      <div className="max-h-64 overflow-y-auto">
        {items.length === 0 ? (
          <p className="px-3 py-4 text-[11px] text-muted-foreground text-center">
            {tab === "favorites" ? "No favorites yet" : tab === "pinned" ? "No pinned items" : "No recent items"}
          </p>
        ) : (
          items.map((item) => (
            <div
              key={`${item.entityType}-${item.entityId}`}
              className="group flex items-center gap-1.5 px-2 py-1.5 hover:bg-accent/50 cursor-pointer transition-colors"
              onClick={() => navigate(item.path)}
            >
              <ChevronRight className="w-3 h-3 text-muted-foreground shrink-0" />
              <div className="flex-1 min-w-0">
                <p className="text-xs text-foreground truncate">{item.label}</p>
                {item.sub && <p className="text-[10px] text-muted-foreground truncate">{item.sub}</p>}
              </div>
              <button
                onClick={(e) => { e.stopPropagation(); handleRemove(item); }}
                className="opacity-0 group-hover:opacity-100 text-muted-foreground hover:text-destructive transition-all"
                aria-label="Remove"
              >
                <X className="w-3 h-3" />
              </button>
            </div>
          ))
        )}
      </div>

      {/* Footer */}
      {tab === "recent" && recentItems.length > 0 && (
        <button
          onClick={clearRecent}
          className="flex items-center gap-1.5 px-3 py-1.5 text-[10px] text-muted-foreground hover:text-destructive border-t border-border transition-colors"
        >
          <Trash2 className="w-3 h-3" /> Clear Recent
        </button>
      )}
    </div>
  );
}