"use client";
import React, { useState, useRef } from "react";
import { useNavigate } from "@/lib/navigation";
import { ScanLine, Keyboard, Camera, Package, Wrench, FileText, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

const SCAN_TYPES = [
  { key: "inventory", label: "Inventory", icon: Package, path: "/inventory" },
  { key: "asset", label: "Asset / Equipment", icon: Wrench, path: "/assets" },
  { key: "document", label: "Document", icon: FileText, path: "/documents" },
];

export default function MobileScan() {
  const navigate = useNavigate();
  const [manualCode, setManualCode] = useState("");
  const [scanType, setScanType] = useState("inventory");
  const [cameraActive, setCameraActive] = useState(false);
  const videoRef = useRef(null);
  const streamRef = useRef(null);

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "environment" },
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play();
      }
      setCameraActive(true);
    } catch (err) {
      // Camera not available — manual entry fallback
      setCameraActive(false);
    }
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    setCameraActive(false);
  };

  React.useEffect(() => () => stopCamera(), []);

  const handleManualSubmit = (e) => {
    e.preventDefault();
    if (!manualCode.trim()) return;
    // Route to the appropriate page with the scanned code
    const type = SCAN_TYPES.find((t) => t.key === scanType);
    if (type) navigate(`${type.path}?q=${encodeURIComponent(manualCode)}`);
  };

  return (
    <div className="px-4 py-3 space-y-4">
      <div>
        <h2 className="text-sm font-semibold mb-2">Scan</h2>
        <p className="text-xs text-muted-foreground mb-3">Scan a barcode or QR code to find a record.</p>
      </div>

      {/* Scan type selector */}
      <div className="grid grid-cols-3 gap-2">
        {SCAN_TYPES.map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.key}
              onClick={() => setScanType(t.key)}
              className={cn(
                "flex flex-col items-center gap-1.5 rounded-lg border p-3 transition-colors min-h-[64px]",
                scanType === t.key ? "border-primary bg-primary/10 text-primary" : "border-border text-muted-foreground"
              )}
            >
              <Icon className="w-5 h-5" />
              <span className="text-[10px] font-medium">{t.label}</span>
            </button>
          );
        })}
      </div>

      {/* Camera view */}
      <div className="rounded-xl border border-border bg-card overflow-hidden">
        {cameraActive ? (
          <div className="relative">
            <video ref={videoRef} className="w-full aspect-square object-cover" playsInline muted />
            <div className="absolute inset-0 grid place-items-center pointer-events-none">
              <div className="w-48 h-48 border-2 border-primary rounded-lg" />
            </div>
            <div className="p-3">
              <Button variant="outline" className="w-full h-10" onClick={stopCamera}>
                Stop Camera
              </Button>
            </div>
          </div>
        ) : (
          <div className="p-6 text-center">
            <Camera className="w-10 h-10 text-muted-foreground mx-auto mb-3" />
            <p className="text-xs text-muted-foreground mb-3">Point the camera at a barcode or QR code.</p>
            <Button className="w-full h-12 gap-2" onClick={startCamera}>
              <ScanLine className="w-4 h-4" /> Start Camera Scan
            </Button>
          </div>
        )}
      </div>

      {/* Manual entry */}
      <form onSubmit={handleManualSubmit} className="space-y-2">
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <Keyboard className="w-3.5 h-3.5" /> Or enter code manually
        </div>
        <div className="flex gap-2">
          <Input
            value={manualCode}
            onChange={(e) => setManualCode(e.target.value)}
            placeholder="Enter barcode or QR code…"
            className="h-12 flex-1"
            autoCapitalize="characters"
          />
          <Button type="submit" size="lg" className="h-12 px-6" disabled={!manualCode.trim()}>
            Go
          </Button>
        </div>
      </form>
    </div>
  );
}