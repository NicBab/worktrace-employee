import React, { useMemo } from "react";
import { Link } from "react-router-dom";
import { ClipboardList, FolderKanban, FileText, Receipt, CheckSquare, Clock, FolderOpen, MessageSquare } from "lucide-react";
import SectionCard from "@/components/shared/SectionCard";
import EmptyState from "@/components/shared/EmptyState";
import KpiCard from "@/components/shared/KpiCard";
import { Badge } from "@/components/ui/badge";
import { usePortalCustomer } from "@/lib/hooks/usePortal";
import { useWorkOrders, useProjects } from "@/lib/hooks/useOps";
import { useEstimates, useInvoices } from "@/lib/hooks/useFinance";
import { useDocuments } from "@/lib/hooks/useDocuments";
import { formatCurrency, formatDate, relativeTime } from "@/lib/format";
import { cn } from "@/lib/utils";

export default function PortalDashboard() {
  const customer = usePortalCustomer();
  const { data: workOrders } = useWorkOrders();
  const { data: projects } = useProjects();
  const { data: estimates } = useEstimates();
  const { data: invoices } = useInvoices();
  const { data: documents } = useDocuments();

  const custId = customer?.id;
  const myWOs = useMemo(() => (workOrders || []).filter(w => w.customerId === custId), [workOrders, custId]);
  const myProjects = useMemo(() => (projects || []).filter(p => p.customerId === custId), [projects, custId]);
  const myEstimates = useMemo(() => (estimates || []).filter(e => e.customerId === custId), [estimates, custId]);
  const myInvoices = useMemo(() => (invoices || []).filter(i => i.customerId === custId), [invoices, custId]);
  const myDocs = useMemo(() => (documents || []).filter(d => d.customerId === custId || !d.customerId), [documents, custId]);

  const openWOs = myWOs.filter(w => !["completed", "cancelled"].includes(w.status));
  const pendingEstimates = myEstimates.filter(e => ["sent", "pending_approval", "pending"].includes(e.status));
  const pendingApprovals = [...pendingEstimates];
  const openInvoices = myInvoices.filter(i => !["paid", "void"].includes(i.status));
  const totalDue = openInvoices.reduce((sum, i) => sum + (i.balanceDue || i.total || 0), 0);

  const stats = [
    { label: "Active Work Orders", value: openWOs.length, icon: ClipboardList, color: "text-blue-400" },
    { label: "Active Projects", value: myProjects.filter(p => p.status === "active").length, icon: FolderKanban, color: "text-purple-400" },
    { label: "Pending Estimates", value: pendingEstimates.length, icon: FileText, color: "text-amber-400" },
    { label: "Pending Approvals", value: pendingApprovals.length, icon: CheckSquare, color: "text-orange-400" },
    { label: "Open Invoices", value: openInvoices.length, icon: Receipt, color: "text-cyan-400" },
    { label: "Amount Due", value: formatCurrency(totalDue), icon: Receipt, color: "text-red-400" },
  ];

  return (
    <div className="space-y-6 max-w-5xl">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Welcome, {customer?.name || "Customer"}</h1>
        <p className="text-sm text-muted-foreground mt-1">View your work orders, projects, estimates, invoices, and documents.</p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
        {stats.map(s => <KpiCard key={s.label} label={s.label} value={s.value} icon={s.icon} iconColor={s.color} />)}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <SectionCard title="Active Work Orders" actions={<Link to="/portal/work-orders" className="text-xs text-primary hover:underline">View all</Link>} noBodyPadding>
          {openWOs.length === 0 ? (
            <EmptyState icon={ClipboardList} title="No active work orders" />
          ) : (
            <div className="divide-y divide-border">
              {openWOs.slice(0, 5).map(wo => (
                <Link key={wo.id} to={`/portal/work-orders/${wo.id}`} className="block p-3 hover:bg-accent/50 transition-colors">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-medium truncate">{wo.title}</span>
                    <Badge variant="secondary" className="text-[10px]">{wo.status}</Badge>
                  </div>
                  <p className="text-[10px] text-muted-foreground font-mono mt-0.5">{wo.workOrderNumber} · {wo.scheduledStart ? formatDate(wo.scheduledStart) : "Unscheduled"}</p>
                </Link>
              ))}
            </div>
          )}
        </SectionCard>

        <SectionCard title="Pending Estimates" actions={<Link to="/portal/estimates" className="text-xs text-primary hover:underline">View all</Link>} noBodyPadding>
          {pendingEstimates.length === 0 ? (
            <EmptyState icon={FileText} title="No pending estimates" />
          ) : (
            <div className="divide-y divide-border">
              {pendingEstimates.slice(0, 5).map(est => (
                <Link key={est.id} to={`/portal/estimates/${est.id}`} className="block p-3 hover:bg-accent/50 transition-colors">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-medium truncate">{est.title || est.estimateNumber}</span>
                    <span className="text-sm font-medium text-primary">{formatCurrency(est.total || 0)}</span>
                  </div>
                  <p className="text-[10px] text-muted-foreground font-mono mt-0.5">{est.estimateNumber} · {est.status}</p>
                </Link>
              ))}
            </div>
          )}
        </SectionCard>

        <SectionCard title="Open Invoices" actions={<Link to="/portal/invoices" className="text-xs text-primary hover:underline">View all</Link>} noBodyPadding>
          {openInvoices.length === 0 ? (
            <EmptyState icon={Receipt} title="No open invoices" />
          ) : (
            <div className="divide-y divide-border">
              {openInvoices.slice(0, 5).map(inv => (
                <Link key={inv.id} to={`/portal/invoices/${inv.id}`} className="block p-3 hover:bg-accent/50 transition-colors">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-medium truncate">{inv.invoiceNumber}</span>
                    <span className="text-sm font-medium text-primary">{formatCurrency(inv.balanceDue || inv.total || 0)}</span>
                  </div>
                  <p className="text-[10px] text-muted-foreground font-mono mt-0.5">Due {inv.dueDate ? formatDate(inv.dueDate) : "—"}</p>
                </Link>
              ))}
            </div>
          )}
        </SectionCard>

        <SectionCard title="Recent Documents" actions={<Link to="/portal/documents" className="text-xs text-primary hover:underline">View all</Link>} noBodyPadding>
          {myDocs.length === 0 ? (
            <EmptyState icon={FolderOpen} title="No documents" />
          ) : (
            <div className="divide-y divide-border">
              {myDocs.slice(0, 5).map(doc => (
                <Link key={doc.id} to={`/portal/documents/${doc.id}`} className="block p-3 hover:bg-accent/50 transition-colors">
                  <span className="text-sm font-medium truncate block">{doc.title}</span>
                  <p className="text-[10px] text-muted-foreground mt-0.5">{relativeTime(doc.created_date)}</p>
                </Link>
              ))}
            </div>
          )}
        </SectionCard>
      </div>
    </div>
  );
}