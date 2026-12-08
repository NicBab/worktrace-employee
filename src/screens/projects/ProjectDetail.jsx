import React, { useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { FolderKanban, ClipboardList, FileText, Receipt, ShieldCheck, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import PageHeader from "@/components/shared/PageHeader";
import SectionCard from "@/components/shared/SectionCard";
import EmptyState from "@/components/shared/EmptyState";
import { TableSkeleton } from "@/components/shared/States";
import ActivityTimeline from "@/components/shared/ActivityTimeline";
import ProjectFormDialog from "@/components/projects/ProjectFormDialog";
import { ProjectStatusBadge, WOStatusBadge, WOPriorityBadge } from "@/components/ops/StatusBadges";
import { useProject, useWorkOrders } from "@/lib/hooks/useOps";
import { useProjectFinancialSummary, useCostLedger } from "@/lib/hooks/useFinance";
import { useDlrs, useJsas } from "@/lib/hooks/useField";
import RelatedReportsCard from "@/components/reports/RelatedReportsCard";
import CreateReportDialog from "@/components/reports/CreateReportDialog";
import { useOrg } from "@/lib/org/OrgContext";
import { formatDate, formatCurrency } from "@/lib/format";

export default function ProjectDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { can } = useOrg();
  const { data: project, isLoading } = useProject(id);
  const { data: allWOs } = useWorkOrders();
  const { data: finSummary } = useProjectFinancialSummary(id);
  const { data: costEntries } = useCostLedger({ projectId: id });
  const { data: projectDlrs, isLoading: dlrsLoading } = useDlrs({ projectId: id });
  const { data: projectJsas, isLoading: jsasLoading } = useJsas({ projectId: id });
  const [editOpen, setEditOpen] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);
  const [reportType, setReportType] = useState("dlr");

  const startReport = (type) => { setReportType(type); setReportOpen(true); };

  const workOrders = (allWOs || []).filter((w) => w.projectId === id);
  const projectCosts = (costEntries || []).filter((c) => c.projectId === id);

  if (isLoading) return <TableSkeleton />;
  if (!project) return <EmptyState icon={FolderKanban} title="Project not found" action={<Button variant="outline" size="sm" onClick={() => navigate("/projects")}>Back to projects</Button>} />;

  return (
    <div className="space-y-6 wt-animate-in">
      <PageHeader
        breadcrumbs={[{ label: "Projects", to: "/projects" }, { label: project.name }]}
        title={project.name}
        description={`${project.projectNumber || "—"} · ${project.customerName || "—"}`}
        icon={FolderKanban}
        actions={
          <>
            {can("work_orders", "create") && <Button size="sm" className="gap-1" asChild><Link to={`/work-orders/new?customerId=${project.customerId}`}><ClipboardList className="w-3.5 h-3.5" /> New Work Order</Link></Button>}
            {can("projects", "edit") && <Button variant="outline" size="sm" onClick={() => setEditOpen(true)}>Edit</Button>}
          </>
        }
      />

      <Tabs defaultValue="overview">
        <TabsList className="bg-muted/40 h-9 flex-wrap">
          <TabsTrigger value="overview" className="text-xs">Overview</TabsTrigger>
          <TabsTrigger value="work-orders" className="text-xs">Work Orders</TabsTrigger>
          <TabsTrigger value="schedule" className="text-xs">Schedule</TabsTrigger>
          <TabsTrigger value="team" className="text-xs">Team</TabsTrigger>
          <TabsTrigger value="activity" className="text-xs">Activity</TabsTrigger>
          <TabsTrigger value="reports" className="text-xs">Reports</TabsTrigger>
          <TabsTrigger value="documents" className="text-xs">Documents</TabsTrigger>
          <TabsTrigger value="financials" className="text-xs">Financials</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="mt-4">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            <div className="lg:col-span-2 space-y-4">
              <SectionCard title="Project information">
                <div className="space-y-3 text-sm">
                  {project.description && <p className="text-foreground/90 leading-relaxed">{project.description}</p>}
                  {project.scope && <div><p className="text-xs text-muted-foreground mb-1">Scope</p><p className="text-foreground/90 leading-relaxed">{project.scope}</p></div>}
                </div>
              </SectionCard>
              <SectionCard title="Work Orders" noBodyPadding>
                {workOrders.length === 0 ? <EmptyState icon={ClipboardList} title="No work orders" description="No work orders linked to this project." className="py-6" /> : (
                  <div className="divide-y divide-border">
                    {workOrders.map((w) => (
                      <Link key={w.id} to={`/work-orders/${w.id}`} className="block p-4 hover:bg-muted/30">
                        <div className="flex items-center justify-between gap-2"><div className="min-w-0"><p className="text-sm font-medium truncate">{w.title}</p><p className="text-xs text-muted-foreground font-mono">{w.workOrderNumber}</p></div><div className="flex items-center gap-2 shrink-0"><WOPriorityBadge priority={w.priority} /><WOStatusBadge status={w.status} /></div></div>
                      </Link>
                    ))}
                  </div>
                )}
              </SectionCard>
            </div>
            <div className="space-y-4">
              <SectionCard title="Ownership">
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between"><span className="text-muted-foreground">Status</span><ProjectStatusBadge status={project.status} /></div>
                  <div className="flex justify-between"><span className="text-muted-foreground">PM</span><span>{project.projectManagerName || "—"}</span></div>
                  <div className="flex justify-between"><span className="text-muted-foreground">Supervisor</span><span>{project.fieldSupervisorName || "—"}</span></div>
                </div>
              </SectionCard>
              <SectionCard title="Schedule">
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between"><span className="text-muted-foreground">Planned start</span><span>{project.plannedStartAt ? formatDate(project.plannedStartAt) : "—"}</span></div>
                  <div className="flex justify-between"><span className="text-muted-foreground">Planned end</span><span>{project.plannedEndAt ? formatDate(project.plannedEndAt) : "—"}</span></div>
                  <div className="pt-2"><div className="flex items-center gap-2"><div className="h-1.5 flex-1 rounded-full bg-muted overflow-hidden"><div className="h-full bg-primary" style={{ width: `${project.progressPercent || 0}%` }} /></div><span className="text-xs text-muted-foreground">{project.progressPercent || 0}%</span></div></div>
                </div>
              </SectionCard>
              {project.customerPoNumber && (
                <SectionCard title="Customer references">
                  <div className="space-y-1 text-sm">
                    <p><span className="text-muted-foreground">PO:</span> {project.customerPoNumber}</p>
                    {project.customerReference && <p><span className="text-muted-foreground">Ref:</span> {project.customerReference}</p>}
                  </div>
                </SectionCard>
              )}
            </div>
          </div>
        </TabsContent>

        <TabsContent value="work-orders" className="mt-4">
          <SectionCard title="Work Orders" noBodyPadding>
            {workOrders.length === 0 ? <EmptyState icon={ClipboardList} title="No work orders" description="No work orders linked to this project." /> : (
              <div className="divide-y divide-border">
                {workOrders.map((w) => (
                  <Link key={w.id} to={`/work-orders/${w.id}`} className="block p-4 hover:bg-muted/30">
                    <div className="flex items-center justify-between gap-2"><div className="min-w-0"><p className="text-sm font-medium truncate">{w.title}</p><p className="text-xs text-muted-foreground font-mono">{w.workOrderNumber} · {w.customerName}</p></div><div className="flex items-center gap-2 shrink-0"><WOPriorityBadge priority={w.priority} /><WOStatusBadge status={w.status} /></div></div>
                  </Link>
                ))}
              </div>
            )}
          </SectionCard>
        </TabsContent>

        <TabsContent value="schedule" className="mt-4">
          <SectionCard title="Schedule">
            <div className="space-y-3 text-sm">
              <div className="flex justify-between"><span className="text-muted-foreground">Planned start</span><span>{project.plannedStartAt ? formatDate(project.plannedStartAt) : "—"}</span></div>
              <div className="flex justify-between"><span className="text-muted-foreground">Planned end</span><span>{project.plannedEndAt ? formatDate(project.plannedEndAt) : "—"}</span></div>
              <div className="flex justify-between"><span className="text-muted-foreground">Actual start</span><span>{project.actualStartAt ? formatDate(project.actualStartAt) : "—"}</span></div>
              <div className="flex justify-between"><span className="text-muted-foreground">Actual end</span><span>{project.actualEndAt ? formatDate(project.actualEndAt) : "—"}</span></div>
            </div>
          </SectionCard>
        </TabsContent>

        <TabsContent value="team" className="mt-4">
          <SectionCard title="Project Team">
            <div className="space-y-2 text-sm">
              <div className="flex justify-between"><span className="text-muted-foreground">Project Manager</span><span>{project.projectManagerName || "—"}</span></div>
              <div className="flex justify-between"><span className="text-muted-foreground">Field Supervisor</span><span>{project.fieldSupervisorName || "—"}</span></div>
            </div>
          </SectionCard>
        </TabsContent>

        <TabsContent value="activity" className="mt-4">
          <SectionCard title="Activity">
            <ActivityTimeline items={workOrders.map((w) => ({ id: w.id, icon: "Radio", text: `${w.workOrderNumber} — ${w.title} (${w.status})`, time: w.updated_date || w.created_date }))} />
          </SectionCard>
        </TabsContent>

        <TabsContent value="reports" className="mt-4 space-y-3">
          <div className="flex flex-wrap items-center justify-end gap-2">
            {can("safety", "create") && (
              <Button variant="outline" size="sm" onClick={() => startReport("jsa")}>
                <ShieldCheck className="w-3.5 h-3.5" /> New JSA
              </Button>
            )}
            {can("dlr", "create") && (
              <Button size="sm" onClick={() => startReport("dlr")}>
                <Plus className="w-3.5 h-3.5" /> New DLR
              </Button>
            )}
          </div>
          <RelatedReportsCard
            dlrs={projectDlrs || []}
            jsas={projectJsas || []}
            isLoading={dlrsLoading || jsasLoading}
          />
        </TabsContent>

        <TabsContent value="documents" className="mt-4">
          <SectionCard title="Documents" actions={<Button variant="outline" size="sm" className="gap-1" asChild><Link to="/documents"><FileText className="w-3.5 h-3.5" /> Open Document Vault</Link></Button>}>
            <EmptyState icon={FileText} title="No documents linked" description="Document management is available in the Document Vault. Upload and categorize documents there, then link them to this project." className="py-6" />
          </SectionCard>
        </TabsContent>

        <TabsContent value="financials" className="mt-4">
          <SectionCard title="Financials (foundation)">
            <div className="space-y-2 text-sm">
              <div className="flex justify-between"><span className="text-muted-foreground">Contract value</span><span>{project.contractValue ? formatCurrency(project.contractValue) : "—"}</span></div>
              <div className="flex justify-between"><span className="text-muted-foreground">Budgeted labor hours</span><span>{project.budgetedLaborHours || "—"}</span></div>
              <div className="flex justify-between"><span className="text-muted-foreground">Budgeted materials</span><span>{project.budgetedMaterialAmount ? formatCurrency(project.budgetedMaterialAmount) : "—"}</span></div>
              <div className="flex justify-between"><span className="text-muted-foreground">Budgeted equipment</span><span>{project.budgetedEquipmentAmount ? formatCurrency(project.budgetedEquipmentAmount) : "—"}</span></div>
              <div className="flex justify-between"><span className="text-muted-foreground">Billing method</span><span>{project.billingMethod || "—"}</span></div>
            </div>
            {finSummary && (
              <div className="border-t border-border pt-3 mt-3 space-y-2">
                <p className="text-xs font-medium text-foreground">Job Costing Summary</p>
                <div className="flex justify-between"><span className="text-muted-foreground">Labor cost</span><span>{formatCurrency(finSummary.laborCost || 0)}</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">Material cost</span><span>{formatCurrency(finSummary.materialCost || 0)}</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">Equipment cost</span><span>{formatCurrency(finSummary.equipmentCost || 0)}</span></div>
                <div className="flex justify-between font-medium"><span>Total cost</span><span>{formatCurrency(finSummary.totalCost || 0)}</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">Billed</span><span>{formatCurrency(finSummary.totalBilled || 0)}</span></div>
                <div className="flex justify-between font-medium"><span>Margin</span><span className={(finSummary.margin || 0) >= 0 ? "text-emerald-400" : "text-rose-400"}>{formatCurrency(finSummary.margin || 0)}</span></div>
              </div>
            )}
            {projectCosts.length > 0 && (
              <div className="border-t border-border pt-3 mt-3">
                <p className="text-xs font-medium text-foreground mb-2">Recent Cost Entries ({projectCosts.length})</p>
                <div className="space-y-1.5 max-h-40 overflow-y-auto">
                  {projectCosts.slice(0, 10).map((c) => (
                    <div key={c.id} className="flex justify-between text-xs">
                      <span className="text-muted-foreground truncate">{c.description || c.entryType}</span>
                      <span className="font-medium shrink-0 ml-2">{formatCurrency(c.amount || 0)}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
            </SectionCard>
        </TabsContent>
      </Tabs>

      <ProjectFormDialog open={editOpen} onOpenChange={setEditOpen} project={project} />

      <CreateReportDialog
        open={reportOpen}
        onOpenChange={setReportOpen}
        reportType={reportType}
        defaultMode="project"
        defaultJobId={id}
      />
    </div>
  );
}