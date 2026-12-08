import React, { useMemo, useState } from "react";
import { UserPlus, UsersRound, MoreHorizontal, Mail, Trash2, ArrowUpRight } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from "@/components/ui/dialog";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import PageHeader from "@/components/shared/PageHeader";
import SectionCard from "@/components/shared/SectionCard";
import DataTable from "@/components/shared/DataTable";
import SearchInput from "@/components/shared/SearchInput";
import StatusBadge from "@/components/shared/StatusBadge";
import RoleBadge from "@/components/shared/RoleBadge";
import UserAvatar from "@/components/shared/UserAvatar";
import EmptyState from "@/components/shared/EmptyState";
import { useAsyncData } from "@/lib/hooks/useAsyncData";
import { DEMO_TEAM } from "@/lib/data/demoData";
import { SYSTEM_ROLES } from "@/lib/permissions";
import { relativeTime, formatCurrency } from "@/lib/format";
import { useOrg } from "@/lib/org/OrgContext";
import { toast } from "@/components/ui/use-toast";

export default function Team() {
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [inviteOpen, setInviteOpen] = useState(false);
  const { data: team, isLoading } = useAsyncData(async () => DEMO_TEAM);
  const { seats } = useOrg();

  const filtered = useMemo(() => {
    if (!team) return [];
    return team.filter(
      (m) =>
        (roleFilter === "all" || m.role === roleFilter) &&
        (statusFilter === "all" || m.status === statusFilter) &&
        (`${m.firstName} ${m.lastName} ${m.email}`.toLowerCase().includes(search.toLowerCase()))
    );
  }, [team, search, roleFilter, statusFilter]);

  const columns = [
    {
      key: "name", header: "Member",
      render: (m) => (
        <div className="flex items-center gap-3">
          <UserAvatar firstName={m.firstName} lastName={m.lastName} email={m.email} size="md" />
          <div className="min-w-0">
            <p className="text-sm font-medium truncate">{m.firstName} {m.lastName}</p>
            <p className="text-xs text-muted-foreground truncate">{m.email}</p>
          </div>
        </div>
      ),
    },
    { key: "role", header: "Role", render: (m) => <RoleBadge role={m.role} /> },
    { key: "status", header: "Status", render: (m) => <StatusBadge status={m.status} /> },
    {
      key: "lastActiveAt", header: "Last active", className: "hidden md:table-cell text-xs text-muted-foreground",
      render: (m) => (m.lastActiveAt ? relativeTime(m.lastActiveAt) : "—"),
    },
    {
      key: "actions", header: "", className: "text-right",
      render: (m) => (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="h-8 w-8 ml-auto"><MoreHorizontal className="w-4 h-4" /></Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem><Mail className="w-3.5 h-3.5 mr-2" /> Send message</DropdownMenuItem>
            <DropdownMenuItem>Change role</DropdownMenuItem>
            <DropdownMenuItem className="text-destructive focus:text-destructive"><Trash2 className="w-3.5 h-3.5 mr-2" /> Remove</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      ),
    },
  ];

  return (
    <div className="space-y-6 wt-animate-in">
      <PageHeader
        breadcrumbs={[{ label: "Administration" }, { label: "Team" }]}
        title="Team"
        description="Manage members, roles, and invitations across your organization."
        icon={UsersRound}
        actions={
          seats.canAddSeat ? (
            <Button size="sm" onClick={() => setInviteOpen(true)}><UserPlus className="w-3.5 h-3.5 mr-1" /> Invite member</Button>
          ) : (
            <Button asChild size="sm"><Link to="/admin/subscription"><ArrowUpRight className="w-3.5 h-3.5 mr-1" /> Upgrade for more seats</Link></Button>
          )
        }
      />

      {!seats.plan.scalableSeats && seats.atCapacity && (
        <div className="wt-surface p-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 border-warning/40 bg-warning/5">
          <p className="text-xs text-foreground/90">
            <span className="font-medium">{seats.plan.name}</span> includes {seats.includedUsers} users and all seats are in use ({seats.activeUsers} active). Upgrade your plan to invite more users.
          </p>
          <Button asChild size="sm" variant="outline" className="shrink-0"><Link to="/admin/subscription">View plans</Link></Button>
        </div>
      )}

      {seats.plan.scalableSeats && (
        <div className="wt-surface p-3 border-border bg-muted/20">
          <p className="text-xs text-foreground/90">
            <span className="font-medium">{seats.plan.name}</span> includes {seats.includedUsers} users. Additional users are billed at {formatCurrency(seats.plan.additionalUserPrice)}/user/month
            {seats.additionalUsers > 0 && ` — ${seats.additionalUsers} additional user${seats.additionalUsers === 1 ? "" : "s"} currently billed at ${formatCurrency(seats.additionalUserCost)}/month`}.
          </p>
        </div>
      )}

      <SectionCard noBodyPadding>
        <div className="flex flex-col sm:flex-row gap-2 p-3 border-b border-border">
          <SearchInput value={search} onChange={setSearch} placeholder="Search members…" className="flex-1" />
          <Select value={roleFilter} onValueChange={setRoleFilter}>
            <SelectTrigger className="h-9 w-full sm:w-44 text-sm"><SelectValue placeholder="Role" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All roles</SelectItem>
              {SYSTEM_ROLES.map((r) => <SelectItem key={r.id} value={r.name}>{r.name}</SelectItem>)}
            </SelectContent>
          </Select>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="h-9 w-full sm:w-40 text-sm"><SelectValue placeholder="Status" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All statuses</SelectItem>
              <SelectItem value="active">Active</SelectItem>
              <SelectItem value="invited">Invited</SelectItem>
              <SelectItem value="suspended">Suspended</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <DataTable
          columns={columns}
          data={filtered}
          loading={isLoading}
          empty={<EmptyState icon={UsersRound} title="No members found" description="Adjust your filters or invite a new member." />}
        />
      </SectionCard>

      <InviteMemberDialog open={inviteOpen} onOpenChange={setInviteOpen} seats={seats} />
    </div>
  );
}

function InviteMemberDialog({ open, onOpenChange, seats }) {
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("Technician");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = (e) => {
    e.preventDefault();
    if (!seats.canAddSeat) {
      toast({
        title: "Seat limit reached",
        description: `${seats.plan.name} includes ${seats.includedUsers} users. Upgrade your plan to invite more.`,
        variant: "destructive",
      });
      return;
    }
    setLoading(true);
    // Future: base44.users.inviteUser(email, role) + persist Membership entity.
    setTimeout(() => {
      setLoading(false);
      onOpenChange(false);
      setFirstName(""); setLastName(""); setEmail(""); setMessage("");
      toast({ title: "Invitation sent", description: `${email} has been invited as ${role}.` });
    }, 700);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Invite team member</DialogTitle>
          <DialogDescription>
            Send an invitation to join your organization.{" "}
            {seats.plan.scalableSeats
              ? `${seats.plan.name} includes ${seats.includedUsers} users — additional users billed at ${formatCurrency(seats.plan.additionalUserPrice)}/user/month.`
              : `${seats.availableSeats} of ${seats.includedUsers} included seats available.`}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="fn">First name</Label>
              <Input id="fn" value={firstName} onChange={(e) => setFirstName(e.target.value)} required />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="ln">Last name</Label>
              <Input id="ln" value={lastName} onChange={(e) => setLastName(e.target.value)} required />
            </div>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="em">Email</Label>
            <Input id="em" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
          </div>
          <div className="space-y-1.5">
            <Label>Role</Label>
            <Select value={role} onValueChange={setRole}>
              <SelectTrigger className="h-9"><SelectValue /></SelectTrigger>
              <SelectContent>
                {SYSTEM_ROLES.map((r) => <SelectItem key={r.id} value={r.name}>{r.name}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="msg">Message (optional)</Label>
            <Textarea id="msg" value={message} onChange={(e) => setMessage(e.target.value)} rows={3} placeholder="Add a personal note to the invitation…" />
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
            <Button type="submit" disabled={loading}>{loading ? "Sending…" : "Send invitation"}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}