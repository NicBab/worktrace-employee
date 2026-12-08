import React from "react";
import { Link } from "@/lib/navigation";
import { cn } from "@/lib/utils";
import { ChevronRight } from "lucide-react";

export default function FinanceNavCard({ to, title, description, icon: Icon, count, className }) {
  return (
    <Link to={to} className={cn("wt-surface p-4 flex items-center gap-3 hover:bg-accent/40 transition-colors group", className)}>
      {Icon && (
        <div className="grid place-items-center h-10 w-10 rounded-lg bg-primary/10 text-primary ring-1 ring-primary/15 shrink-0">
          <Icon className="w-5 h-5" />
        </div>
      )}
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <h3 className="text-sm font-medium text-foreground">{title}</h3>
          {count != null && <span className="text-xs text-muted-foreground bg-muted/40 rounded px-1.5 py-0.5">{count}</span>}
        </div>
        {description && <p className="text-xs text-muted-foreground mt-0.5 truncate">{description}</p>}
      </div>
      <ChevronRight className="w-4 h-4 text-muted-foreground group-hover:text-foreground transition-colors shrink-0" />
    </Link>
  );
}