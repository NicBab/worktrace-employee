import React, { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Loader2 } from "lucide-react";
import { useCreateDocumentCategory, useDocumentCategories } from "@/lib/hooks/useDocuments";
import { useOrg } from "@/lib/org/OrgContext";
import { useToast } from "@/components/ui/use-toast";

export default function CategoryFormDialog({ open, onClose, onCreated = null }) {
  const { activeOrgId } = useOrg();
  const { data: existingCategories } = useDocumentCategories();
  const createCategory = useCreateDocumentCategory();
  const { toast } = useToast();

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [icon, setIcon] = useState("File");
  const [isPortalVisible, setIsPortalVisible] = useState(true);
  const [requiresApproval, setRequiresApproval] = useState(false);
  const [requiresExpirationDate, setRequiresExpirationDate] = useState(false);
  const [requiredRelationship, setRequiredRelationship] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (open) {
      setName(""); setDescription(""); setIcon("File");
      setIsPortalVisible(true); setRequiresApproval(false);
      setRequiresExpirationDate(false); setRequiredRelationship(""); setError("");
    }
  }, [open]);

  const handleSubmit = async () => {
    if (!name.trim()) {
      setError("Category name is required.");
      return;
    }
    // Check for duplicate name
    if ((existingCategories || []).some((c) => c.name.toLowerCase() === name.trim().toLowerCase())) {
      setError("A category with this name already exists.");
      return;
    }
    setError("");
    try {
      const code = name.trim().toUpperCase().replace(/[^A-Z0-9]+/g, "_").replace(/^_|_$/g, "");
      const sortOrder = (existingCategories || []).length > 0
        ? Math.max(...(existingCategories || []).map((c) => c.sortOrder || 0)) + 10
        : 0;
      const result = await createCategory.mutateAsync({
        organizationId: activeOrgId,
        name: name.trim(),
        code,
        description: description.trim(),
        iconName: icon,
        isActive: true,
        isPortalVisible,
        requiresApproval,
        requiresExpirationDate,
        requiredRelationship: requiredRelationship || undefined,
        sortOrder,
        displayOrder: sortOrder,
      });
      toast({ title: "Category created", description: `${name} is now available.` });
      if (onCreated) onCreated(result);
      handleClose();
    } catch (err) {
      setError(err.message || "Failed to create category.");
    }
  };

  const handleClose = () => {
    setName(""); setDescription(""); setIcon("File");
    setIsPortalVisible(true); setRequiresApproval(false);
    setRequiresExpirationDate(false); setRequiredRelationship(""); setError("");
    onClose();
  };

  const ICON_OPTIONS = ["File", "FileText", "FileSignature", "Calculator", "ShoppingCart", "Receipt", "ClipboardList", "ShieldCheck", "HardHat", "BookOpen", "Search", "FileCheck", "Award", "GraduationCap", "Wrench", "Gauge", "Shield", "PenTool", "Camera", "Mail", "FolderCheck"];

  return (
    <Dialog open={open} onOpenChange={(v) => !v && handleClose()}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Create Category</DialogTitle>
        </DialogHeader>
        <div className="space-y-4 py-2 max-h-[60vh] overflow-y-auto">
          <div className="space-y-1.5">
            <Label>Category Name *</Label>
            <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Safety Procedure" />
          </div>
          <div className="space-y-1.5">
            <Label>Description</Label>
            <Textarea value={description} onChange={(e) => setDescription(e.target.value)} placeholder="What types of documents use this category?" rows={2} />
          </div>
          <div className="space-y-1.5">
            <Label>Icon</Label>
            <select value={icon} onChange={(e) => setIcon(e.target.value)} className="h-9 w-full rounded-md border border-input bg-transparent px-3 text-sm">
              {ICON_OPTIONS.map((ic) => <option key={ic} value={ic}>{ic}</option>)}
            </select>
          </div>
          <div className="space-y-2">
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={isPortalVisible} onChange={(e) => setIsPortalVisible(e.target.checked)} className="rounded" />
              <span>Visible in Customer Portal</span>
            </label>
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={requiresApproval} onChange={(e) => setRequiresApproval(e.target.checked)} className="rounded" />
              <span>Requires Approval</span>
            </label>
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={requiresExpirationDate} onChange={(e) => setRequiresExpirationDate(e.target.checked)} className="rounded" />
              <span>Requires Expiration Date</span>
            </label>
          </div>
          <div className="space-y-1.5">
            <Label>Required Relationship</Label>
            <select value={requiredRelationship} onChange={(e) => setRequiredRelationship(e.target.value)} className="h-9 w-full rounded-md border border-input bg-transparent px-3 text-sm">
              <option value="">None</option>
              <option value="CUSTOMER">Customer</option>
              <option value="PROJECT">Project</option>
              <option value="ASSET">Asset</option>
              <option value="EMPLOYEE">Employee</option>
            </select>
          </div>
          {error && <p className="text-sm text-destructive">{error}</p>}
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={handleClose}>Cancel</Button>
          <Button onClick={handleSubmit} disabled={createCategory.isPending}>
            {createCategory.isPending && <Loader2 className="w-4 h-4 animate-spin" />}
            Create Category
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}