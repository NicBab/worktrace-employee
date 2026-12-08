import React, { useState, useEffect, useCallback } from "react";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { ExternalLink, Star, StarOff } from "lucide-react";
import { useNavigate } from "@/lib/navigation";
import { getPreviewRenderer } from "@/lib/workspace/previewRegistry";
import { useWorkspacePreferences } from "@/lib/workspace/useWorkspacePreferences";
import { cn } from "@/lib/utils";

// Generic Quick Preview drawer. Pass entityType + record (or entityId + fetcher).
// Preview content comes from the preview registry.
export default function QuickPreviewDrawer({ open, onOpenChange, entityType, record, path, fetchRecord }) {
  const navigate = useNavigate();
  const { isFavorite, toggleFavorite } = useWorkspacePreferences();
  const [resolvedRecord, setResolvedRecord] = useState(record);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (open && record) setResolvedRecord(record);
    else if (open && fetchRecord && !record) {
      setLoading(true);
      fetchRecord().then((r) => { setResolvedRecord(r); setLoading(false); }).catch(() => setLoading(false));
    }
  }, [open, record, fetchRecord]);

  const renderer = getPreviewRenderer(entityType);
  const fav = resolvedRecord ? isFavorite(entityType, resolvedRecord.id) : false;

  const handleFavorite = () => {
    if (!resolvedRecord) return;
    toggleFavorite({
      entityType,
      entityId: resolvedRecord.id,
      label: renderer?.getTitle?.(resolvedRecord) || resolvedRecord.name || resolvedRecord.title || resolvedRecord.id,
      sub: renderer?.getSub?.(resolvedRecord) || "",
      path: path || renderer?.getPath?.(resolvedRecord),
    });
  };

  const handleOpen = () => {
    if (path) navigate(path);
    else if (renderer?.getPath && resolvedRecord) navigate(renderer.getPath(resolvedRecord));
    onOpenChange(false);
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="w-full sm:max-w-md p-0 flex flex-col">
        <SheetHeader className="px-5 py-4 border-b border-border">
          <div className="flex items-start justify-between gap-2">
            <SheetTitle className="text-base">
              {loading ? "Loading…" : resolvedRecord ? (renderer?.getTitle?.(resolvedRecord) || "Preview") : "Preview"}
            </SheetTitle>
            <div className="flex items-center gap-1">
              <Button variant="ghost" size="icon" className="h-8 w-8" onClick={handleFavorite} aria-label={fav ? "Remove favorite" : "Add favorite"}>
                {fav ? <Star className="w-4 h-4 fill-primary text-primary" /> : <StarOff className="w-4 h-4" />}
              </Button>
            </div>
          </div>
        </SheetHeader>
        <div className="flex-1 overflow-y-auto px-5 py-4">
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <div className="w-6 h-6 border-2 border-muted border-t-primary rounded-full animate-spin" />
            </div>
          ) : resolvedRecord && renderer ? (
            <div className="space-y-4">
              {renderer.render({ record: resolvedRecord })}
            </div>
          ) : (
            <p className="text-sm text-muted-foreground text-center py-12">No preview available.</p>
          )}
        </div>
        <div className="px-5 py-3 border-t border-border">
          <Button className="w-full gap-2" onClick={handleOpen}>
            <ExternalLink className="w-3.5 h-3.5" />
            Open Full Page
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  );
}