"use client";
import React, { useMemo, useState } from "react";
import { Wrench, Search, Loader2, Undo2, CalendarClock } from "lucide-react";
import SectionCard from "@/components/shared/SectionCard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useEmployeeContext } from "@/components/employee/EmployeeContext";
import { useMemberCheckouts } from "@/lib/hooks/useEmployee";
import { useAssets, useCreateToolCheckout, useReturnTool } from "@/lib/hooks/useResources";
import { useOrg } from "@/lib/org/OrgContext";
import { toast } from "@/components/ui/use-toast";
import { formatDate, relativeTime } from "@/lib/format";
import { cn } from "@/lib/utils";

const CONDITIONS = [
  { value: "good", label: "Good" },
  { value: "fair", label: "Fair" },
  { value: "damaged", label: "Damaged" },
  { value: "lost", label: "Lost" },
];

export default function EmployeeTools() {
  const { member, can } = useEmployeeContext();
  const { activeOrgId } = useOrg();
  const { data: checkouts } = useMemberCheckouts(member?.id);
  const { data: assets } = useAssets({ status: "available" });
  const checkoutMut = useCreateToolCheckout();
  const returnMut = useReturnTool();

  const [search, setSearch] = useState("");
  const [selectedAsset, setSelectedAsset] = useState(null);
  const [expectedReturn, setExpectedReturn] = useState("");
  const [checkoutNotes, setCheckoutNotes] = useState("");
  const [returning, setReturning] = useState(null);
  const [condition, setCondition] = useState("good");
  const [returnNotes, setReturnNotes] = useState("");

  const openCheckouts = (checkouts || []).filter((c) => c.status === "checked_out");
  const history = (checkouts || []).filter((c) => c.status !== "checked_out");

  const matches = useMemo(() => {
    const term = search.trim().toLowerCase();
    const list = assets || [];
    if (!term) return list.slice(0, 12);
    return list
      .filter((a) =>
        `${a.assetNumber || ""} ${a.name || ""} ${a.category || ""} ${a.manufacturer || ""}`
          .toLowerCase()
          .includes(term)
      )
      .slice(0, 20);
  }, [assets, search]);

  const canCheckout = can("tools", "checkout") || can("assets", "checkout");

  const memberName = `${member?.firstName || ""} ${member?.lastName || ""}`.trim();

  const handleCheckout = () => {
    if (!selectedAsset || !member) return;
    checkoutMut.mutate(
      {
        organizationId: activeOrgId,
        assetId: selectedAsset.id,
        assetNumber: selectedAsset.assetNumber,
        assetName: selectedAsset.name,
        checkedOutByMembershipId: member.id,
        checkedOutByName: memberName,
        expectedReturnAt: expectedReturn ? new Date(expectedReturn).toISOString() : undefined,
        notes: checkoutNotes || undefined,
      },
      {
        onSuccess: () => {
          toast({ title: "Tool checked out", description: selectedAsset.name });
          setSelectedAsset(null);
          setSearch("");
          setExpectedReturn("");
          setCheckoutNotes("");
        },
        onError: (err) =>
          toast({ title: "Checkout failed", description: err?.message, variant: "destructive" }),
      }
    );
  };

  const handleReturn = () => {
    if (!returning) return;
    returnMut.mutate(
      {
        id: returning.id,
        condition,
        notes: returnNotes || undefined,
        returnedToMembershipId: member?.id,
        returnedToName: memberName,
      },
      {
        onSuccess: () => {
          toast({ title: "Tool returned", description: returning.assetName });
          setReturning(null);
          setCondition("good");
          setReturnNotes("");
        },
        onError: (err) =>
          toast({ title: "Return failed", description: err?.message, variant: "destructive" }),
      }
    );
  };

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-semibold">Tools & Equipment</h1>
        <p className="text-sm text-muted-foreground">Check out company tools and return them when the job is done.</p>
      </div>

      <SectionCard title="Checked out to me" description={`${openCheckouts.length} open`} noBodyPadding>
        {openCheckouts.length === 0 ? (
          <p className="px-4 py-8 text-center text-sm text-muted-foreground">Nothing checked out.</p>
        ) : (
          <div className="divide-y divide-border">
            {openCheckouts.map((c) => (
              <div key={c.id} className="flex items-center gap-3 px-4 py-3">
                <div className="grid place-items-center h-9 w-9 rounded-lg bg-primary/10 text-primary shrink-0">
                  <Wrench className="w-4 h-4" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium truncate">{c.assetName}</p>
                  <p className="text-xs text-muted-foreground font-mono">{c.assetNumber}</p>
                  <p className="text-[11px] text-muted-foreground inline-flex items-center gap-1 mt-0.5">
                    <CalendarClock className="w-3 h-3" />
                    Out {relativeTime(c.checkedOutAt)}
                    {c.expectedReturnAt ? ` · due ${formatDate(c.expectedReturnAt, "MMM d")}` : ""}
                  </p>
                </div>
                {canCheckout && (
                  <Button size="sm" variant="outline" onClick={() => setReturning(c)}>
                    <Undo2 className="w-3.5 h-3.5" /> Return
                  </Button>
                )}
              </div>
            ))}
          </div>
        )}
      </SectionCard>

      <SectionCard title="Available tools" description="Search the tool crib">
        <div className="space-y-3">
          <div className="relative">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search tool #, name, or category…"
              className="h-9 pl-8 text-sm"
            />
          </div>

          <div className="max-h-64 overflow-y-auto rounded-lg border border-border divide-y divide-border">
            {matches.length === 0 ? (
              <p className="px-3 py-6 text-center text-xs text-muted-foreground">No available tools match.</p>
            ) : (
              matches.map((asset) => (
                <button
                  key={asset.id}
                  onClick={() => setSelectedAsset(asset)}
                  className={cn(
                    "w-full text-left px-3 py-2.5 flex items-center gap-2 transition-colors",
                    selectedAsset?.id === asset.id ? "bg-primary/10" : "hover:bg-accent/50"
                  )}
                >
                  <div className="min-w-0 flex-1">
                    <p className="font-mono text-xs text-primary">{asset.assetNumber}</p>
                    <p className="text-sm truncate">{asset.name}</p>
                    <p className="text-xs text-muted-foreground truncate">{asset.category || "Tool"}</p>
                  </div>
                </button>
              ))
            )}
          </div>

          {selectedAsset && (
            <div className="rounded-lg border border-border bg-muted/20 p-3 space-y-3">
              <p className="text-sm">
                <span className="font-mono text-xs text-primary">{selectedAsset.assetNumber}</span> · {selectedAsset.name}
              </p>
              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-1">
                  <Label className="text-xs">Expected return</Label>
                  <Input type="date" value={expectedReturn} onChange={(e) => setExpectedReturn(e.target.value)} className="h-8 text-xs" />
                </div>
                <div className="space-y-1">
                  <Label className="text-xs">Notes</Label>
                  <Input value={checkoutNotes} onChange={(e) => setCheckoutNotes(e.target.value)} className="h-8 text-xs" placeholder="Optional" />
                </div>
              </div>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" className="flex-1" onClick={() => setSelectedAsset(null)}>Cancel</Button>
                <Button size="sm" className="flex-1" onClick={handleCheckout} disabled={checkoutMut.isPending || !canCheckout}>
                  {checkoutMut.isPending ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Wrench className="w-3.5 h-3.5" />}
                  Check out
                </Button>
              </div>
            </div>
          )}
        </div>
      </SectionCard>

      {history.length > 0 && (
        <SectionCard title="Return history" noBodyPadding>
          <div className="divide-y divide-border">
            {history.slice(0, 10).map((c) => (
              <div key={c.id} className="flex items-center justify-between gap-3 px-4 py-2.5">
                <div className="min-w-0">
                  <p className="text-sm truncate">{c.assetName}</p>
                  <p className="text-xs text-muted-foreground font-mono">{c.assetNumber}</p>
                </div>
                <div className="text-right">
                  <p className="text-xs capitalize">{c.status} · {c.returnCondition}</p>
                  <p className="text-[11px] text-muted-foreground">{formatDate(c.actualReturnAt, "MMM d, yyyy")}</p>
                </div>
              </div>
            ))}
          </div>
        </SectionCard>
      )}

      <Dialog open={!!returning} onOpenChange={(open) => !open && setReturning(null)}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle className="text-base">Return tool</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <p className="text-sm">
              <span className="font-mono text-xs text-primary">{returning?.assetNumber}</span> · {returning?.assetName}
            </p>
            <div className="space-y-1">
              <Label className="text-xs">Condition</Label>
              <Select value={condition} onValueChange={setCondition}>
                <SelectTrigger className="h-9 text-sm"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {CONDITIONS.map((c) => <SelectItem key={c.value} value={c.value}>{c.label}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1">
              <Label className="text-xs">Notes</Label>
              <Textarea value={returnNotes} onChange={(e) => setReturnNotes(e.target.value)} rows={2} className="text-sm" />
            </div>
          </div>
          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setReturning(null)}>Cancel</Button>
            <Button onClick={handleReturn} disabled={returnMut.isPending}>
              {returnMut.isPending && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              Confirm return
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}