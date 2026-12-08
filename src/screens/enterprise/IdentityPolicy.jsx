import React, { useState, useEffect } from "react";
import { ShieldCheck, Save, Lock, Clock, Globe, Monitor } from "lucide-react";
import PageHeader from "@/components/shared/PageHeader";
import SectionCard from "@/components/shared/SectionCard";
import EnterpriseNav from "@/components/enterprise/EnterpriseNav";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Skeleton } from "@/components/shared/States";
import { MFA_METHODS } from "@/lib/enterprise/enterpriseConfig";
import { useIdentityPolicy, useSavePolicy } from "@/lib/hooks/useEnterprise";
import { useOrg } from "@/lib/org/OrgContext";
import { toast } from "@/components/ui/use-toast";

export default function IdentityPolicy() {
  const { activeMembership } = useOrg();
  const orgId = activeMembership?.organizationId || "org-1";
  const { data: policy, isLoading } = useIdentityPolicy();
  const saveMutation = useSavePolicy();
  const [form, setForm] = useState(null);

  useEffect(() => {
    if (policy) {
      setForm({
        id: policy.id,
        minPasswordLength: policy.minPasswordLength || 8,
        requireUppercase: policy.requireUppercase ?? true,
        requireLowercase: policy.requireLowercase ?? true,
        requireNumbers: policy.requireNumbers ?? true,
        requireSpecialChars: policy.requireSpecialChars ?? true,
        passwordExpiryDays: policy.passwordExpiryDays || 90,
        sessionTimeoutMinutes: policy.sessionTimeoutMinutes || 480,
        idleTimeoutMinutes: policy.idleTimeoutMinutes || 30,
        mfaEnforcementScope: policy.mfaEnforcementScope || "optional",
        allowedMfaMethods: policy.allowedMfaMethods || ["totp"],
        requireMfa: policy.requireMfa ?? false,
        ipRestrictionMode: policy.ipRestrictionMode || "disabled",
        maxConcurrentSessions: policy.maxConcurrentSessions || 5,
        deviceTrustRequired: policy.deviceTrustRequired ?? false,
        magicLinksEnabled: policy.magicLinksEnabled ?? false,
        passkeysEnabled: policy.passkeysEnabled ?? false,
        backupCodesEnabled: policy.backupCodesEnabled ?? true,
        loginHoursEnabled: policy.loginHoursEnabled ?? false,
        geoRestrictionEnabled: policy.geoRestrictionEnabled ?? false,
      });
    }
  }, [policy]);

  const handleSave = async () => {
    await saveMutation.mutateAsync({
      id: form.id,
      data: { ...form, organizationId: orgId },
    });
    toast({ title: "Identity policy saved" });
  };

  const update = (key, value) => setForm({ ...form, [key]: value });

  const toggleMfaMethod = (method) => {
    const methods = form.allowedMfaMethods || [];
    update("allowedMfaMethods", methods.includes(method) ? methods.filter((m) => m !== method) : [...methods, method]);
  };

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
          icon={ShieldCheck}
          title="Security Policy"
          description="Password, session, MFA, and access restrictions for this organization"
          actions={
            <Button size="sm" onClick={handleSave} disabled={saveMutation.isPending}>
              <Save className="w-3.5 h-3.5" /> Save Policy
            </Button>
          }
        />

        {/* Password Policy */}
        <SectionCard title="Password Policy" description="Requirements for user passwords">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label className="text-xs">Minimum Password Length</Label>
              <Input type="number" value={form.minPasswordLength} onChange={(e) => update("minPasswordLength", parseInt(e.target.value))} className="mt-1" />
            </div>
            <div>
              <Label className="text-xs">Password Expiry (days)</Label>
              <Input type="number" value={form.passwordExpiryDays} onChange={(e) => update("passwordExpiryDays", parseInt(e.target.value))} className="mt-1" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2 mt-3">
            {[
              { key: "requireUppercase", label: "Require Uppercase" },
              { key: "requireLowercase", label: "Require Lowercase" },
              { key: "requireNumbers", label: "Require Numbers" },
              { key: "requireSpecialChars", label: "Require Special Characters" },
            ].map((req) => (
              <div key={req.key} className="flex items-center justify-between p-2 rounded border border-border">
                <span className="text-[11px] font-medium">{req.label}</span>
                <Switch checked={form[req.key]} onCheckedChange={(v) => update(req.key, v)} />
              </div>
            ))}
          </div>
        </SectionCard>

        {/* Session & Timeout */}
        <SectionCard title="Session Management" description="Session duration and timeout policies">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label className="text-xs">Session Timeout (minutes)</Label>
              <Input type="number" value={form.sessionTimeoutMinutes} onChange={(e) => update("sessionTimeoutMinutes", parseInt(e.target.value))} className="mt-1" />
            </div>
            <div>
              <Label className="text-xs">Idle Timeout (minutes)</Label>
              <Input type="number" value={form.idleTimeoutMinutes} onChange={(e) => update("idleTimeoutMinutes", parseInt(e.target.value))} className="mt-1" />
            </div>
            <div>
              <Label className="text-xs">Max Concurrent Sessions</Label>
              <Input type="number" value={form.maxConcurrentSessions} onChange={(e) => update("maxConcurrentSessions", parseInt(e.target.value))} className="mt-1" />
            </div>
          </div>
        </SectionCard>

        {/* MFA */}
        <SectionCard title="Multi-Factor Authentication" description="MFA enforcement and allowed methods">
          <div className="space-y-3">
            <div>
              <Label className="text-xs">MFA Enforcement</Label>
              <select value={form.mfaEnforcementScope} onChange={(e) => update("mfaEnforcementScope", e.target.value)} className="mt-1 w-full h-9 rounded-md border border-input bg-transparent px-3 text-sm">
                <option value="disabled">Disabled</option>
                <option value="optional">Optional (User Choice)</option>
                <option value="required_admins">Required for Admins</option>
                <option value="required_all">Required for All Users</option>
              </select>
            </div>
            <div>
              <Label className="text-xs">Allowed MFA Methods</Label>
              <div className="grid grid-cols-2 gap-2 mt-1">
                {MFA_METHODS.map((m) => (
                  <div key={m.key} className="flex items-center justify-between p-2 rounded border border-border">
                    <div className="min-w-0">
                      <p className="text-[11px] font-medium truncate">{m.name}</p>
                      <p className="text-[9px] text-muted-foreground truncate">{m.description}</p>
                    </div>
                    <Switch checked={form.allowedMfaMethods?.includes(m.key)} onCheckedChange={() => toggleMfaMethod(m.key)} />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </SectionCard>

        {/* Access Restrictions */}
        <SectionCard title="Access Restrictions" description="IP, geo, and device trust policies">
          <div className="space-y-3">
            <div className="flex items-center justify-between p-2 rounded-lg border border-border">
              <div>
                <p className="text-xs font-medium">Device Trust Required</p>
                <p className="text-[10px] text-muted-foreground">Only trusted devices can access the platform</p>
              </div>
              <Switch checked={form.deviceTrustRequired} onCheckedChange={(v) => update("deviceTrustRequired", v)} />
            </div>
            <div className="flex items-center justify-between p-2 rounded-lg border border-border">
              <div>
                <p className="text-xs font-medium">IP Restrictions</p>
                <p className="text-[10px] text-muted-foreground">Restrict access by IP address</p>
              </div>
              <select value={form.ipRestrictionMode} onChange={(e) => update("ipRestrictionMode", e.target.value)} className="h-8 rounded border border-input bg-transparent px-2 text-xs">
                <option value="disabled">Disabled</option>
                <option value="allowlist">Allowlist Only</option>
                <option value="blocklist">Blocklist</option>
              </select>
            </div>
            <div className="flex items-center justify-between p-2 rounded-lg border border-border">
              <div>
                <p className="text-xs font-medium">Login Hours Restriction</p>
                <p className="text-[10px] text-muted-foreground">Restrict login to specific hours</p>
              </div>
              <Switch checked={form.loginHoursEnabled} onCheckedChange={(v) => update("loginHoursEnabled", v)} />
            </div>
            <div className="flex items-center justify-between p-2 rounded-lg border border-border">
              <div>
                <p className="text-xs font-medium">Geo Restrictions</p>
                <p className="text-[10px] text-muted-foreground">Restrict access by geographic location</p>
              </div>
              <Switch checked={form.geoRestrictionEnabled} onCheckedChange={(v) => update("geoRestrictionEnabled", v)} />
            </div>
          </div>
        </SectionCard>

        {/* Authentication Methods */}
        <SectionCard title="Authentication Methods" description="Alternative login methods">
          <div className="grid grid-cols-2 gap-2">
            {[
              { key: "magicLinksEnabled", label: "Magic Links", desc: "Passwordless email login" },
              { key: "passkeysEnabled", label: "Passkeys (WebAuthn)", desc: "Biometric/hardware key login" },
              { key: "backupCodesEnabled", label: "Backup Codes", desc: "Single-use recovery codes" },
            ].map((m) => (
              <div key={m.key} className="flex items-center justify-between p-2 rounded border border-border">
                <div>
                  <p className="text-[11px] font-medium">{m.label}</p>
                  <p className="text-[9px] text-muted-foreground">{m.desc}</p>
                </div>
                <Switch checked={form[m.key]} onCheckedChange={(v) => update(m.key, v)} />
              </div>
            ))}
          </div>
        </SectionCard>
      </div>
    </div>
  );
}