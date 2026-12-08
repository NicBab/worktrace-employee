import React from "react";
import { cn } from "@/lib/utils";

export default function Logo({ className, showText = true, size = "md" }) {
  const sizes = {
    sm: { box: "w-7 h-7", icon: "w-4 h-4", text: "text-base" },
    md: { box: "w-8 h-8", icon: "w-[18px] h-[18px]", text: "text-lg" },
    lg: { box: "w-10 h-10", icon: "w-5 h-5", text: "text-xl" },
  };
  const s = sizes[size];
  return (
    <div className={cn("flex items-center gap-2.5", className)}>
      <div className={cn("relative grid place-items-center rounded-lg bg-primary/15 ring-1 ring-primary/30", s.box)}>
        <svg viewBox="0 0 24 24" fill="none" className={cn("text-primary", s.icon)} aria-hidden="true">
          <path d="M4 7.5 12 3l8 4.5v9L12 21l-8-4.5v-9Z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
          <path d="M12 12 4 7.5M12 12l8-4.5M12 12v9" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
          <circle cx="12" cy="12" r="1.6" fill="currentColor" />
        </svg>
      </div>
      {showText && (
        <span className={cn("font-semibold tracking-tight text-foreground", s.text)}>
          Work<span className="text-primary">Trace</span>
        </span>
      )}
    </div>
  );
}