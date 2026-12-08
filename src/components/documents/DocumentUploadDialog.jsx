import React, { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Upload, Loader2, Plus, AlertCircle } from "lucide-react";
import { useCreateDocument } from "@/lib/hooks/useDocuments";
import { useToast } from "@/components/ui/use-toast";
import { base44 } from "@/api/base44Client";
import SmartSelect from "@/components/documents/SmartSelect";
import CategoryFormDialog from "@/components/documents/CategoryFormDialog";

export default function DocumentUploadDialog({ open, onClose, categories = [], folders = [], orgId }) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [folderId, setFolderId] = useState("");
  const [confidentialityLevel, setConfidentialityLevel] = useState("internal");
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [errors, setErrors] = useState({});
  const [showCategoryForm, setShowCategoryForm] = useState(false);
  const createDoc = useCreateDocument();
  const { toast } = useToast();

  const activeCategories = categories.filter((c) => c.isActive !== false);
  const categoryOptions = activeCategories.map((c) => ({ id: c.id, label: c.name }));
  const folderOptions = folders.filter((f) => !f.isArchived).map((f) => ({ id: f.id, label: f.path || f.name }));

  const reset = () => {
    setTitle(""); setDescription(""); setCategoryId(""); setFolderId("");
    setConfidentialityLevel("internal"); setFile(null); setErrors({});
  };

  const handleClose = () => { reset(); onClose(); };

  const validate = () => {
    const errs = {};
    if (!title.trim()) errs.title = "Document title is required.";
    if (!categoryId) errs.category = "Document category is required.";
    if (!file) errs.file = "File is required.";
    // Check if selected category is still active
    if (categoryId) {
      const cat = categories.find((c) => c.id === categoryId);
      if (cat && cat.isActive === false) errs.category = "The selected category is inactive.";
    }
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async () => {
    if (!validate()) return;
    setUploading(true);
    try {
      const { file_url } = await base44.integrations.Core.UploadFile({ file });
      const category = categories.find((c) => c.id === categoryId);
      const now = new Date();
      const docNumber = `DOC-${now.getFullYear()}-${String(now.getTime()).slice(-6)}`;
      await createDoc.mutateAsync({
        organizationId: orgId,
        documentNumber: docNumber,
        title,
        description,
        categoryId,
        categoryName: category?.name,
        folderId: folderId || null,
        status: "draft",
        confidentialityLevel,
        fileType: file.name.split(".").pop()?.toUpperCase() || "FILE",
        mimeType: file.type,
        fileSize: file.size,
        fileUrl: file_url,
        fileName: file.name,
        storageLocation: file_url,
        currentVersion: 1,
        versionCount: 1,
        ocrStatus: "pending",
        isDeleted: false,
        viewCount: 0,
        downloadCount: 0,
        shareCount: 0,
        tags: [],
      });
      toast({ title: "Document uploaded", description: `${title} has been uploaded successfully.` });
      handleClose();
    } catch (err) {
      toast({ title: "Upload failed", description: err.message, variant: "destructive" });
    } finally {
      setUploading(false);
    }
  };

  const handleCategoryCreated = (newCategory) => {
    // Preselect the newly created category
    setCategoryId(newCategory.id);
    toast({ title: "Category selected", description: `${newCategory.name} is now selected for this document.` });
  };

  return (
    <>
      <Dialog open={open} onOpenChange={(v) => !v && handleClose()}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Upload Document</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2 max-h-[60vh] overflow-y-auto">
            <div className="space-y-1.5">
              <Label>Document Title *</Label>
              <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Enter document title" className={errors.title ? "border-destructive" : ""} />
              {errors.title && <p className="text-xs text-destructive flex items-center gap-1"><AlertCircle className="w-3 h-3" />{errors.title}</p>}
            </div>
            <div className="space-y-1.5">
              <Label>Description</Label>
              <Textarea value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Brief description" rows={2} />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label>Category * <span className="text-xs text-muted-foreground">(required)</span></Label>
                <SmartSelect
                  value={categoryId}
                  onChange={setCategoryId}
                  options={categoryOptions}
                  placeholder="Select category..."
                  onCreate={() => setShowCategoryForm(true)}
                  createLabel="Create Category"
                  emptyMessage="No categories available. Create one to get started."
                  className={errors.category ? "border-destructive" : ""}
                />
                {errors.category && <p className="text-xs text-destructive flex items-center gap-1"><AlertCircle className="w-3 h-3" />{errors.category}</p>}
              </div>
              <div className="space-y-1.5">
                <Label>Folder <span className="text-xs text-muted-foreground">(optional)</span></Label>
                <SmartSelect
                  value={folderId}
                  onChange={setFolderId}
                  options={folderOptions}
                  placeholder="— Unfiled —"
                  emptyMessage="No folders available."
                />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label>Confidentiality</Label>
              <select value={confidentialityLevel} onChange={(e) => setConfidentialityLevel(e.target.value)} className="h-9 w-full rounded-md border border-input bg-transparent px-3 text-sm">
                <option value="public">Public</option>
                <option value="internal">Internal</option>
                <option value="confidential">Confidential</option>
                <option value="restricted">Restricted</option>
                <option value="financial">Financial</option>
                <option value="legal">Legal</option>
              </select>
            </div>
            <div className="space-y-1.5">
              <Label>File *</Label>
              <div className={`border-2 border-dashed rounded-lg p-4 text-center transition-colors ${errors.file ? "border-destructive" : "border-border hover:border-primary/50"}`}>
                <input type="file" onChange={(e) => setFile(e.target.files?.[0])} className="hidden" id="file-input" />
                <label htmlFor="file-input" className="cursor-pointer flex flex-col items-center gap-2">
                  <Upload className="w-5 h-5 text-muted-foreground" />
                  <span className="text-sm text-muted-foreground">{file ? file.name : "Click to select file"}</span>
                </label>
              </div>
              {errors.file && <p className="text-xs text-destructive flex items-center gap-1"><AlertCircle className="w-3 h-3" />{errors.file}</p>}
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={handleClose}>Cancel</Button>
            <Button onClick={handleSubmit} disabled={uploading}>
              {uploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
              Upload
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      {showCategoryForm && (
        <CategoryFormDialog
          open={showCategoryForm}
          onClose={() => setShowCategoryForm(false)}
          onCreated={handleCategoryCreated}
        />
      )}
    </>
  );
}