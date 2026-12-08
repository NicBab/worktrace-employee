import React, { useState, useMemo } from "react";
import { BarChart3, FileText, Clock, CheckCircle, XCircle, Eye, HardDrive, AlertTriangle, Download, TrendingUp, FolderOpen } from "lucide-react";
import PageHeader from "@/components/shared/PageHeader";
import SectionCard from "@/components/shared/SectionCard";
import KpiCard from "@/components/shared/KpiCard";
import EmptyState from "@/components/shared/EmptyState";
import { TableSkeleton } from "@/components/shared/States";
import SearchInput from "@/components/shared/SearchInput";
import { useDocuments, useDocumentCategories, useDocumentKpis, usePermits } from "@/lib/hooks/useDocuments";
import { formatDate, formatNumber, relativeTime } from "@/lib/format";
import { Badge } from "@/components/ui/badge";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";

const STATUS_COLORS = { draft: "#6b7280", pending_approval: "#f59e0b", approved: "#10b981", rejected: "#ef4444", completed: "#3b82f6", archived: "#6b7280" };
const PIE_COLORS = ["#3b82f6", "#10b981", "#f59e0b", "#a855f7", "#ef4444", "#06b6d4", "#ec4899", "#6b7280"];

export default function DocumentAnalytics() {
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [dateRange, setDateRange] = useState("30");

  const { data: documents, isLoading } = useDocuments({ search, categoryId: categoryFilter, status: statusFilter });
  const { data: categories } = useDocumentCategories();
  const { data: kpis } = useDocumentKpis();
  const { data: permits } = usePermits({ status: "active" });

  const docs = documents || [];

  const metrics = useMemo(() => {
    const now = new Date();
    const monthAgo = new Date(now.getFullYear(), now.getMonth(), 1);
    const daysAgo = new Date(now.getTime() - parseInt(dateRange) * 86400000);

    const uploadedThisMonth = docs.filter(d => new Date(d.created_date) >= monthAgo).length;
    const pendingApproval = docs.filter(d => d.status === "pending_approval").length;
    const approved = docs.filter(d => d.status === "approved").length;
    const rejected = docs.filter(d => d.status === "rejected").length;
    const ocrCompleted = docs.filter(d => d.ocrStatus === "completed").length;
    const ocrFailed = docs.filter(d => d.ocrStatus === "failed").length;
    const missingMetadata = docs.filter(d => !d.categoryName && !d.tags?.length).length;
    const storageUsed = docs.reduce((sum, d) => sum + (d.fileSize || 0), 0);
    const uploadedInRange = docs.filter(d => new Date(d.created_date) >= daysAgo).length;

    const byCategory = {};
    categories?.forEach(c => { byCategory[c.name] = 0; });
    docs.forEach(d => { const cn = d.categoryName || "Uncategorized"; byCategory[cn] = (byCategory[cn] || 0) + 1; });
    const categoryData = Object.entries(byCategory).map(([name, value]) => ({ name, value })).filter(d => d.value > 0);

    const byStatus = {};
    docs.forEach(d => { byStatus[d.status] = (byStatus[d.status] || 0) + 1; });
    const statusData = Object.entries(byStatus).map(([name, value]) => ({ name, value }));

    // Upload trend (last N days)
    const trendData = [];
    for (let i = parseInt(dateRange) - 1; i >= 0; i--) {
      const day = new Date(now.getTime() - i * 86400000);
      const dayStr = `${day.getMonth() + 1}/${day.getDate()}`;
      const count = docs.filter(d => {
        const dd = new Date(d.created_date);
        return dd.getDate() === day.getDate() && dd.getMonth() === day.getMonth() && dd.getFullYear() === day.getFullYear();
      }).length;
      if (count > 0) trendData.push({ date: dayStr, uploads: count });
    }

    // Most viewed (by viewCount if available, otherwise by accessCount)
    const sortedByViews = [...docs].sort((a, b) => (b.viewCount || b.accessCount || 0) - (a.viewCount || a.accessCount || 0)).slice(0, 5);
    const sortedByDownloads = [...docs].sort((a, b) => (b.downloadCount || 0) - (a.downloadCount || 0)).slice(0, 5);

    // Expiring permits (30 days)
    const future = new Date(now.getTime() + 30 * 86400000);
    const expiringPermits = (permits || []).filter(p => p.expirationDate && new Date(p.expirationDate) <= future).length;

    return {
      total: docs.length, uploadedThisMonth, pendingApproval, approved, rejected,
      ocrCompleted, ocrFailed, missingMetadata, storageUsed, uploadedInRange,
      categoryData, statusData, trendData, sortedByViews, sortedByDownloads, expiringPermits,
    };
  }, [docs, categories, permits, dateRange]);

  const stats = [
    { label: "Total Documents", value: formatNumber(metrics.total), icon: FileText, color: "text-blue-400" },
    { label: "Uploaded This Month", value: formatNumber(metrics.uploadedThisMonth), icon: TrendingUp, color: "text-green-400" },
    { label: "Storage Used", value: metrics.storageUsed > 1048576 ? `${(metrics.storageUsed / 1048576).toFixed(1)} MB` : `${(metrics.storageUsed / 1024).toFixed(0)} KB`, icon: HardDrive, color: "text-purple-400" },
    { label: "Pending Approval", value: formatNumber(metrics.pendingApproval), icon: Clock, color: "text-amber-400" },
    { label: "Approved", value: formatNumber(metrics.approved), icon: CheckCircle, color: "text-green-400" },
    { label: "Rejected", value: formatNumber(metrics.rejected), icon: XCircle, color: "text-red-400" },
    { label: "OCR Completed", value: formatNumber(metrics.ocrCompleted), icon: Eye, color: "text-blue-400" },
    { label: "OCR Failed", value: formatNumber(metrics.ocrFailed), icon: AlertTriangle, color: "text-red-400" },
    { label: "Missing Metadata", value: formatNumber(metrics.missingMetadata), icon: AlertTriangle, color: "text-amber-400" },
    { label: "Expiring Permits", value: formatNumber(metrics.expiringPermits), icon: Clock, color: "text-red-400" },
  ];

  return (
    <div className="space-y-4">
      <PageHeader
        title="Document Analytics"
        description="Document metrics, OCR performance, approval status, and storage insights"
        icon={BarChart3}
        breadcrumbs={[{ label: "Documents", to: "/documents" }, { label: "Analytics" }]}
      />

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-2">
        <SearchInput value={search} onChange={setSearch} placeholder="Search documents..." className="w-56" />
        <select value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)} className="h-9 rounded-md border border-input bg-transparent px-3 text-sm">
          <option value="">All Categories</option>
          {(categories || []).map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="h-9 rounded-md border border-input bg-transparent px-3 text-sm">
          <option value="">All Statuses</option>
          <option value="draft">Draft</option>
          <option value="pending_approval">Pending Approval</option>
          <option value="approved">Approved</option>
          <option value="rejected">Rejected</option>
          <option value="completed">Completed</option>
          <option value="archived">Archived</option>
        </select>
        <select value={dateRange} onChange={(e) => setDateRange(e.target.value)} className="h-9 rounded-md border border-input bg-transparent px-3 text-sm">
          <option value="7">Last 7 days</option>
          <option value="30">Last 30 days</option>
          <option value="90">Last 90 days</option>
        </select>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
        {stats.map(s => <KpiCard key={s.label} label={s.label} value={s.value} icon={s.icon} iconColor={s.color} />)}
      </div>

      {isLoading ? (
        <TableSkeleton rows={8} cols={4} />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {/* Upload Trend */}
          <SectionCard title="Upload Trend" description={`Documents uploaded in the last ${dateRange} days`}>
            {metrics.trendData.length === 0 ? (
              <EmptyState icon={TrendingUp} title="No uploads in this period" />
            ) : (
              <ResponsiveContainer width="100%" height={240}>
                <BarChart data={metrics.trendData}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                  <XAxis dataKey="date" className="text-xs" tick={{ fontSize: 11 }} />
                  <YAxis allowDecimals={false} className="text-xs" tick={{ fontSize: 11 }} />
                  <Tooltip contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: "8px" }} />
                  <Bar dataKey="uploads" fill="hsl(var(--chart-1))" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </SectionCard>

          {/* By Category */}
          <SectionCard title="Documents by Category">
            {metrics.categoryData.length === 0 ? (
              <EmptyState icon={FolderOpen} title="No categorized documents" />
            ) : (
              <ResponsiveContainer width="100%" height={240}>
                <PieChart>
                  <Pie data={metrics.categoryData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80} label={({ name, value }) => `${name}: ${value}`} labelLine={false} className="text-xs">
                    {metrics.categoryData.map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            )}
          </SectionCard>

          {/* By Status */}
          <SectionCard title="Documents by Status">
            {metrics.statusData.length === 0 ? (
              <EmptyState icon={FileText} title="No documents" />
            ) : (
              <ResponsiveContainer width="100%" height={240}>
                <BarChart data={metrics.statusData} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                  <XAxis type="number" allowDecimals={false} tick={{ fontSize: 11 }} />
                  <YAxis type="category" dataKey="name" width={100} tick={{ fontSize: 11 }} />
                  <Tooltip contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: "8px" }} />
                  <Bar dataKey="value" radius={[0, 4, 4, 0]}>
                    {metrics.statusData.map((entry, i) => <Cell key={i} fill={STATUS_COLORS[entry.name] || "#6b7280"} />)}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            )}
          </SectionCard>

          {/* Most Viewed */}
          <SectionCard title="Most Viewed Documents" noBodyPadding>
            {metrics.sortedByViews.length === 0 || !metrics.sortedByViews[0]?.viewCount ? (
              <EmptyState icon={Eye} title="No view data yet" />
            ) : (
              <div className="divide-y divide-border">
                {metrics.sortedByViews.map((d, i) => (
                  <div key={d.id} className="p-3 flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-sm font-medium truncate">{d.title}</p>
                      <p className="text-[10px] text-muted-foreground font-mono">{d.documentNumber}</p>
                    </div>
                    <Badge variant="secondary">{d.viewCount || d.accessCount || 0} views</Badge>
                  </div>
                ))}
              </div>
            )}
          </SectionCard>
        </div>
      )}
    </div>
  );
}