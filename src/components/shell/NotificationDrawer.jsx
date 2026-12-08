import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { useOrg } from "@/lib/org/OrgContext";
import { Bell, Check, CheckCheck, Inbox } from "lucide-react";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { DEMO_NOTIFICATIONS } from "@/lib/data/demoData";
import { relativeTime } from "@/lib/format";

const CATEGORIES = [
  { key: "all", label: "All" },
  { key: "work_order", label: "Work Order" },
  { key: "approval", label: "Approval" },
  { key: "safety", label: "Safety" },
  { key: "inventory", label: "Inventory" },
  { key: "billing", label: "Billing" },
  { key: "team", label: "Team" },
  { key: "system", label: "System" },
];

const DOT = {
  work_order: "bg-blue-400", approval: "bg-amber-400", safety: "bg-rose-400",
  inventory: "bg-purple-400", billing: "bg-emerald-400", team: "bg-indigo-400", system: "bg-slate-400",
};

export default function NotificationDrawer() {
  const [open, setOpen] = useState(false);
  const [filter, setFilter] = useState("all");
  const [items, setItems] = useState(DEMO_NOTIFICATIONS);
  const navigate = useNavigate();
  const { activeOrgId } = useOrg();
  const unread = items.filter((n) => !n.readAt).length;

  // Live notifications for the active organization (report sign-offs, corrections, etc.).
  useEffect(() => {
    let active = true;
    base44.entities.Notification.filter({ organizationId: activeOrgId }, "-created_date", 50)
      .then((rows) => {
        if (!active) return;
        if (rows.length === 0) {
          setItems(DEMO_NOTIFICATIONS);
          return;
        }
        setItems(rows.map((r) => ({ ...r, createdAt: r.created_date })));
      })
      .catch(() => active && setItems(DEMO_NOTIFICATIONS));
    return () => {
      active = false;
    };
  }, [activeOrgId]);

  const filtered = useMemo(
    () => (filter === "all" ? items : items.filter((n) => n.category === filter)),
    [items, filter]
  );

  const markRead = (id) => {
    const readAt = new Date().toISOString();
    setItems((prev) => prev.map((n) => (n.id === id ? { ...n, readAt } : n)));
    if (!String(id).startsWith("n-")) {
      base44.entities.Notification.update(id, { readAt }).catch(() => {});
    }
  };
  const markAllRead = () => {
    const readAt = new Date().toISOString();
    setItems((prev) => prev.map((n) => ({ ...n, readAt: n.readAt || readAt })));
    base44.entities.Notification
      .updateMany({ organizationId: activeOrgId, readAt: null }, { $set: { readAt } })
      .catch(() => {});
  };

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button variant="ghost" size="icon" className="h-9 w-9 relative hover:bg-accent" aria-label="Notifications">
          <Bell className="w-4 h-4" />
          {unread > 0 && (
            <span className="absolute top-1 right-1 grid place-items-center min-w-4 h-4 px-1 rounded-full bg-primary text-[9px] font-semibold text-primary-foreground">
              {unread}
            </span>
          )}
        </Button>
      </SheetTrigger>
      <SheetContent className="w-full sm:max-w-md p-0 flex flex-col">
        <SheetHeader className="px-4 py-3 border-b border-border flex-row items-center justify-between space-y-0">
          <SheetTitle className="text-sm">Notifications</SheetTitle>
          <Button variant="ghost" size="sm" className="h-7 text-xs gap-1" onClick={markAllRead} disabled={unread === 0}>
            <CheckCheck className="w-3.5 h-3.5" /> Mark all read
          </Button>
        </SheetHeader>
        <div className="flex gap-1 px-3 py-2 border-b border-border overflow-x-auto">
          {CATEGORIES.map((c) => (
            <button
              key={c.key}
              onClick={() => setFilter(c.key)}
              className={cn(
                "shrink-0 rounded-md px-2.5 py-1 text-xs font-medium transition-colors",
                filter === c.key ? "bg-primary/10 text-primary" : "text-muted-foreground hover:bg-accent"
              )}
            >
              {c.label}
            </button>
          ))}
        </div>
        <div className="flex-1 overflow-y-auto">
          {filtered.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-center gap-2">
              <Inbox className="w-7 h-7 text-muted-foreground" />
              <p className="text-sm font-medium">You're all caught up</p>
              <p className="text-xs text-muted-foreground">No notifications in this category.</p>
            </div>
          ) : (
            filtered.map((n) => {
              const unreadItem = !n.readAt;
              return (
                <button
                  key={n.id}
                  onClick={() => { markRead(n.id); if (n.relatedPage) { navigate(n.relatedPage); setOpen(false); } }}
                  className={cn(
                    "flex w-full gap-3 px-4 py-3 text-left border-b border-border/50 transition-colors hover:bg-accent/40",
                    unreadItem && "bg-primary/[0.03]"
                  )}
                >
                  <span className={cn("mt-1.5 h-2 w-2 rounded-full shrink-0", DOT[n.category])} />
                  <div className="min-w-0 flex-1">
                    <p className={cn("text-sm", unreadItem ? "font-medium" : "text-foreground/80")}>{n.title}</p>
                    <p className="text-xs text-muted-foreground mt-0.5 line-clamp-2">{n.message}</p>
                    <p className="text-[10px] text-muted-foreground/70 mt-1">{relativeTime(n.createdAt)}</p>
                  </div>
                  {unreadItem && <Check className="w-3.5 h-3.5 text-muted-foreground/50 mt-1.5" />}
                </button>
              );
            })
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}