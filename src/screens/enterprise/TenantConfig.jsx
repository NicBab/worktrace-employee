import React, { useState, useEffect } from "react";
import { Settings, Save, DollarSign, Clock, Calendar, Shield, Bell } from "lucide-react";
import PageHeader from "@/components/shared/PageHeader";
import SectionCard from "@/components/shared/SectionCard";
import EnterpriseNav from "@/components/enterprise/EnterpriseNav";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Skeleton } from "@/components/shared/States";
import { useTenantConfig, useSaveTenantConfig } from "@/lib/hooks/useEnterprise";
import { useOrg } from "@/lib/org/OrgContext";
import { SUPPORTED_REGIONS } from "@/lib/enterprise/enterpriseConfig";
import { toast } from "@/components/ui/use-toast";

export default function TenantConfig() {
  const { activeMembership } = useOrg();
  const orgId = activeMembership?.organizationId || "org-1";
  const { data: config, isLoading } = useTenantConfig();
  const saveMutation = useSaveTenantConfig();
  const [form, setForm] = useState(null);

  useEffect(() => {
    if (config) {
      setForm({
        id: config.id,
        defaultCurrencyCode: config.defaultCurrencyCode || "USD",
        defaultLocale: config.defaultLocale || "en-US",
        defaultTimezone: config.defaultTimezone || "America/Chicago",
        fiscalYearStartMonth: config.fiscalYearStartMonth || 1,
        workWeekStartDay: config.workWeekStartDay || 1,
        workWeekEndDay: config.workWeekEndDay || 5,
        workWeekHours: config.workWeekHours || 40,
        region: config.region || "us",
        requireApprovalForEstimates: config.requireApprovalForEstimates ?? true,
        requireApprovalForInvoices: config.requireApprovalForInvoices ?? true,
        autoArchiveWorkOrdersDays: config.autoArchiveWorkOrdersDays || 90,
        lowStockThresholdDefault: config.lowStockThresholdDefault || 5,
        reorderPointDefault: config.reorderPointDefault || 10,
        mandatoryJsaForEmergencyWork: config.mandatoryJsaForEmergencyWork ?? true,
        requireDlrDaily: config.requireDlrDaily ?? true,
        emailNotificationsEnabled: config.emailNotificationsEnabled ?? true,
        smsNotificationsEnabled: config.smsNotificationsEnabled ?? false,
        pushNotificationsEnabled: config.pushNotificationsEnabled ?? true,
        dataRetentionDays: config.dataRetentionDays || 2555,
      });
    }
  }, [config]);

  const handleSave = async () => {
    await saveMutation.mutateAsync({
      id: form.id,
      data: { ...form, organizationId: orgId },
    });
    toast({ title: "Tenant configuration saved" });
  };

  const update = (key, value) => setForm({ ...form, [key]: value });

  if (isLoading || !form) {
    return (
      <div className="flex h-full">
        <EnterpriseNav />
        <div className="flex-1 p-6"><Skeleton className="h-96" /></div>
      </div>
    );
  }

  return (
    <div className="flex h-full">
      <EnterpriseNav />
      <div className="flex-1 overflow-y-auto p-6 space-y-6">
        <PageHeader
          icon={Settings}
          title="Tenant Configuration"
          description="Organization-wide policies, regional settings, and operational defaults"
          actions={
            <Button size="sm" onClick={handleSave} disabled={saveMutation.isPending}>
              <Save className="w-3.5 h-3.5" /> Save Changes
            </Button>
          }
        />

        <SectionCard title="Regional Settings" description="Currency, locale, timezone, and fiscal year">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label className="text-xs">Default Currency</Label>
              <Input value={form.defaultCurrencyCode} onChange={(e) => update("defaultCurrencyCode", e.target.value)} className="mt-1" />
            </div>
            <div>
              <Label className="text-xs">Default Locale</Label>
              <Input value={form.defaultLocale} onChange={(e) => update("defaultLocale", e.target.value)} className="mt-1" />
            </div>
            <div>
              <Label className="text-xs">Default Timezone</Label>
              <Input value={form.defaultTimezone} onChange={(e) => update("defaultTimezone", e.target.value)} className="mt-1" />
            </div>
            <div>
              <Label className="text-xs">Region</Label>
              <select value={form.region} onChange={(e) => update("region", e.target.value)} className="mt-1 w-full h-9 rounded-md border border-input bg-transparent px-3 text-sm">
                {SUPPORTED_REGIONS.map((r) => <option key={r.key} value={r.key}>{r.flag} {r.name}</option>)}
              </select>
            </div>
            <div>
              <Label className="text-xs">Fiscal Year Start Month</Label>
              <Input type="number" value={form.fiscalYearStartMonth} onChange={(e) => update("fiscalYearStartMonth", parseInt(e.target.value))} className="mt-1" />
            </div>
            <div>
              <Label className="text-xs">Work Week Hours</Label>
              <Input type="number" value={form.workWeekHours} onChange={(e) => update("workWeekHours", parseInt(e.target.value))} className="mt-1" />
            </div>
          </div>
        </SectionCard>

        <SectionCard title="Approval Policies" description="Control when approvals are required">
          <div className="space-y-3">
            <div className="flex items-center justify-between p-2 rounded-lg border border-border">
              <div>
                <p className="text-xs font-medium">Require Approval for Estimates</p>
                <p className="text-[10px] text-muted-foreground">Estimates must be approved before sending to customer</p>
              </div>
              <Switch checked={form.requireApprovalForEstimates} onCheckedChange={(v) => update("requireApprovalForEstimates", v)} />
            </div>
            <div className="flex items-center justify-between p-2 rounded-lg border border-border">
              <div>
                <p className="text-xs font-medium">Require Approval for Invoices</p>
                <p className="text-[10px] text-muted-foreground">Invoices must be approved before sending</p>
              </div>
              <Switch checked={form.requireApprovalForInvoices} onCheckedChange={(v) => update("requireApprovalForInvoices", v)} />
            </div>
          </div>
        </SectionCard>

        <SectionCard title="Operational Policies" description="Default thresholds and automation rules">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label className="text-xs">Auto-Archive WOs (days)</Label>
              <Input type="number" value={form.autoArchiveWorkOrdersDays} onChange={(e) => update("autoArchiveWorkOrdersDays", parseInt(e.target.value))} className="mt-1" />
            </div>
            <div>
              <Label className="text-xs">Low Stock Threshold Default</Label>
              <Input type="number" value={form.lowStockThresholdDefault} onChange={(e) => update("lowStockThresholdDefault", parseInt(e.target.value))} className="mt-1" />
            </div>
            <div>
              <Label className="text-xs">Reorder Point Default</Label>
              <Input type="number" value={form.reorderPointDefault} onChange={(e) => update("reorderPointDefault", parseInt(e.target.value))} className="mt-1" />
            </div>
            <div>
              <Label className="text-xs">Data Retention (days)</Label>
              <Input type="number" value={form.dataRetentionDays} onChange={(e) => update("dataRetentionDays", parseInt(e.target.value))} className="mt-1" />
            </div>
          </div>
        </SectionCard>

        <SectionCard title="Safety Policies" description="Field execution requirements">
          <div className="space-y-3">
            <div className="flex items-center justify-between p-2 rounded-lg border border-border">
              <div>
                <p className="text-xs font-medium">Mandatory JSA for Emergency Work</p>
                <p className="text-[10px] text-muted-foreground">Require JSA before starting emergency work orders</p>
              </div>
              <Switch checked={form.mandatoryJsaForEmergencyWork} onCheckedChange={(v) => update("mandatoryJsaForEmergencyWork", v)} />
            </div>
            <div className="flex items-center justify-between p-2 rounded-lg border border-border">
              <div>
                <p className="text-xs font-medium">Require Daily Labor Reports</p>
                <p className="text-[10px] text-muted-foreground">Field crews must submit DLRs daily</p>
              </div>
              <Switch checked={form.requireDlrDaily} onCheckedChange={(v) => update("requireDlrDaily", v)} />
            </div>
          </div>
        </SectionCard>

        <SectionCard title="Notification Policies" description="Default communication channels">
          <div className="space-y-3">
            <div className="flex items-center justify-between p-2 rounded-lg border border-border">
              <p className="text-xs font-medium">Email Notifications</p>
              <Switch checked={form.emailNotificationsEnabled} onCheckedChange={(v) => update("emailNotificationsEnabled", v)} />
            </div>
            <div className="flex items-center justify-between p-2 rounded-lg border border-border">
              <p className="text-xs font-medium">SMS Notifications</p>
              <Switch checked={form.smsNotificationsEnabled} onCheckedChange={(v) => update("smsNotificationsEnabled", v)} />
            </div>
            <div className="flex items-center justify-between p-2 rounded-lg border border-border">
              <p className="text-xs font-medium">Push Notifications</p>
              <Switch checked={form.pushNotificationsEnabled} onCheckedChange={(v) => update("pushNotificationsEnabled", v)} />
            </div>
          </div>
        </SectionCard>
      </div>
    </div>
  );
}