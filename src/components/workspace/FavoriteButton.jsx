import React from "react";
import { Star, StarOff } from "lucide-react";
import { cn } from "@/lib/utils";
import { useWorkspacePreferences } from "@/lib/workspace/useWorkspacePreferences";

// Star toggle button for favoriting records.
// Props: entityType, record, path, label, sub, size, className
export default function FavoriteButton({ entityType, record, path, label, sub, size = "sm", className }) {
  const { isFavorite, toggleFavorite } = useWorkspacePreferences();
  const fav = isFavorite(entityType, record.id);

  const handleToggle = (e) => {
    e.preventDefault();
    e.stopPropagation();
    toggleFavorite({
      entityType,
      entityId: record.id,
      label: label || record.name || record.title || record.id,
      sub: sub || "",
      path: path || `/${entityType}/${record.id}`,
    });
  };

  return (
    <button
      onClick={handleToggle}
      className={cn(
        "inline-flex items-center justify-center transition-colors hover:text-primary",
        size === "sm" ? "h-7 w-7" : "h-8 w-8",
        fav && "text-primary",
        className
      )}
      aria-label={fav ? "Remove from favorites" : "Add to favorites"}
      title={fav ? "Remove from favorites" : "Add to favorites"}
    >
      {fav ? <Star className={cn(size === "sm" ? "w-3.5 h-3.5" : "w-4 h-4", "fill-primary")} /> : <StarOff className={size === "sm" ? "w-3.5 h-3.5" : "w-4 h-4"} />}
    </button>
  );
}