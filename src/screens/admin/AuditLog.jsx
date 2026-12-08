import React, { useMemo, useState } from "react";
import { ScrollText, Download, MoreHorizontal } from "lucide-react";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import PageHeader from "@/components/shared/PageHeader";
import SectionCard from "@/components/shared/SectionCard";
import DataTable from "@/components/shared/DataTable";
import SearchInput from "@/components/shared/SearchInput";
import EmptyState from "@/components/shared/EmptyState";
import UserAvatar from "@/components/shared/UserAvatar";
import { useAsyncData } from "@/lib/hooks/useAsyncData";
import { DEMO_AUDIT } from "@/lib/data/demoData";
import { formatDate, formatTime, relativeTime } from "@/lib/format";
import { useOrg } from "@/lib/org/OrgContext";

export default function AuditLog() {
  const { activeOrg } = useOrg();
  const [search, setSearch] = useState("");
  const [moduleFilter, setModuleFilter] = useState("all");
  const [actionFilter, setActionFilter] = useState("all");
  const [dateFilter, setDateFilter] = useState("all");
  const { data: events, isLoading } = useAsyncData(async () => DEMO_AUDIT);

  const modules = useMemo(() => [...new Set(DEMO_AUDIT.map((e) => e.module))], []);
  const actions = useMemo(() => [...new Set(DEMO_AUDIT.map((e) => e.action))], []);

  const filtered = useMemo(() => {
    if (!events) return [];
    return events.filter(
      (e) =>
        (moduleFilter === "all" || e.module === moduleFilter) &&
        (actionFilter === "all" || e.action === actionFilter) &&
        (`${e.userName} ${e.action} ${e.module} ${e.metadata}`.toLowerCase().includes(search.toLowerCase()))
    );
  }, [events, search, moduleFilter, actionFilter]);

  const columns = [
    {
      key: "createdAt", header: "Timestamp", className: "whitespace-nowrap",
      render: (e) => (
        <div>
          <p className="text-xs font-medium tabular-nums">{formatDate(e.createdAt, activeOrg.dateFormat)}</p>
          <p className="text-[10px] text-muted-foreground">{formatTime(e.createdAt, activeOrg.timeFormat)} · {relativeTime(e.createdAt)}</p>
        </div>
      ),
    },
    {
      key: "userName", header: "User",
      render: (e) => (
        <div className="flex items-center gap-2">
          <UserAvatar name={e.userName} size="sm" />
          <span className="text-xs font-medium">{e.userName}</span>
        </div>
      ),
    },
    { key: "action", header: "Action", render: (e) => <span className="text-xs font-medium capitalize">{e.action}</span> },
    { key: "module", header: "Module", render: (e) => <span className="text-xs text-muted-foreground capitalize">{e.module.replace("_", " ")}</span> },
    { key: "entityId", header: "Record", className: "hidden md:table-cell", render: (e) => <span className="text-xs font-mono text-muted-foreground">{e.entityId}</span> },
    { key: "ipAddress", header: "IP / Device", className: "hidden lg:table-cell", render: (e) => <span className="text-xs text-muted-foreground">{e.ipAddress}<br /><span className="text-[10px]">{e.device}</span></span> },
    { key: "metadata", header: "Details", className: "hidden xl:table-cell text-xs text-muted-foreground max-w-[200px] truncate" },
    { key: "actions", header: "", className: "text-right", render: () => <MoreHorizontal className="w-4 h-4 text-muted-foreground ml-auto" /> },
  ];

  return (
    <div className="space-y-6 wt-animate-in">
      <PageHeader
        breadcrumbs={[{ label: "Administration" }, { label: "Audit Log" }]}
        title="Audit Log"
        description="A complete, tamper-evident record of activity across your organization."
        icon={ScrollText}
        actions={<Button variant="outline" size="sm" className="gap-1"><Download className="w-3.5 h-3.5" /> Export</Button>}
      />

      <SectionCard noBodyPadding>
        <div className="flex flex-col sm:flex-row gap-2 p-3 border-b border-border">
          <SearchInput value={search} onChange={setSearch} placeholder="Search audit events…" className="flex-1" />
          <Select value={dateFilter} onValueChange={setDateFilter}>
            <SelectTrigger className="h-9 w-full sm:w-36 text-sm"><SelectValue placeholder="Date" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All time</SelectItem>
              <SelectItem value="today">Today</SelectItem>
              <SelectItem value="7d">Last 7 days</SelectItem>
              <SelectItem value="30d">Last 30 days</SelectItem>
            </SelectContent>
          </Select>
          <Select value={moduleFilter} onValueChange={setModuleFilter}>
            <SelectTrigger className="h-9 w-full sm:w-40 text-sm"><SelectValue placeholder="Module" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All modules</SelectItem>
              {modules.map((m) => <SelectItem key={m} value={m} className="capitalize">{m.replace("_", " ")}</SelectItem>)}
            </SelectContent>
          </Select>
          <Select value={actionFilter} onValueChange={setActionFilter}>
            <SelectTrigger className="h-9 w-full sm:w-40 text-sm"><SelectValue placeholder="Action" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All actions</SelectItem>
              {actions.map((a) => <SelectItem key={a} value={a} className="capitalize">{a}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
        <DataTable
          columns={columns}
          data={filtered}
          loading={isLoading}
          empty={<EmptyState icon={ScrollText} title="No audit events" description="No events match your filters." />}
        />
      </SectionCard>
    </div>
  );
}