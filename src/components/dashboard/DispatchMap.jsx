import React, { useState } from "react";
import { Maximize2, ZoomIn, ZoomOut, MapPin, Filter } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DEMO_TECHNICIANS } from "@/lib/data/demoData";
import { cn } from "@/lib/utils";

const STATUS_COLOR = {
  in_progress: "bg-blue-400",
  dispatched: "bg-indigo-400",
  waiting: "bg-amber-400",
  scheduled: "bg-sky-400",
  completed: "bg-emerald-400",
};

// Visual map placeholder panel (no tile dependency). The real dispatch workflow
// arrives in a later sprint — this shows technician markers with status colors.
export default function DispatchMap() {
  const [zoom, setZoom] = useState(1);
  const [filter, setFilter] = useState("all");
  const techs = filter === "all" ? DEMO_TECHNICIANS : DEMO_TECHNICIANS.filter((t) => t.status === filter);

  return (
    <div className="wt-surface flex flex-col h-full overflow-hidden">
      <header className="flex items-center justify-between gap-3 px-5 py-4 border-b border-border">
        <div>
          <h3 className="text-sm font-medium">Dispatch Map</h3>
          <p className="text-xs text-muted-foreground mt-0.5">{DEMO_TECHNICIANS.length} technicians in field</p>
        </div>
        <div className="flex items-center gap-1">
          <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => setZoom((z) => Math.max(0.7, z - 0.2))} aria-label="Zoom out">
            <ZoomOut className="w-3.5 h-3.5" />
          </Button>
          <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => setZoom((z) => Math.min(1.6, z + 0.2))} aria-label="Zoom in">
            <ZoomIn className="w-3.5 h-3.5" />
          </Button>
          <Button variant="ghost" size="icon" className="h-8 w-8" aria-label="Expand">
            <Maximize2 className="w-3.5 h-3.5" />
          </Button>
        </div>
      </header>

      <div className="relative flex-1 min-h-[260px] bg-[hsl(226_30%_4%)]">
        {/* Stylized grid "map" background */}
        <div
          className="absolute inset-0 transition-transform"
          style={{
            transform: `scale(${zoom})`,
            backgroundImage:
              "linear-gradient(hsl(var(--border)/0.4) 1px, transparent 1px), linear-gradient(90deg, hsl(var(--border)/0.4) 1px, transparent 1px)",
            backgroundSize: "32px 32px",
          }}
        >
          {/* faux road lines */}
          <svg className="absolute inset-0 w-full h-full opacity-30" preserveAspectRatio="none">
            <path d="M0,120 Q200,80 400,140 T800,100" stroke="hsl(var(--primary))" strokeWidth="2" fill="none" opacity="0.3" />
            <path d="M100,0 L160,300" stroke="hsl(var(--muted-foreground))" strokeWidth="1.5" fill="none" />
            <path d="M0,220 L500,200" stroke="hsl(var(--muted-foreground))" strokeWidth="1.5" fill="none" />
          </svg>

          {/* technician markers */}
          {techs.map((t, i) => {
            const left = 15 + ((i * 23) % 70);
            const top = 18 + ((i * 37) % 60);
            return (
              <div
                key={t.id}
                className="absolute -translate-x-1/2 -translate-y-1/2 group"
                style={{ left: `${left}%`, top: `${top}%` }}
              >
                <div className="relative">
                  <span className={cn("absolute inset-0 rounded-full animate-ping opacity-30", STATUS_COLOR[t.status])} />
                  <span className={cn("relative block w-3 h-3 rounded-full ring-2 ring-background", STATUS_COLOR[t.status])} />
                </div>
                <div className="absolute left-1/2 -translate-x-1/2 top-4 whitespace-nowrap rounded-md border border-border bg-popover px-1.5 py-0.5 text-[10px] opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-10">
                  {t.name}
                </div>
              </div>
            );
          })}
        </div>

        {/* filter chips */}
        <div className="absolute bottom-3 left-3 flex items-center gap-1.5">
          <div className="flex items-center gap-1 rounded-lg border border-border bg-card/80 backdrop-blur px-1 py-0.5">
            <Filter className="w-3 h-3 text-muted-foreground ml-1" />
            {["all", "in_progress", "dispatched", "waiting"].map((s) => (
              <button
                key={s}
                onClick={() => setFilter(s)}
                className={cn(
                  "rounded px-1.5 py-0.5 text-[10px] capitalize transition-colors",
                  filter === s ? "bg-primary/15 text-primary" : "text-muted-foreground hover:text-foreground"
                )}
              >
                {s.replace("_", " ")}
              </button>
            ))}
          </div>
        </div>

        {/* legend */}
        <div className="absolute top-3 right-3 rounded-lg border border-border bg-card/80 backdrop-blur px-2.5 py-1.5 space-y-1">
          {Object.entries(STATUS_COLOR).map(([k, c]) => (
            <div key={k} className="flex items-center gap-1.5 text-[10px] text-muted-foreground">
              <span className={cn("w-2 h-2 rounded-full", c)} /> {k.replace("_", " ")}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}