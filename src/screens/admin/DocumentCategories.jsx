import React, { useState } from "react";
import { Tags, Plus, Archive, RotateCcw, Globe, ShieldCheck, CalendarClock, Link2 } from "lucide-react";
import PageHeader from "@/components/shared/PageHeader";
import SectionCard from "@/components/shared/SectionCard";
import EmptyState from "@/components/shared/EmptyState";
import { TableSkeleton } from "@/components/shared/States";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useDocumentCategories } from "@/lib/hooks/useDocuments";
import { useToast } from "@/components/ui/use-toast";
import * as categoryService from "@/lib/services/categoryService";
import CategoryFormDialog from "@/components/documents/CategoryFormDialog";
import { useQueryClient } from "@tanstack/react-query";
import { useOrg } from "@/lib/org/OrgContext";

export default function DocumentCategories() {
  const { activeOrgId } = useOrg();
  const { data: categories, isLoading } = useDocumentCategories();
  const [showCreate, setShowCreate] = useState(false);
  const { toast } = useToast();
  const qc = useQueryClient();

  const allCats = [...(categories || [])].sort((a, b) => (a.sortOrder || 0) - (b.sortOrder || 0));

  const handleArchive = async (cat) => {
    const hasDocs = await categoryService.categoryHasDocuments(activeOrgId, cat.id);
    if (hasDocs) {
      toast({ title: "Cannot delete", description: "Documents still use this category. Archive it instead.", variant: "destructive" });
      return;
    }
    await categoryService.archiveCategory(cat.id);
    qc.invalidateQueries({ queryKey: ["doc-categories", activeOrgId] });
    toast({ title: "Category archived", description: `${cat.name} has been archived.` });
  };

  const handleUnarchive = async (cat) => {
    await categoryService.unarchiveCategory(cat.id);
    qc.invalidateQueries({ queryKey: ["doc-categories", activeOrgId] });
    toast({ title: "Category restored", description: `${cat.name} is now active.` });
  };

  const handleSeed = async () => {
    const result = await categoryService.seedDefaultCategories(activeOrgId);
    qc.invalidateQueries({ queryKey: ["doc-categories", activeOrgId] });
    if (result.skipped) {
      toast({ title: "Categories exist", description: `${result.count} categories already configured.` });
    } else {
      toast({ title: "Categories seeded", description: `${result.created} default categories created.` });
    }
  };

  return (
    <div className="space-y-4 max-w-4xl">
      <PageHeader
        title="Document Categories"
        description="Manage document classification categories for uploads, workflow routing, and portal visibility"
        icon={Tags}
        breadcrumbs={[{ label: "Administration", to: "/admin/settings" }, { label: "Document Categories" }]}
        actions={
          <>
            {allCats.length === 0 && (
              <Button variant="outline" onClick={handleSeed}>
                <Plus className="w-4 h-4" /> Seed Defaults
              </Button>
            )}
            <Button onClick={() => setShowCreate(true)}>
              <Plus className="w-4 h-4" /> New Category
            </Button>
          </>
        }
      />

      {isLoading ? <TableSkeleton rows={8} cols={5} /> : allCats.length === 0 ? (
        <SectionCard>
          <EmptyState
            icon={Tags}
            title="No categories yet"
            description="Document categories are required for uploads. Seed the 22 default categories or create your own."
            action={
              <div className="flex gap-2">
                <Button variant="outline" onClick={handleSeed}><Plus className="w-4 h-4" /> Seed Defaults</Button>
                <Button onClick={() => setShowCreate(true)}><Plus className="w-4 h-4" /> Create Category</Button>
              </div>
            }
          />
        </SectionCard>
      ) : (
        <SectionCard title={`${allCats.length} categories`} noBodyPadding>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border text-left text-xs text-muted-foreground">
                  <th className="px-4 py-2 font-medium">Category</th>
                  <th className="px-4 py-2 font-medium">Code</th>
                  <th className="px-4 py-2 font-medium">Settings</th>
                  <th className="px-4 py-2 font-medium">Status</th>
                  <th className="px-4 py-2 font-medium"></th>
                </tr>
              </thead>
              <tbody>
                {allCats.map((cat) => (
                  <tr key={cat.id} className="border-b border-border/50 hover:bg-muted/30">
                    <td className="px-4 py-3">
                      <span className="font-medium">{cat.name}</span>
                      {cat.description && <span className="block text-xs text-muted-foreground mt-0.5">{cat.description}</span>}
                    </td>
                    <td className="px-4 py-3"><code className="text-xs text-muted-foreground">{cat.code}</code></td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap gap-1">
                        {cat.isPortalVisible && <Badge variant="outline" className="text-[10px] gap-0.5"><Globe className="w-2.5 h-2.5" />Portal</Badge>}
                        {cat.requiresApproval && <Badge variant="outline" className="text-[10px] gap-0.5"><ShieldCheck className="w-2.5 h-2.5" />Approval</Badge>}
                        {cat.requiresExpirationDate && <Badge variant="outline" className="text-[10px] gap-0.5"><CalendarClock className="w-2.5 h-2.5" />Expiry</Badge>}
                        {cat.requiredRelationship && <Badge variant="outline" className="text-[10px] gap-0.5"><Link2 className="w-2.5 h-2.5" />{cat.requiredRelationship}</Badge>}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <Badge variant={cat.isActive === false ? "secondary" : "default"} className="text-[10px]">
                        {cat.isActive === false ? "Archived" : "Active"}
                      </Badge>
                    </td>
                    <td className="px-4 py-3">
                      {cat.isActive === false ? (
                        <Button variant="ghost" size="sm" onClick={() => handleUnarchive(cat)}>
                          <RotateCcw className="w-3.5 h-3.5" /> Restore
                        </Button>
                      ) : (
                        <Button variant="ghost" size="sm" onClick={() => handleArchive(cat)}>
                          <Archive className="w-3.5 h-3.5" /> Archive
                        </Button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </SectionCard>
      )}

      {showCreate && <CategoryFormDialog open={showCreate} onClose={() => setShowCreate(false)} />}
    </div>
  );
}