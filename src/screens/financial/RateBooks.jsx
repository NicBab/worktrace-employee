import React, { useState } from "react";
import { DollarSign, Plus, Search, Edit3, Trash2 } from "lucide-react";
import PageHeader from "@/components/shared/PageHeader";
import SearchInput from "@/components/shared/SearchInput";
import DataTable from "@/components/shared/DataTable";
import EmptyState from "@/components/shared/EmptyState";
import { TableSkeleton } from "@/components/shared/States";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import SectionCard from "@/components/shared/SectionCard";
import {
  useRateBooks, useCreateRateBook, useUpdateRateBook,
  useLaborClassifications, useLaborRates, useCreateLaborRate, useDeleteLaborRate,
} from "@/lib/hooks/useFinance";
import { useOrg } from "@/lib/org/OrgContext";
import { formatCurrency, formatDate } from "@/lib/format";
import { RateBookStatusBadge } from "@/components/finance/FinanceBadges";
import { useToast } from "@/components/ui/use-toast";

export default function RateBooks() {
  const { activeOrgId } = useOrg();
  const { toast } = useToast();
  const { data: rateBooks, isLoading } = useRateBooks();
  const [search, setSearch] = useState("");
  const [selectedRb, setSelectedRb] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: "", description: "", scopeType: "organization_default", currency: "USD", effectiveFrom: "", effectiveTo: "" });

  const createMut = useCreateRateBook();
  const updateMut = useUpdateRateBook();

  const { data: laborClasses } = useLaborClassifications();
  const { data: laborRates } = useLaborRates(selectedRb?.id);
  const createRateMut = useCreateLaborRate();
  const deleteRateMut = useDeleteLaborRate();
  const [showRateForm, setShowRateForm] = useState(false);
  const [rateForm, setRateForm] = useState({ laborClassificationId: "", regularUnitPrice: 0, overtimeUnitPrice: 0, regularUnitCost: 0 });

  const filtered = (rateBooks || []).filter((rb) =>
    !search || `${rb.name} ${rb.customerName}`.toLowerCase().includes(search.toLowerCase())
  );

  async function handleCreateRb(e) {
    e.preventDefault();
    const created = await createMut.mutateAsync({ ...form, organizationId: activeOrgId, status: "draft", version: 1 });
    toast({ title: "Rate book created" });
    setShowForm(false);
    setSelectedRb(created);
    setForm({ name: "", description: "", scopeType: "organization_default", currency: "USD", effectiveFrom: "", effectiveTo: "" });
  }

  async function handleCreateRate(e) {
    e.preventDefault();
    if (!rateForm.laborClassificationId) { toast({ title: "Select a classification", variant: "destructive" }); return; }
    const cls = (laborClasses || []).find((c) => c.id === rateForm.laborClassificationId);
    await createRateMut.mutateAsync({
      organizationId: activeOrgId, rateBookId: selectedRb.id, rateBookName: selectedRb.name,
      laborClassificationId: rateForm.laborClassificationId, laborClassificationName: cls?.name || "",
      regularUnitPrice: Number(rateForm.regularUnitPrice), overtimeUnitPrice: Number(rateForm.overtimeUnitPrice),
      regularUnitCost: Number(rateForm.regularUnitCost), currency: selectedRb.currency || "USD",
      effectiveFrom: selectedRb.effectiveFrom, effectiveTo: selectedRb.effectiveTo, isActive: true,
    });
    toast({ title: "Labor rate added" });
    setShowRateForm(false);
    setRateForm({ laborClassificationId: "", regularUnitPrice: 0, overtimeUnitPrice: 0, regularUnitCost: 0 });
  }

  const RB_COLUMNS = [
    { key: "name", label: "Name", render: (r) => <button onClick={() => setSelectedRb(r)} className="text-primary hover:underline font-medium text-left">{r.name}</button> },
    { key: "scopeType", label: "Scope", render: (r) => <span className="capitalize text-xs">{r.scopeType?.replace(/_/g, " ")}</span> },
    { key: "version", label: "Ver", render: (r) => `v${r.version}` },
    { key: "customerName", label: "Customer" },
    { key: "effectiveFrom", label: "From", render: (r) => formatDate(r.effectiveFrom) },
    { key: "effectiveTo", label: "To", render: (r) => formatDate(r.effectiveTo) },
    { key: "status", label: "Status", render: (r) => <RateBookStatusBadge status={r.status} /> },
  ];

  const RATE_COLUMNS = [
    { key: "laborClassificationName", label: "Classification" },
    { key: "regularUnitPrice", label: "Regular Rate", render: (r) => formatCurrency(r.regularUnitPrice), align: "right" },
    { key: "overtimeUnitPrice", label: "OT Rate", render: (r) => formatCurrency(r.overtimeUnitPrice), align: "right" },
    { key: "regularUnitCost", label: "Cost", render: (r) => formatCurrency(r.regularUnitCost), align: "right" },
    { key: "actions", label: "", render: (r) => <button onClick={() => deleteRateMut.mutate(r.id)} className="text-muted-foreground hover:text-destructive"><Trash2 className="w-3.5 h-3.5" /></button> },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Rate Books"
        description="Manage customer-facing pricing rules, labor rates, and material pricing."
        icon={DollarSign}
        actions={<Button onClick={() => setShowForm(true)}><Plus className="w-4 h-4" /> New Rate Book</Button>}
      />

      <SearchInput value={search} onChange={setSearch} placeholder="Search rate books..." />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-1">
          {isLoading ? <TableSkeleton /> : filtered.length === 0 ? (
            <EmptyState icon={DollarSign} title="No rate books" />
          ) : (
            <DataTable columns={RB_COLUMNS} data={filtered} rowKey="id" />
          )}
        </div>

        <div className="lg:col-span-2">
          {selectedRb ? (
            <div className="space-y-4">
              <SectionCard title={selectedRb.name} description={`v${selectedRb.version} · ${selectedRb.scopeType?.replace(/_/g, " ")}`}>
                <div className="flex items-center gap-3 mb-4">
                  <RateBookStatusBadge status={selectedRb.status} />
                  {selectedRb.customerName && <span className="text-sm text-muted-foreground">{selectedRb.customerName}</span>}
                </div>
                <Button size="sm" onClick={() => setShowRateForm(true)}><Plus className="w-4 h-4" /> Add Labor Rate</Button>
              </SectionCard>

              <SectionCard title="Labor Rates" noBodyPadding>
                {laborRates && laborRates.length > 0 ? (
                  <DataTable columns={RATE_COLUMNS} data={laborRates} rowKey="id" />
                ) : (
                  <EmptyState icon={DollarSign} title="No labor rates" description="Add labor classifications with sell rates and internal costs." />
                )}
              </SectionCard>
            </div>
          ) : (
            <EmptyState icon={DollarSign} title="Select a rate book" description="Choose a rate book from the left to view and manage its rates." />
          )}
        </div>
      </div>

      {/* Rate Book Form */}
      <Dialog open={showForm} onOpenChange={setShowForm}>
        <DialogContent>
          <DialogHeader><DialogTitle>New Rate Book</DialogTitle></DialogHeader>
          <form onSubmit={handleCreateRb} className="space-y-4">
            <div><Label>Name *</Label><Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required /></div>
            <div><Label>Description</Label><Textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={2} /></div>
            <div className="grid grid-cols-2 gap-4">
              <div><Label>Scope</Label><select className="h-9 w-full rounded-md border border-input bg-transparent px-3 text-sm" value={form.scopeType} onChange={(e) => setForm({ ...form, scopeType: e.target.value })}><option value="organization_default">Organization Default</option><option value="customer">Customer</option><option value="project">Project</option><option value="contract">Contract</option></select></div>
              <div><Label>Currency</Label><Input value={form.currency} onChange={(e) => setForm({ ...form, currency: e.target.value })} /></div>
              <div><Label>Effective From</Label><Input type="date" value={form.effectiveFrom} onChange={(e) => setForm({ ...form, effectiveFrom: e.target.value })} /></div>
              <div><Label>Effective To</Label><Input type="date" value={form.effectiveTo} onChange={(e) => setForm({ ...form, effectiveTo: e.target.value })} /></div>
            </div>
            <DialogFooter><Button type="submit" disabled={createMut.isPending}>Create</Button></DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Labor Rate Form */}
      <Dialog open={showRateForm} onOpenChange={setShowRateForm}>
        <DialogContent>
          <DialogHeader><DialogTitle>Add Labor Rate</DialogTitle></DialogHeader>
          <form onSubmit={handleCreateRate} className="space-y-4">
            <div><Label>Classification *</Label><select className="h-9 w-full rounded-md border border-input bg-transparent px-3 text-sm" value={rateForm.laborClassificationId} onChange={(e) => setRateForm({ ...rateForm, laborClassificationId: e.target.value })} required><option value="">Select...</option>{(laborClasses || []).map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></div>
            <div className="grid grid-cols-2 gap-4">
              <div><Label>Regular Rate</Label><Input type="number" step="any" value={rateForm.regularUnitPrice} onChange={(e) => setRateForm({ ...rateForm, regularUnitPrice: e.target.value })} /></div>
              <div><Label>Overtime Rate</Label><Input type="number" step="any" value={rateForm.overtimeUnitPrice} onChange={(e) => setRateForm({ ...rateForm, overtimeUnitPrice: e.target.value })} /></div>
              <div><Label>Internal Cost</Label><Input type="number" step="any" value={rateForm.regularUnitCost} onChange={(e) => setRateForm({ ...rateForm, regularUnitCost: e.target.value })} /></div>
            </div>
            <DialogFooter><Button type="submit" disabled={createRateMut.isPending}>Add Rate</Button></DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}