"use client";
import React from "react";
import { useLocation, useNavigate } from "@/lib/navigation";
import { Home, Briefcase, ScanLine, FileText, MoreHorizontal } from "lucide-react";
import { cn } from "@/lib/utils";
import { useConnectivity } from "@/lib/offline/useConnectivity";
import { SyncStatusBadge } from "@/components/mobile/SyncStatusBadge";

const NAV_ITEMS = [
  { path: "/mobile", label: "Home", icon: Home, exact: true },
  { path: "/mobile/jobs", label: "Jobs", icon: Briefcase },
  { path: "/mobile/scan", label: "Scan", icon: ScanLine },
  { path: "/mobile/reports", label: "Reports", icon: FileText },
  { path: "/mobile/more", label: "More", icon: MoreHorizontal },
];

export default function MobileLayout({ children }) {
  const location = useLocation();
  const navigate = useNavigate();
  const conn = useConnectivity();

  const isActive = (item) =>
    item.exact ? location.pathname === item.path : location.pathname.startsWith(item.path);

  return (
    <div className="flex flex-col h-[100dvh] bg-background overflow-hidden">
      {/* Top bar — minimal, field-focused */}
      <header className="flex items-center justify-between px-4 py-2.5 border-b border-border bg-card/50 backdrop-blur-sm shrink-0">
        <div className="flex items-center gap-2">
          <span className="text-sm font-semibold tracking-tight">WorkTrace</span>
          <span className="text-[10px] text-muted-foreground font-medium uppercase tracking-wider">Field</span>
        </div>
        <SyncStatusBadge />
      </header>

      {/* Main content */}
      <main className="flex-1 overflow-y-auto overscroll-contain pb-20">
        {children}
      </main>

      {/* Bottom navigation — large touch targets, one-handed reach */}
      <nav className="fixed bottom-0 left-0 right-0 z-40 flex items-stretch h-16 border-t border-border bg-card/95 backdrop-blur-md">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = isActive(item);
          return (
            <button
              key={item.path}
              onClick={() => navigate(item.path)}
              className={cn(
                "flex flex-col items-center justify-center gap-0.5 flex-1 transition-colors min-h-[44px]",
                active ? "text-primary" : "text-muted-foreground"
              )}
              aria-label={item.label}
              aria-current={active ? "page" : undefined}
            >
              <Icon className={cn("w-5 h-5", active && "stroke-[2.5]")} />
              <span className="text-[10px] font-medium">{item.label}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}