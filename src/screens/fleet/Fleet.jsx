import React, { useState, useMemo } from "react";
import { Car, Plus, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import PageHeader from "@/components/shared/PageHeader";
import SectionCard from "@/components/shared/SectionCard";
import EmptyState from "@/components/shared/EmptyState";
import SearchInput from "@/components/shared/SearchInput";
import { TableSkeleton } from "@/components/shared/States";
import DataTable from "@/components/shared/DataTable";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { FleetStatusBadge } from "@/components/resources/ResourceStatusBadges";
import { useFleetVehicles, useCreateFleetVehicle, useUpdateFleetVehicle } from "@/lib/hooks/useResources";
import { useOrg } from "@/lib/org/OrgContext";
import { FLEET_STATUSES, FUEL_TYPES } from "@/lib/ops/resourceConfig";
import { formatDate, formatNumber } from "@/lib/format";

export default function Fleet() {
  const { activeOrgId } = useOrg();
  const { data: vehicles, isLoading } = useFleetVehicles();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);

  const filtered = useMemo(() => {
    if (!vehicles) return [];
    const q = search.toLowerCase();
    return vehicles.filter((v) => {
      if (statusFilter !== "all" && v.status !== statusFilter) return false;
      return !q || v.unitNumber?.toLowerCase().includes(q) || v.make?.toLowerCase().includes(q) ||
        v.model?.toLowerCase().includes(q) || v.vin?.toLowerCase().includes(q) || v.licensePlate?.toLowerCase().includes(q);
    });
  }, [vehicles, search, statusFilter]);

  const columns = [
    { key: "unitNumber", header: "Unit #", render: (r) => <span className="font-mono text-xs font-medium">{r.unitNumber}</span> },
    { key: "make", header: "Vehicle", render: (r) => (
      <div>
        <p className="font-medium">{r.make} {r.model}</p>
        {r.year && <p className="text-xs text-muted-foreground">{r.year}</p>}
      </div>
    ) },
    { key: "licensePlate", header: "Plate", render: (r) => r.licensePlate || "—" },
    { key: "status", header: "Status", render: (r) => <FleetStatusBadge status={r.status} /> },
    { key: "currentDriverName", header: "Driver", render: (r) => r.currentDriverName || r.currentCrewName || "—" },
    { key: "mileage", header: "Mileage", render: (r) => r.mileage ? formatNumber(r.mileage) : "—" },
    { key: "maintenanceDueDate", header: "Maint Due", render: (r) => r.maintenanceDueDate ? formatDate(r.maintenanceDueDate) : "—" },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Fleet"
        description="Track vehicles, mileage, inspections, and maintenance schedules."
        icon={Car}
        actions={<Button onClick={() => { setEditing(null); setShowForm(true); }}><Plus className="w-4 h-4" /> New Vehicle</Button>}
      />

      <SectionCard
        title="All Vehicles"
        actions={
          <div className="flex items-center gap-2">
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-36 h-9"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Statuses</SelectItem>
                {Object.entries(FLEET_STATUSES).map(([k, v]) => <SelectItem key={k} value={k}>{v.label}</SelectItem>)}
              </SelectContent>
            </Select>
            <SearchInput value={search} onChange={setSearch} placeholder="Search…" className="w-48" />
          </div>
        }
        noBodyPadding
      >
        {isLoading ? (
          <TableSkeleton />
        ) : filtered.length === 0 ? (
          <EmptyState
            icon={Car}
            title="No vehicles found"
            description={search || statusFilter !== "all" ? "Try different filters." : "Add your first vehicle to start tracking."}
            action={!search && statusFilter === "all" && <Button onClick={() => setShowForm(true)}><Plus className="w-4 h-4" /> New Vehicle</Button>}
          />
        ) : (
          <DataTable columns={columns} data={filtered} onRowClick={(row) => { setEditing(row); setShowForm(true); }} />
        )}
      </SectionCard>

      <FleetFormDialog open={showForm} onOpenChange={setShowForm} vehicle={editing} />
    </div>
  );
}

function FleetFormDialog({ open, onOpenChange, vehicle }) {
  const { activeOrgId } = useOrg();
  const createMut = useCreateFleetVehicle();
  const updateMut = useUpdateFleetVehicle();

  const [form, setForm] = useState({});

  React.useEffect(() => {
    if (vehicle) {
      setForm({ ...vehicle });
    } else {
      setForm({
        unitNumber: `V-${Date.now().toString(36).toUpperCase().slice(-5)}`,
        make: "", model: "", year: "", vin: "", licensePlate: "",
        fuelType: "gasoline", status: "available", mileage: "", engineHours: "",
        currentDriverName: "", currentCrewName: "",
        insuranceProvider: "", insurancePolicyNumber: "", insuranceExpiry: "",
        registrationNumber: "", registrationExpiry: "",
        inspectionDueDate: "", maintenanceDueDate: "",
        notes: "",
      });
    }
  }, [vehicle, open]);

  const set = (field, value) => setForm((p) => ({ ...p, [field]: value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    const payload = {
      ...form,
      organizationId: activeOrgId,
      year: form.year ? Number(form.year) : undefined,
      mileage: form.mileage ? Number(form.mileage) : 0,
      engineHours: form.engineHours ? Number(form.engineHours) : 0,
    };
    if (vehicle) {
      await updateMut.mutateAsync({ id: vehicle.id, data: payload });
    } else {
      await createMut.mutateAsync(payload);
    }
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{vehicle ? "Edit Vehicle" : "New Vehicle"}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-3 gap-3">
            <div className="space-y-1.5">
              <Label>Unit Number *</Label>
              <Input value={form.unitNumber || ""} onChange={(e) => set("unitNumber", e.target.value)} required />
            </div>
            <div className="space-y-1.5">
              <Label>Make</Label>
              <Input value={form.make || ""} onChange={(e) => set("make", e.target.value)} placeholder="Ford" />
            </div>
            <div className="space-y-1.5">
              <Label>Model</Label>
              <Input value={form.model || ""} onChange={(e) => set("model", e.target.value)} placeholder="F-250" />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div className="space-y-1.5">
              <Label>Year</Label>
              <Input type="number" value={form.year || ""} onChange={(e) => set("year", e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label>Fuel Type</Label>
              <Select value={form.fuelType || "gasoline"} onValueChange={(v) => set("fuelType", v)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {Object.entries(FUEL_TYPES).map(([k, v]) => <SelectItem key={k} value={k}>{v}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Status</Label>
              <Select value={form.status || "available"} onValueChange={(v) => set("status", v)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {Object.entries(FLEET_STATUSES).map(([k, v]) => <SelectItem key={k} value={k}>{v.label}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label>VIN</Label>
              <Input value={form.vin || ""} onChange={(e) => set("vin", e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label>License Plate</Label>
              <Input value={form.licensePlate || ""} onChange={(e) => set("licensePlate", e.target.value)} />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label>Current Driver</Label>
              <Input value={form.currentDriverName || ""} onChange={(e) => set("currentDriverName", e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label>Current Crew</Label>
              <Input value={form.currentCrewName || ""} onChange={(e) => set("currentCrewName", e.target.value)} />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label>Mileage</Label>
              <Input type="number" value={form.mileage || ""} onChange={(e) => set("mileage", e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label>Engine Hours</Label>
              <Input type="number" value={form.engineHours || ""} onChange={(e) => set("engineHours", e.target.value)} />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div className="space-y-1.5">
              <Label>Inspection Due</Label>
              <Input type="date" value={form.inspectionDueDate || ""} onChange={(e) => set("inspectionDueDate", e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label>Maintenance Due</Label>
              <Input type="date" value={form.maintenanceDueDate || ""} onChange={(e) => set("maintenanceDueDate", e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label>Registration Expiry</Label>
              <Input type="date" value={form.registrationExpiry || ""} onChange={(e) => set("registrationExpiry", e.target.value)} />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label>Insurance Provider</Label>
              <Input value={form.insuranceProvider || ""} onChange={(e) => set("insuranceProvider", e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label>Insurance Expiry</Label>
              <Input type="date" value={form.insuranceExpiry || ""} onChange={(e) => set("insuranceExpiry", e.target.value)} />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label>Notes</Label>
            <Input value={form.notes || ""} onChange={(e) => set("notes", e.target.value)} />
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
            <Button type="submit" disabled={createMut.isPending || updateMut.isPending}>
              {vehicle ? "Save Changes" : "Add Vehicle"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}