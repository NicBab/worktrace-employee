import React, { useState } from "react";
import { Check, ChevronsUpDown, Building2, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useOrg } from "@/lib/org/OrgContext";
import { planByKey } from "@/lib/entitlements";
import { cn } from "@/lib/utils";

export default function OrgSwitcher({ className }) {
  const { organizations, activeOrg, setActiveOrgId } = useOrg();
  const [open, setOpen] = useState(false);

  return (
    <DropdownMenu open={open} onOpenChange={setOpen}>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" className={cn("gap-2 px-2 h-9 justify-start max-w-[180px] hover:bg-accent", className)}>
          <div className="grid place-items-center h-6 w-6 rounded-md bg-primary/15 text-primary ring-1 ring-primary/20 shrink-0">
            <Building2 className="w-3.5 h-3.5" />
          </div>
          <div className="min-w-0 flex-1 text-left">
            <p className="text-sm font-medium truncate leading-none">{activeOrg.name}</p>
            <p className="text-[10px] text-muted-foreground mt-0.5">{planByKey(activeOrg.subscriptionPlan).name} plan</p>
          </div>
          <ChevronsUpDown className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="w-64">
        <DropdownMenuLabel className="text-xs text-muted-foreground">Your organizations</DropdownMenuLabel>
        {organizations.map((org) => (
          <DropdownMenuItem
            key={org.id}
            onClick={() => { setActiveOrgId(org.id); setOpen(false); }}
            className="gap-2.5 py-2"
          >
            <div className="grid place-items-center h-7 w-7 rounded-md bg-muted text-muted-foreground ring-1 ring-border">
              <Building2 className="w-3.5 h-3.5" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium truncate">{org.name}</p>
              <p className="text-[10px] text-muted-foreground capitalize">{org.industry}</p>
            </div>
            {org.id === activeOrg.id && <Check className="w-4 h-4 text-primary" />}
          </DropdownMenuItem>
        ))}
        <DropdownMenuSeparator />
        <DropdownMenuItem className="gap-2.5 text-muted-foreground">
          <Plus className="w-3.5 h-3.5" /> Create organization
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}