import React, { useState, useEffect } from "react";
import { Settings, Save, DollarSign, FileText, Shield } from "lucide-react";
import PageHeader from "@/components/shared/PageHeader";
import SectionCard from "@/components/shared/SectionCard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import DataTable from "@/components/shared/DataTable";
import { useFinancialSettings, useSaveFinancialSettings, usePaymentTerms, useCreatePaymentTerm, useCostCodes, useCreateCostCode, useTaxCategories, useCreateTaxCategory, useLaborClassifications, useCreateLaborClassification } from "@/lib/hooks/useFinance";
import { useOrg } from "@/lib/org/OrgContext";
import { useToast } from "@/components/ui/use-toast";
import { formatCurrency } from "@/lib/format";

export default function FinancialSettings() {
  const { activeOrgId } = useOrg();
  const { toast } = useToast();
  const { data: settings } = useFinancialSettings();
  const saveMut = useSaveFinancialSettings();
  const [form, setForm] = useState({});

  useEffect(() => {
    if (settings) setForm(settings);
  }, [settings]);

  function update(field, value) { setForm((f) => ({ ...f, [field]: value })); }

  async function handleSave() {
    await saveMut.mutateAsync(form);
    toast({ title: "Financial settings saved" });
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Financial Settings"
        description="Configure billing defaults, numbering, approval rules, and tax settings."
        icon={Settings}
        actions={<Button onClick={handleSave} disabled={saveMut.isPending}><Save className="w-4 h-4" /> {saveMut.isPending ? "Saving..." : "Save Settings"}</Button>}
      />

      <Tabs defaultValue="general">
        <TabsList>
          <TabsTrigger value="general">General</TabsTrigger>
          <TabsTrigger value="numbering">Numbering</TabsTrigger>
          <TabsTrigger value="billing">Billing Defaults</TabsTrigger>
          <TabsTrigger value="approvals">Approval Rules</TabsTrigger>
          <TabsTrigger value="payment-terms">Payment Terms</TabsTrigger>
          <TabsTrigger value="cost-codes">Cost Codes</TabsTrigger>
          <TabsTrigger value="tax">Tax Categories</TabsTrigger>
          <TabsTrigger value="labor">Labor Classes</TabsTrigger>
        </TabsList>

        <TabsContent value="general">
          <SectionCard title="General Financial Configuration">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div><Label>Default Currency</Label><Input value={form.defaultCurrency || "USD"} onChange={(e) => update("defaultCurrency", e.target.value)} /></div>
              <div><Label>Fiscal Year Start Month</Label><Input type="number" min={1} max={12} value={form.fiscalYearStartMonth || 1} onChange={(e) => update("fiscalYearStartMonth", Number(e.target.value))} /></div>
              <div><Label>Default Billing Method</Label><select className="h-9 w-full rounded-md border border-input bg-transparent px-3 text-sm" value={form.defaultBillingMethod || "time_and_material"} onChange={(e) => update("defaultBillingMethod", e.target.value)}><option value="time_and_material">Time & Material</option><option value="fixed_price">Fixed Price</option><option value="milestone">Milestone</option><option value="progress">Progress</option><option value="cost_plus">Cost Plus</option><option value="not_to_exceed">Not to Exceed</option></select></div>
              <div><Label>Default Tax Behavior</Label><select className="h-9 w-full rounded-md border border-input bg-transparent px-3 text-sm" value={form.defaultTaxBehavior || "exclusive"} onChange={(e) => update("defaultTaxBehavior", e.target.value)}><option value="exclusive">Exclusive</option><option value="inclusive">Inclusive</option></select></div>
              <div><Label>Default Estimate Expiration (days)</Label><Input type="number" value={form.defaultEstimateExpirationDays || 30} onChange={(e) => update("defaultEstimateExpirationDays", Number(e.target.value))} /></div>
              <div><Label>Negative Margin Warning Threshold (%)</Label><Input type="number" value={form.negativeMarginWarningThreshold || 0} onChange={(e) => update("negativeMarginWarningThreshold", Number(e.target.value))} /></div>
            </div>
          </SectionCard>
        </TabsContent>

        <TabsContent value="numbering">
          <SectionCard title="Numbering Sequences" description="Prefixes and padding for financial document numbers.">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div><Label>Estimate Prefix</Label><Input value={form.estimateNumberPrefix || "EST"} onChange={(e) => update("estimateNumberPrefix", e.target.value)} /></div>
              <div><Label>Change Order Prefix</Label><Input value={form.changeOrderNumberPrefix || "CO"} onChange={(e) => update("changeOrderNumberPrefix", e.target.value)} /></div>
              <div><Label>Invoice Prefix</Label><Input value={form.invoiceNumberPrefix || "INV"} onChange={(e) => update("invoiceNumberPrefix", e.target.value)} /></div>
              <div><Label>Credit Memo Prefix</Label><Input value={form.creditMemoNumberPrefix || "CM"} onChange={(e) => update("creditMemoNumberPrefix", e.target.value)} /></div>
              <div><Label>Payment Prefix</Label><Input value={form.paymentNumberPrefix || "PMT"} onChange={(e) => update("paymentNumberPrefix", e.target.value)} /></div>
              <div><Label>Billing Batch Prefix</Label><Input value={form.billingBatchNumberPrefix || "BAT"} onChange={(e) => update("billingBatchNumberPrefix", e.target.value)} /></div>
              <div><Label>Estimate Padding</Label><Input type="number" value={form.estimateNumberPadding || 6} onChange={(e) => update("estimateNumberPadding", Number(e.target.value))} /></div>
              <div><Label>Invoice Padding</Label><Input type="number" value={form.invoiceNumberPadding || 6} onChange={(e) => update("invoiceNumberPadding", Number(e.target.value))} /></div>
              <div className="flex items-center gap-2 pt-6"><Switch checked={form.annualNumberReset ?? true} onCheckedChange={(v) => update("annualNumberReset", v)} /><Label>Annual Reset</Label></div>
            </div>
          </SectionCard>
        </TabsContent>

        <TabsContent value="billing">
          <SectionCard title="Billing Defaults">
            <div className="space-y-4">
              <ToggleRow label="Require Signed DLR" checked={form.requireSignedDlr} onChange={(v) => update("requireSignedDlr", v)} />
              <ToggleRow label="Require Customer PO" checked={form.requireCustomerPo} onChange={(v) => update("requireCustomerPo", v)} />
              <ToggleRow label="Combine DLRs by Work Order" checked={form.combineDlrsByWorkOrder} onChange={(v) => update("combineDlrsByWorkOrder", v)} />
              <ToggleRow label="Auto-Email Approved Invoice" checked={form.autoEmailApprovedInvoice} onChange={(v) => update("autoEmailApprovedInvoice", v)} />
              <ToggleRow label="Display Labor Detail on Invoices" checked={form.displayLaborDetailOnInvoices} onChange={(v) => update("displayLaborDetailOnInvoices", v)} />
              <ToggleRow label="Display Employee Names" checked={form.displayEmployeeNames} onChange={(v) => update("displayEmployeeNames", v)} />
              <ToggleRow label="Attach DLR PDF" checked={form.attachDlrPdf} onChange={(v) => update("attachDlrPdf", v)} />
              <ToggleRow label="Attach JSA PDF" checked={form.attachJsaPdf} onChange={(v) => update("attachJsaPdf", v)} />
              <div className="grid grid-cols-2 gap-4 pt-2">
                <div><Label>Labor Rounding (minutes)</Label><Input type="number" value={form.defaultLaborRoundingMinutes || 15} onChange={(e) => update("defaultLaborRoundingMinutes", Number(e.target.value))} /></div>
                <div><Label>Minimum Billable Minutes</Label><Input type="number" value={form.defaultMinimumBillableMinutes || 60} onChange={(e) => update("defaultMinimumBillableMinutes", Number(e.target.value))} /></div>
              </div>
            </div>
          </SectionCard>
        </TabsContent>

        <TabsContent value="approvals">
          <SectionCard title="Approval Thresholds" description="Configure when financial documents require additional approval.">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div><Label>Estimate Approval Threshold</Label><Input type="number" value={form.estimateApprovalThreshold || 25000} onChange={(e) => update("estimateApprovalThreshold", Number(e.target.value))} /><p className="text-xs text-muted-foreground mt-1">Estimates above this amount require executive approval.</p></div>
              <div><Label>Invoice Discount Approval Threshold (%)</Label><Input type="number" value={form.invoiceDiscountApprovalThreshold || 10} onChange={(e) => update("invoiceDiscountApprovalThreshold", Number(e.target.value))} /></div>
              <div><Label>Credit Memo Approval Threshold</Label><Input type="number" value={form.creditMemoApprovalThreshold || 2500} onChange={(e) => update("creditMemoApprovalThreshold", Number(e.target.value))} /></div>
            </div>
          </SectionCard>
        </TabsContent>

        <TabsContent value="payment-terms">
          <PaymentTermsTab />
        </TabsContent>

        <TabsContent value="cost-codes">
          <CostCodesTab />
        </TabsContent>

        <TabsContent value="tax">
          <TaxCategoriesTab />
        </TabsContent>

        <TabsContent value="labor">
          <LaborClassificationsTab />
        </TabsContent>
      </Tabs>
    </div>
  );
}

function ToggleRow({ label, checked, onChange }) {
  return (
    <div className="flex items-center justify-between">
      <Label>{label}</Label>
      <Switch checked={checked ?? false} onCheckedChange={onChange} />
    </div>
  );
}

function PaymentTermsTab() {
  const { activeOrgId } = useOrg();
  const { toast } = useToast();
  const { data: terms } = usePaymentTerms();
  const createMut = useCreatePaymentTerm();
  const [form, setForm] = useState({ name: "", code: "", dueDays: 30, discountDays: 0, discountPercent: 0 });

  async function handleCreate(e) {
    e.preventDefault();
    await createMut.mutateAsync({ ...form, organizationId: activeOrgId, isActive: true, dueDays: Number(form.dueDays), discountDays: Number(form.discountDays), discountPercent: Number(form.discountPercent) });
    toast({ title: "Payment term created" });
    setForm({ name: "", code: "", dueDays: 30, discountDays: 0, discountPercent: 0 });
  }

  const COLUMNS = [
    { key: "name", label: "Name" },
    { key: "code", label: "Code" },
    { key: "dueDays", label: "Due Days", align: "right" },
    { key: "discountPercent", label: "Discount %", align: "right" },
    { key: "isDefault", label: "Default", render: (r) => r.isDefault ? "✓" : "" },
  ];

  return (
    <SectionCard title="Payment Terms">
      <form onSubmit={handleCreate} className="grid grid-cols-1 md:grid-cols-5 gap-3 items-end mb-4">
        <div><Label>Name</Label><Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required /></div>
        <div><Label>Code</Label><Input value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value })} /></div>
        <div><Label>Due Days</Label><Input type="number" value={form.dueDays} onChange={(e) => setForm({ ...form, dueDays: e.target.value })} /></div>
        <div><Label>Discount %</Label><Input type="number" step="any" value={form.discountPercent} onChange={(e) => setForm({ ...form, discountPercent: e.target.value })} /></div>
        <Button type="submit" size="sm">Add</Button>
      </form>
      {terms && terms.length > 0 ? <DataTable columns={COLUMNS} data={terms} rowKey="id" /> : <p className="text-sm text-muted-foreground">No payment terms yet.</p>}
    </SectionCard>
  );
}

function CostCodesTab() {
  const { activeOrgId } = useOrg();
  const { toast } = useToast();
  const { data: codes } = useCostCodes();
  const createMut = useCreateCostCode();
  const [form, setForm] = useState({ code: "", name: "", category: "" });

  async function handleCreate(e) {
    e.preventDefault();
    await createMut.mutateAsync({ ...form, organizationId: activeOrgId, isActive: true, isBillable: true });
    toast({ title: "Cost code created" });
    setForm({ code: "", name: "", category: "" });
  }

  const COLUMNS = [
    { key: "code", label: "Code" },
    { key: "name", label: "Name" },
    { key: "category", label: "Category" },
    { key: "isBillable", label: "Billable", render: (r) => r.isBillable ? "✓" : "—" },
  ];

  return (
    <SectionCard title="Cost Codes">
      <form onSubmit={handleCreate} className="grid grid-cols-1 md:grid-cols-4 gap-3 items-end mb-4">
        <div><Label>Code</Label><Input value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value })} required /></div>
        <div><Label>Name</Label><Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required /></div>
        <div><Label>Category</Label><Input value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} /></div>
        <Button type="submit" size="sm">Add</Button>
      </form>
      {codes && codes.length > 0 ? <DataTable columns={COLUMNS} data={codes} rowKey="id" /> : <p className="text-sm text-muted-foreground">No cost codes yet.</p>}
    </SectionCard>
  );
}

function TaxCategoriesTab() {
  const { activeOrgId } = useOrg();
  const { toast } = useToast();
  const { data: categories } = useTaxCategories();
  const createMut = useCreateTaxCategory();
  const [form, setForm] = useState({ name: "", code: "", defaultRate: 0 });

  async function handleCreate(e) {
    e.preventDefault();
    await createMut.mutateAsync({ ...form, organizationId: activeOrgId, isActive: true, defaultRate: Number(form.defaultRate), calculationMethod: "exclusive" });
    toast({ title: "Tax category created" });
    setForm({ name: "", code: "", defaultRate: 0 });
  }

  const COLUMNS = [
    { key: "name", label: "Name" },
    { key: "code", label: "Code" },
    { key: "defaultRate", label: "Default Rate %", align: "right" },
  ];

  return (
    <SectionCard title="Tax Categories">
      <form onSubmit={handleCreate} className="grid grid-cols-1 md:grid-cols-4 gap-3 items-end mb-4">
        <div><Label>Name</Label><Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required /></div>
        <div><Label>Code</Label><Input value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value })} /></div>
        <div><Label>Default Rate %</Label><Input type="number" step="any" value={form.defaultRate} onChange={(e) => setForm({ ...form, defaultRate: e.target.value })} /></div>
        <Button type="submit" size="sm">Add</Button>
      </form>
      {categories && categories.length > 0 ? <DataTable columns={COLUMNS} data={categories} rowKey="id" /> : <p className="text-sm text-muted-foreground">No tax categories yet.</p>}
    </SectionCard>
  );
}

function LaborClassificationsTab() {
  const { activeOrgId } = useOrg();
  const { toast } = useToast();
  const { data: classes } = useLaborClassifications();
  const createMut = useCreateLaborClassification();
  const [form, setForm] = useState({ code: "", name: "" });

  async function handleCreate(e) {
    e.preventDefault();
    await createMut.mutateAsync({ ...form, organizationId: activeOrgId, isActive: true, sortOrder: 0 });
    toast({ title: "Labor classification created" });
    setForm({ code: "", name: "" });
  }

  const COLUMNS = [
    { key: "code", label: "Code" },
    { key: "name", label: "Name" },
    { key: "description", label: "Description" },
  ];

  return (
    <SectionCard title="Labor Classifications">
      <form onSubmit={handleCreate} className="grid grid-cols-1 md:grid-cols-3 gap-3 items-end mb-4">
        <div><Label>Code</Label><Input value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value })} required /></div>
        <div><Label>Name</Label><Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required /></div>
        <Button type="submit" size="sm">Add</Button>
      </form>
      {classes && classes.length > 0 ? <DataTable columns={COLUMNS} data={classes} rowKey="id" /> : <p className="text-sm text-muted-foreground">No labor classifications yet.</p>}
    </SectionCard>
  );
}