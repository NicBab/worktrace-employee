import React, { useState, useMemo } from "react";
import { Building2, Plus, Mail, Phone, Star, Edit3, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import PageHeader from "@/components/shared/PageHeader";
import SectionCard from "@/components/shared/SectionCard";
import EmptyState from "@/components/shared/EmptyState";
import SearchInput from "@/components/shared/SearchInput";
import { TableSkeleton } from "@/components/shared/States";
import DataTable from "@/components/shared/DataTable";
import VendorFormDialog from "@/screens/vendors/VendorFormDialog";
import { useVendors } from "@/lib/hooks/useResources";

export default function Vendors() {
  const { data: vendors, isLoading } = useVendors();
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editVendor, setEditVendor] = useState(null);

  const filtered = useMemo(() => {
    if (!vendors) return [];
    const q = search.toLowerCase();
    return vendors.filter((v) => !q || v.name?.toLowerCase().includes(q) || v.vendorCode?.toLowerCase().includes(q) || v.email?.toLowerCase().includes(q));
  }, [vendors, search]);

  const columns = [
    { key: "vendorCode", header: "Code", render: (row) => <span className="font-mono text-xs">{row.vendorCode || "—"}</span> },
    { key: "name", header: "Vendor", render: (row) => (
      <div>
        <p className="font-medium">{row.name}</p>
        {row.preferredCategories && <p className="text-xs text-muted-foreground">{row.preferredCategories}</p>}
      </div>
    ) },
    { key: "primaryContactName", header: "Contact", render: (row) => row.primaryContactName || "—" },
    { key: "phone", header: "Phone", render: (row) => row.phone || "—" },
    { key: "email", header: "Email", render: (row) => row.email ? <a href={`mailto:${row.email}`} className="text-primary hover:underline text-xs">{row.email}</a> : "—" },
    { key: "leadTimeDays", header: "Lead Time", render: (row) => row.leadTimeDays ? `${row.leadTimeDays} days` : "—" },
    { key: "rating", header: "Rating", render: (row) => (
      row.rating > 0 ? (
        <div className="flex items-center gap-0.5">
          {Array.from({ length: 5 }).map((_, i) => (
            <Star key={i} className={`w-3 h-3 ${i < Math.round(row.rating) ? "text-warning fill-warning" : "text-muted-foreground/30"}`} />
          ))}
        </div>
      ) : "—"
    ) },
    { key: "isActive", header: "Status", render: (row) => (
      <span className={row.isActive !== false ? "text-success text-xs" : "text-muted-foreground text-xs"}>{row.isActive !== false ? "Active" : "Inactive"}</span>
    ) },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Vendors"
        description="Manage vendor records, contacts, and preferred supplier relationships."
        icon={Building2}
        actions={<Button onClick={() => { setEditVendor(null); setShowForm(true); }}><Plus className="w-4 h-4" /> New Vendor</Button>}
      />

      <SectionCard
        title="All Vendors"
        actions={<SearchInput value={search} onChange={setSearch} placeholder="Search vendors…" className="w-56" />}
        noBodyPadding
      >
        {isLoading ? (
          <TableSkeleton />
        ) : filtered.length === 0 ? (
          <EmptyState
            icon={Building2}
            title="No vendors found"
            description={search ? "Try a different search." : "Create your first vendor to start managing supplier relationships."}
            action={!search && <Button onClick={() => { setEditVendor(null); setShowForm(true); }}><Plus className="w-4 h-4" /> New Vendor</Button>}
          />
        ) : (
          <DataTable
            columns={columns}
            data={filtered}
            onRowClick={(row) => { setEditVendor(row); setShowForm(true); }}
          />
        )}
      </SectionCard>

      <VendorFormDialog open={showForm} onOpenChange={setShowForm} vendor={editVendor} onSuccess={() => { setShowForm(false); setEditVendor(null); }} />
    </div>
  );
}