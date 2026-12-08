import React, { useMemo } from "react";
import { Users, Plus, HardHat, Calendar } from "lucide-react";
import { Button } from "@/components/ui/button";
import PageHeader from "@/components/shared/PageHeader";
import SectionCard from "@/components/shared/SectionCard";
import EmptyState from "@/components/shared/EmptyState";
import { TableSkeleton } from "@/components/shared/States";
import { useCrews, useCrewMembers, useWorkOrders } from "@/lib/hooks/useOps";
import { useOrg } from "@/lib/org/OrgContext";

export default function Crews() {
  const { can } = useOrg();
  const { data: crews, isLoading } = useCrews();
  const { data: workOrders } = useWorkOrders();

  const todayWOs = useMemo(() => {
    const now = new Date();
    return (workOrders || []).filter((w) => {
      if (!w.scheduledStartAt || !w.assignedCrewId) return false;
      return new Date(w.scheduledStartAt).toDateString() === now.toDateString();
    });
  }, [workOrders]);

  if (!can("crews", "view")) return <EmptyState icon={Users} title="No access" description="You don't have permission to view crews." />;

  return (
    <div className="space-y-6 wt-animate-in">
      <PageHeader
        breadcrumbs={[{ label: "Administration" }, { label: "Crews" }]}
        title="Crews"
        description="Reusable operational teams with supervisors, foremen, and technicians."
        icon={Users}
        actions={can("crews", "create") && <Button size="sm" className="gap-1"><Plus className="w-3.5 h-3.5" /> New Crew</Button>}
      />

      {isLoading ? <TableSkeleton /> : !crews || crews.length === 0 ? (
        <SectionCard><EmptyState icon={Users} title="No crews" description="Create a crew to start assigning work." /></SectionCard>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {crews.map((crew) => {
            const todayCount = todayWOs.filter((w) => w.assignedCrewId === crew.id).length;
            return <CrewCard key={crew.id} crew={crew} todayCount={todayCount} />;
          })}
        </div>
      )}
    </div>
  );
}

function CrewCard({ crew, todayCount }) {
  const { data: members } = useCrewMembers(crew.id);
  const activeMembers = (members || []).filter((m) => !m.endsAt || new Date(m.endsAt) > new Date());

  return (
    <SectionCard>
      <div className="flex items-start gap-3 mb-4">
        <div className="grid place-items-center h-10 w-10 rounded-xl ring-1 ring-border shrink-0" style={{ backgroundColor: `${crew.colorToken || "#3b82f6"}20`, color: crew.colorToken || "#3b82f6" }}>
          <HardHat className="w-4 h-4" />
        </div>
        <div className="min-w-0 flex-1">
          <h3 className="text-sm font-medium truncate">{crew.name}</h3>
          {crew.code && <p className="text-xs text-muted-foreground font-mono">{crew.code}</p>}
        </div>
        {crew.isActive === false && <span className="text-[10px] text-muted-foreground rounded border border-border px-1.5 py-0.5">Inactive</span>}
      </div>

      {crew.description && <p className="text-xs text-muted-foreground mb-3 leading-relaxed">{crew.description}</p>}

      <div className="space-y-1.5 text-sm mb-3">
        <div className="flex justify-between"><span className="text-muted-foreground">Supervisor</span><span className="text-xs">{crew.fieldSupervisorName || "—"}</span></div>
        <div className="flex justify-between"><span className="text-muted-foreground">Foreman</span><span className="text-xs">{crew.foremanName || "—"}</span></div>
        <div className="flex justify-between"><span className="text-muted-foreground">Members</span><span className="text-xs">{activeMembers.length}</span></div>
      </div>

      <div className="flex items-center gap-2 pt-3 border-t border-border">
        <span className="inline-flex items-center gap-1 text-xs text-muted-foreground"><Calendar className="w-3 h-3" /> {todayCount} today</span>
        <div className="flex -space-x-1.5 ml-auto">
          {activeMembers.slice(0, 5).map((m) => (
            <span key={m.id} className="grid place-items-center h-6 w-6 rounded-full bg-muted text-[10px] font-medium ring-2 ring-background border border-border" title={m.memberName}>
              {(m.memberName || "").split(" ").map((n) => n[0]).join("").slice(0, 2)}
            </span>
          ))}
        </div>
      </div>
    </SectionCard>
  );
}