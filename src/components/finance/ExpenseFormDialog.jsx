import React, { useEffect, useMemo, useRef, useState } from "react";
import { Camera, Upload, X, Loader2, Search, Paperclip } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { base44 } from "@/api/base44Client";
import { useOrg } from "@/lib/org/OrgContext";
import { useWorkOrders, useCurrentMember } from "@/lib/hooks/useOps";
import { useCreateExpense } from "@/lib/hooks/useFinance";
import { FIELD_EXPENSE_CATEGORIES } from "@/lib/ops/financeConfig";
import { WOStatusBadge } from "@/components/ops/StatusBadges";
import { toast } from "@/components/ui/use-toast";
import { formatCurrency } from "@/lib/format";
import { cn } from "@/lib/utils";

const TERMINAL_JOB_STATUSES = ["completed", "cancelled"];

function today() {
  return new Date().toISOString().split("T")[0];
}

export default function ExpenseFormDialog({ open, onOpenChange, defaultWorkOrderId, onCreated, member }) {
  const { activeOrgId } = useOrg();
  const { data: workOrders } = useWorkOrders();
  const { data: me } = useCurrentMember();
  const actingMember = member || me;
  const createMut = useCreateExpense();

  const [jobId, setJobId] = useState(defaultWorkOrderId || null);
  const [jobSearch, setJobSearch] = useState("");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState("fuel");
  const [expenseDate, setExpenseDate] = useState(today);
  const [description, setDescription] = useState("");
  const [receiptUri, setReceiptUri] = useState(null);
  const [receiptName, setReceiptName] = useState("");
  const [receiptPreview, setReceiptPreview] = useState(null);
  const [uploading, setUploading] = useState(false);

  const cameraRef = useRef(null);
  const fileRef = useRef(null);

  // Active jobs only — closed jobs are not selectable for new expenses.
  const activeJobs = useMemo(() => {
    const all = workOrders || [];
    const list = all.filter((w) => !TERMINAL_JOB_STATUSES.includes(w.status));
    if (defaultWorkOrderId && !list.some((w) => w.id === defaultWorkOrderId)) {
      const pinned = all.find((w) => w.id === defaultWorkOrderId);
      if (pinned) list.unshift(pinned);
    }
    return list;
  }, [workOrders, defaultWorkOrderId]);

  const selectedJob = useMemo(
    () => (workOrders || []).find((w) => w.id === jobId) || null,
    [workOrders, jobId]
  );

  const jobMatches = useMemo(() => {
    const term = jobSearch.trim().toLowerCase();
    if (!term) return activeJobs.slice(0, 12);
    return activeJobs
      .filter((w) =>
        `${w.workOrderNumber || ""} ${w.title || ""} ${w.customerName || ""} ${w.siteName || ""}`
          .toLowerCase()
          .includes(term)
      )
      .slice(0, 20);
  }, [activeJobs, jobSearch]);

  useEffect(() => {
    if (!open) return;
    setJobId(defaultWorkOrderId || null);
    setJobSearch("");
    setAmount("");
    setCategory("fuel");
    setExpenseDate(today());
    setDescription("");
    setReceiptUri(null);
    setReceiptName("");
    setReceiptPreview(null);
  }, [open, defaultWorkOrderId]);

  const clearReceipt = () => {
    if (receiptPreview) URL.revokeObjectURL(receiptPreview);
    setReceiptUri(null);
    setReceiptName("");
    setReceiptPreview(null);
  };

  async function handleFilePick(e) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setUploading(true);
    try {
      const { file_uri } = await base44.integrations.Core.UploadPrivateFile({ file });
      if (receiptPreview) URL.revokeObjectURL(receiptPreview);
      setReceiptUri(file_uri);
      setReceiptName(file.name);
      setReceiptPreview(file.type.startsWith("image/") ? URL.createObjectURL(file) : null);
    } catch (err) {
      toast({
        title: "Receipt upload failed",
        description: err?.message || "Please try again",
        variant: "destructive",
      });
    } finally {
      setUploading(false);
    }
  }

  const memberName = actingMember ? `${actingMember.firstName || ""} ${actingMember.lastName || ""}`.trim() : "";

  async function handleSubmit(e) {
    e.preventDefault();
    if (!selectedJob) {
      toast({ title: "Select a job", description: "Expenses must be tied to a job number.", variant: "destructive" });
      return;
    }
    const value = Number(amount);
    if (!Number.isFinite(value) || value <= 0) {
      toast({ title: "Enter a total amount", variant: "destructive" });
      return;
    }
    if (!receiptUri) {
      toast({ title: "Attach a receipt", description: "A photo or file is required.", variant: "destructive" });
      return;
    }

    try {
      await createMut.mutateAsync({
        organizationId: activeOrgId,
        workOrderId: selectedJob.id,
        workOrderNumber: selectedJob.workOrderNumber || null,
        projectId: selectedJob.projectId || null,
        projectName: selectedJob.projectName || null,
        customerId: selectedJob.customerId || null,
        customerName: selectedJob.customerName || null,
        membershipId: actingMember?.id || null,
        memberName: memberName || "Field User",
        category,
        amount: value,
        expenseDate,
        description: description.trim(),
        receiptFileUrl: receiptUri,
        receiptFileName: receiptName || null,
        currency: "USD",
        approvalStatus: "submitted",
        billableStatus: "billable",
        paymentMethod: "company_card",
      });
      toast({
        title: "Expense submitted",
        description: `${formatCurrency(value)} · ${selectedJob.workOrderNumber || "Job"}`,
      });
      onCreated?.();
      onOpenChange(false);
    } catch (err) {
      toast({
        title: "Could not submit expense",
        description: err?.message || "Please try again",
        variant: "destructive",
      });
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg max-h-[92vh] overflow-y-auto p-5 sm:p-6">
        <DialogHeader>
          <DialogTitle>New Expense</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Job number */}
          <div className="space-y-1.5">
            <Label>
              Job # <span className="text-destructive">*</span>
            </Label>
            {selectedJob ? (
              <div className="flex items-center gap-2 rounded-lg border border-border bg-card p-3">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-sm font-medium text-primary">{selectedJob.workOrderNumber}</span>
                    <WOStatusBadge status={selectedJob.status} />
                  </div>
                  <p className="text-xs text-muted-foreground truncate">
                    {selectedJob.title} · {selectedJob.customerName || "—"}
                  </p>
                </div>
                <Button type="button" variant="ghost" size="sm" onClick={() => setJobId(null)}>
                  Change
                </Button>
              </div>
            ) : (
              <div className="space-y-2">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
                  <Input
                    value={jobSearch}
                    onChange={(e) => setJobSearch(e.target.value)}
                    placeholder="Search job #, customer, or title"
                    className="h-11 pl-9"
                    autoComplete="off"
                  />
                </div>
                <div className="max-h-56 overflow-y-auto rounded-lg border border-border divide-y divide-border">
                  {jobMatches.length === 0 ? (
                    <p className="px-3 py-6 text-center text-xs text-muted-foreground">No active jobs match.</p>
                  ) : (
                    jobMatches.map((w) => (
                      <button
                        key={w.id}
                        type="button"
                        onClick={() => setJobId(w.id)}
                        className="w-full px-3 py-2.5 text-left hover:bg-accent/50 transition-colors"
                      >
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-sm font-medium text-primary">{w.workOrderNumber}</span>
                          <WOStatusBadge status={w.status} />
                        </div>
                        <p className="text-xs text-muted-foreground truncate">
                          {w.title} · {w.customerName || "—"}
                        </p>
                      </button>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Amount & date */}
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="expense-amount">
                Total Amount <span className="text-destructive">*</span>
              </Label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground">$</span>
                <Input
                  id="expense-amount"
                  type="number"
                  inputMode="decimal"
                  step="0.01"
                  min="0"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="0.00"
                  className="h-11 pl-7 text-base"
                />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="expense-date">Expense Date</Label>
              <Input
                id="expense-date"
                type="date"
                value={expenseDate}
                onChange={(e) => setExpenseDate(e.target.value)}
                className="h-11"
              />
            </div>
          </div>

          {/* Category */}
          <div className="space-y-1.5">
            <Label>Category</Label>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {FIELD_EXPENSE_CATEGORIES.map((c) => (
                <button
                  key={c.value}
                  type="button"
                  onClick={() => setCategory(c.value)}
                  className={cn(
                    "rounded-lg border px-3 py-2.5 text-sm transition-colors",
                    category === c.value
                      ? "border-primary bg-primary/10 text-primary font-medium"
                      : "border-border bg-card text-muted-foreground hover:bg-accent/50"
                  )}
                >
                  {c.label}
                </button>
              ))}
            </div>
          </div>

          {/* Receipt */}
          <div className="space-y-1.5">
            <Label>
              Receipt <span className="text-destructive">*</span>
            </Label>
            <input
              ref={cameraRef}
              type="file"
              accept="image/*"
              capture="environment"
              className="hidden"
              onChange={handleFilePick}
            />
            <input
              ref={fileRef}
              type="file"
              accept="image/*,application/pdf"
              className="hidden"
              onChange={handleFilePick}
            />

            {receiptUri ? (
              <div className="flex items-center gap-3 rounded-lg border border-border bg-card p-3">
                {receiptPreview ? (
                  <img
                    src={receiptPreview}
                    alt="Receipt preview"
                    className="h-12 w-12 rounded object-cover border border-border"
                  />
                ) : (
                  <div className="grid h-12 w-12 place-items-center rounded bg-muted">
                    <Paperclip className="w-4 h-4 text-muted-foreground" />
                  </div>
                )}
                <div className="min-w-0 flex-1">
                  <p className="text-sm truncate">{receiptName || "Receipt attached"}</p>
                  <p className="text-xs text-muted-foreground">Attached</p>
                </div>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={clearReceipt}
                  aria-label="Remove receipt"
                >
                  <X className="w-4 h-4" />
                </Button>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                <Button
                  type="button"
                  variant="outline"
                  className="h-12"
                  onClick={() => cameraRef.current?.click()}
                  disabled={uploading}
                >
                  {uploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Camera className="w-4 h-4" />}
                  Take Photo
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  className="h-12"
                  onClick={() => fileRef.current?.click()}
                  disabled={uploading}
                >
                  {uploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
                  Upload File
                </Button>
              </div>
            )}
          </div>

          {/* Description */}
          <div className="space-y-1.5">
            <Label htmlFor="expense-description">
              Description <span className="font-normal text-muted-foreground">(optional)</span>
            </Label>
            <Textarea
              id="expense-description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={2}
              placeholder="What was this for?"
              className="resize-none"
            />
          </div>

          <div className="flex flex-col-reverse gap-2 pt-1 sm:flex-row sm:justify-end">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={createMut.isPending || uploading} className="h-11 sm:h-9">
              {createMut.isPending && <Loader2 className="w-4 h-4 animate-spin" />}
              Submit Expense
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}