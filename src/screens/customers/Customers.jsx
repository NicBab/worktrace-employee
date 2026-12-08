import React, { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Users, Plus, Download, MapPin, Phone, Mail, Building2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import PageHeader from "@/components/shared/PageHeader";
import SectionCard from "@/components/shared/SectionCard";
import SearchInput from "@/components/shared/SearchInput";
import EmptyState from "@/components/shared/EmptyState";
import { TableSkeleton } from "@/components/shared/States";
import { CustomerStatusBadge } from "@/components/ops/StatusBadges";
import { useCustomers } from "@/lib/hooks/useOps";
import { useOrg } from "@/lib/org/OrgContext";
import { CUSTOMER_STATUSES } from "@/lib/ops/customerConfig";
import { relativeTime } from "@/lib/format";
import CustomerFormDialog from "@/components/customers/CustomerFormDialog";

export default function Customers() {
  const navigate = useNavigate();
  const { can } = useOrg();
  const { data: customers, isLoading } = useCustomers();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [typeFilter, setTypeFilter] = useState("all");
  const [createOpen, setCreateOpen] = useState(false);

  const customerTypes = useMemo(() => {
    const set = new Set((customers || []).map((c) => c.customerTypeName).filter(Boolean));
    return [...set].sort();
  }, [customers]);

  const filtered = useMemo(() => {
    if (!customers) return [];
    return customers.filter((c) => {
      if (statusFilter !== "all" && c.status !== statusFilter) return false;
      if (typeFilter !== "all" && c.customerTypeName !== typeFilter) return false;
      const q = search.toLowerCase();
      return !q || `${c.name} ${c.customerNumber} ${c.city} ${c.stateRegion} ${c.mainEmail}`.toLowerCase().includes(q);
    });
  }, [customers, search, statusFilter, typeFilter]);

  if (!can("customers", "view")) {
    return <EmptyState icon={Users} title="No access" description="You don't have permission to view customers." />;
  }

  return (
    <div className="space-y-6 wt-animate-in">
      <PageHeader
        breadcrumbs={[{ label: "Customers" }]}
        title="Customers"
        description="Your commercial source of truth for every company receiving service."
        icon={Users}
        actions={
          <>
            <Button variant="outline" size="sm" className="gap-1"><Download className="w-3.5 h-3.5" /> Export</Button>
            {can("customers", "create") && <Button size="sm" className="gap-1" onClick={() => setCreateOpen(true)}><Plus className="w-3.5 h-3.5" /> New Customer</Button>}
          </>
        }
      />

      <SectionCard noBodyPadding>
        <div className="flex flex-col sm:flex-row gap-2 p-3 border-b border-border">
          <SearchInput value={search} onChange={setSearch} placeholder="Search customers…" className="flex-1" />
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="h-9 w-full sm:w-40 text-sm"><SelectValue placeholder="Status" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All statuses</SelectItem>
              {CUSTOMER_STATUSES.map((s) => <SelectItem key={s.key} value={s.key}>{s.label}</SelectItem>)}
            </SelectContent>
          </Select>
          <Select value={typeFilter} onValueChange={setTypeFilter}>
            <SelectTrigger className="h-9 w-full sm:w-44 text-sm"><SelectValue placeholder="Type" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All types</SelectItem>
              {customerTypes.map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>

        {isLoading ? (
          <TableSkeleton />
        ) : filtered.length === 0 ? (
          <EmptyState icon={Users} title="No customers found" description="Try adjusting your filters or create a new customer." action={can("customers","create") && <Button size="sm" onClick={() => setCreateOpen(true)}><Plus className="w-3.5 h-3.5 mr-1" /> New Customer</Button>} />
        ) : (
          <>
            {/* Desktop table */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border">
                    <th className="text-left font-medium text-xs text-muted-foreground px-4 py-2.5">Customer</th>
                    <th className="text-left font-medium text-xs text-muted-foreground px-4 py-2.5">Type</th>
                    <th className="text-left font-medium text-xs text-muted-foreground px-4 py-2.5">Contact</th>
                    <th className="text-left font-medium text-xs text-muted-foreground px-4 py-2.5">Location</th>
                    <th className="text-left font-medium text-xs text-muted-foreground px-4 py-2.5">Status</th>
                    <th className="text-left font-medium text-xs text-muted-foreground px-4 py-2.5">Updated</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((c) => (
                    <tr key={c.id} onClick={() => navigate(`/customers/${c.id}`)} className="border-b border-border/50 cursor-pointer hover:bg-muted/30 transition-colors">
                      <td className="px-4 py-3">
                        <p className="font-medium text-foreground">{c.name}</p>
                        <p className="text-xs text-muted-foreground font-mono">{c.customerNumber}</p>
                      </td>
                      <td className="px-4 py-3 text-muted-foreground">{c.customerTypeName || "—"}</td>
                      <td className="px-4 py-3">
                        <p className="text-xs">{c.mainEmail || "—"}</p>
                        <p className="text-xs text-muted-foreground">{c.mainPhone || ""}</p>
                      </td>
                      <td className="px-4 py-3 text-muted-foreground">{c.city ? `${c.city}, ${c.stateRegion || ""}` : "—"}</td>
                      <td className="px-4 py-3"><CustomerStatusBadge status={c.status} /></td>
                      <td className="px-4 py-3 text-xs text-muted-foreground">{relativeTime(c.updated_date || c.created_date)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile cards */}
            <div className="md:hidden divide-y divide-border">
              {filtered.map((c) => (
                <button key={c.id} onClick={() => navigate(`/customers/${c.id}`)} className="w-full text-left p-4 hover:bg-muted/30">
                  <div className="flex items-center justify-between mb-1">
                    <p className="font-medium text-sm">{c.name}</p>
                    <CustomerStatusBadge status={c.status} />
                  </div>
                  <p className="text-xs text-muted-foreground font-mono mb-1">{c.customerNumber}</p>
                  <div className="flex items-center gap-1 text-xs text-muted-foreground">
                    <MapPin className="w-3 h-3" /> {c.city ? `${c.city}, ${c.stateRegion}` : "—"}
                  </div>
                </button>
              ))}
            </div>
          </>
        )}
      </SectionCard>

      <CustomerFormDialog open={createOpen} onOpenChange={setCreateOpen} />
    </div>
  );
}