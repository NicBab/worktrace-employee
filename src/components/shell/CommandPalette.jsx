import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "@/lib/navigation";
import { Search, ArrowRight, CornerDownLeft, ClipboardList, Users, FolderKanban, HardHat } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import { useWorkOrders, useCustomers, useProjects, useCrews } from "@/lib/hooks/useOps";

// Global command palette. Ctrl+K / Cmd+K. Searches real Work Orders, Customers, Projects, Crews.
export default function CommandPalette({ open, onOpenChange }) {
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const navigate = useNavigate();

  const { data: wos } = useWorkOrders();
  const { data: customers } = useCustomers();
  const { data: projects } = useProjects();
  const { data: crews } = useCrews();

  const results = useMemo(() => {
    const q = query.toLowerCase();
    const items = [];

    (wos || []).forEach((w) => {
      if (!q || `${w.workOrderNumber} ${w.title} ${w.customerName}`.toLowerCase().includes(q))
        items.push({ id: w.id, label: w.title, sub: w.workOrderNumber, type: "Work Order", icon: ClipboardList, to: `/work-orders/${w.id}` });
    });
    (customers || []).forEach((c) => {
      if (!q || `${c.name} ${c.customerNumber}`.toLowerCase().includes(q))
        items.push({ id: c.id, label: c.name, sub: c.customerNumber, type: "Customer", icon: Users, to: `/customers/${c.id}` });
    });
    (projects || []).forEach((p) => {
      if (!q || `${p.name} ${p.projectNumber}`.toLowerCase().includes(q))
        items.push({ id: p.id, label: p.name, sub: p.projectNumber, type: "Project", icon: FolderKanban, to: `/projects/${p.id}` });
    });
    (crews || []).forEach((c) => {
      if (!q || `${c.name} ${c.code}`.toLowerCase().includes(q))
        items.push({ id: c.id, label: c.name, sub: c.code, type: "Crew", icon: HardHat, to: `/admin/crews` });
    });

    return items.slice(0, 20);
  }, [query, wos, customers, projects, crews]);

  useEffect(() => { if (open) { setQuery(""); setActiveIndex(0); } }, [open]);
  useEffect(() => { setActiveIndex(0); }, [query]);

  const select = (item) => { navigate(item.to); onOpenChange(false); };

  const onKeyDown = (e) => {
    if (e.key === "ArrowDown") { e.preventDefault(); setActiveIndex((i) => Math.min(i + 1, results.length - 1)); }
    else if (e.key === "ArrowUp") { e.preventDefault(); setActiveIndex((i) => Math.max(i - 1, 0)); }
    else if (e.key === "Enter" && results[activeIndex]) { e.preventDefault(); select(results[activeIndex]); }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="p-0 gap-0 max-w-xl overflow-hidden" onKeyDown={onKeyDown}>
        <DialogHeader className="sr-only"><DialogTitle>Search</DialogTitle></DialogHeader>
        <div className="flex items-center gap-3 border-b border-border px-4">
          <Search className="w-4 h-4 text-muted-foreground shrink-0" />
          <input autoFocus value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search work orders, customers, projects, crews…" className="flex-1 bg-transparent py-4 text-sm outline-none placeholder:text-muted-foreground" />
          <kbd className="hidden sm:inline-flex items-center gap-1 rounded border border-border bg-muted px-1.5 py-0.5 text-[10px] text-muted-foreground"><CornerDownLeft className="w-2.5 h-2.5" /></kbd>
        </div>
        <div className="max-h-80 overflow-y-auto py-2">
          {results.length === 0 ? (
            <p className="px-4 py-8 text-center text-sm text-muted-foreground">{query ? `No results for "${query}"` : "Start typing to search…"}</p>
          ) : (
            results.map((item, i) => (
              <button key={`${item.type}-${item.id}`} onClick={() => select(item)} onMouseEnter={() => setActiveIndex(i)} className={cn("flex w-full items-center gap-3 px-4 py-2 text-left text-sm transition-colors", i === activeIndex ? "bg-accent" : "hover:bg-accent/50")}>
                <item.icon className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
                <span className="flex-1 truncate">{item.label}</span>
                {item.sub && <span className="text-[10px] text-muted-foreground font-mono">{item.sub}</span>}
                <span className="text-[10px] text-muted-foreground rounded border border-border px-1.5 py-0.5">{item.type}</span>
              </button>
            ))
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}