import React from "react";
import { Outlet, Link, useLocation } from "react-router-dom";
import { Globe, ClipboardList, FolderKanban, FileText, Receipt, FolderOpen, CheckSquare, MessageSquare, User, ArrowLeft } from "lucide-react";
import { usePortalCustomer } from "@/lib/hooks/usePortal";
import { cn } from "@/lib/utils";
import Logo from "@/components/brand/Logo";

const PORTAL_NAV = [
  { label: "Dashboard", to: "/portal", icon: Globe, end: true },
  { label: "Work Orders", to: "/portal/work-orders", icon: ClipboardList },
  { label: "Projects", to: "/portal/projects", icon: FolderKanban },
  { label: "Estimates", to: "/portal/estimates", icon: FileText },
  { label: "Invoices", to: "/portal/invoices", icon: Receipt },
  { label: "Documents", to: "/portal/documents", icon: FolderOpen },
  { label: "Approvals", to: "/portal/approvals", icon: CheckSquare },
  { label: "Messages", to: "/portal/messages", icon: MessageSquare },
  { label: "Profile", to: "/portal/profile", icon: User },
];

export default function PortalLayout() {
  const location = useLocation();
  const customer = usePortalCustomer();

  return (
    <div className="min-h-screen bg-background flex flex-col wt-print-root">
      <header className="h-14 border-b border-border flex items-center justify-between px-4 shrink-0 wt-no-print">
        <div className="flex items-center gap-3 min-w-0">
          <Logo />
          <span className="text-muted-foreground/30">|</span>
          <span className="text-sm font-medium truncate">{customer?.name || "Customer Portal"}</span>
        </div>
        <Link to="/" className="text-xs text-muted-foreground hover:text-foreground flex items-center gap-1 shrink-0">
          <ArrowLeft className="w-3.5 h-3.5" /> Back to App
        </Link>
      </header>

      <div className="flex flex-1 overflow-hidden">
        <aside className="w-56 border-r border-border bg-sidebar flex flex-col shrink-0 wt-no-print">
          <nav className="flex-1 overflow-y-auto p-2 space-y-0.5" aria-label="Portal">
            {PORTAL_NAV.map((item) => {
              const active = item.end
                ? location.pathname === item.to
                : location.pathname.startsWith(item.to) ||
                  (item.to === "/portal/documents" && location.pathname.startsWith("/portal/reports"));
              const Icon = item.icon;
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  className={cn(
                    "flex items-center gap-2.5 rounded-lg px-2.5 h-9 text-sm font-medium transition-colors",
                    active ? "bg-primary/10 text-primary" : "text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
                  )}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </aside>

        <main className="flex-1 overflow-y-auto p-6 wt-print-region">
          <Outlet />
        </main>
      </div>
    </div>
  );
}