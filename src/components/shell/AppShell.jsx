import React, { useEffect, useState, useMemo } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { Sheet, SheetContent } from "@/components/ui/sheet";
import Sidebar from "./Sidebar";
import Topbar from "./Topbar";
import CommandPalette from "@/components/workspace/CommandPalette";
import ShortcutHelpDialog from "@/components/workspace/ShortcutHelpDialog";
import { useGlobalKeyboardShortcuts } from "@/lib/workspace/useKeyboardShortcuts";
import { useWorkspacePreferences } from "@/lib/workspace/useWorkspacePreferences";
import { addRecent } from "@/lib/workspace/preferencesStore";
import "@/lib/workspace/previewRenderers"; // register preview renderers

// Maps URL patterns to entity types for recent-item tracking.
const RECENT_PATTERNS = [
  { pattern: /^\/work-orders\/([^/]+)$/, entityType: "work-order", label: (m, p) => p.workOrderNumber || p.title || m[1], sub: (m, p) => p.title },
  { pattern: /^\/customers\/([^/]+)$/, entityType: "customer", label: (m, p) => p.name || m[1], sub: (m, p) => p.customerNumber },
  { pattern: /^\/projects\/([^/]+)$/, entityType: "project", label: (m, p) => p.name || m[1], sub: (m, p) => p.projectNumber },
  { pattern: /^\/inventory\/([^/]+)$/, entityType: "inventory-item", label: (m, p) => p.name || p.sku || m[1], sub: () => "" },
  { pattern: /^\/assets\/([^/]+)$/, entityType: "asset", label: (m, p) => p.name || p.assetTag || m[1], sub: () => "" },
  { pattern: /^\/documents\/([^/]+)$/, entityType: "document", label: (m, p) => p.title || m[1], sub: () => "" },
  { pattern: /^\/financial\/invoices\/([^/]+)$/, entityType: "invoice", label: (m, p) => p.invoiceNumber || m[1], sub: () => "" },
  { pattern: /^\/financial\/estimates\/([^/]+)$/, entityType: "estimate", label: (m, p) => p.estimateNumber || m[1], sub: () => "" },
  { pattern: /^\/purchase-orders\/([^/]+)$/, entityType: "purchase-order", label: (m, p) => p.poNumber || m[1], sub: () => "" },
  { pattern: /^\/safety\/jsa\/([^/]+)$/, entityType: "jsa", label: (m, p) => p.title || p.jsaNumber || m[1], sub: () => "" },
  { pattern: /^\/dlr\/([^/]+)$/, entityType: "dlr", label: (m, p) => p.dlrNumber || m[1], sub: () => "" },
];

export default function AppShell() {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [commandOpen, setCommandOpen] = useState(false);
  const [shortcutHelpOpen, setShortcutHelpOpen] = useState(false);
  const location = useLocation();

  // Centralized keyboard shortcuts (G+D, N+W, ?, etc.)
  useGlobalKeyboardShortcuts({
    onOpenCommandPalette: () => setCommandOpen(true),
    onOpenShortcutHelp: () => setShortcutHelpOpen(true),
  });

  // Close mobile drawer on route change
  useEffect(() => { setMobileOpen(false); }, [location.pathname]);

  // Track recent items on navigation to detail pages
  useEffect(() => {
    for (const { pattern, entityType, label, sub } of RECENT_PATTERNS) {
      const match = location.pathname.match(pattern);
      if (match) {
        // Defer to allow page data to load; use URL id as fallback label
        const id = match[1];
        addRecent({
          entityType,
          entityId: id,
          label: id,
          sub: "",
          path: location.pathname,
        });
        break;
      }
    }
  }, [location.pathname]);

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      {/* Desktop sidebar */}
      <div className="hidden lg:block shrink-0">
        <Sidebar collapsed={collapsed} onToggleCollapse={() => setCollapsed((c) => !c)} />
      </div>

      {/* Mobile drawer */}
      <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
        <SheetContent side="left" className="w-64 p-0">
          <Sidebar mobile onNavigate={() => setMobileOpen(false)} />
        </SheetContent>
      </Sheet>

      <div className="flex flex-1 flex-col min-w-0">
        <Topbar onOpenMobileNav={() => setMobileOpen(true)} onOpenCommand={() => setCommandOpen(true)} />
        <main className="flex-1 overflow-hidden">
          <div className="mx-auto max-w-[1600px] px-4 py-6 md:px-6 lg:px-8 h-full overflow-y-auto">
            <Outlet />
          </div>
        </main>
      </div>

      <CommandPalette open={commandOpen} onOpenChange={setCommandOpen} />
      <ShortcutHelpDialog open={shortcutHelpOpen} onOpenChange={setShortcutHelpOpen} />
    </div>
  );
}