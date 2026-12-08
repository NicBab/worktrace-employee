import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Users, FileText, Package, Bell, User, Settings, ChevronRight,
  HardHat, RefreshCw, Database, LogOut,
} from "lucide-react";
import { useAuth } from "@/lib/AuthContext";
import { getOfflineStorageStats } from "@/lib/offline/prefetchService";
import { formatBytes } from "@/lib/format";

const MORE_ITEMS = [
  { key: "customers", label: "Customers", icon: Users, path: "/customers" },
  { key: "documents", label: "Documents", icon: FileText, path: "/documents" },
  { key: "inventory", label: "Inventory", icon: Package, path: "/inventory" },
  { key: "notifications", label: "Notifications", icon: Bell, path: "/notifications" },
  { key: "profile", label: "Profile", icon: User, path: "/my-work" },
  { key: "sync", label: "Sync Center", icon: RefreshCw, path: "/mobile/sync" },
  { key: "storage", label: "Offline Storage", icon: Database, path: "/mobile/storage" },
  { key: "settings", label: "Settings", icon: Settings, path: "/admin/appearance" },
];

export default function MobileMore() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [stats, setStats] = useState(null);

  useEffect(() => {
    getOfflineStorageStats().then(setStats);
  }, []);

  const handleLogout = () => {
    logout();
    window.location.href = "/login";
  };

  return (
    <div className="px-4 py-3 space-y-4">
      {/* User profile card */}
      <div className="rounded-xl border border-border bg-card p-4">
        <div className="flex items-center gap-3">
          <div className="grid place-items-center w-12 h-12 rounded-full bg-primary/10 text-primary text-sm font-semibold">
            {(user?.full_name || user?.email || "U").charAt(0).toUpperCase()}
          </div>
          <div className="min-w-0">
            <p className="text-sm font-medium truncate">{user?.full_name || "Field User"}</p>
            <p className="text-xs text-muted-foreground truncate">{user?.email}</p>
          </div>
        </div>
      </div>

      {/* Offline storage summary */}
      {stats && (
        <div className="rounded-xl border border-border bg-card p-3">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Offline Storage</span>
          </div>
          <div className="grid grid-cols-3 gap-2 text-center">
            <div>
              <p className="text-sm font-semibold">{stats.workOrders}</p>
              <p className="text-[9px] text-muted-foreground">Jobs</p>
            </div>
            <div>
              <p className="text-sm font-semibold">{stats.photos}</p>
              <p className="text-[9px] text-muted-foreground">Photos</p>
            </div>
            <div>
              <p className="text-sm font-semibold">{stats.pendingOps}</p>
              <p className="text-[9px] text-muted-foreground">Pending</p>
            </div>
          </div>
          {stats.storageUsage > 0 && (
            <p className="text-[10px] text-muted-foreground mt-2 text-center">
              {formatBytes(stats.storageUsage)} used
            </p>
          )}
        </div>
      )}

      {/* Menu items */}
      <div className="space-y-1">
        {MORE_ITEMS.map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.key}
              onClick={() => navigate(item.path)}
              className="w-full flex items-center gap-3 rounded-lg border border-border bg-card p-3.5 text-left active:bg-accent transition-colors min-h-[52px]"
            >
              <Icon className="w-4 h-4 text-muted-foreground shrink-0" />
              <span className="text-sm flex-1">{item.label}</span>
              <ChevronRight className="w-4 h-4 text-muted-foreground shrink-0" />
            </button>
          );
        })}
      </div>

      {/* Logout */}
      <button
        onClick={handleLogout}
        className="w-full flex items-center gap-3 rounded-lg border border-destructive/30 bg-destructive/5 p-3.5 text-left active:bg-destructive/10 transition-colors min-h-[52px]"
      >
        <LogOut className="w-4 h-4 text-destructive shrink-0" />
        <span className="text-sm text-destructive flex-1">Logout</span>
      </button>
    </div>
  );
}