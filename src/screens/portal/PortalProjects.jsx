import React, { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { FolderKanban } from "lucide-react";
import PageHeader from "@/components/shared/PageHeader";
import SectionCard from "@/components/shared/SectionCard";
import EmptyState from "@/components/shared/EmptyState";
import SearchInput from "@/components/shared/SearchInput";
import { TableSkeleton } from "@/components/shared/States";
import { Badge } from "@/components/ui/badge";
import { usePortalCustomer } from "@/lib/hooks/usePortal";
import { useProjects } from "@/lib/hooks/useOps";
import { formatDate } from "@/lib/format";

export default function PortalProjects() {
  const customer = usePortalCustomer();
  const [search, setSearch] = useState("");
  const { data: projects, isLoading } = useProjects();

  const filtered = useMemo(() => {
    let items = (projects || []).filter(p => p.customerId === customer?.id);
    if (search) items = items.filter(p => `${p.name} ${p.projectNumber}`.toLowerCase().includes(search.toLowerCase()));
    return items;
  }, [projects, customer, search]);

  return (
    <div className="space-y-4 max-w-5xl">
      <PageHeader title="Projects" description="View your project portfolio" icon={FolderKanban} />

      <SectionCard title={`${filtered.length} projects`} actions={<SearchInput value={search} onChange={setSearch} placeholder="Search projects..." className="w-56" />} noBodyPadding>
        {isLoading ? <TableSkeleton rows={6} cols={4} /> : filtered.length === 0 ? (
          <EmptyState icon={FolderKanban} title="No projects found" />
        ) : (
          <div className="divide-y divide-border">
            {filtered.map(p => (
              <Link key={p.id} to={`/portal/projects/${p.id}`} className="block p-4 hover:bg-accent/50 transition-colors">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-medium text-foreground hover:text-primary">{p.name}</span>
                  <Badge variant="secondary" className="text-[10px]">{p.status}</Badge>
                </div>
                <p className="text-xs text-muted-foreground font-mono mt-0.5">{p.projectNumber} · {p.startDate ? formatDate(p.startDate) : "—"}</p>
              </Link>
            ))}
          </div>
        )}
      </SectionCard>
    </div>
  );
}