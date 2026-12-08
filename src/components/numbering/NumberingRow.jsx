import React from "react";
import { Pencil, Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DOCUMENT_TYPES } from "@/lib/numbering/numberingConfig";
import { cn } from "@/lib/utils";

export default function NumberingRow({ documentType, preview, badge, onEdit, locked, hint }) {
  const def = DOCUMENT_TYPES[documentType];

  return (
    <div className="flex items-center gap-3 px-3 py-2.5">
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <p className="text-sm font-medium truncate">{def.label}</p>
          {badge && (
            <span
              className={cn(
                "shrink-0 rounded px-1.5 py-0.5 text-[10px] uppercase tracking-wide",
                badge === "Mine" || badge === "Custom"
                  ? "bg-primary/15 text-primary"
                  : "bg-muted text-muted-foreground"
              )}
            >
              {badge}
            </span>
          )}
        </div>
        <p className="font-mono text-xs text-muted-foreground truncate">{preview}</p>
        {hint && <p className="text-[11px] text-muted-foreground/80 truncate">{hint}</p>}
      </div>
      <Button
        size="sm"
        variant="outline"
        className="h-8 shrink-0"
        onClick={onEdit}
        disabled={locked}
      >
        {locked ? <Lock className="w-3.5 h-3.5" /> : <Pencil className="w-3.5 h-3.5" />}
        {locked ? "Locked" : "Edit"}
      </Button>
    </div>
  );
}