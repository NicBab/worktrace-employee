import React from "react";
import { ArrowLeft } from "lucide-react";
import { useBackNavigation } from "@/lib/hooks/useBackNavigation";
import { cn } from "@/lib/utils";

export default function AppBackButton({ fallbackTo, className, label = "Back" }) {
  const goBack = useBackNavigation(fallbackTo);
  return (
    <button
      onClick={goBack}
      className={cn(
        "inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground transition-colors",
        className
      )}
      aria-label="Go back"
    >
      <ArrowLeft className="w-3.5 h-3.5" />
      <span className="hidden sm:inline">{label}</span>
    </button>
  );
}