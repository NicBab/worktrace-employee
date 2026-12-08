import React, { useState, useRef } from "react";
import { Settings, Building2, Globe, Palette, SlidersHorizontal, Bell, Save, Upload, Loader2, Hash, CreditCard } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import PageHeader from "@/components/shared/PageHeader";
import SectionCard from "@/components/shared/SectionCard";
import NumberingSettingsTab from "@/components/settings/NumberingSettingsTab";
import SubscriptionSettingsTab from "@/components/settings/SubscriptionSettingsTab";
import { useOrg } from "@/lib/org/OrgContext";
import { base44 } from "@/api/base44Client";
import { toast } from "@/components/ui/use-toast";

const INDUSTRIES = ["Mechanical Contractor", "Electrical Contractor", "HVAC", "Plumbing", "Construction", "Utilities", "Municipality", "Automation Integrator", "Field Service", "Industrial", "Other"];
const TIMEZONES = ["America/Chicago", "America/New_York", "America/Denver", "America/Phoenix", "America/Los_Angeles", "UTC"];
const CURRENCIES = ["USD", "CAD", "EUR", "GBP", "AUD"];
const DATE_FORMATS = ["MMM d, yyyy", "MM/DD/YYYY", "DD/MM/YYYY", "yyyy-MM-dd"];

function Field({ label, htmlFor, children, hint }) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={htmlFor}>{label}</Label>
      {children}
      {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
    </div>
  );
}

export default function CompanySettings() {
  const { activeOrg } = useOrg();
  const fileInputRef = useRef(null);
  const [uploading, setUploading] = useState(false);
  const [form, setForm] = useState({ ...activeOrg, workdayStart: "07:00", workdayEnd: "17:00", requireCustomerSignature: true, requireSupervisorApproval: true, emailNotifications: true });
  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));
  const save = () => toast({ title: "Settings saved", description: "Your company settings have been updated (demo)." });

  const handleLogoUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const { file_url } = await base44.integrations.Core.UploadFile({ file });
      set("logoUrl", file_url);
      toast({ title: "Logo uploaded", description: "Your company logo has been updated." });
    } catch (err) {
      toast({ title: "Upload failed", description: err.message, variant: "destructive" });
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-6 wt-animate-in">
      <PageHeader
        breadcrumbs={[{ label: "Administration" }, { label: "Company Settings" }]}
        title="Company Settings"
        description="Manage your organization profile, regional preferences, and operational defaults."
        icon={Settings}
        actions={<Button size="sm" onClick={save}><Save className="w-3.5 h-3.5 mr-1" /> Save changes</Button>}
      />

      <Tabs defaultValue="general">
        <TabsList className="bg-muted/40 h-9">
          <TabsTrigger value="general" className="text-xs gap-1.5"><Building2 className="w-3.5 h-3.5" /> General</TabsTrigger>
          <TabsTrigger value="regional" className="text-xs gap-1.5"><Globe className="w-3.5 h-3.5" /> Regional</TabsTrigger>
          <TabsTrigger value="branding" className="text-xs gap-1.5"><Palette className="w-3.5 h-3.5" /> Branding</TabsTrigger>
          <TabsTrigger value="operational" className="text-xs gap-1.5"><SlidersHorizontal className="w-3.5 h-3.5" /> Operational</TabsTrigger>
          <TabsTrigger value="numbering" className="text-xs gap-1.5"><Hash className="w-3.5 h-3.5" /> Numbering</TabsTrigger>
          <TabsTrigger value="subscription" className="text-xs gap-1.5"><CreditCard className="w-3.5 h-3.5" /> Subscription</TabsTrigger>
          <TabsTrigger value="notifications" className="text-xs gap-1.5"><Bell className="w-3.5 h-3.5" /> Notifications</TabsTrigger>
        </TabsList>

        <TabsContent value="general" className="mt-4">
          <SectionCard title="General information">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Field label="Company name" htmlFor="name"><Input id="name" value={form.name} onChange={(e) => set("name", e.target.value)} /></Field>
              <Field label="Industry" htmlFor="industry">
                <Select value={form.industry} onValueChange={(v) => set("industry", v)}>
                  <SelectTrigger id="industry"><SelectValue /></SelectTrigger>
                  <SelectContent>{INDUSTRIES.map((i) => <SelectItem key={i} value={i}>{i}</SelectItem>)}</SelectContent>
                </Select>
              </Field>
              <Field label="Phone" htmlFor="phone"><Input id="phone" value={form.phone} onChange={(e) => set("phone", e.target.value)} /></Field>
              <Field label="Email" htmlFor="email"><Input id="email" value={form.email} onChange={(e) => set("email", e.target.value)} /></Field>
              <Field label="Website" htmlFor="website"><Input id="website" value={form.website} onChange={(e) => set("website", e.target.value)} /></Field>
              <Field label="Address" htmlFor="address"><Input id="address" value={form.address} onChange={(e) => set("address", e.target.value)} /></Field>
            </div>
          </SectionCard>
        </TabsContent>

        <TabsContent value="regional" className="mt-4">
          <SectionCard title="Regional preferences">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Field label="Time zone" htmlFor="tz">
                <Select value={form.timeZone} onValueChange={(v) => set("timeZone", v)}>
                  <SelectTrigger id="tz"><SelectValue /></SelectTrigger>
                  <SelectContent>{TIMEZONES.map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}</SelectContent>
                </Select>
              </Field>
              <Field label="Currency" htmlFor="cur">
                <Select value={form.currency} onValueChange={(v) => set("currency", v)}>
                  <SelectTrigger id="cur"><SelectValue /></SelectTrigger>
                  <SelectContent>{CURRENCIES.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent>
                </Select>
              </Field>
              <Field label="Date format" htmlFor="df">
                <Select value={form.dateFormat} onValueChange={(v) => set("dateFormat", v)}>
                  <SelectTrigger id="df"><SelectValue /></SelectTrigger>
                  <SelectContent>{DATE_FORMATS.map((d) => <SelectItem key={d} value={d}>{d}</SelectItem>)}</SelectContent>
                </Select>
              </Field>
              <Field label="Time format" htmlFor="tf">
                <Select value={form.timeFormat} onValueChange={(v) => set("timeFormat", v)}>
                  <SelectTrigger id="tf"><SelectValue /></SelectTrigger>
                  <SelectContent><SelectItem value="12h">12-hour</SelectItem><SelectItem value="24h">24-hour</SelectItem></SelectContent>
                </Select>
              </Field>
              <Field label="Measurement system" htmlFor="ms">
                <Select value={form.measurementSystem} onValueChange={(v) => set("measurementSystem", v)}>
                  <SelectTrigger id="ms"><SelectValue /></SelectTrigger>
                  <SelectContent><SelectItem value="imperial">Imperial (ft, lb)</SelectItem><SelectItem value="metric">Metric (m, kg)</SelectItem></SelectContent>
                </Select>
              </Field>
            </div>
          </SectionCard>
        </TabsContent>

        <TabsContent value="branding" className="mt-4">
          <SectionCard title="Branding">
            <div className="space-y-5">
              <Field label="Company logo" hint="PNG or SVG, recommended 256×256.">
                <div className="flex items-center gap-3">
                  <div className="grid place-items-center h-14 w-14 rounded-lg border border-dashed border-border bg-muted/30 text-muted-foreground text-xs overflow-hidden">
                    {form.logoUrl ? <img src={form.logoUrl} alt="Logo" className="h-full w-full object-contain" /> : "Logo"}
                  </div>
                  <input ref={fileInputRef} type="file" accept="image/png,image/svg+xml,image/jpeg" className="hidden" onChange={handleLogoUpload} />
                  <Button variant="outline" size="sm" onClick={() => fileInputRef.current?.click()} disabled={uploading}>
                    {uploading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Upload className="w-3.5 h-3.5" />}
                    {uploading ? "Uploading…" : "Upload logo"}
                  </Button>
                </div>
              </Field>
              <Field label="Accent color">
                <div className="flex items-center gap-2">
                  {["#3b82f6", "#8b5cf6", "#0ea5e9", "#10b981", "#f59e0b", "#ec4899"].map((c) => (
                    <button key={c} onClick={() => set("accentColor", c)} className={`h-7 w-7 rounded-full ring-2 ring-offset-2 ring-offset-background ${form.accentColor === c ? "ring-foreground" : "ring-transparent"}`} style={{ backgroundColor: c }} aria-label={c} />
                  ))}
                </div>
              </Field>
            </div>
          </SectionCard>
        </TabsContent>

        <TabsContent value="operational" className="mt-4">
          <SectionCard title="Operational defaults">
            <div className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Field label="Standard workday start" htmlFor="wds"><Input id="wds" type="time" value={form.workdayStart} onChange={(e) => set("workdayStart", e.target.value)} /></Field>
                <Field label="Standard workday end" htmlFor="wde"><Input id="wde" type="time" value={form.workdayEnd} onChange={(e) => set("workdayEnd", e.target.value)} /></Field>
              </div>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div><p className="text-sm font-medium">Require customer signature</p><p className="text-xs text-muted-foreground">Require customer signature on completed work.</p></div>
                  <Switch checked={form.requireCustomerSignature} onCheckedChange={(v) => set("requireCustomerSignature", v)} />
                </div>
                <div className="flex items-center justify-between">
                  <div><p className="text-sm font-medium">Require supervisor approval</p><p className="text-xs text-muted-foreground">Field supervisor must approve before closing a work order.</p></div>
                  <Switch checked={form.requireSupervisorApproval} onCheckedChange={(v) => set("requireSupervisorApproval", v)} />
                </div>
              </div>
            </div>
          </SectionCard>
        </TabsContent>

        <TabsContent value="numbering" className="mt-4">
          <NumberingSettingsTab />
        </TabsContent>

        <TabsContent value="subscription" className="mt-4">
          <SubscriptionSettingsTab />
        </TabsContent>

        <TabsContent value="notifications" className="mt-4">
          <SectionCard title="Notifications">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div><p className="text-sm font-medium">Email notifications</p><p className="text-xs text-muted-foreground">Send operational alerts and summaries via email.</p></div>
                <Switch checked={form.emailNotifications} onCheckedChange={(v) => set("emailNotifications", v)} />
              </div>
              {[
                { k: "sms", label: "SMS notifications", desc: "Available on the Pro plan and above." },
                { k: "push", label: "Push notifications", desc: "Available on the Pro plan and above." },
                { k: "slack", label: "Slack integration", desc: "Connect via the Integrations page." },
                { k: "teams", label: "Microsoft Teams", desc: "Connect via the Integrations page." },
              ].map((n) => (
                <div key={n.k} className="flex items-center justify-between opacity-60">
                  <div><p className="text-sm font-medium">{n.label}</p><p className="text-xs text-muted-foreground">{n.desc}</p></div>
                  <Switch disabled />
                </div>
              ))}
            </div>
          </SectionCard>
        </TabsContent>
      </Tabs>
    </div>
  );
}