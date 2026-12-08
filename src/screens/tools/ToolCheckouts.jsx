import React, { useState, useMemo } from "react";
import { Hammer, Search, ArrowLeftRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import PageHeader from "@/components/shared/PageHeader";
import SectionCard from "@/components/shared/SectionCard";
import EmptyState from "@/components/shared/EmptyState";
import SearchInput from "@/components/shared/SearchInput";
import { TableSkeleton } from "@/components/shared/States";
import DataTable from "@/components/shared/DataTable";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { ToolCheckoutStatusBadge } from "@/components/resources/ResourceStatusBadges";
import { useToolCheckouts, useReturnTool, useAssets, useCreateToolCheckout } from "@/lib/hooks/useResources";
import { useOrg } from "@/lib/org/OrgContext";
import { formatDate } from "@/lib/format";
import { TOOL_CHECKOUT_STATUSES } from "@/lib/ops/resourceConfig";
import { useToast } from "@/components/ui/use-toast";

export default function ToolCheckouts() {
  const { data: checkouts, isLoading } = useToolCheckouts();
  const { data: assets } = useAssets();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [showCheckout, setShowCheckout] = useState(false);
  const [returnTarget, setReturnTarget] = useState(null);
  const [returnForm, setReturnForm] = useState({ condition: "good", notes: "" });

  const { toast } = useToast();
  const returnMut = useReturnTool();

  const filtered = useMemo(() => {
    if (!checkouts) return [];
    const q = search.toLowerCase();
    return checkouts.filter((c) => {
      if (statusFilter !== "all" && c.status !== statusFilter) return false;
      return !q || c.assetName?.toLowerCase().includes(q) || c.assetNumber?.toLowerCase().includes(q) ||
        c.checkedOutByName?.toLowerCase().includes(q);
    });
  }, [checkouts, search, statusFilter]);

  const handleReturn = async (e) => {
    e.preventDefault();
    try {
      await returnMut.mutateAsync({ id: returnTarget.id, condition: returnForm.condition, notes: returnForm.notes });
      toast({ title: "Tool returned" });
      setReturnTarget(null);
      setReturnForm({ condition: "good", notes: "" });
    } catch (err) {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    }
  };

  const columns = [
    { key: "assetName", header: "Tool", render: (r) => (
      <div>
        <p className="font-medium">{r.assetName || "—"}</p>
        {r.assetNumber && <p className="text-xs text-muted-foreground font-mono">{r.assetNumber}</p>}
      </div>
    ) },
    { key: "checkedOutByName", header: "Checked Out By", render: (r) => <span className="font-medium">{r.checkedOutByName || "—"}</span> },
    { key: "checkedOutAt", header: "Out Since", render: (r) => formatDate(r.checkedOutAt) },
    { key: "expectedReturnAt", header: "Expected Return", render: (r) => r.expectedReturnAt ? formatDate(r.expectedReturnAt) : "—" },
    { key: "actualReturnAt", header: "Returned", render: (r) => r.actualReturnAt ? formatDate(r.actualReturnAt) : <span className="text-primary text-xs">Active</span> },
    { key: "status", header: "Status", render: (r) => <ToolCheckoutStatusBadge status={r.status} /> },
    { key: "_action", header: "", render: (r) => (
      r.status === "checked_out" ? (
        <Button size="sm" variant="outline" onClick={(e) => { e.stopPropagation(); setReturnTarget(r); }}>Return Tool</Button>
      ) : null
    ) },
  ];

  const activeCount = (checkouts || []).filter(c => c.status === "checked_out").length;
  const overdueReturn = (checkouts || []).filter(c => c.status === "checked_out" && c.expectedReturnAt && new Date(c.expectedReturnAt) < new Date()).length;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Tool Checkout"
        description="Track tool checkouts, returns, and condition. Overdue returns are highlighted."
        icon={Hammer}
        actions={<Button onClick={() => setShowCheckout(true)}><Hammer className="w-4 h-4" /> Check Out Tool</Button>}
      />

      {activeCount > 0 && (
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 rounded-lg border border-primary/30 bg-primary/10 px-4 py-2.5">
            <Hammer className="w-4 h-4 text-primary" />
            <span className="text-sm font-medium text-primary">{activeCount} Checked Out</span>
          </div>
          {overdueReturn > 0 && (
            <div className="flex items-center gap-2 rounded-lg border border-destructive/30 bg-destructive/10 px-4 py-2.5">
              <ArrowLeftRight className="w-4 h-4 text-destructive" />
              <span className="text-sm font-medium text-destructive">{overdueReturn} Overdue Return</span>
            </div>
          )}
        </div>
      )}

      <SectionCard
        title="All Checkouts"
        actions={
          <div className="flex items-center gap-2">
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-36 h-9"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Statuses</SelectItem>
                {Object.entries(TOOL_CHECKOUT_STATUSES).map(([k, v]) => <SelectItem key={k} value={k}>{v.label}</SelectItem>)}
              </SelectContent>
            </Select>
            <SearchInput value={search} onChange={setSearch} placeholder="Search…" className="w-48" />
          </div>
        }
        noBodyPadding
      >
        {isLoading ? (
          <TableSkeleton />
        ) : filtered.length === 0 ? (
          <EmptyState
            icon={Hammer}
            title="No checkouts found"
            description={search || statusFilter !== "all" ? "Try different filters." : "Check out a tool to get started."}
            action={!search && statusFilter === "all" && <Button onClick={() => setShowCheckout(true)}><Hammer className="w-4 h-4" /> Check Out Tool</Button>}
          />
        ) : (
          <DataTable columns={columns} data={filtered} />
        )}
      </SectionCard>

      {/* Return Dialog */}
      <Dialog open={!!returnTarget} onOpenChange={(v) => !v && setReturnTarget(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader><DialogTitle>Return Tool</DialogTitle></DialogHeader>
          <form onSubmit={handleReturn} className="space-y-4">
            {returnTarget && (
              <div className="rounded-lg bg-muted/30 p-3 text-sm">
                <span className="text-muted-foreground">{returnTarget.assetNumber}</span>
                <p className="font-medium">{returnTarget.assetName}</p>
                <p className="text-xs text-muted-foreground mt-1">Checked out by {returnTarget.checkedOutByName}</p>
              </div>
            )}
            <div className="space-y-1.5">
              <Label>Return Condition</Label>
              <Select value={returnForm.condition} onValueChange={(v) => setReturnForm((p) => ({ ...p, condition: v }))}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="good">Good</SelectItem>
                  <SelectItem value="fair">Fair</SelectItem>
                  <SelectItem value="damaged">Damaged</SelectItem>
                  <SelectItem value="lost">Lost</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Notes</Label>
              <Textarea value={returnForm.notes} onChange={(e) => setReturnForm((p) => ({ ...p, notes: e.target.value }))} rows={2} />
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setReturnTarget(null)}>Cancel</Button>
              <Button type="submit" disabled={returnMut.isPending}>Confirm Return</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Checkout Dialog */}
      <CheckoutDialog open={showCheckout} onOpenChange={setShowCheckout} assets={assets || []} />
    </div>
  );
}

function CheckoutDialog({ open, onOpenChange, assets }) {
  const { activeOrgId } = useOrg();
  const { toast } = useToast();
  const createMut = useCreateToolCheckout();
  const [form, setForm] = useState({ assetId: "", checkedOutByName: "", expectedReturnAt: "", notes: "" });

  React.useEffect(() => {
    if (open) setForm({ assetId: "", checkedOutByName: "", expectedReturnAt: "", notes: "" });
  }, [open]);

  const availableAssets = (assets || []).filter(a => a.category === "tool" && (a.status === "available"));

  const handleSubmit = async (e) => {
    e.preventDefault();
    const asset = assets.find(a => a.id === form.assetId);
    if (!asset) return;
    try {
      await createMut.mutateAsync({
        organizationId: activeOrgId,
        assetId: asset.id, assetNumber: asset.assetNumber, assetName: asset.name,
        checkedOutByMembershipId: "manual",
        checkedOutByName: form.checkedOutByName,
        expectedReturnAt: form.expectedReturnAt || undefined,
        notes: form.notes,
      });
      toast({ title: "Tool checked out" });
      onOpenChange(false);
    } catch (err) {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader><DialogTitle>Check Out Tool</DialogTitle></DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <Label>Tool *</Label>
            <Select value={form.assetId} onValueChange={(v) => setForm((p) => ({ ...p, assetId: v }))}>
              <SelectTrigger><SelectValue placeholder="Select a tool…" /></SelectTrigger>
              <SelectContent>
                {availableAssets.map((a) => <SelectItem key={a.id} value={a.id}>{a.assetNumber} — {a.name}</SelectItem>)}
              </SelectContent>
            </Select>
            {availableAssets.length === 0 && <p className="text-xs text-muted-foreground">No available tools. Create tools in Assets first.</p>}
          </div>
          <div className="space-y-1.5">
            <Label>Checked Out By *</Label>
            <Input value={form.checkedOutByName} onChange={(e) => setForm((p) => ({ ...p, checkedOutByName: e.target.value }))} required placeholder="Name" />
          </div>
          <div className="space-y-1.5">
            <Label>Expected Return</Label>
            <Input type="datetime-local" value={form.expectedReturnAt} onChange={(e) => setForm((p) => ({ ...p, expectedReturnAt: e.target.value }))} />
          </div>
          <div className="space-y-1.5">
            <Label>Notes</Label>
            <Textarea value={form.notes} onChange={(e) => setForm((p) => ({ ...p, notes: e.target.value }))} rows={2} />
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
            <Button type="submit" disabled={createMut.isPending || !form.assetId}>Check Out</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}