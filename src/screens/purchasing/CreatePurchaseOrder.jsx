import React, { useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import {
  ClipboardList, Plus, Trash2, ArrowLeft, Search, FolderKanban, Building2, Check,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import PageHeader from "@/components/shared/PageHeader";
import SectionCard from "@/components/shared/SectionCard";
import { useVendors, useWarehouses, useItems, useCreatePurchaseOrder, useCreatePoLine } from "@/lib/hooks/useResources";
import { useWorkOrders, useProjects, useCustomers, useCurrentMember } from "@/lib/hooks/useOps";
import { useOrg } from "@/lib/org/OrgContext";
import { formatCurrency } from "@/lib/format";
import { useToast } from "@/components/ui/use-toast";
import { cn } from "@/lib/utils";

const JOB_MODES = [
  { key: "work_order", label: "Work Order", icon: ClipboardList },
  { key: "project", label: "Project", icon: FolderKanban },
  { key: "general", label: "General expense", icon: Building2 },
];

export default function CreatePurchaseOrder() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const { activeOrgId } = useOrg();
  const [searchParams] = useSearchParams();

  const { data: vendors } = useVendors();
  const { data: warehouses } = useWarehouses();
  const { data: items } = useItems();
  const { data: workOrders } = useWorkOrders();
  const { data: projects } = useProjects();
  const { data: customers } = useCustomers();
  const { data: me } = useCurrentMember();

  const createPoMut = useCreatePurchaseOrder();
  const createLineMut = useCreatePoLine();

  const requestedType = searchParams.get("jobType");
  const [jobType, setJobType] = useState(() =>
    ["work_order", "project", "general"].includes(requestedType) ? requestedType : "work_order"
  );
  const [jobId, setJobId] = useState(searchParams.get("jobId") || "");
  const [jobSearch, setJobSearch] = useState("");

  const [form, setForm] = useState({
    vendorId: "", warehouseId: "", expectedDate: "",
    shippingMethod: "", paymentTerms: "", notes: "",
    approvalRequired: false,
  });
  const [lines, setLines] = useState([]);

  const set = (field, value) => setForm((p) => ({ ...p, [field]: value }));

  const customerNameFor = (customerId) =>
    (customers || []).find((c) => c.id === customerId)?.name || "";

  const jobOptions = useMemo(() => {
    if (jobType === "project") {
      return (projects || []).map((p) => ({
        id: p.id,
        number: p.projectNumber,
        name: p.name,
        customerName: customerNameFor(p.customerId),
        status: p.status,
      }));
    }
    if (jobType === "work_order") {
      return (workOrders || []).map((w) => ({
        id: w.id,
        number: w.workOrderNumber,
        name: w.title,
        customerName: w.customerName,
        status: w.status,
        projectId: w.projectId,
        projectName: w.projectName,
      }));
    }
    return [];
  }, [jobType, projects, workOrders, customers]);

  const jobMatches = useMemo(() => {
    const term = jobSearch.trim().toLowerCase();
    if (!term) return jobOptions.slice(0, 8);
    return jobOptions
      .filter((j) =>
        `${j.number || ""} ${j.name || ""} ${j.customerName || ""}`.toLowerCase().includes(term)
      )
      .slice(0, 15);
  }, [jobOptions, jobSearch]);

  const selectedJob = useMemo(
    () => jobOptions.find((j) => j.id === jobId) || null,
    [jobOptions, jobId]
  );

  const changeJobType = (type) => {
    setJobType(type);
    setJobId("");
    setJobSearch("");
  };

  const addLine = () => {
    setLines((p) => [...p, { itemId: "", quantity: 1, unitCost: 0, tempId: Date.now() }]);
  };

  const updateLine = (tempId, field, value) => {
    setLines((p) => p.map((l) => (l.tempId === tempId ? { ...l, [field]: value } : l)));
    if (field === "itemId") {
      const item = items?.find((i) => i.id === value);
      if (item) {
        setLines((p) =>
          p.map((l) =>
            l.tempId === tempId
              ? { ...l, unitCost: item.standardCost || 0, itemName: item.name, itemNumber: item.itemNumber, unitOfMeasure: item.unitOfMeasure }
              : l
          )
        );
      }
    }
  };

  const removeLine = (tempId) => setLines((p) => p.filter((l) => l.tempId !== tempId));

  const subtotal = lines.reduce((sum, l) => sum + (Number(l.quantity) || 0) * (Number(l.unitCost) || 0), 0);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (jobType !== "general" && !selectedJob) {
      toast({
        title: "Select a job",
        description: "Purchase orders must be tied to a job number, or marked as a general expense.",
        variant: "destructive",
      });
      return;
    }
    if (!form.vendorId) {
      toast({ title: "Select a vendor", variant: "destructive" });
      return;
    }
    if (lines.length === 0) {
      toast({ title: "Add at least one line", variant: "destructive" });
      return;
    }
    const vendor = vendors?.find((v) => v.id === form.vendorId);
    const warehouse = warehouses?.find((w) => w.id === form.warehouseId);
    const requesterName = me ? `${me.firstName || ""} ${me.lastName || ""}`.trim() : "";

    try {
      const po = await createPoMut.mutateAsync({
        organizationId: activeOrgId,
        jobType,
        jobNumber: selectedJob?.number || "GENERAL",
        workOrderId: jobType === "work_order" ? selectedJob?.id : undefined,
        workOrderNumber: jobType === "work_order" ? selectedJob?.number : undefined,
        projectId:
          jobType === "project" ? selectedJob?.id : selectedJob?.projectId || undefined,
        projectNumber: jobType === "project" ? selectedJob?.number : undefined,
        projectName: jobType === "project" ? selectedJob?.name : selectedJob?.projectName || undefined,
        customerName: selectedJob?.customerName || undefined,
        requestedByMembershipId: me?.id,
        requestedByName: requesterName || undefined,
        buyerMembershipId: me?.id,
        buyerName: requesterName || undefined,
        vendorId: form.vendorId, vendorName: vendor?.name,
        warehouseId: form.warehouseId || undefined, warehouseName: warehouse?.name,
        status: "draft",
        expectedDate: form.expectedDate || undefined,
        shippingMethod: form.shippingMethod || undefined,
        paymentTerms: form.paymentTerms || undefined,
        notes: form.notes || undefined,
        approvalRequired: form.approvalRequired,
        subtotal, grandTotal: subtotal,
      });

      let lineNumber = 1;
      for (const line of lines) {
        const item = items?.find((i) => i.id === line.itemId);
        if (!item) continue;
        await createLineMut.mutateAsync({
          organizationId: activeOrgId,
          poId: po.id, poNumber: po.poNumber,
          lineNumber,
          itemId: item.id, itemNumber: item.itemNumber, itemName: item.name,
          itemDescription: item.description,
          quantity: Number(line.quantity), unitOfMeasure: item.unitOfMeasure,
          unitCost: Number(line.unitCost),
          lineTotal: Number(line.quantity) * Number(line.unitCost),
          expectedDate: form.expectedDate || undefined,
        });
        lineNumber += 1;
      }

      toast({ title: "Purchase order created", description: `${po.poNumber} · ${selectedJob?.number || "General"}` });
      navigate(`/purchase-orders/${po.id}`);
    } catch (err) {
      toast({ title: "Error creating PO", description: err.message, variant: "destructive" });
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="New Purchase Order"
        description="Create a draft PO tied to a job number or a general company expense."
        icon={ClipboardList}
        breadcrumbs={[{ label: "Purchase Orders", to: "/purchase-orders" }, { label: "New" }]}
        actions={<Button variant="outline" onClick={() => navigate("/purchase-orders")}><ArrowLeft className="w-4 h-4" /> Cancel</Button>}
      />

      <form onSubmit={handleSubmit} className="space-y-6">
        <SectionCard title="Job / Cost Assignment" description="Every PO is costed to a job or to general overhead.">
          <div className="space-y-3">
            <div className="grid grid-cols-3 gap-2">
              {JOB_MODES.map(({ key, label, icon: Icon }) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => changeJobType(key)}
                  className={cn(
                    "flex items-center justify-center gap-2 h-10 rounded-lg border text-xs font-medium transition-colors",
                    jobType === key
                      ? "border-primary/40 bg-primary/10 text-primary"
                      : "border-border text-muted-foreground hover:bg-accent/50"
                  )}
                >
                  <Icon className="w-3.5 h-3.5" /> {label}
                </button>
              ))}
            </div>

            {jobType === "general" ? (
              <p className="text-xs text-muted-foreground">
                This purchase order will not be charged to a job. It posts to general company expense.
              </p>
            ) : selectedJob ? (
              <div className="flex items-center gap-2 rounded-lg border border-border bg-card p-3">
                <div className="min-w-0 flex-1">
                  <p className="font-mono text-sm font-medium text-primary">{selectedJob.number || "—"}</p>
                  <p className="text-xs truncate">{selectedJob.name || "Untitled job"}</p>
                  <p className="text-xs text-muted-foreground truncate">{selectedJob.customerName || "No customer"}</p>
                </div>
                <Button type="button" variant="ghost" size="sm" onClick={() => setJobId("")}>Change</Button>
              </div>
            ) : (
              <div className="space-y-2">
                <div className="relative">
                  <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
                  <Input
                    value={jobSearch}
                    onChange={(e) => setJobSearch(e.target.value)}
                    placeholder={jobType === "project" ? "Search project #, name, customer…" : "Search job #, title, customer…"}
                    className="h-9 pl-8 text-sm"
                  />
                </div>
                <div className="max-h-56 overflow-y-auto rounded-lg border border-border divide-y divide-border">
                  {jobMatches.length === 0 ? (
                    <p className="px-3 py-6 text-center text-xs text-muted-foreground">
                      No matching {jobType === "project" ? "projects" : "work orders"}.
                    </p>
                  ) : (
                    jobMatches.map((job) => (
                      <button
                        key={job.id}
                        type="button"
                        onClick={() => setJobId(job.id)}
                        className="w-full text-left px-3 py-2.5 hover:bg-accent/50 transition-colors flex items-center gap-2"
                      >
                        <div className="min-w-0 flex-1">
                          <p className="font-mono text-xs font-medium text-primary">{job.number || "—"}</p>
                          <p className="text-sm truncate">{job.name || "Untitled"}</p>
                          <p className="text-xs text-muted-foreground truncate">{job.customerName || "No customer"}</p>
                        </div>
                        {jobId === job.id && <Check className="w-4 h-4 text-primary" />}
                      </button>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>
        </SectionCard>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <SectionCard title="Vendor & Warehouse" className="md:col-span-2">
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label>Vendor *</Label>
                <Select value={form.vendorId} onValueChange={(v) => set("vendorId", v)}>
                  <SelectTrigger><SelectValue placeholder="Select vendor" /></SelectTrigger>
                  <SelectContent>
                    {vendors?.map((v) => <SelectItem key={v.id} value={v.id}>{v.name}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label>Warehouse</Label>
                <Select value={form.warehouseId} onValueChange={(v) => set("warehouseId", v)}>
                  <SelectTrigger><SelectValue placeholder="Select warehouse" /></SelectTrigger>
                  <SelectContent>
                    {warehouses?.map((w) => <SelectItem key={w.id} value={w.id}>{w.name}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </SectionCard>

          <SectionCard title="Details">
            <div className="space-y-3">
              <div className="space-y-1.5">
                <Label>Expected Date</Label>
                <Input type="date" value={form.expectedDate} onChange={(e) => set("expectedDate", e.target.value)} />
              </div>
              <div className="space-y-1.5">
                <Label>Shipping Method</Label>
                <Input value={form.shippingMethod} onChange={(e) => set("shippingMethod", e.target.value)} placeholder="Ground, Freight…" />
              </div>
            </div>
          </SectionCard>
        </div>

        <SectionCard
          title="Line Items"
          actions={<Button type="button" size="sm" variant="outline" onClick={addLine}><Plus className="w-3.5 h-3.5" /> Add Line</Button>}
          noBodyPadding
        >
          {lines.length === 0 ? (
            <div className="py-12 text-center text-sm text-muted-foreground">No lines yet. Click "Add Line" to add items.</div>
          ) : (
            <div className="divide-y divide-border">
              <div className="grid grid-cols-[1fr_80px_100px_40px] gap-2 px-4 py-2 text-xs font-medium text-muted-foreground">
                <span>Item</span>
                <span>Qty</span>
                <span>Unit Cost</span>
                <span />
              </div>
              {lines.map((line) => (
                <div key={line.tempId} className="grid grid-cols-[1fr_80px_100px_40px] gap-2 px-4 py-2 items-center">
                  <Select value={line.itemId} onValueChange={(v) => updateLine(line.tempId, "itemId", v)}>
                    <SelectTrigger className="h-8"><SelectValue placeholder="Select item" /></SelectTrigger>
                    <SelectContent>
                      {items?.map((i) => <SelectItem key={i.id} value={i.id}>{i.itemNumber} — {i.name}</SelectItem>)}
                    </SelectContent>
                  </Select>
                  <Input type="number" step="0.01" min="0" value={line.quantity} onChange={(e) => updateLine(line.tempId, "quantity", e.target.value)} className="h-8" />
                  <Input type="number" step="0.01" min="0" value={line.unitCost} onChange={(e) => updateLine(line.tempId, "unitCost", e.target.value)} className="h-8" />
                  <button type="button" onClick={() => removeLine(line.tempId)} className="text-muted-foreground hover:text-destructive p-1">
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
          <div className="flex justify-end px-4 py-3 border-t border-border">
            <div className="text-sm">
              <span className="text-muted-foreground mr-3">Subtotal</span>
              <span className="font-semibold">{formatCurrency(subtotal)}</span>
            </div>
          </div>
        </SectionCard>

        <SectionCard title="Additional Info">
          <div className="space-y-3">
            <div className="space-y-1.5">
              <Label>Payment Terms</Label>
              <Input value={form.paymentTerms} onChange={(e) => set("paymentTerms", e.target.value)} placeholder="Net 30, Net 60…" />
            </div>
            <div className="space-y-1.5">
              <Label>Notes</Label>
              <Textarea value={form.notes} onChange={(e) => set("notes", e.target.value)} rows={2} />
            </div>
          </div>
        </SectionCard>

        <div className="flex justify-end gap-2">
          <Button type="button" variant="outline" onClick={() => navigate("/purchase-orders")}>Cancel</Button>
          <Button type="submit" disabled={createPoMut.isPending || createLineMut.isPending}>Create Draft PO</Button>
        </div>
      </form>
    </div>
  );
}