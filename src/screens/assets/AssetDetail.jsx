import React, { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Truck, Edit3, UserPlus, UserCheck, Wrench, Gauge, History } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import PageHeader from "@/components/shared/PageHeader";
import SectionCard from "@/components/shared/SectionCard";
import EmptyState from "@/components/shared/EmptyState";
import { TableSkeleton } from "@/components/shared/States";
import DataTable from "@/components/shared/DataTable";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import AssetFormDialog from "@/screens/assets/AssetFormDialog";
import { AssetStatusBadge, AssetCategoryBadge, MaintenanceStatusBadge, CalibrationStatusBadge } from "@/components/resources/ResourceStatusBadges";
import { useAsset, useAssetAssignments, useMaintenanceSchedules, useMaintenanceRecords, useCalibrationRecords, useAssignAsset, useReturnAsset, useCreateCalibrationRecord } from "@/lib/hooks/useResources";
import { formatDate, formatCurrency } from "@/lib/format";
import { useToast } from "@/components/ui/use-toast";

export default function AssetDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  const { data: asset, isLoading } = useAsset(id);
  const { data: assignments } = useAssetAssignments(id);
  const { data: maintSchedules } = useMaintenanceSchedules(id);
  const { data: maintRecords } = useMaintenanceRecords(id);
  const { data: calRecords } = useCalibrationRecords(id);

  const assignMut = useAssignAsset();
  const returnMut = useReturnAsset();
  const calMut = useCreateCalibrationRecord();

  const [showEdit, setShowEdit] = useState(false);
  const [showAssign, setShowAssign] = useState(false);
  const [showCal, setShowCal] = useState(false);

  const [assignForm, setAssignForm] = useState({ assignmentType: "employee", assignedToId: "", assignedToName: "" });
  const [calForm, setCalForm] = useState({ certificateNumber: "", performedBy: "", performedDate: "", expirationDate: "", tolerance: "", result: "pass", notes: "" });

  if (isLoading) return <TableSkeleton />;
  if (!asset) return (
    <EmptyState icon={Truck} title="Asset not found" action={<Button variant="outline" onClick={() => navigate("/assets")}>Back</Button>} />
  );

  const handleAssign = async (e) => {
    e.preventDefault();
    try {
      await assignMut.mutateAsync({
        organizationId: asset.organizationId,
        assetId: asset.id, assetNumber: asset.assetNumber, assetName: asset.name,
        assignmentType: assignForm.assignmentType,
        assignedToId: assignForm.assignedToId,
        assignedToName: assignForm.assignedToName,
        assignedByMembershipId: "manual", assignedByName: "Manual Entry",
      });
      toast({ title: "Asset assigned" });
      setShowAssign(false);
      setAssignForm({ assignmentType: "employee", assignedToId: "", assignedToName: "" });
    } catch (err) {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    }
  };

  const handleReturn = async () => {
    try {
      await returnMut.mutateAsync({
        organizationId: asset.organizationId,
        assetId: asset.id,
        returnedByMembershipId: "manual", returnedByName: "Manual Entry",
        endReason: "returned",
      });
      toast({ title: "Asset returned" });
    } catch (err) {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    }
  };

  const handleCalibration = async (e) => {
    e.preventDefault();
    try {
      await calMut.mutateAsync({
        organizationId: asset.organizationId,
        assetId: asset.id, assetNumber: asset.assetNumber, assetName: asset.name,
        ...calForm,
      });
      toast({ title: "Calibration recorded" });
      setShowCal(false);
      setCalForm({ certificateNumber: "", performedBy: "", performedDate: "", expirationDate: "", tolerance: "", result: "pass", notes: "" });
    } catch (err) {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    }
  };

  const assignmentColumns = [
    { key: "assignmentType", header: "Type", render: (r) => <span className="capitalize">{r.assignmentType?.replace(/_/g, " ")}</span> },
    { key: "assignedToName", header: "Assigned To", render: (r) => <span className="font-medium">{r.assignedToName}</span> },
    { key: "assignedByName", header: "By", render: (r) => r.assignedByName || "—" },
    { key: "startedAt", header: "Started", render: (r) => formatDate(r.startedAt) },
    { key: "endedAt", header: "Ended", render: (r) => r.endedAt ? formatDate(r.endedAt) : <span className="text-primary text-xs">Active</span> },
    { key: "endReason", header: "Reason", render: (r) => r.endReason ? <span className="capitalize">{r.endReason}</span> : "—" },
  ];

  const maintColumns = [
    { key: "taskName", header: "Task", render: (r) => <span className="font-medium">{r.taskName}</span> },
    { key: "taskType", header: "Type", render: (r) => <span className="capitalize text-xs">{r.taskType?.replace(/_/g, " ")}</span> },
    { key: "nextDueDate", header: "Next Due", render: (r) => r.nextDueDate ? formatDate(r.nextDueDate) : "—" },
    { key: "status", header: "Status", render: (r) => <MaintenanceStatusBadge status={r.status} /> },
  ];

  const calColumns = [
    { key: "certificateNumber", header: "Certificate", render: (r) => <span className="font-mono text-xs">{r.certificateNumber}</span> },
    { key: "performedBy", header: "Performed By", render: (r) => r.performedBy || "—" },
    { key: "performedDate", header: "Date", render: (r) => formatDate(r.performedDate) },
    { key: "expirationDate", header: "Expires", render: (r) => formatDate(r.expirationDate) },
    { key: "result", header: "Result", render: (r) => <span className={`capitalize ${r.result === "pass" ? "text-success" : r.result === "fail" ? "text-destructive" : "text-warning"}`}>{r.result}</span> },
    { key: "status", header: "Status", render: (r) => <CalibrationStatusBadge status={r.status} /> },
  ];

  const detailRows = [
    ["Asset Number", asset.assetNumber],
    ["Asset Tag", asset.assetTag],
    ["Category", asset.category?.replace(/_/g, " ")],
    ["Subcategory", asset.subcategory],
    ["Manufacturer", asset.manufacturer],
    ["Model", asset.model],
    ["Year", asset.year],
    ["Serial Number", asset.serialNumber],
    ["VIN", asset.vin],
    ["Current Location", asset.currentLocation],
    ["Purchase Date", asset.purchaseDate ? formatDate(asset.purchaseDate) : null],
    ["Purchase Cost", asset.purchaseCost ? formatCurrency(asset.purchaseCost) : null],
    ["Current Value", asset.currentValue ? formatCurrency(asset.currentValue) : null],
    ["Warranty Expiry", asset.warrantyExpiry ? formatDate(asset.warrantyExpiry) : null],
  ].filter(([, v]) => v);

  const isAssigned = asset.status === "assigned" || asset.status === "in_use";

  return (
    <div className="space-y-6">
      <PageHeader
        title={asset.name}
        description={`${asset.assetNumber} · ${asset.manufacturer || ""} ${asset.model || ""}`}
        icon={Truck}
        breadcrumbs={[{ label: "Assets", to: "/assets" }, { label: asset.assetNumber }]}
        actions={
          <div className="flex items-center gap-2">
            <AssetStatusBadge status={asset.status} />
            <Button variant="outline" size="sm" onClick={() => setShowEdit(true)}><Edit3 className="w-3.5 h-3.5" /> Edit</Button>
          </div>
        }
      />

      <div className="flex flex-wrap gap-2">
        {isAssigned ? (
          <Button size="sm" onClick={handleReturn} disabled={returnMut.isPending}>
            <UserCheck className="w-3.5 h-3.5" /> Return / Check In
          </Button>
        ) : (
          <Button size="sm" onClick={() => setShowAssign(true)}>
            <UserPlus className="w-3.5 h-3.5" /> Assign / Check Out
          </Button>
        )}
        <Button size="sm" variant="outline" onClick={() => setShowCal(true)}>
          <Gauge className="w-3.5 h-3.5" /> Record Calibration
        </Button>
      </div>

      <Tabs defaultValue="details">
        <TabsList>
          <TabsTrigger value="details">Details</TabsTrigger>
          <TabsTrigger value="assignments">Assignment History</TabsTrigger>
          <TabsTrigger value="maintenance">Maintenance</TabsTrigger>
          <TabsTrigger value="calibration">Calibration</TabsTrigger>
        </TabsList>

        <TabsContent value="details">
          <SectionCard title="Asset Information" noBodyPadding>
            <div className="divide-y divide-border">
              {detailRows.map(([label, value]) => (
                <div key={label} className="flex items-center justify-between px-4 py-2.5">
                  <span className="text-sm text-muted-foreground">{label}</span>
                  <span className="text-sm font-medium">{value}</span>
                </div>
              ))}
            </div>
          </SectionCard>
          <div className="mt-3 flex items-center gap-2">
            <AssetCategoryBadge category={asset.category} />
            {asset.assignedMemberName && <span className="text-xs rounded-md border border-border px-2 py-1">Assigned: {asset.assignedMemberName}</span>}
            {asset.assignedWarehouseName && <span className="text-xs rounded-md border border-border px-2 py-1">At: {asset.assignedWarehouseName}</span>}
          </div>
        </TabsContent>

        <TabsContent value="assignments">
          <SectionCard title="Assignment History" description="Complete record — never overwritten." noBodyPadding>
            {assignments?.length === 0 ? (
              <EmptyState icon={History} title="No assignments yet" description="This asset has not been assigned to anyone yet." />
            ) : (
              <DataTable columns={assignmentColumns} data={assignments || []} loading={!assignments} />
            )}
          </SectionCard>
        </TabsContent>

        <TabsContent value="maintenance">
          <SectionCard title="Maintenance Schedules" noBodyPadding>
            {maintSchedules?.length === 0 ? (
              <EmptyState icon={Wrench} title="No maintenance schedules" description="Set up recurring maintenance tasks for this asset." />
            ) : (
              <DataTable columns={maintColumns} data={maintSchedules || []} loading={!maintSchedules} />
            )}
          </SectionCard>
          <SectionCard title="Maintenance Records" className="mt-4" noBodyPadding>
            {maintRecords?.length === 0 ? (
              <EmptyState icon={Wrench} title="No maintenance records" />
            ) : (
              <DataTable
                columns={[
                  { key: "taskName", header: "Task", render: (r) => <span className="font-medium">{r.taskName}</span> },
                  { key: "completedDate", header: "Completed", render: (r) => formatDate(r.completedDate) },
                  { key: "completedByName", header: "By", render: (r) => r.completedByName || "—" },
                  { key: "meterReading", header: "Meter", render: (r) => r.meterReading || "—" },
                  { key: "cost", header: "Cost", render: (r) => r.cost ? formatCurrency(r.cost) : "—" },
                ]}
                data={maintRecords || []}
                loading={!maintRecords}
              />
            )}
          </SectionCard>
        </TabsContent>

        <TabsContent value="calibration">
          <SectionCard title="Calibration Records" description="Expired calibration warns dispatch before assignment." noBodyPadding>
            {calRecords?.length === 0 ? (
              <EmptyState icon={Gauge} title="No calibration records" description="Record calibration for test equipment and instruments." action={<Button size="sm" onClick={() => setShowCal(true)}><Gauge className="w-3.5 h-3.5" /> Record Calibration</Button>} />
            ) : (
              <DataTable columns={calColumns} data={calRecords || []} loading={!calRecords} />
            )}
          </SectionCard>
        </TabsContent>
      </Tabs>

      <AssetFormDialog open={showEdit} onOpenChange={setShowEdit} asset={asset} />

      <Dialog open={showAssign} onOpenChange={setShowAssign}>
        <DialogContent className="max-w-md">
          <DialogHeader><DialogTitle>Assign Asset</DialogTitle></DialogHeader>
          <form onSubmit={handleAssign} className="space-y-4">
            <div className="rounded-lg bg-muted/30 p-3 text-sm">
              <span className="text-muted-foreground">{asset.assetNumber}</span>
              <p className="font-medium">{asset.name}</p>
            </div>
            <div className="space-y-1.5">
              <Label>Assignment Type</Label>
              <Select value={assignForm.assignmentType} onValueChange={(v) => setAssignForm((p) => ({ ...p, assignmentType: v }))}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="employee">Employee</SelectItem>
                  <SelectItem value="crew">Crew</SelectItem>
                  <SelectItem value="work_order">Work Order</SelectItem>
                  <SelectItem value="project">Project</SelectItem>
                  <SelectItem value="warehouse">Warehouse</SelectItem>
                  <SelectItem value="vehicle">Vehicle</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Assigned To ID</Label>
              <Input value={assignForm.assignedToId} onChange={(e) => setAssignForm((p) => ({ ...p, assignedToId: e.target.value }))} placeholder="Member/Crew/WO ID" required />
            </div>
            <div className="space-y-1.5">
              <Label>Assigned To Name</Label>
              <Input value={assignForm.assignedToName} onChange={(e) => setAssignForm((p) => ({ ...p, assignedToName: e.target.value }))} placeholder="Name" required />
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setShowAssign(false)}>Cancel</Button>
              <Button type="submit" disabled={assignMut.isPending}>Assign</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={showCal} onOpenChange={setShowCal}>
        <DialogContent className="max-w-md">
          <DialogHeader><DialogTitle>Record Calibration</DialogTitle></DialogHeader>
          <form onSubmit={handleCalibration} className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label>Certificate #</Label>
                <Input value={calForm.certificateNumber} onChange={(e) => setCalForm((p) => ({ ...p, certificateNumber: e.target.value }))} required />
              </div>
              <div className="space-y-1.5">
                <Label>Performed By</Label>
                <Input value={calForm.performedBy} onChange={(e) => setCalForm((p) => ({ ...p, performedBy: e.target.value }))} required />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label>Performed Date</Label>
                <Input type="date" value={calForm.performedDate} onChange={(e) => setCalForm((p) => ({ ...p, performedDate: e.target.value }))} required />
              </div>
              <div className="space-y-1.5">
                <Label>Expiration Date</Label>
                <Input type="date" value={calForm.expirationDate} onChange={(e) => setCalForm((p) => ({ ...p, expirationDate: e.target.value }))} required />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label>Tolerance</Label>
                <Input value={calForm.tolerance} onChange={(e) => setCalForm((p) => ({ ...p, tolerance: e.target.value }))} placeholder="±0.5%" />
              </div>
              <div className="space-y-1.5">
                <Label>Result</Label>
                <Select value={calForm.result} onValueChange={(v) => setCalForm((p) => ({ ...p, result: v }))}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="pass">Pass</SelectItem>
                    <SelectItem value="fail">Fail</SelectItem>
                    <SelectItem value="conditional">Conditional</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-1.5">
              <Label>Notes</Label>
              <Textarea value={calForm.notes} onChange={(e) => setCalForm((p) => ({ ...p, notes: e.target.value }))} rows={2} />
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setShowCal(false)}>Cancel</Button>
              <Button type="submit" disabled={calMut.isPending}>Record</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}