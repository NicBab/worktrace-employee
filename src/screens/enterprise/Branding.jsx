import React, { useState } from "react";
import { Plus, Palette, Globe, Image, Mail, Save } from "lucide-react";
import PageHeader from "@/components/shared/PageHeader";
import SectionCard from "@/components/shared/SectionCard";
import EnterpriseNav from "@/components/enterprise/EnterpriseNav";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/shared/States";
import EmptyState from "@/components/shared/EmptyState";
import { useBrandingThemes, useSaveBranding } from "@/lib/hooks/useEnterprise";
import { useOrg } from "@/lib/org/OrgContext";
import { toast } from "@/components/ui/use-toast";
import { cn } from "@/lib/utils";

export default function Branding() {
  const { activeMembership } = useOrg();
  const orgId = activeMembership?.organizationId || "org-1";
  const { data: themes, isLoading } = useBrandingThemes();
  const saveMutation = useSaveBranding();
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({});

  const handleCreate = async () => {
    await saveMutation.mutateAsync({
      data: {
        organizationId: orgId,
        themeName: "Default Brand",
        primaryColor: "#3b82f6",
        secondaryColor: "#1e293b",
        accentColor: "#f59e0b",
        backgroundColor: "#0a0a0c",
        textColor: "#ededed",
        sidebarColor: "#0f1114",
        fontFamily: "Inter",
        headingFont: "Inter",
        bodyFont: "Inter",
        borderRadius: 0.625,
        isActive: true,
        isDefault: true,
        emailFooterText: "© 2026 WorkTrace",
        loginTitle: "WorkTrace",
        loginSubtitle: "Field Service Operations Platform",
      },
    });
    toast({ title: "Branding theme created" });
  };

  const startEdit = (theme) => {
    setEditing(theme.id);
    setForm({
      themeName: theme.themeName,
      primaryColor: theme.primaryColor,
      secondaryColor: theme.secondaryColor,
      accentColor: theme.accentColor,
      logoUrl: theme.logoUrl,
      faviconUrl: theme.faviconUrl,
      customDomain: theme.customDomain,
      emailFooterText: theme.emailFooterText,
      loginTitle: theme.loginTitle,
      loginSubtitle: theme.loginSubtitle,
    });
  };

  const handleSave = async () => {
    await saveMutation.mutateAsync({ id: editing, data: form });
    setEditing(null);
    toast({ title: "Branding updated" });
  };

  return (
    <div className="flex h-full">
      <EnterpriseNav />
      <div className="flex-1 overflow-y-auto p-6 space-y-6">
        <PageHeader
          icon={Palette}
          title="White Label Branding"
          description="Customize logos, colors, domains, and communication branding"
          actions={
            <Button size="sm" onClick={handleCreate}>
              <Plus className="w-3.5 h-3.5" /> New Theme
            </Button>
          }
        />

        <SectionCard title="Branding Themes" description="Custom brand configurations for this organization">
          {isLoading ? (
            <div className="space-y-2">{[1, 2].map((i) => <Skeleton key={i} className="h-20" />)}</div>
          ) : !themes?.length ? (
            <EmptyState icon={Palette} title="No branding themes" description="Create a theme to customize your organization's appearance" />
          ) : (
            <div className="space-y-3">
              {themes.map((theme) => (
                <div key={theme.id} className={cn("p-4 rounded-lg border", editing === theme.id ? "border-primary" : "border-border")}>
                  {editing === theme.id ? (
                    <div className="space-y-3">
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <Label className="text-xs">Theme Name</Label>
                          <Input value={form.themeName || ""} onChange={(e) => setForm({ ...form, themeName: e.target.value })} className="mt-1" />
                        </div>
                        <div>
                          <Label className="text-xs">Custom Domain</Label>
                          <Input value={form.customDomain || ""} onChange={(e) => setForm({ ...form, customDomain: e.target.value })} placeholder="app.yourcompany.com" className="mt-1" />
                        </div>
                        <div>
                          <Label className="text-xs">Primary Color</Label>
                          <div className="flex gap-2 mt-1">
                            <input type="color" value={form.primaryColor || "#3b82f6"} onChange={(e) => setForm({ ...form, primaryColor: e.target.value })} className="h-9 w-12 rounded border border-border" />
                            <Input value={form.primaryColor || ""} onChange={(e) => setForm({ ...form, primaryColor: e.target.value })} />
                          </div>
                        </div>
                        <div>
                          <Label className="text-xs">Accent Color</Label>
                          <div className="flex gap-2 mt-1">
                            <input type="color" value={form.accentColor || "#f59e0b"} onChange={(e) => setForm({ ...form, accentColor: e.target.value })} className="h-9 w-12 rounded border border-border" />
                            <Input value={form.accentColor || ""} onChange={(e) => setForm({ ...form, accentColor: e.target.value })} />
                          </div>
                        </div>
                        <div>
                          <Label className="text-xs">Logo URL</Label>
                          <Input value={form.logoUrl || ""} onChange={(e) => setForm({ ...form, logoUrl: e.target.value })} placeholder="https://..." className="mt-1" />
                        </div>
                        <div>
                          <Label className="text-xs">Login Title</Label>
                          <Input value={form.loginTitle || ""} onChange={(e) => setForm({ ...form, loginTitle: e.target.value })} className="mt-1" />
                        </div>
                        <div className="col-span-2">
                          <Label className="text-xs">Email Footer Text</Label>
                          <Input value={form.emailFooterText || ""} onChange={(e) => setForm({ ...form, emailFooterText: e.target.value })} className="mt-1" />
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <Button size="sm" onClick={handleSave}><Save className="w-3.5 h-3.5" /> Save Changes</Button>
                        <Button size="sm" variant="ghost" onClick={() => setEditing(null)}>Cancel</Button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-center gap-3">
                      <div className="flex gap-1.5">
                        <div className="h-8 w-8 rounded-lg border border-border" style={{ background: theme.primaryColor }} />
                        <div className="h-8 w-8 rounded-lg border border-border" style={{ background: theme.accentColor }} />
                        <div className="h-8 w-8 rounded-lg border border-border" style={{ background: theme.backgroundColor }} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <p className="text-sm font-medium">{theme.themeName}</p>
                          {theme.isDefault && <Badge className="bg-primary/15 text-primary text-[9px]">Default</Badge>}
                          {theme.customDomain && <Badge variant="outline" className="text-[9px]"><Globe className="w-2.5 h-2.5 mr-1" />{theme.customDomain}</Badge>}
                        </div>
                        <p className="text-[10px] text-muted-foreground mt-0.5">
                          {theme.loginTitle} · Font: {theme.fontFamily || "Inter"}
                        </p>
                      </div>
                      <Button size="sm" variant="outline" onClick={() => startEdit(theme)}>Edit</Button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </SectionCard>

        <SectionCard title="Branding Capabilities" description="What you can customize with white label">
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
            {[
              { icon: Image, label: "Logo & Favicon" },
              { icon: Palette, label: "Colors & Theme" },
              { icon: Mail, label: "Email Branding" },
              { icon: Globe, label: "Custom Domain" },
              { icon: Image, label: "Login Page" },
              { icon: Image, label: "Portal Branding" },
              { icon: Mail, label: "Email Footer" },
              { icon: Image, label: "Mobile Splash" },
            ].map((cap) => (
              <div key={cap.label} className="flex items-center gap-2 p-2 rounded-lg border border-border">
                <cap.icon className="w-3.5 h-3.5 text-primary" />
                <span className="text-[11px] font-medium">{cap.label}</span>
              </div>
            ))}
          </div>
        </SectionCard>
      </div>
    </div>
  );
}