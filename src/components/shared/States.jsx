import React from "react";
import { cn } from "@/lib/utils";
import { Loader2 } from "lucide-react";

export function Skeleton({ className }) {
  return <div className={cn("animate-pulse rounded-md bg-muted/50", className)} />;
}

export function TableSkeleton({ rows = 6, cols = 5 }) {
  return (
    <div className="p-4 space-y-3">
      {Array.from({ length: rows }).map((_, r) => (
        <div key={r} className="flex items-center gap-4">
          {Array.from({ length: cols }).map((_, c) => (
            <Skeleton key={c} className="h-4 flex-1" style={{ animationDelay: `${r * 60}ms` }} />
          ))}
        </div>
      ))}
    </div>
  );
}

export function CardSkeleton({ className }) {
  return <Skeleton className={cn("h-28", className)} />;
}

export function FullPageLoader({ label }) {
  return (
    <div className="flex flex-col items-center justify-center py-20 gap-3">
      <Loader2 className="w-6 h-6 animate-spin text-primary" />
      {label && <p className="text-sm text-muted-foreground">{label}</p>}
    </div>
  );
}

export function ErrorState({ message, onRetry }) {
  return (
    <div className="flex flex-col items-center justify-center py-12 px-6 text-center gap-3">
      <div className="grid place-items-center h-10 w-10 rounded-lg bg-destructive/10 text-destructive">
        <Loader2 className="w-4 h-4" />
      </div>
      <p className="text-sm text-foreground">Something went wrong</p>
      {message && <p className="text-xs text-muted-foreground max-w-sm">{message}</p>}
      {onRetry && (
        <button onClick={onRetry} className="mt-1 text-xs font-medium text-primary hover:underline">
          Try again
        </button>
      )}
    </div>
  );
}