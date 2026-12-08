import React from "react";
import { Lock, Check, X, Shield, Users } from "lucide-react";
import PageHeader from "@/components/shared/PageHeader";
import SectionCard from "@/components/shared/SectionCard";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import EmptyState from "@/components/shared/EmptyState";
import { AIKpiCard, AILayout } from "@/components/ai/AIShared";
import { useAIPermissions, useSeedAIPermissions } from "@/lib/ai/useAI";
import { AI_PERMISSION_KEYS } from "@/lib/ai/aiConfig";

export default function AIPermissions() {
  const permsQuery = useAIPermissions();
  const seedPerms = useSeedAIPermissions();

  React.useEffect(() => {
    if (permsQuery.data?.length === 0) seedPerms.mutate();
  }, [permsQuery.data]);

  const permissions = permsQuery.data || [];
  const grouped = AI_PERMISSION_KEYS.reduce((acc, perm) => {
    if (!acc[perm.category]) acc[perm.category] = [];
    const rolePermissions = permissions.filter((p) => p.permissionKey === perm.key);
    acc[perm.category].push({ ...perm, rolePermissions });
    return acc;
  }, {});

  const totalGrants = permissions.filter((p) => p.isGranted).length;

  return (
    <AILayout>
      <PageHeader
        icon={Lock}
        title="AI Permissions"
        description="Role-based access control for every AI capability — enforces organization isolation"
      />

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-6">
        <AIKpiCard label="Permission Keys" value={AI_PERMISSION_KEYS.length} icon={<Lock className="w-3.5 h-3.5" />} accent="violet" />
        <AIKpiCard label="Total Grants" value={totalGrants} icon={<Check className="w-3.5 h-3.5" />} accent="green" />
        <AIKpiCard label="Roles Configured" value={new Set(permissions.map((p) => p.roleKey)).size} icon={<Users className="w-3.5 h-3.5" />} accent="blue" />
        <AIKpiCard label="Categories" value={Object.keys(grouped).length} icon={<Shield className="w-3.5 h-3.5" />} accent="cyan" />
      </div>

      {/* Security Banner */}
      <div className="mt-6 p-3 rounded-lg bg-green-500/5 border border-green-500/20 flex items-center gap-2">
        <Shield className="w-4 h-4 text-green-500 shrink-0" />
        <p className="text-xs text-green-500">
          AI never sends unauthorized data · Never mixes tenants · Never exposes hidden financials · Never retrieves documents without permission
        </p>
      </div>

      {/* Permissions by Category */}
      <div className="mt-6 space-y-4">
        {Object.entries(grouped).map(([category, perms]) => (
          <SectionCard key={category} title={<span className="capitalize">{category} Permissions</span>}>
            <div className="space-y-2">
              {perms.map((perm) => (
                <div key={perm.key} className="flex items-center gap-3 p-2 rounded-lg border border-border bg-muted/20">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium text-foreground">{perm.name}</span>
                      <code className="text-[10px] text-violet-400 bg-violet-500/5 px-1.5 py-0.5 rounded">{perm.key}</code>
                    </div>
                    <p className="text-[10px] text-muted-foreground mt-0.5">{perm.description}</p>
                  </div>
                  <div className="flex flex-wrap gap-1 shrink-0 max-w-[300px]">
                    {perm.defaultRoles.map((role) => {
                      const granted = perm.rolePermissions.find((p) => p.roleKey === role && p.isGranted);
                      return (
                        <Badge key={role} variant="outline" className={`text-[9px] ${granted ? "text-green-500 border-green-500/20" : "text-muted-foreground"}`}>
                          {granted && <Check className="w-2 h-2 mr-0.5 inline" />}
                          {role}
                        </Badge>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </SectionCard>
        ))}
      </div>

      {permissions.length === 0 && (
        <EmptyState icon={Lock} title="No permissions configured" description="Seed default permissions to set up role-based AI access control" action={<Button onClick={() => seedPerms.mutate()}>Seed Defaults</Button>} />
      )}
    </AILayout>
  );
}