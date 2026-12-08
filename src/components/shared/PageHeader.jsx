import React from "react";
import { Link } from "@/lib/navigation";
import { cn } from "@/lib/utils";
import { ArrowLeft, HelpCircle, Search } from "lucide-react";
import { useBackNavigation } from "@/lib/hooks/useBackNavigation";
import { relativeTime } from "@/lib/format";

export default function PageHeader({
  title,
  description,
  breadcrumbs,
  actions,
  icon: Icon,
  lastUpdated,
  onSearch,
  helpKey,
  onHelp,
  showBackButton = true,
  backTo,
  className,
}) {
  const goBack = useBackNavigation(backTo);
  const hasToolbar = actions || onSearch || onHelp;

  return (
    <div className={cn("flex flex-col gap-4 md:flex-row md:items-start md:justify-between", className)}>
      <div className="space-y-1.5 min-w-0 flex-1">
        {(showBackButton || breadcrumbs) && (
          <div className="flex items-center gap-2">
            {showBackButton && (
              <button
                onClick={goBack}
                className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground transition-colors"
                aria-label="Go back"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Back</span>
              </button>
            )}
            {showBackButton && breadcrumbs && <span className="text-muted-foreground/30">/</span>}
            {breadcrumbs && (
              <nav className="flex items-center gap-1.5 text-xs text-muted-foreground overflow-hidden" aria-label="Breadcrumb">
                {breadcrumbs.map((b, i) => (
                  <React.Fragment key={i}>
                    {i > 0 && <span className="text-muted-foreground/50 shrink-0">/</span>}
                    {b.to ? (
                      <Link to={b.to} className="hover:text-foreground transition-colors truncate">{b.label}</Link>
                    ) : (
                      <span className={cn("truncate", i === breadcrumbs.length - 1 ? "text-foreground" : "")}>{b.label}</span>
                    )}
                  </React.Fragment>
                ))}
              </nav>
            )}
          </div>
        )}

        <div className="flex items-center gap-2.5">
          {Icon && (
            <div className="grid place-items-center h-8 w-8 rounded-lg bg-primary/10 text-primary ring-1 ring-primary/15 shrink-0">
              <Icon className="w-4 h-4" />
            </div>
          )}
          <h1 className="text-xl font-semibold tracking-tight truncate">{title}</h1>
          {lastUpdated && (
            <span className="hidden sm:inline-flex items-center gap-1 text-[10px] text-muted-foreground shrink-0">
              <span className="h-1 w-1 rounded-full bg-muted-foreground/50" />
              Updated {relativeTime(lastUpdated)}
            </span>
          )}
        </div>
        {description && <p className="text-sm text-muted-foreground">{description}</p>}
      </div>

      {hasToolbar && (
        <div className="flex items-center gap-2 shrink-0">
          {onSearch && (
            <button
              onClick={onSearch}
              className="inline-flex items-center justify-center h-9 w-9 rounded-md border border-input bg-transparent hover:bg-accent transition-colors"
              aria-label="Search"
            >
              <Search className="w-4 h-4" />
            </button>
          )}
          {(helpKey || onHelp) && (
            <button
              onClick={onHelp}
              className="inline-flex items-center justify-center h-9 w-9 rounded-md border border-input bg-transparent hover:bg-accent transition-colors"
              aria-label="Help"
            >
              <HelpCircle className="w-4 h-4" />
            </button>
          )}
          {actions}
        </div>
      )}
    </div>
  );
}