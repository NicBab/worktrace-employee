import React from "react";
import { Sparkles } from "lucide-react";
import { useAICopilot } from "./AICopilotProvider";
import { cn } from "@/lib/utils";

export default function AICopilotLauncher({ className, contextLabel, assistantType }) {
  const { open } = useAICopilot();

  return (
    <button
      onClick={() => open({ assistantType, context: contextLabel })}
      className={cn(
        "inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors",
        "bg-violet-500/10 text-violet-400 hover:bg-violet-500/20 border border-violet-500/20",
        className
      )}
    >
      <Sparkles className="w-3.5 h-3.5" />
      Ask AI
    </button>
  );
}