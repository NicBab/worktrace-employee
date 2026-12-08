import React, { useState } from "react";
import { useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import {
  FileText, ArrowLeft, Plus, Trash2, Save, Send, CheckCircle, GitBranch, FileCheck,
} from "lucide-react";
import PageHeader from "@/components/shared/PageHeader";
import SectionCard from "@/components/shared/SectionCard";
import EmptyState from "@/components/shared/EmptyState";
import { FullPageLoader, ErrorState } from "@/components/shared/States";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import DataTable from "@/components/shared/DataTable";
import {
  useEstimate, useEstimateSections, useEstimateLines, useEstimateApprovals,
  useEstimateResponses, useCreateEstimateLine, useDeleteEstimateLine,
  useUpdateEstimate, useApproveEstimateForSending, useSendEstimate,
  useAcceptEstimate, useConvertEstimate, useReviseEstimate,
} from "@/lib/hooks/useFinance";
import { useOrg } from "@/lib/org/OrgContext";
import { formatCurrency, formatDate } from "@/lib/format";
import { EstimateStatusBadge } from "@/components/finance/FinanceBadges";
import { ESTIMATE_LINE_TYPES } from "@/lib/ops/financeConfig";
import { useToast } from "@/components/ui/use-toast";

export default function EstimateDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { activeOrgId } = useOrg();
  const { toast } = useToast();
  const { data: estimate, isLoading, error } = useEstimate(id);
  const { data: lines } = useEstimateLines(id);
  const { data: sections } = useEstimateSections(id);
  const { data: approvals } = useEstimateApprovals(id);
  const { data: responses } = useEstimateResponses(id);

  const createLineMut = useCreateEstimateLine();
  const deleteLineMut = useDeleteEstimateLine();
  const updateEstimateMut = useUpdateEstimate();
  const approveMut = useApproveEstimateForSending();
  const sendMut = useSendEstimate();
  const acceptMut = useAcceptEstimate();
  const convertMut = useConvertEstimate();
  const reviseMut = useReviseEstimate();

  const [showLineForm, setShowLineForm] = useState(false);
  const [newLine, setNewLine] = useState({ lineType: "labor", description: "", quantity: 1, unit: "each", unitCost: 0, unitPrice: 0, markupPercent: 0 });
  const [taxRate, setTaxRate] = useState(0);

  const isImmutable = estimate?.isImmutable || estimate?.status === "accepted" || estimate?.status === "converted" || estimate?.status === "superseded";

  // Derive the effective tax rate from the stored estimate so edits stay in sync.
  useEffect(() => {
    if (!estimate) return;
    const taxable = Number(estimate.subtotal || 0) - Number(estimate.discountAmount || 0);
    setTaxRate(taxable > 0 ? Number(((Number(estimate.taxAmount || 0) / taxable) * 100).toFixed(2)) : 0);
  }, [estimate?.id, estimate?.subtotal, estimate?.taxAmount]);

  if (isLoading) return <FullPageLoader label="Loading estimate..." />;
  if (error) return <ErrorState message={error.message} onRetry={() => navigate("/financial/estimates")} />;
  if (!estimate) return <ErrorState message="Estimate not found" onRetry={() => navigate("/financial/estimates")} />;

  // Roll line pricing, cost, discount, tax, and margin into estimate totals.
  function totalsFromLines(lineRows, rate = taxRate) {
    const subtotal = lineRows.reduce((s, l) => s + Number(l.extendedPrice || 0), 0);
    const cost = lineRows.reduce((s, l) => s + Number(l.extendedCost || 0), 0);
    const discount = Number(estimate?.discountAmount || 0);
    const taxable = Math.max(subtotal - discount, 0);
    const taxAmount = Math.round(taxable * (Number(rate) || 0)) / 100;
    const total = Math.round((taxable + taxAmount) * 100) / 100;
    const expectedProfit = Math.round((total - cost) * 100) / 100;
    const expectedMarginPercent = total > 0 ? Math.round((expectedProfit / total) * 1000) / 10 : 0;
    return { subtotal, taxAmount, total, estimatedCost: cost, expectedProfit, expectedMarginPercent };
  }

  async function handleAddLine(e) {
    e.preventDefault();
    const quantity = Number(newLine.quantity) || 0;
    const unitCost = Number(newLine.unitCost) || 0;
    const unitPrice = Number(newLine.unitPrice) || 0;
    const line = {
      ...newLine,
      quantity,
      unitCost,
      unitPrice,
      markupPercent: Number(newLine.markupPercent) || 0,
      extendedCost: quantity * unitCost,
      extendedPrice: quantity * unitPrice,
    };
    await createLineMut.mutateAsync({ organizationId: activeOrgId, estimateId: id, ...line });
    await updateEstimateMut.mutateAsync({
      id,
      data: { organizationId: activeOrgId, ...totalsFromLines([...(lines || []), line]) },
    });
    setNewLine({ lineType: "labor", description: "", quantity: 1, unit: "each", unitCost: 0, unitPrice: 0, markupPercent: 0 });
    setShowLineForm(false);
    toast({ title: "Line added", description: "Estimate totals recalculated" });
  }

  async function handleDeleteLine(line) {
    await deleteLineMut.mutateAsync(line.id);
    await updateEstimateMut.mutateAsync({
      id,
      data: { organizationId: activeOrgId, ...totalsFromLines((lines || []).filter((l) => l.id !== line.id)) },
    });
    toast({ title: "Line removed", description: "Estimate totals recalculated" });
  }

  async function handleTaxRateCommit() {
    await updateEstimateMut.mutateAsync({
      id,
      data: { organizationId: activeOrgId, ...totalsFromLines(lines || []) },
    });
    toast({ title: "Tax and totals recalculated" });
  }

  async function handleApproveForSending() {
    await approveMut.mutateAsync({ id, data: { organizationId: activeOrgId, approvedByMembershipId: "current", approvedByName: "Current User", estimateNumber: estimate.estimateNumber } });
    toast({ title: "Estimate approved for sending" });
  }

  async function handleSend() {
    await sendMut.mutateAsync({ id, data: { organizationId: activeOrgId } });
    toast({ title: "Estimate sent to customer" });
  }

  async function handleAccept() {
    await acceptMut.mutateAsync({ id, data: { organizationId: activeOrgId, estimateNumber: estimate.estimateNumber, action: "accept", signerName: estimate.customerName } });
    toast({ title: "Estimate accepted" });
  }

  async function handleRevise() {
    await reviseMut.mutateAsync({ id, data: { organizationId: activeOrgId } });
    toast({ title: "New revision created" });
    navigate(`/financial/estimates/${id}`);
  }

  const LINE_COLUMNS = [
    { key: "lineType", label: "Type", render: (r) => ESTIMATE_LINE_TYPES[r.lineType] || r.lineType },
    { key: "description", label: "Description" },
    { key: "quantity", label: "Qty", align: "right" },
    { key: "unit", label: "Unit" },
    { key: "unitCost", label: "Cost", render: (r) => formatCurrency(r.unitCost), align: "right" },
    { key: "unitPrice", label: "Price", render: (r) => formatCurrency(r.unitPrice), align: "right" },
    {
      key: "margin",
      label: "Margin",
      align: "right",
      render: (r) => {
        const price = Number(r.unitPrice) || 0;
        const cost = Number(r.unitCost) || 0;
        return price > 0 ? `${(((price - cost) / price) * 100).toFixed(1)}%` : "—";
      },
    },
    { key: "extendedPrice", label: "Ext. Price", render: (r) => formatCurrency(r.extendedPrice), align: "right" },
    !isImmutable ? { key: "actions", label: "", render: (r) => <button onClick={() => handleDeleteLine(r)} className="text-muted-foreground hover:text-destructive"><Trash2 className="w-3.5 h-3.5" /></button> } : null,
  ].filter(Boolean);

  return (
    <div className="space-y-6">
      <PageHeader
        title={`${estimate.estimateNumber} — v${estimate.version}`}
        description={estimate.title}
        breadcrumbs={[
          { label: "Estimates", to: "/financial/estimates" },
          { label: estimate.estimateNumber },
        ]}
        actions={
          <div className="flex gap-2">
            {estimate.status === "draft" && <Button variant="outline" onClick={handleApproveForSending} disabled={approveMut.isPending}><FileCheck className="w-4 h-4" /> Approve for Sending</Button>}
            {estimate.status === "approved_for_sending" && <Button onClick={handleSend} disabled={sendMut.isPending}><Send className="w-4 h-4" /> Send to Customer</Button>}
            {estimate.status === "sent" && <Button onClick={handleAccept} disabled={acceptMut.isPending}><CheckCircle className="w-4 h-4" /> Mark Accepted</Button>}
            {estimate.status === "accepted" && <Button onClick={handleRevise} disabled={reviseMut.isPending}><GitBranch className="w-4 h-4" /> Revise</Button>}
          </div>
        }
      />

      <div className="flex flex-wrap items-center gap-3">
        <EstimateStatusBadge status={estimate.status} />
        <span className="text-sm text-muted-foreground">{estimate.customerName}</span>
        <span className="text-sm text-muted-foreground">·</span>
        <span className="text-sm text-muted-foreground">Total: {formatCurrency(estimate.total)}</span>
        {estimate.expirationDate && <><span className="text-sm text-muted-foreground">·</span><span className="text-sm text-muted-foreground">Expires {formatDate(estimate.expirationDate)}</span></>}
        {isImmutable && <span className="text-xs px-2 py-0.5 rounded bg-amber-500/10 text-amber-500 border border-amber-500/20">Immutable</span>}
      </div>

      <Tabs defaultValue="lines">
        <TabsList>
          <TabsTrigger value="lines">Lines</TabsTrigger>
          <TabsTrigger value="details">Details</TabsTrigger>
          <TabsTrigger value="approvals">Approvals</TabsTrigger>
          <TabsTrigger value="response">Customer Response</TabsTrigger>
        </TabsList>

        <TabsContent value="lines" className="space-y-4">
          {!isImmutable && showLineForm && (
            <SectionCard title="Add Line">
              <form onSubmit={handleAddLine} className="grid grid-cols-1 md:grid-cols-8 gap-3 items-end">
                <div><Label>Type</Label><select className="h-9 w-full rounded-md border border-input bg-transparent px-3 text-sm" value={newLine.lineType} onChange={(e) => setNewLine({ ...newLine, lineType: e.target.value })}>{Object.entries(ESTIMATE_LINE_TYPES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></div>
                <div className="md:col-span-2"><Label>Description</Label><Input value={newLine.description} onChange={(e) => setNewLine({ ...newLine, description: e.target.value })} required /></div>
                <div><Label>Qty</Label><Input type="number" step="any" value={newLine.quantity} onChange={(e) => setNewLine({ ...newLine, quantity: e.target.value })} /></div>
                <div><Label>Unit Cost</Label><Input type="number" step="any" value={newLine.unitCost} onChange={(e) => {
                  const cost = e.target.value;
                  const price = (Number(cost) || 0) * (1 + (Number(newLine.markupPercent) || 0) / 100);
                  setNewLine({ ...newLine, unitCost: cost, unitPrice: Math.round(price * 100) / 100 });
                }} /></div>
                <div><Label>Markup %</Label><Input type="number" step="any" value={newLine.markupPercent} onChange={(e) => {
                  const markup = e.target.value;
                  const price = (Number(newLine.unitCost) || 0) * (1 + (Number(markup) || 0) / 100);
                  setNewLine({ ...newLine, markupPercent: markup, unitPrice: Math.round(price * 100) / 100 });
                }} /></div>
                <div><Label>Unit Price</Label><Input type="number" step="any" value={newLine.unitPrice} onChange={(e) => setNewLine({ ...newLine, unitPrice: e.target.value })} /></div>
                <div className="flex gap-2"><Button type="submit" size="sm"><Plus className="w-4 h-4" /></Button><Button type="button" size="sm" variant="outline" onClick={() => setShowLineForm(false)}>Cancel</Button></div>
              </form>
            </SectionCard>
          )}
          {lines && lines.length > 0 ? (
            <DataTable columns={LINE_COLUMNS} data={lines} rowKey="id" />
          ) : (
            <EmptyState icon={FileText} title="No lines yet" description="Add labor, material, equipment, or other line items." />
          )}
          {!isImmutable && !showLineForm && <Button variant="outline" size="sm" onClick={() => setShowLineForm(true)}><Plus className="w-4 h-4" /> Add Line</Button>}

          <div className="flex justify-end">
            <div className="wt-surface p-4 w-64 space-y-1.5 text-sm">
              <div className="flex justify-between"><span className="text-muted-foreground">Subtotal</span><span>{formatCurrency(estimate.subtotal)}</span></div>
              <div className="flex justify-between"><span className="text-muted-foreground">Discount</span><span>-{formatCurrency(estimate.discountAmount)}</span></div>
              <div className="flex justify-between items-center">
                <span className="text-muted-foreground">Tax rate %</span>
                <Input
                  type="number"
                  step="0.01"
                  min="0"
                  value={taxRate}
                  disabled={isImmutable}
                  onChange={(e) => setTaxRate(e.target.value)}
                  onBlur={handleTaxRateCommit}
                  className="h-7 w-20 text-right text-xs"
                />
              </div>
              <div className="flex justify-between"><span className="text-muted-foreground">Tax</span><span>{formatCurrency(estimate.taxAmount)}</span></div>
              <div className="flex justify-between font-semibold border-t border-border pt-1.5"><span>Total</span><span>{formatCurrency(estimate.total)}</span></div>
              <div className="flex justify-between text-xs text-muted-foreground"><span>Est. Cost</span><span>{formatCurrency(estimate.estimatedCost)}</span></div>
              <div className="flex justify-between text-xs text-muted-foreground"><span>Est. Profit</span><span>{formatCurrency(estimate.expectedProfit)} ({estimate.expectedMarginPercent?.toFixed(1)}%)</span></div>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="details">
          <SectionCard title="Estimate Details">
            <dl className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
              <div><dt className="text-muted-foreground">Customer</dt><dd>{estimate.customerName}</dd></div>
              <div><dt className="text-muted-foreground">Site</dt><dd>{estimate.siteName || "—"}</dd></div>
              <div><dt className="text-muted-foreground">Project</dt><dd>{estimate.projectName || "—"}</dd></div>
              <div><dt className="text-muted-foreground">Billing Method</dt><dd className="capitalize">{estimate.billingMethod?.replace(/_/g, " ")}</dd></div>
              <div><dt className="text-muted-foreground">Issue Date</dt><dd>{formatDate(estimate.issueDate)}</dd></div>
              <div><dt className="text-muted-foreground">Expiration</dt><dd>{formatDate(estimate.expirationDate)}</dd></div>
              <div><dt className="text-muted-foreground">Prepared By</dt><dd>{estimate.preparedByName || "—"}</dd></div>
              <div><dt className="text-muted-foreground">Salesperson</dt><dd>{estimate.salespersonName || "—"}</dd></div>
            </dl>
            {estimate.scope && <div className="mt-4"><dt className="text-muted-foreground text-sm">Scope</dt><dd className="mt-1 text-sm whitespace-pre-wrap">{estimate.scope}</dd></div>}
            {estimate.assumptions && <div className="mt-4"><dt className="text-muted-foreground text-sm">Assumptions</dt><dd className="mt-1 text-sm whitespace-pre-wrap">{estimate.assumptions}</dd></div>}
            {estimate.exclusions && <div className="mt-4"><dt className="text-muted-foreground text-sm">Exclusions</dt><dd className="mt-1 text-sm whitespace-pre-wrap">{estimate.exclusions}</dd></div>}
          </SectionCard>
        </TabsContent>

        <TabsContent value="approvals">
          <SectionCard title="Approval History">
            {approvals && approvals.length > 0 ? (
              <div className="space-y-3">
                {approvals.map((a) => (
                  <div key={a.id} className="flex items-start gap-3 p-3 rounded-lg bg-muted/30">
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium">{a.reviewerName || "Unknown"} — <span className="capitalize">{a.action}</span></p>
                      {a.comments && <p className="text-xs text-muted-foreground mt-1">{a.comments}</p>}
                      <p className="text-xs text-muted-foreground mt-1">{formatDate(a.created_date)}</p>
                    </div>
                  </div>
                ))}
              </div>
            ) : <EmptyState title="No approvals yet" />}
          </SectionCard>
        </TabsContent>

        <TabsContent value="response">
          <SectionCard title="Customer Responses">
            {responses && responses.length > 0 ? (
              <div className="space-y-3">
                {responses.map((r) => (
                  <div key={r.id} className="flex items-start gap-3 p-3 rounded-lg bg-muted/30">
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium capitalize">{r.action} — {r.externalSignerName || "Unknown"}</p>
                      {r.externalSignerCompany && <p className="text-xs text-muted-foreground">{r.externalSignerCompany}</p>}
                      {r.comments && <p className="text-xs text-muted-foreground mt-1">{r.comments}</p>}
                      <p className="text-xs text-muted-foreground mt-1">{formatDate(r.respondedAt)}</p>
                    </div>
                  </div>
                ))}
              </div>
            ) : <EmptyState title="No customer responses yet" />}
          </SectionCard>
        </TabsContent>
      </Tabs>
    </div>
  );
}