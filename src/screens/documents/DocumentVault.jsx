import React, { useState, useMemo } from "react";
import { Link } from "react-router-dom";
import { FileText, FolderOpen, Upload, Clock, ShieldAlert, Workflow, AlertTriangle, FileCheck, FolderInput } from "lucide-react";
import PageHeader from "@/components/shared/PageHeader";
import SectionCard from "@/components/shared/SectionCard";
import EmptyState from "@/components/shared/EmptyState";
import SearchInput from "@/components/shared/SearchInput";
import { TableSkeleton } from "@/components/shared/States";
import KpiCard from "@/components/shared/KpiCard";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { DocumentStatusBadge, ConfidentialityBadge, OcrStatusBadge } from "@/components/documents/DocumentBadges";
import { useDocuments, useDocumentCategories, useDocumentKpis, usePermits, useIncidentReports } from "@/lib/hooks/useDocuments";
import { useFolders, useDeleteFolder, useArchiveFolder, useMoveDocumentToFolder } from "@/lib/hooks/useFolders";
import { useOrg } from "@/lib/org/OrgContext";
import { formatDate, formatNumber } from "@/lib/format";
import DocumentUploadDialog from "@/components/documents/DocumentUploadDialog";
import FolderFormDialog from "@/components/documents/FolderFormDialog";
import FolderTree from "@/components/documents/FolderTree";
import { useToast } from "@/components/ui/use-toast";

export default function DocumentVault() {
  const { activeOrgId } = useOrg();
  const { toast } = useToast();
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [ocrFilter, setOcrFilter] = useState("");
  const [folderFilter, setFolderFilter] = useState("all");
  const [showUpload, setShowUpload] = useState(false);
  const [showFolderForm, setShowFolderForm] = useState(false);
  const [editingFolder, setEditingFolder] = useState(null);
  const [moveTargetDoc, setMoveTargetDoc] = useState(null);

  const { data: kpis } = useDocumentKpis();
  const { data: categories } = useDocumentCategories();
  const { data: documents, isLoading } = useDocuments({ search, categoryId: categoryFilter, status: statusFilter, ocrStatus: ocrFilter });
  const { data: permits } = usePermits({ status: "active" });
  const { data: incidents } = useIncidentReports();
  const { data: folders } = useFolders();

  const deleteFolder = useDeleteFolder();
  const archiveFolder = useArchiveFolder();
  const moveDocument = useMoveDocumentToFolder();

  const allDocs = documents || [];

  // Filter by folder selection
  const folderFiltered = useMemo(() => {
    if (folderFilter === "all") return allDocs;
    if (folderFilter === "unfiled") return allDocs.filter((d) => !d.folderId);
    if (folderFilter === "recent") return [...allDocs].sort((a, b) => new Date(b.created_date) - new Date(a.created_date)).slice(0, 20);
    if (folderFilter === "archived") return allDocs.filter((d) => d.status === "archived");
    return allDocs.filter((d) => d.folderId === folderFilter);
  }, [allDocs, folderFilter]);

  // Document counts per folder
  const folderDocCounts = useMemo(() => {
    const counts = {};
    allDocs.forEach((d) => {
      if (d.folderId) counts[d.folderId] = (counts[d.folderId] || 0) + 1;
    });
    return counts;
  }, [allDocs]);

  const expiringPermits = useMemo(() => {
    const future = new Date(); future.setDate(future.getDate() + 30);
    return (permits || []).filter((p) => p.expirationDate && new Date(p.expirationDate) <= future);
  }, [permits]);

  const openIncidents = useMemo(() => (incidents || []).filter((i) => i.status !== "closed" && i.status !== "cancelled"), [incidents]);

  const stats = [
    { label: "Total Documents", value: formatNumber(kpis?.totalDocuments || 0), icon: FileText, color: "text-blue-400" },
    { label: "Expiring Soon", value: formatNumber(kpis?.expiringSoon || 0), icon: Clock, color: "text-amber-400" },
    { label: "Active Workflows", value: formatNumber(kpis?.activeWorkflows || 0), icon: Workflow, color: "text-purple-400" },
    { label: "Pending Approvals", value: formatNumber(kpis?.pendingApprovals || 0), icon: FileCheck, color: "text-blue-400" },
    { label: "Legal Holds", value: formatNumber(kpis?.legalHolds || 0), icon: ShieldAlert, color: "text-red-400" },
    { label: "Open Incidents", value: formatNumber(kpis?.openIncidents || 0), icon: AlertTriangle, color: "text-red-400" },
  ];

  const handleDeleteFolder = async (folder) => {
    try {
      await deleteFolder.mutateAsync({ id: folder.id, orgId: activeOrgId });
      toast({ title: "Folder deleted", description: `${folder.name} has been removed.` });
      setFolderFilter("all");
    } catch (err) {
      toast({ title: "Cannot delete folder", description: err.message, variant: "destructive" });
    }
  };

  const handleArchiveFolder = async (folder) => {
    await archiveFolder.mutateAsync({ id: folder.id });
    toast({ title: "Folder archived", description: `${folder.name} has been archived.` });
    setFolderFilter("all");
  };

  const handleMoveDocument = async (docId, folderId) => {
    await moveDocument.mutateAsync({ documentId: docId, folderId });
    toast({ title: "Document moved", description: "The document has been moved to the selected folder." });
    setMoveTargetDoc(null);
  };

  const categoryOptions = (categories || []).map((c) => ({ id: c.id, label: c.name }));
  const folderOptions = (folders || []).map((f) => ({ id: f.id, label: f.path || f.name }));

  return (
    <div className="space-y-4">
      <PageHeader
        title="Document Vault"
        description="Enterprise document management with folders, categories, versioning, OCR, and compliance"
        icon={FolderOpen}
        actions={
          <>
            <Button variant="outline" onClick={() => setShowFolderForm(true)}>
              <FolderOpen className="w-4 h-4" /> New Folder
            </Button>
            <Button onClick={() => setShowUpload(true)}>
              <Upload className="w-4 h-4" /> Upload Document
            </Button>
          </>
        }
      />

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
        {stats.map((s) => <KpiCard key={s.label} label={s.label} value={s.value} icon={s.icon} iconColor={s.color} />)}
      </div>

      {(expiringPermits.length > 0 || openIncidents.length > 0) && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {expiringPermits.length > 0 && (
            <SectionCard title="Permits Expiring (30 days)" bodyClassName="space-y-2">
              {expiringPermits.slice(0, 5).map((p) => (
                <Link key={p.id} to="/documents" className="block text-sm hover:text-primary">
                  <span className="font-medium">{p.permitNumber}</span> — {p.title} (expires {formatDate(p.expirationDate)})
                </Link>
              ))}
            </SectionCard>
          )}
          {openIncidents.length > 0 && (
            <SectionCard title="Open Incidents" bodyClassName="space-y-2">
              {openIncidents.slice(0, 5).map((i) => (
                <Link key={i.id} to="/documents" className="block text-sm hover:text-primary">
                  <span className="font-medium">{i.incidentNumber}</span> — {i.title} ({i.incidentType})
                </Link>
              ))}
            </SectionCard>
          )}
        </div>
      )}

      {/* Two-panel layout: Folders sidebar + Documents table */}
      <div className="flex gap-4">
        {/* Folder sidebar */}
        <div className="w-64 shrink-0 wt-surface hidden md:block" style={{ minHeight: "400px" }}>
          <FolderTree
            folders={folders || []}
            selectedFolderId={folderFilter}
            onSelectFolder={setFolderFilter}
            onCreateFolder={() => { setEditingFolder(null); setShowFolderForm(true); }}
            onRenameFolder={(f) => { setEditingFolder(f); setShowFolderForm(true); }}
            onArchiveFolder={handleArchiveFolder}
            onDeleteFolder={handleDeleteFolder}
            documentCounts={folderDocCounts}
          />
        </div>

        {/* Documents panel */}
        <div className="flex-1 min-w-0">
          <SectionCard
            title={folderFilter === "all" ? "All Documents" : folderFilter === "unfiled" ? "Unfiled" : folderFilter === "recent" ? "Recent" : folderFilter === "archived" ? "Archived" : (folders || []).find((f) => f.id === folderFilter)?.name || "Documents"}
            description={`${folderFiltered.length} documents`}
            actions={
              <div className="flex flex-wrap items-center gap-2">
                <SearchInput value={search} onChange={setSearch} placeholder="Search documents, OCR, tags..." className="w-48" />
                <select value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)} className="h-9 rounded-md border border-input bg-transparent px-3 text-sm">
                  <option value="">All Categories</option>
                  {(categories || []).map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
                <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="h-9 rounded-md border border-input bg-transparent px-3 text-sm">
                  <option value="">All Statuses</option>
                  <option value="draft">Draft</option>
                  <option value="pending_approval">Pending Approval</option>
                  <option value="approved">Approved</option>
                  <option value="completed">Completed</option>
                  <option value="archived">Archived</option>
                </select>
                <select value={ocrFilter} onChange={(e) => setOcrFilter(e.target.value)} className="h-9 rounded-md border border-input bg-transparent px-3 text-sm">
                  <option value="">All OCR</option>
                  <option value="completed">OCR Completed</option>
                  <option value="pending">OCR Pending</option>
                  <option value="failed">OCR Failed</option>
                  <option value="not_required">Not Required</option>
                </select>
              </div>
            }
            noBodyPadding
          >
            {isLoading ? <TableSkeleton rows={8} cols={6} /> : folderFiltered.length === 0 ? (
              <EmptyState icon={FileText} title="No documents found" description="Upload your first document to get started." action={<Button onClick={() => setShowUpload(true)}><Upload className="w-4 h-4" /> Upload Document</Button>} />
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-border text-left text-xs text-muted-foreground">
                      <th className="px-4 py-2 font-medium">Document</th>
                      <th className="px-4 py-2 font-medium">Category</th>
                      <th className="px-4 py-2 font-medium">Folder</th>
                      <th className="px-4 py-2 font-medium">Status</th>
                      <th className="px-4 py-2 font-medium">OCR</th>
                      <th className="px-4 py-2 font-medium">Uploaded</th>
                      <th className="px-4 py-2 font-medium"></th>
                    </tr>
                  </thead>
                  <tbody>
                    {folderFiltered.map((doc) => (
                      <tr key={doc.id} className="border-b border-border/50 hover:bg-muted/30 transition-colors group">
                        <td className="px-4 py-3">
                          <Link to={`/documents/${doc.id}`} className="block">
                            <span className="font-medium text-foreground hover:text-primary">{doc.title}</span>
                            <span className="block text-xs text-muted-foreground font-mono">{doc.documentNumber}</span>
                          </Link>
                        </td>
                        <td className="px-4 py-3"><Badge variant="secondary" className="text-[10px]">{doc.categoryName || "—"}</Badge></td>
                        <td className="px-4 py-3 text-muted-foreground text-xs">
                          {doc.folderId ? (folders || []).find((f) => f.id === doc.folderId)?.name || "—" : <span className="text-muted-foreground/50">Unfiled</span>}
                        </td>
                        <td className="px-4 py-3"><DocumentStatusBadge status={doc.status} /></td>
                        <td className="px-4 py-3"><OcrStatusBadge status={doc.ocrStatus} /></td>
                        <td className="px-4 py-3 text-muted-foreground">{formatDate(doc.created_date)}</td>
                        <td className="px-4 py-3">
                          {moveTargetDoc === doc.id ? (
                            <select
                              autoFocus
                              value=""
                              onChange={(e) => { if (e.target.value) handleMoveDocument(doc.id, e.target.value); else setMoveTargetDoc(null); }}
                              className="h-8 rounded-md border border-input bg-transparent px-2 text-xs"
                            >
                              <option value="">Cancel</option>
                              <option value="unfiled">— Unfiled —</option>
                              {(folders || []).filter((f) => !f.isArchived).map((f) => <option key={f.id} value={f.id}>{f.name}</option>)}
                            </select>
                          ) : (
                            <button onClick={() => setMoveTargetDoc(doc.id)} className="opacity-0 group-hover:opacity-100 text-muted-foreground hover:text-primary transition-opacity">
                              <FolderInput className="w-4 h-4" />
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </SectionCard>
        </div>
      </div>

      {showUpload && <DocumentUploadDialog open={showUpload} onClose={() => setShowUpload(false)} categories={categories || []} folders={folders || []} orgId={activeOrgId} />}
      {showFolderForm && <FolderFormDialog open={showFolderForm} onClose={() => { setShowFolderForm(false); setEditingFolder(null); }} folder={editingFolder} />}
    </div>
  );
}