import React, { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Loader2 } from "lucide-react";
import { useCreateFolder, useRenameFolder, useFolders } from "@/lib/hooks/useFolders";
import { useOrg } from "@/lib/org/OrgContext";
import { useToast } from "@/components/ui/use-toast";

export default function FolderFormDialog({ open, onClose, folder = null, defaultParentId = null }) {
  const { activeOrgId } = useOrg();
  const { data: allFolders } = useFolders();
  const createFolder = useCreateFolder();
  const renameFolder = useRenameFolder();
  const { toast } = useToast();

  const [name, setName] = useState("");
  const [parentId, setParentId] = useState(defaultParentId || "");
  const [description, setDescription] = useState("");
  const [color, setColor] = useState("blue");
  const [error, setError] = useState("");

  useEffect(() => {
    if (open) {
      setName(folder?.name || "");
      setParentId(folder?.parentId || defaultParentId || "");
      setDescription(folder?.description || "");
      setColor(folder?.color || "blue");
      setError("");
    }
  }, [open, folder, defaultParentId]);

  const isEditing = !!folder;

  const handleSubmit = async () => {
    if (!name.trim()) {
      setError("Folder name is required.");
      return;
    }
    setError("");
    try {
      if (isEditing) {
        await renameFolder.mutateAsync({ id: folder.id, name: name.trim() });
        toast({ title: "Folder renamed", description: `${name} has been updated.` });
      } else {
        await createFolder.mutateAsync({
          organizationId: activeOrgId,
          name: name.trim(),
          parentId: parentId || null,
          description: description.trim(),
          color,
          isArchived: false,
          documentCount: 0,
          childCount: 0,
        });
        toast({ title: "Folder created", description: `${name} has been created.` });
      }
      handleClose();
    } catch (err) {
      setError(err.message || "Failed to save folder.");
    }
  };

  const handleClose = () => {
    setName(""); setParentId(""); setDescription(""); setColor("blue"); setError("");
    onClose();
  };

  // Filter out the folder itself and its descendants from the parent list
  const availableParents = (allFolders || []).filter((f) => {
    if (isEditing && f.id === folder.id) return false;
    if (isEditing && f.path && folder.path && f.path.startsWith(folder.path)) return false;
    return !f.isArchived;
  });

  return (
    <Dialog open={open} onOpenChange={(v) => !v && handleClose()}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>{isEditing ? "Rename Folder" : "New Folder"}</DialogTitle>
        </DialogHeader>
        <div className="space-y-4 py-2">
          <div className="space-y-1.5">
            <Label>Folder Name *</Label>
            <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Customer Files" />
          </div>
          {!isEditing && (
            <div className="space-y-1.5">
              <Label>Parent Folder</Label>
              <select value={parentId} onChange={(e) => setParentId(e.target.value)} className="h-9 w-full rounded-md border border-input bg-transparent px-3 text-sm">
                <option value="">— Root (no parent) —</option>
                {availableParents.map((f) => <option key={f.id} value={f.id}>{f.path || f.name}</option>)}
              </select>
            </div>
          )}
          <div className="space-y-1.5">
            <Label>Description</Label>
            <Textarea value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Optional description" rows={2} />
          </div>
          {!isEditing && (
            <div className="space-y-1.5">
              <Label>Color</Label>
              <div className="flex gap-2">
                {["blue", "green", "amber", "purple", "red", "cyan"].map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setColor(c)}
                    className={`w-7 h-7 rounded-full border-2 transition-all ${color === c ? "border-foreground scale-110" : "border-transparent"}`}
                    style={{
                      background: c === "blue" ? "#3b82f6" : c === "green" ? "#10b981" : c === "amber" ? "#f59e0b" : c === "purple" ? "#a855f7" : c === "red" ? "#ef4444" : "#06b6d4",
                    }}
                  />
                ))}
              </div>
            </div>
          )}
          {error && <p className="text-sm text-destructive">{error}</p>}
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={handleClose}>Cancel</Button>
          <Button onClick={handleSubmit} disabled={createFolder.isPending || renameFolder.isPending}>
            {(createFolder.isPending || renameFolder.isPending) && <Loader2 className="w-4 h-4 animate-spin" />}
            {isEditing ? "Save" : "Create"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}