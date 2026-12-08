import React, { useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft, FileText, Download, Share2, History, Tag, Link2, Shield, MessageSquare,
  GitBranch, Eye, CheckCircle, Lock, Unlock, Archive, Trash2, AlertTriangle
} from "lucide-react";
import PageHeader from "@/components/shared/PageHeader";
import SectionCard from "@/components/shared/SectionCard";
import EmptyState from "@/components/shared/EmptyState";
import { TableSkeleton } from "@/components/shared/States";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import {
  DocumentStatusBadge, ConfidentialityBadge, OcrStatusBadge, AuditActionBadge, RelationshipTypeBadge, SharePermissionBadge,
} from "@/components/documents/DocumentBadges";
import {
  useDocument, useDocumentVersions, useDocumentRelationships, useDocumentAudit, useDocumentShares, useDocumentComments,
  useUpdateDocument, useDeleteDocument,
} from "@/lib/hooks/useDocuments";
import { formatDate, formatNumber } from "@/lib/format";

export default function DocumentDetail() {
  const { id } = useParams();
  const { data: doc, isLoading } = useDocument(id);
  const { data: versions, isLoading: vLoading } = useDocumentVersions(id);
  const { data: relationships, isLoading: rLoading } = useDocumentRelationships(id);
  const { data: audit, isLoading: aLoading } = useDocumentAudit(id);
  const { data: shares, isLoading: sLoading } = useDocumentShares(id);
  const { data: comments, isLoading: cLoading } = useDocumentComments(id);
  const updateDoc = useUpdateDocument();
  const deleteDoc = useDeleteDocument();

  if (isLoading) return <TableSkeleton rows={10} cols={4} />;
  if (!doc) return <EmptyState icon={FileText} title="Document not found" />;

  const isCheckedOut = !!doc.checkedOutByMembershipId;

  const handleCheckOut = () => updateDoc.mutate({ id, data: { status: "checked_out", checkedOutAt: new Date().toISOString() } });
  const handleCheckIn = () => updateDoc.mutate({ id, data: { status: "draft", checkedOutByMembershipId: null, checkedOutAt: null } });
  const handleArchive = () => updateDoc.mutate({ id, data: { status: "archived", isImmutable: true } });
  const handleDelete = () => { if (confirm("Delete this document? It will be soft-deleted.")) deleteDoc.mutate(id); };

  return (
    <div className="space-y-4">
      <PageHeader
        breadcrumbs={[{ label: "Document Vault", to: "/documents" }, { label: doc.documentNumber }]}
        title={doc.title}
        description={doc.description}
        icon={FileText}
        actions={
          <>
            <Button variant="outline" asChild>
              <Link to="/documents"><ArrowLeft className="w-4 h-4" /> Back</Link>
            </Button>
            <Button variant="outline" onClick={() => window.open(doc.fileUrl, "_blank")}>
              <Download className="w-4 h-4" /> Download
            </Button>
            <Button variant="outline" onClick={handleCheckOut} disabled={isCheckedOut}>
              {isCheckedOut ? <Lock className="w-4 h-4" /> : <Unlock className="w-4 h-4" />}
              {isCheckedOut ? "Checked Out" : "Check Out"}
            </Button>
            {isCheckedOut && <Button variant="outline" onClick={handleCheckIn}><CheckCircle className="w-4 h-4" /> Check In</Button>}
            <Button variant="outline" onClick={handleArchive}><Archive className="w-4 h-4" /> Archive</Button>
            <Button variant="destructive" onClick={handleDelete}><Trash2 className="w-4 h-4" /></Button>
          </>
        }
      />

      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-3">
        <div className="wt-surface p-3"><p className="text-xs text-muted-foreground">Status</p><div className="mt-1"><DocumentStatusBadge status={doc.status} /></div></div>
        <div className="wt-surface p-3"><p className="text-xs text-muted-foreground">Confidentiality</p><div className="mt-1"><ConfidentialityBadge status={doc.confidentialityLevel} /></div></div>
        <div className="wt-surface p-3"><p className="text-xs text-muted-foreground">OCR Status</p><div className="mt-1"><OcrStatusBadge status={doc.ocrStatus} /></div></div>
        <div className="wt-surface p-3"><p className="text-xs text-muted-foreground">Version</p><p className="text-sm font-medium">v{doc.currentVersion} of {doc.versionCount}</p></div>
        <div className="wt-surface p-3"><p className="text-xs text-muted-foreground">File Type</p><p className="text-sm font-medium">{doc.fileType || "—"}</p></div>
        <div className="wt-surface p-3"><p className="text-xs text-muted-foreground">File Size</p><p className="text-sm font-medium">{doc.fileSize ? formatNumber(doc.fileSize / 1024) + " KB" : "—"}</p></div>
      </div>

      <Tabs defaultValue="overview">
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="versions"><GitBranch className="w-3.5 h-3.5 mr-1" /> Versions ({(versions || []).length})</TabsTrigger>
          <TabsTrigger value="relationships"><Link2 className="w-3.5 h-3.5 mr-1" /> Relationships ({(relationships || []).length})</TabsTrigger>
          <TabsTrigger value="shares"><Share2 className="w-3.5 h-3.5 mr-1" /> Shares ({(shares || []).length})</TabsTrigger>
          <TabsTrigger value="comments"><MessageSquare className="w-3.5 h-3.5 mr-1" /> Comments ({(comments || []).length})</TabsTrigger>
          <TabsTrigger value="audit"><History className="w-3.5 h-3.5 mr-1" /> Audit Trail</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <SectionCard title="Document Details">
              <dl className="grid grid-cols-2 gap-3 text-sm">
                <div><dt className="text-xs text-muted-foreground">Document Number</dt><dd className="font-mono">{doc.documentNumber}</dd></div>
                <div><dt className="text-xs text-muted-foreground">Category</dt><dd>{doc.categoryName || "—"}</dd></div>
                <div><dt className="text-xs text-muted-foreground">Owner</dt><dd>{doc.ownerName || "—"}</dd></div>
                <div><dt className="text-xs text-muted-foreground">Uploaded By</dt><dd>{doc.uploadedByName || "—"}</dd></div>
                <div><dt className="text-xs text-muted-foreground">Created</dt><dd>{formatDate(doc.created_date)}</dd></div>
                <div><dt className="text-xs text-muted-foreground">Modified</dt><dd>{formatDate(doc.updated_date)}</dd></div>
                <div><dt className="text-xs text-muted-foreground">Expiration</dt><dd>{doc.expirationDate ? formatDate(doc.expirationDate) : "—"}</dd></div>
                <div><dt className="text-xs text-muted-foreground">Effective Date</dt><dd>{doc.effectiveDate ? formatDate(doc.effectiveDate) : "—"}</dd></div>
                <div><dt className="text-xs text-muted-foreground">Legal Hold</dt><dd>{doc.isLegalHold ? <span className="text-red-400">Yes</span> : "No"}</dd></div>
                <div><dt className="text-xs text-muted-foreground">Immutable</dt><dd>{doc.isImmutable ? "Yes" : "No"}</dd></div>
              </dl>
            </SectionCard>
            <SectionCard title="Tags & Metadata">
              <div className="space-y-3">
                <div>
                  <p className="text-xs text-muted-foreground mb-1">Tags</p>
                  <div className="flex flex-wrap gap-1.5">
                    {(doc.tags || []).length === 0 ? <span className="text-sm text-muted-foreground">No tags</span> : doc.tags.map((t) => (
                      <span key={t} className="inline-flex items-center gap-1 rounded-md bg-muted px-2 py-0.5 text-xs"><Tag className="w-3 h-3" />{t}</span>
                    ))}
                  </div>
                </div>
                {doc.metadataJson && (
                  <div>
                    <p className="text-xs text-muted-foreground mb-1">Custom Metadata</p>
                    <pre className="text-xs bg-muted/30 rounded p-2 overflow-x-auto">{JSON.stringify(JSON.parse(doc.metadataJson), null, 2)}</pre>
                  </div>
                )}
              </div>
            </SectionCard>
          </div>

          {doc.ocrStatus === "completed" && doc.ocrText && (
            <SectionCard title="OCR Extracted Text">
              <pre className="text-xs whitespace-pre-wrap font-mono bg-muted/30 rounded p-3 max-h-64 overflow-y-auto">{doc.ocrText}</pre>
            </SectionCard>
          )}
          {doc.ocrStatus === "pending" && (
            <SectionCard title="OCR Processing">
              <div className="flex items-center gap-2 text-sm text-muted-foreground"><Eye className="w-4 h-4 animate-pulse" /> OCR processing is pending for this document.</div>
            </SectionCard>
          )}
        </TabsContent>

        <TabsContent value="versions">
          <SectionCard title="Version History" noBodyPadding>
            {vLoading ? <TableSkeleton rows={4} cols={4} /> : (versions || []).length === 0 ? <EmptyState icon={GitBranch} title="No versions" /> : (
              <div className="divide-y divide-border">
                {(versions || []).map((v) => (
                  <div key={v.id} className="p-4 flex items-center justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-medium text-sm">Version {v.versionNumber}</span>
                        {v.isCurrent && <span className="text-xs bg-green-500/10 text-green-400 px-1.5 py-0.5 rounded">Current</span>}
                        {v.isArchived && <span className="text-xs bg-muted text-muted-foreground px-1.5 py-0.5 rounded">Archived</span>}
                      </div>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        {v.uploadedByName || "—"} · {formatDate(v.created_date)}
                        {v.changeSummary && ` · ${v.changeSummary}`}
                      </p>
                      {v.versionComment && <p className="text-xs mt-1">{v.versionComment}</p>}
                    </div>
                    {v.fileUrl && <Button variant="ghost" size="sm" onClick={() => window.open(v.fileUrl, "_blank")}><Download className="w-3.5 h-3.5" /></Button>}
                  </div>
                ))}
              </div>
            )}
          </SectionCard>
        </TabsContent>

        <TabsContent value="relationships">
          <SectionCard title="Linked Records" noBodyPadding>
            {rLoading ? <TableSkeleton rows={4} cols={3} /> : (relationships || []).length === 0 ? <EmptyState icon={Link2} title="No relationships" description="Link this document to customers, projects, assets, and more." /> : (
              <div className="divide-y divide-border">
                {(relationships || []).map((r) => (
                  <div key={r.id} className="p-4 flex items-center justify-between gap-2">
                    <div>
                      <p className="text-sm font-medium">{r.relatedEntityName || r.relatedEntityNumber || "—"}</p>
                      <p className="text-xs text-muted-foreground capitalize">{r.relatedEntityType.replace(/_/g, " ")} · {r.relatedEntityNumber || ""}</p>
                    </div>
                    <RelationshipTypeBadge status={r.relationshipType} />
                  </div>
                ))}
              </div>
            )}
          </SectionCard>
        </TabsContent>

        <TabsContent value="shares">
          <SectionCard title="Document Shares" noBodyPadding>
            {sLoading ? <TableSkeleton rows={3} cols={3} /> : (shares || []).length === 0 ? <EmptyState icon={Share2} title="Not shared" /> : (
              <div className="divide-y divide-border">
                {(shares || []).map((s) => (
                  <div key={s.id} className="p-4 flex items-center justify-between gap-2">
                    <div>
                      <p className="text-sm font-medium">{s.sharedWithName || s.sharedWithEmail || "—"}</p>
                      <p className="text-xs text-muted-foreground">Shared {formatDate(s.sharedAt)} · {s.viewCount} views</p>
                    </div>
                    <SharePermissionBadge status={s.permissionLevel} />
                  </div>
                ))}
              </div>
            )}
          </SectionCard>
        </TabsContent>

        <TabsContent value="comments">
          <SectionCard title="Comments" noBodyPadding>
            {cLoading ? <TableSkeleton rows={3} cols={2} /> : (comments || []).length === 0 ? <EmptyState icon={MessageSquare} title="No comments" /> : (
              <div className="divide-y divide-border">
                {(comments || []).map((c) => (
                  <div key={c.id} className="p-4">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-sm font-medium">{c.createdByName || "—"}</span>
                      <span className="text-xs text-muted-foreground">{formatDate(c.created_date)}</span>
                    </div>
                    <p className="text-sm">{c.body}</p>
                  </div>
                ))}
              </div>
            )}
          </SectionCard>
        </TabsContent>

        <TabsContent value="audit">
          <SectionCard title="Audit Trail" noBodyPadding>
            {aLoading ? <TableSkeleton rows={6} cols={3} /> : (audit || []).length === 0 ? <EmptyState icon={History} title="No activity" /> : (
              <div className="divide-y divide-border">
                {(audit || []).map((a) => (
                  <div key={a.id} className="p-4 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-3">
                      <AuditActionBadge status={a.action} />
                      <div>
                        <p className="text-sm">{a.actionDescription || a.action}</p>
                        <p className="text-xs text-muted-foreground">{a.performedByName || "—"} · {formatDate(a.created_date)}</p>
                      </div>
                    </div>
                    {a.versionNumber && <span className="text-xs text-muted-foreground">v{a.versionNumber}</span>}
                  </div>
                ))}
              </div>
            )}
          </SectionCard>
        </TabsContent>
      </Tabs>
    </div>
  );
}