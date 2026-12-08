import React, { useMemo, useState } from "react";
import { MapPin, Navigation, Radio, Info } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { WOStatusBadge, WOPriorityBadge } from "@/components/ops/StatusBadges";
import { formatDate, formatTime } from "@/lib/format";

// Stylized map view — site-location mode.
// IMPORTANT: No live GPS provider is configured. This shows Work Order site coordinates
// on a demonstration map. Live technician tracking requires a real mobile location source
// and user permission (future sprint).
export default function DispatchMap({ workOrders, onOpen }) {
  const [selected, setSelected] = useState(null);

  const withCoords = useMemo(() => workOrders.filter((w) => {
    // Use site coordinates if available on the WO; for seeded data we stored lat/lng on sites
    // but WO records reference siteId. For demo, approximate from seeded site coordinates.
    return true; // show all; markers positioned by known site coords below
  }), [workOrders]);

  // Known site coordinates from seed data (would come from site records in production)
  const SITE_COORDS = {
    "Baylor Medical Center — Main": { lat: 32.8009, lng: -96.7753 },
    "Central Plant": { lat: 32.8015, lng: -96.7760 },
    "Trinity Plant — Building 4": { lat: 32.8056, lng: -96.8233 },
    "Public Works Facility": { lat: 33.0198, lng: -96.6989 },
    "Mockingbird Substation": { lat: 32.8432, lng: -96.8561 },
  };

  // Map Dallas-area coordinates to a 0-100% grid
  const latRange = [32.78, 33.05];
  const lngRange = [-96.88, -96.68];
  const project = (lat, lng) => ({
    x: ((lng - lngRange[0]) / (lngRange[1] - lngRange[0])) * 100,
    y: (1 - (lat - latRange[0]) / (latRange[1] - latRange[0])) * 100,
  });

  const markers = workOrders.map((w) => {
    const coords = SITE_COORDS[w.siteName];
    if (!coords) return null;
    const pos = project(coords.lat, coords.lng);
    return { wo: w, ...pos };
  }).filter(Boolean);

  const selectedWO = selected ? workOrders.find((w) => w.id === selected) : null;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
      {/* Map */}
      <div className="lg:col-span-2 wt-surface overflow-hidden">
        <div className="flex items-center justify-between px-4 py-3 border-b border-border">
          <h3 className="text-sm font-medium">Dispatch Map</h3>
          <span className="inline-flex items-center gap-1.5 text-[10px] text-muted-foreground rounded-full border border-border bg-muted/30 px-2 py-0.5">
            <Info className="w-3 h-3" /> Site-location mode (no live GPS)
          </span>
        </div>
        <div className="relative aspect-[4/3] bg-muted/20" style={{ backgroundImage: "linear-gradient(rgba(148,163,184,0.06) 1px, transparent 1px), linear-gradient(90deg, rgba(148,163,184,0.06) 1px, transparent 1px)", backgroundSize: "40px 40px" }}>
          {/* Simulated roads */}
          <div className="absolute inset-0 opacity-30">
            <div className="absolute top-1/3 left-0 right-0 h-1 bg-muted-foreground/20" />
            <div className="absolute top-2/3 left-0 right-0 h-1 bg-muted-foreground/20" />
            <div className="absolute left-1/4 top-0 bottom-0 w-1 bg-muted-foreground/20" />
            <div className="absolute left-2/3 top-0 bottom-0 w-1 bg-muted-foreground/20" />
          </div>
          {/* Markers */}
          {markers.map((m) => (
            <button key={m.wo.id} onClick={() => setSelected(m.wo.id)} className={cn("absolute -translate-x-1/2 -translate-y-1/2 transition-transform hover:scale-125", selected === m.wo.id && "scale-125 z-10")} style={{ left: `${m.x}%`, top: `${m.y}%` }}>
              <div className={cn("grid place-items-center h-7 w-7 rounded-full ring-2 ring-background shadow-lg", m.wo.priority === "emergency" ? "bg-rose-500" : m.wo.priority === "high" ? "bg-orange-500" : "bg-primary")} >
                <MapPin className="w-3.5 h-3.5 text-white" />
              </div>
              {m.wo.priority === "emergency" && <span className="absolute inset-0 rounded-full bg-rose-500 animate-ping opacity-30" />}
            </button>
          ))}
          {/* Legend */}
          <div className="absolute bottom-3 left-3 rounded-lg border border-border bg-background/90 p-2 backdrop-blur space-y-1">
            <p className="text-[10px] font-medium text-muted-foreground mb-1">Priority</p>
            <div className="flex items-center gap-1.5 text-[10px]"><span className="h-2 w-2 rounded-full bg-rose-500" /> Emergency</div>
            <div className="flex items-center gap-1.5 text-[10px]"><span className="h-2 w-2 rounded-full bg-orange-500" /> High</div>
            <div className="flex items-center gap-1.5 text-[10px]"><span className="h-2 w-2 rounded-full bg-primary" /> Normal/Low</div>
          </div>
        </div>
      </div>

      {/* Details panel */}
      <div className="wt-surface p-4">
        {selectedWO ? (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono font-medium text-primary">{selectedWO.workOrderNumber}</span>
              <WOPriorityBadge priority={selectedWO.priority} />
            </div>
            <h3 className="text-sm font-medium">{selectedWO.title}</h3>
            <div className="space-y-1.5 text-xs text-muted-foreground">
              <p className="flex items-center gap-1.5"><MapPin className="w-3 h-3" /> {selectedWO.siteName}</p>
              <p className="flex items-center gap-1.5"><Radio className="w-3 h-3" /> {selectedWO.customerName}</p>
              {selectedWO.scheduledStartAt && <p className="flex items-center gap-1.5"><Navigation className="w-3 h-3" /> {formatDate(selectedWO.scheduledStartAt)} · {formatTime(selectedWO.scheduledStartAt)}</p>}
            </div>
            <WOStatusBadge status={selectedWO.status} />
            <Button size="sm" className="w-full mt-2" onClick={() => onOpen(selectedWO.id)}>Open work order</Button>
          </div>
        ) : (
          <div className="text-center py-8">
            <MapPin className="w-8 h-8 text-muted-foreground/40 mx-auto mb-3" />
            <p className="text-sm text-muted-foreground">Select a marker to view work order details.</p>
            <div className="mt-4 rounded-lg border border-dashed border-border p-3 text-left">
              <p className="text-xs text-muted-foreground leading-relaxed">
                <strong className="text-foreground">Privacy note:</strong> GPS tracking is not active. Live technician location requires user permission, organizational enablement, and a real mobile location source (future sprint).
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}