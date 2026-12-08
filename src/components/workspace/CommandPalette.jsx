import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Search, ArrowRight, CornerDownLeft, ClipboardList, Users, FolderKanban, HardHat, Plus, Package, Truck, FileText, Receipt, ShoppingCart, Building2, Eye, BarChart3, Settings as SettingsIcon, Sun, Moon, Star } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import { useWorkOrders, useCustomers, useProjects, useCrews } from "@/lib/hooks/useOps";
import { useTheme } from "@/lib/theme/ThemeContext";
import QuickPreviewDrawer from "./QuickPreviewDrawer";

// Enhanced command palette: navigation + records + actions + preview.
export default function CommandPalette({ open, onOpenChange }) {
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const [previewItem, setPreviewItem] = useState(null);
  const navigate = useNavigate();
  const { toggleTheme } = useTheme();

  const { data: wos } = useWorkOrders();
  const { data: customers } = useCustomers();
  const { data: projects } = useProjects();
  const { data: crews } = useCrews();

  const results = useMemo(() => {
    const q = query.toLowerCase().trim();
    const items = [];

    // Actions (only when query matches or empty)
    const actions = [
      { id: "act-new-wo", label: "Create Work Order", sub: "Action", type: "Action", icon: Plus, action: () => navigate("/work-orders/new") },
      { id: "act-new-cust", label: "Create Customer", sub: "Action", type: "Action", icon: Plus, action: () => navigate("/customers") },
      { id: "act-new-proj", label: "Create Project", sub: "Action", type: "Action", icon: Plus, action: () => navigate("/projects/new") },
      { id: "act-dispatch", label: "Open Dispatch", sub: "Navigation", type: "Action", icon: ClipboardList, action: () => navigate("/dispatch") },
      { id: "act-analytics", label: "Open Analytics", sub: "Navigation", type: "Action", icon: BarChart3, action: () => navigate("/analytics") },
      { id: "act-theme", label: "Toggle Theme", sub: "Action", type: "Action", icon: Sun, action: () => toggleTheme() },
    ];
    actions.forEach((a) => {
      if (!q || a.label.toLowerCase().includes(q)) items.push({ ...a, isAction: true });
    });

    // Records
    (wos || []).forEach((w) => {
      if (!q || `${w.workOrderNumber} ${w.title} ${w.customerName}`.toLowerCase().includes(q))
        items.push({ id: w.id, label: w.title, sub: w.workOrderNumber, type: "Work Order", icon: ClipboardList, to: `/work-orders/${w.id}`, entityType: "work-order", record: w });
    });
    (customers || []).forEach((c) => {
      if (!q || `${c.name} ${c.customerNumber}`.toLowerCase().includes(q))
        items.push({ id: c.id, label: c.name, sub: c.customerNumber, type: "Customer", icon: Users, to: `/customers/${c.id}`, entityType: "customer", record: c });
    });
    (projects || []).forEach((p) => {
      if (!q || `${p.name} ${p.projectNumber}`.toLowerCase().includes(q))
        items.push({ id: p.id, label: p.name, sub: p.projectNumber, type: "Project", icon: FolderKanban, to: `/projects/${p.id}`, entityType: "project", record: p });
    });
    (crews || []).forEach((c) => {
      if (!q || `${c.name} ${c.code}`.toLowerCase().includes(q))
        items.push({ id: c.id, label: c.name, sub: c.code, type: "Crew", icon: HardHat, to: `/admin/crews`, entityType: "crew", record: c });
    });

    return items.slice(0, 30);
  }, [query, wos, customers, projects, crews, navigate, toggleTheme]);

  useEffect(() => { if (open) { setQuery(""); setActiveIndex(0); setPreviewItem(null); } }, [open]);
  useEffect(() => { setActiveIndex(0); }, [query]);

  const select = (item) => {
    if (item.isAction) { item.action(); onOpenChange(false); }
    else if (item.to) { navigate(item.to); onOpenChange(false); }
  };

  const preview = (item) => {
    if (!item.isAction && item.entityType) setPreviewItem(item);
  };

  const onKeyDown = (e) => {
    if (e.key === "ArrowDown") { e.preventDefault(); setActiveIndex((i) => Math.min(i + 1, results.length - 1)); }
    else if (e.key === "ArrowUp") { e.preventDefault(); setActiveIndex((i) => Math.max(i - 1, 0)); }
    else if (e.key === "Enter" && results[activeIndex]) { e.preventDefault(); select(results[activeIndex]); }
    else if (e.key === "Tab" && results[activeIndex] && !results[activeIndex].isAction) { e.preventDefault(); preview(results[activeIndex]); }
  };

  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="p-0 gap-0 max-w-xl overflow-hidden" onKeyDown={onKeyDown}>
          <DialogHeader className="sr-only"><DialogTitle>Search WorkTrace</DialogTitle></DialogHeader>
          <div className="flex items-center gap-3 border-b border-border px-4">
            <Search className="w-4 h-4 text-muted-foreground shrink-0" />
            <input autoFocus value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search records, actions, navigation…" className="flex-1 bg-transparent py-4 text-sm outline-none placeholder:text-muted-foreground" />
            <kbd className="hidden sm:inline-flex items-center gap-1 rounded border border-border bg-muted px-1.5 py-0.5 text-[10px] text-muted-foreground"><CornerDownLeft className="w-2.5 h-2.5" /></kbd>
          </div>
          <div className="max-h-96 overflow-y-auto py-2">
            {results.length === 0 ? (
              <p className="px-4 py-8 text-center text-sm text-muted-foreground">{query ? `No results for "${query}"` : "Start typing to search…"}</p>
            ) : (
              results.map((item, i) => (
                <div
                  key={`${item.type}-${item.id}`}
                  onClick={() => select(item)}
                  onMouseEnter={() => setActiveIndex(i)}
                  className={cn("flex w-full items-center gap-3 px-4 py-2 text-left text-sm transition-colors cursor-pointer", i === activeIndex ? "bg-accent" : "hover:bg-accent/50")}
                >
                  <item.icon className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
                  <span className="flex-1 truncate">{item.label}</span>
                  {item.sub && <span className="text-[10px] text-muted-foreground font-mono">{item.sub}</span>}
                  <span className="text-[10px] text-muted-foreground rounded border border-border px-1.5 py-0.5">{item.type}</span>
                  {!item.isAction && (
                    <button
                      onClick={(e) => { e.stopPropagation(); preview(item); }}
                      className="opacity-0 group-hover:opacity-100 text-muted-foreground hover:text-primary"
                      title="Quick preview (Tab)"
                    >
                      <Eye className="w-3 h-3" />
                    </button>
                  )}
                </div>
              ))
            )}
          </div>
          <div className="flex items-center justify-between px-4 py-2 border-t border-border text-[10px] text-muted-foreground">
            <span>↑↓ Navigate · Enter Open · Tab Preview</span>
          </div>
        </DialogContent>
      </Dialog>

      <QuickPreviewDrawer
        open={!!previewItem}
        onOpenChange={(o) => { if (!o) setPreviewItem(null); }}
        entityType={previewItem?.entityType}
        record={previewItem?.record}
        path={previewItem?.to}
      />
    </>
  );
}