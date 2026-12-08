import React from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { getRegisteredShortcuts } from "@/lib/workspace/shortcutsRegistry";
import { cn } from "@/lib/utils";

function formatKeys(shortcut) {
  if (shortcut.sequence) {
    return [shortcut.sequence[0].toUpperCase(), shortcut.sequence[1].toUpperCase()];
  }
  return shortcut.keys.map((k) => {
    const parts = k.split("+");
    const key = parts[parts.length - 1];
    const mod = parts.includes("mod");
    const isMac = typeof navigator !== "undefined" && /Mac/.test(navigator.platform);
    const modLabel = isMac ? "⌘" : "Ctrl";
    if (key === "slash") return "/";
    if (key === "question") return "?";
    if (key === "escape") return "Esc";
    return mod ? [modLabel, key.toUpperCase()] : key.toUpperCase();
  });
}

function KeyBadge({ parts }) {
  const flat = Array.isArray(parts) ? parts : [parts];
  return (
    <span className="inline-flex items-center gap-0.5">
      {flat.map((p, i) => (
        <React.Fragment key={i}>
          {i > 0 && <span className="text-muted-foreground text-[10px]">+</span>}
          <kbd className="inline-flex items-center justify-center min-w-[20px] h-5 rounded border border-border bg-muted px-1 text-[10px] font-mono">
            {p}
          </kbd>
        </React.Fragment>
      ))}
    </span>
  );
}

export default function ShortcutHelpDialog({ open, onOpenChange }) {
  const shortcuts = getRegisteredShortcuts();
  const categories = {};
  shortcuts.forEach((s) => {
    if (!categories[s.category]) categories[s.category] = [];
    categories[s.category].push(s);
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>Keyboard Shortcuts</DialogTitle>
        </DialogHeader>
        <div className="max-h-[60vh] overflow-y-auto space-y-5 py-2">
          {Object.entries(categories).map(([category, items]) => (
            <div key={category}>
              <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">
                {category}
              </h3>
              <div className="space-y-1">
                {items.map((s) => (
                  <div key={s.id} className="flex items-center justify-between gap-4 py-1.5">
                    <span className="text-sm text-foreground">{s.description}</span>
                    <div className="flex items-center gap-1.5 shrink-0">
                      {formatKeys(s).map((keys, i) => (
                        <React.Fragment key={i}>
                          {i > 0 && <span className="text-muted-foreground text-[10px]">then</span>}
                          <KeyBadge parts={keys} />
                        </React.Fragment>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  );
}