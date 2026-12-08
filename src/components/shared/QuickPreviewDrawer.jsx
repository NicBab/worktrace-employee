import React from "react";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from "@/components/ui/sheet";
import { cn } from "@/lib/utils";

// Universal quick-preview drawer. Pass any record's summary content and actions.
// Used for single-click previews of customers, work orders, invoices, assets, etc.
export default function QuickPreviewDrawer({ open, onOpenChange, title, subtitle, statusBadge, children, footerActions, className }) {
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className={cn("w-full sm:max-w-md flex flex-col", className)}>
        <SheetHeader>
          <div className="flex items-center gap-2 flex-wrap">
            {statusBadge}
            <SheetTitle className="truncate">{title}</SheetTitle>
          </div>
          {subtitle && <SheetDescription className="truncate">{subtitle}</SheetDescription>}
        </SheetHeader>
        <div className="flex-1 overflow-y-auto px-4 pb-4">{children}</div>
        {footerActions && (
          <div className="border-t border-border px-4 py-3 flex items-center gap-2">{footerActions}</div>
        )}
      </SheetContent>
    </Sheet>
  );
}