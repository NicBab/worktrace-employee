import React from "react";
import { cn } from "@/lib/utils";

export default function SectionCard({ title, description, actions, children, className, bodyClassName, noBodyPadding }) {
  return (
    <section className={cn("wt-surface flex flex-col", className)}>
      {(title || actions) && (
        <header className="flex items-center justify-between gap-3 px-4 py-3 border-b border-border">
          <div className="min-w-0">
            {title && <h3 className="text-sm font-medium text-foreground truncate">{title}</h3>}
            {description && <p className="text-xs text-muted-foreground mt-0.5 truncate">{description}</p>}
          </div>
          {actions && <div className="flex items-center gap-2 shrink-0">{actions}</div>}
        </header>
      )}
      <div className={cn(!noBodyPadding && "p-4", bodyClassName)}>{children}</div>
    </section>
  );
}