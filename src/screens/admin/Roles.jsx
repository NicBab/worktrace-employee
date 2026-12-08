import React, { useMemo, useState } from "react";
import { ShieldCheck, Plus, Copy, Pencil, Trash2, Lock, Check, AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import PageHeader from "@/components/shared/PageHeader";
import SectionCard from "@/components/shared/SectionCard";
import { useOrg } from "@/lib/org/OrgContext";
import { SYSTEM_ROLES, PERMISSION_MODULES, permissionKey } from "@/lib/permissions";
import { cn } from "@/lib/utils";
import { toast } from "@/components/ui/use-toast";

export default function Roles() {
  const { roles } = useOrg();
  const [selectedRoleId, setSelectedRoleId] = useState(SYSTEM_ROLES[0].id);
  const [draft, setDraft] = useState(() => new Set(SYSTEM_ROLES[0].permissions));
  const [dirty, setDirty] = useState(false);
  const [createOpen, setCreateOpen] = useState(false);

  const selectedRole = useMemo(
    () => SYSTEM_ROLES.find((r) => r.id === selectedRoleId) || SYSTEM_ROLES[0],
    [selectedRoleId]
  );

  const selectRole = (role) => {
    setSelectedRoleId(role.id);
    setDraft(new Set(role.permissions));
    setDirty(false);
  };

  const toggle = (key) => {
    setDraft((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key); else next.add(key);
      return next;
    });
    setDirty(true);
  };

  const save = () => {
    setDirty(false);
    toast({ title: "Role updated", description: `${selectedRole.name} permissions saved (demo).` });
  };

  const discard = () => {
    setDraft(new Set(selectedRole.permissions));
    setDirty(false);
  };

  return (
    <div className="space-y-6 wt-animate-in">
      <PageHeader
        breadcrumbs={[{ label: "Administration" }, { label: "Roles & Permissions" }]}
        title="Roles & Permissions"
        description="Define what each role can do across modules. System roles are protected."
        icon={ShieldCheck}
        actions={<Button size="sm" onClick={() => setCreateOpen(true)}><Plus className="w-3.5 h-3.5 mr-1" /> Create role</Button>}
      />

      {dirty && (
        <div className="flex items-center gap-2 rounded-lg border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-sm text-amber-300">
          <AlertTriangle className="w-4 h-4" /> You have unsaved changes to {selectedRole.name}.
          <Button variant="ghost" size="sm" className="ml-auto h-7" onClick={discard}>Discard</Button>
          <Button size="sm" className="h-7" onClick={save}>Save changes</Button>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
        {/* Roles list */}
        <SectionCard title="Roles" noBodyPadding className="lg:col-span-1">
          <div className="p-2 space-y-0.5">
            {SYSTEM_ROLES.map((role) => (
              <button
                key={role.id}
                onClick={() => selectRole(role)}
                className={cn(
                  "flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left transition-colors",
                  role.id === selectedRoleId ? "bg-primary/10" : "hover:bg-accent"
                )}
              >
                <span className="h-2 w-2 rounded-full shrink-0" style={{ backgroundColor: role.color }} />
                <span className="text-sm font-medium flex-1 truncate">{role.name}</span>
                {role.isSystem ? <Lock className="w-3 h-3 text-muted-foreground" /> : <span className="text-[10px] text-muted-foreground">custom</span>}
              </button>
            ))}
          </div>
        </SectionCard>

        {/* Permission matrix */}
        <SectionCard
          className="lg:col-span-3"
          title={selectedRole.name}
          description={selectedRole.description}
          actions={
            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm" className="h-8 gap-1"><Copy className="w-3.5 h-3.5" /> Duplicate</Button>
              {!selectedRole.isSystem && <Button variant="outline" size="sm" className="h-8 gap-1 text-destructive"><Trash2 className="w-3.5 h-3.5" /> Delete</Button>}
              {selectedRole.isSystem && <Badge variant="outline" className="gap-1 text-muted-foreground"><Lock className="w-3 h-3" /> System</Badge>}
            </div>
          }
          noBodyPadding
        >
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left font-medium text-xs text-muted-foreground px-4 py-2.5">Module</th>
                  {["view", "create", "edit", "delete", "approve", "dispatch", "export", "manage"].map((a) => (
                    <th key={a} className="px-2 py-2.5 text-center text-xs font-medium text-muted-foreground capitalize">{a}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {PERMISSION_MODULES.map((mod) => (
                  <tr key={mod.key} className="border-b border-border/50 hover:bg-muted/20">
                    <td className="px-4 py-2.5 font-medium text-foreground/90">{mod.label}</td>
                    {["view", "create", "edit", "delete", "approve", "dispatch", "export", "manage_settings"].map((action) => {
                      const enabled = mod.actions.includes(action) || (action === "manage" && mod.actions.includes("manage_settings"));
                      const key = permissionKey(mod.key, action === "manage" ? "manage_settings" : action);
                      const checked = draft.has(key);
                      const actionable = mod.actions.includes(action) || (action === "manage" && mod.actions.includes("manage_settings"));
                      return (
                        <td key={action} className="px-2 py-2.5 text-center">
                          {actionable ? (
                            <button
                              onClick={() => toggle(key)}
                              className={cn(
                                "inline-grid place-items-center h-5 w-5 rounded border transition-colors",
                                checked ? "bg-primary border-primary text-primary-foreground" : "border-border hover:border-primary/50"
                              )}
                              aria-label={`${action} ${mod.label}`}
                            >
                              {checked && <Check className="w-3 h-3" />}
                            </button>
                          ) : (
                            <span className="text-muted-foreground/30">—</span>
                          )}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="flex items-center justify-end gap-2 px-4 py-3 border-t border-border">
            <Button variant="outline" size="sm" onClick={discard} disabled={!dirty}>Cancel</Button>
            <Button size="sm" onClick={save} disabled={!dirty}>Save changes</Button>
          </div>
        </SectionCard>
      </div>

      <CreateRoleDialog open={createOpen} onOpenChange={setCreateOpen} />
    </div>
  );
}

function CreateRoleDialog({ open, onOpenChange }) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const submit = (e) => {
    e.preventDefault();
    onOpenChange(false);
    setName(""); setDescription("");
    toast({ title: "Custom role created", description: `${name} is ready to configure (demo).` });
  };
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Create custom role</DialogTitle>
          <DialogDescription>Define a role tailored to your organization's workflow.</DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="rn">Role name</Label>
            <Input id="rn" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Safety Officer" required />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="rd">Description</Label>
            <Textarea id="rd" value={description} onChange={(e) => setDescription(e.target.value)} rows={3} placeholder="What can this role do?" />
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
            <Button type="submit">Create role</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}