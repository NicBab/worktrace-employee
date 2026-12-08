import React, { useState } from "react";
import { Plus, ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

/**
 * A select dropdown that loads options from a data source.
 * When no options exist, shows an empty state with a create action.
 * Supports an inline "Create" button to add a new value without leaving the form.
 *
 * Props:
 * - value: string (selected id)
 * - onChange: (id) => void
 * - options: [{ id, label }]
 * - placeholder: string
 * - onCreate: () => void (opens create dialog)
 * - createLabel: string (e.g. "Create Category")
 * - emptyMessage: string (e.g. "No categories available")
 * - disabled: boolean
 * - className: string
 */
export default function SmartSelect({
  value,
  onChange,
  options = [],
  placeholder = "Select...",
  onCreate,
  createLabel = "Create New",
  emptyMessage = "No options available",
  disabled = false,
  className,
}) {
  const [open, setOpen] = useState(false);

  const selected = options.find((o) => o.id === value);

  return (
    <div className="relative">
      <button
        type="button"
        disabled={disabled}
        onClick={() => setOpen(!open)}
        className={cn(
          "flex h-9 w-full items-center justify-between rounded-md border border-input bg-transparent px-3 text-sm transition-colors",
          "hover:bg-accent/50 focus:outline-none focus:ring-1 focus:ring-ring",
          disabled && "opacity-50 cursor-not-allowed",
          !selected && "text-muted-foreground",
          className
        )}
      >
        <span className="truncate">{selected ? selected.label : placeholder}</span>
        <ChevronDown className="w-3.5 h-3.5 shrink-0 text-muted-foreground" />
      </button>

      {open && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
          <div className="absolute z-50 mt-1 w-full rounded-md border border-border bg-popover shadow-md max-h-60 overflow-auto">
            {options.length === 0 ? (
              <div className="p-3 text-center">
                <p className="text-xs text-muted-foreground mb-2">{emptyMessage}</p>
                {onCreate && (
                  <Button variant="outline" size="sm" className="w-full" onClick={() => { setOpen(false); onCreate(); }}>
                    <Plus className="w-3.5 h-3.5" /> {createLabel}
                  </Button>
                )}
              </div>
            ) : (
              <>
                {options.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => { onChange(opt.id); setOpen(false); }}
                    className={cn(
                      "flex w-full items-center px-3 py-2 text-sm text-left hover:bg-accent transition-colors",
                      opt.id === value && "bg-primary/10 text-primary font-medium"
                    )}
                  >
                    {opt.label}
                  </button>
                ))}
                {onCreate && (
                  <>
                    <div className="border-t border-border my-1" />
                    <button
                      type="button"
                      onClick={() => { setOpen(false); onCreate(); }}
                      className="flex w-full items-center gap-1.5 px-3 py-2 text-sm text-left text-primary hover:bg-accent transition-colors"
                    >
                      <Plus className="w-3.5 h-3.5" /> {createLabel}
                    </button>
                  </>
                )}
              </>
            )}
          </div>
        </>
      )}
    </div>
  );
}