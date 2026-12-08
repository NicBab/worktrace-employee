// React Query hooks for resource management (Volume 4).
// Pages consume these hooks — never call the SDK or service directly from a component.
// All queries are scoped to the active organization via useOrg().

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useOrg } from "@/lib/org/OrgContext";
import * as svc from "@/lib/services/resourceService";

// ─── Query keys ────────────────────────────────────────────────────────────────

const QK = {
  warehouses: (orgId) => ["warehouses", orgId],
  warehouse: (id) => ["warehouse", id],
  bins: (orgId, whId) => ["bins", orgId, whId],
  categories: (orgId) => ["invCategories", orgId],
  items: (orgId, opts) => ["invItems", orgId, opts],
  item: (id) => ["invItem", id],
  lots: (orgId, itemId) => ["invLots", orgId, itemId],
  serials: (orgId, itemId) => ["invSerials", orgId, itemId],
  transactions: (orgId, opts) => ["invTx", orgId, opts],
  vendors: (orgId) => ["vendors", orgId],
  vendor: (id) => ["vendor", id],
  purchaseOrders: (orgId, opts) => ["purchaseOrders", orgId, opts],
  purchaseOrder: (id) => ["purchaseOrder", id],
  poLines: (orgId, poId) => ["poLines", orgId, poId],
  receivingSessions: (orgId, poId) => ["receivingSessions", orgId, poId],
  receivingLines: (orgId, sessionId) => ["receivingLines", orgId, sessionId],
  assets: (orgId, opts) => ["assets", orgId, opts],
  asset: (id) => ["asset", id],
  assetAssignments: (orgId, assetId) => ["assetAssignments", orgId, assetId],
  fleetVehicles: (orgId) => ["fleetVehicles", orgId],
  maintenanceSchedules: (orgId, assetId) => ["maintSchedules", orgId, assetId],
  maintenanceRecords: (orgId, assetId) => ["maintRecords", orgId, assetId],
  calibrationRecords: (orgId, assetId) => ["calRecords", orgId, assetId],
  toolCheckouts: (orgId, opts) => ["toolCheckouts", orgId, opts],
  reservations: (orgId, opts) => ["reservations", orgId, opts],
  woMaterials: (orgId, woId) => ["woMaterials", orgId, woId],
  woEquipment: (orgId, woId) => ["woEquipment", orgId, woId],
  invKpis: (orgId) => ["invKpis", orgId],
  fleetKpis: (orgId) => ["fleetKpis", orgId],
};

// ─── Warehouses ───────────────────────────────────────────────────────────────

export function useWarehouses() {
  const { activeOrgId } = useOrg();
  return useQuery({ queryKey: QK.warehouses(activeOrgId), queryFn: () => svc.listWarehouses(activeOrgId) });
}
export function useWarehouse(id) {
  return useQuery({ queryKey: QK.warehouse(id), queryFn: () => svc.getWarehouse(id), enabled: !!id });
}
export function useCreateWarehouse() {
  const qc = useQueryClient();
  const { activeOrgId } = useOrg();
  return useMutation({
    mutationFn: svc.createWarehouse,
    onSuccess: () => qc.invalidateQueries({ queryKey: QK.warehouses(activeOrgId) }),
  });
}
export function useUpdateWarehouse() {
  const qc = useQueryClient();
  const { activeOrgId } = useOrg();
  return useMutation({
    mutationFn: ({ id, data }) => svc.updateWarehouse(id, data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: QK.warehouses(activeOrgId) });
    },
  });
}

// ─── Warehouse Bins ────────────────────────────────────────────────────────────

export function useBins(warehouseId) {
  const { activeOrgId } = useOrg();
  return useQuery({
    queryKey: QK.bins(activeOrgId, warehouseId),
    queryFn: () => svc.listBins(activeOrgId, warehouseId),
  });
}
export function useCreateBin() {
  const qc = useQueryClient();
  const { activeOrgId } = useOrg();
  return useMutation({
    mutationFn: svc.createBin,
    onSuccess: (_data) => {
      qc.invalidateQueries({ queryKey: ["bins", activeOrgId] });
    },
  });
}
export function useDeleteBin() {
  const qc = useQueryClient();
  const { activeOrgId } = useOrg();
  return useMutation({
    mutationFn: svc.deleteBin,
    onSuccess: () => qc.invalidateQueries({ queryKey: ["bins", activeOrgId] }),
  });
}

// ─── Inventory Categories ─────────────────────────────────────────────────────

export function useCategories() {
  const { activeOrgId } = useOrg();
  return useQuery({ queryKey: QK.categories(activeOrgId), queryFn: () => svc.listCategories(activeOrgId) });
}
export function useCreateCategory() {
  const qc = useQueryClient();
  const { activeOrgId } = useOrg();
  return useMutation({
    mutationFn: svc.createCategory,
    onSuccess: () => qc.invalidateQueries({ queryKey: QK.categories(activeOrgId) }),
  });
}

// ─── Inventory Items ──────────────────────────────────────────────────────────

export function useItems(opts = {}) {
  const { activeOrgId } = useOrg();
  return useQuery({ queryKey: QK.items(activeOrgId, opts), queryFn: () => svc.listItems(activeOrgId, opts) });
}
export function useItem(id) {
  return useQuery({ queryKey: QK.item(id), queryFn: () => svc.getItem(id), enabled: !!id });
}
export function useCreateItem() {
  const qc = useQueryClient();
  const { activeOrgId } = useOrg();
  return useMutation({
    mutationFn: svc.createItem,
    onSuccess: () => qc.invalidateQueries({ queryKey: QK.items(activeOrgId) }),
  });
}
export function useUpdateItem() {
  const qc = useQueryClient();
  const { activeOrgId } = useOrg();
  return useMutation({
    mutationFn: ({ id, data }) => svc.updateItem(id, data),
    onSuccess: (_data, vars) => {
      qc.invalidateQueries({ queryKey: QK.items(activeOrgId) });
      qc.invalidateQueries({ queryKey: QK.item(vars.id) });
    },
  });
}

// ─── Inventory Transactions ───────────────────────────────────────────────────

export function useTransactions(opts = {}) {
  const { activeOrgId } = useOrg();
  return useQuery({ queryKey: QK.transactions(activeOrgId, opts), queryFn: () => svc.listTransactions(activeOrgId, opts) });
}
export function useCreateTransaction() {
  const qc = useQueryClient();
  const { activeOrgId } = useOrg();
  return useMutation({
    mutationFn: svc.createTransaction,
    onSuccess: (_data, vars) => {
      qc.invalidateQueries({ queryKey: ["invTx", activeOrgId] });
      if (vars.itemId) qc.invalidateQueries({ queryKey: QK.item(vars.itemId) });
      if (vars.itemId) qc.invalidateQueries({ queryKey: QK.items(activeOrgId) });
    },
  });
}
export function useReceiveInventory() {
  const qc = useQueryClient();
  const { activeOrgId } = useOrg();
  return useMutation({
    mutationFn: svc.receiveInventory,
    onSuccess: (_data, vars) => {
      qc.invalidateQueries({ queryKey: ["invTx", activeOrgId] });
      if (vars.itemId) {
        qc.invalidateQueries({ queryKey: QK.item(vars.itemId) });
        qc.invalidateQueries({ queryKey: QK.items(activeOrgId) });
      }
    },
  });
}
export function useIssueInventory() {
  const qc = useQueryClient();
  const { activeOrgId } = useOrg();
  return useMutation({
    mutationFn: svc.issueInventory,
    onSuccess: (_data, vars) => {
      qc.invalidateQueries({ queryKey: ["invTx", activeOrgId] });
      if (vars.itemId) {
        qc.invalidateQueries({ queryKey: QK.item(vars.itemId) });
        qc.invalidateQueries({ queryKey: QK.items(activeOrgId) });
      }
    },
  });
}
export function useTransferInventory() {
  const qc = useQueryClient();
  const { activeOrgId } = useOrg();
  return useMutation({
    mutationFn: svc.transferInventory,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["invTx", activeOrgId] });
      qc.invalidateQueries({ queryKey: QK.items(activeOrgId) });
    },
  });
}
export function useAdjustInventory() {
  const qc = useQueryClient();
  const { activeOrgId } = useOrg();
  return useMutation({
    mutationFn: svc.adjustInventory,
    onSuccess: (_data, vars) => {
      qc.invalidateQueries({ queryKey: ["invTx", activeOrgId] });
      if (vars.itemId) {
        qc.invalidateQueries({ queryKey: QK.item(vars.itemId) });
        qc.invalidateQueries({ queryKey: QK.items(activeOrgId) });
      }
    },
  });
}

// ─── Lots & Serials ─────────────────────────────────────────────────────────────

export function useLots(itemId) {
  const { activeOrgId } = useOrg();
  return useQuery({ queryKey: QK.lots(activeOrgId, itemId), queryFn: () => svc.listLots(activeOrgId, itemId), enabled: !!itemId });
}
export function useSerials(itemId) {
  const { activeOrgId } = useOrg();
  return useQuery({ queryKey: QK.serials(activeOrgId, itemId), queryFn: () => svc.listSerials(activeOrgId, itemId), enabled: !!itemId });
}

// ─── Vendors ───────────────────────────────────────────────────────────────────

export function useVendors() {
  const { activeOrgId } = useOrg();
  return useQuery({ queryKey: QK.vendors(activeOrgId), queryFn: () => svc.listVendors(activeOrgId) });
}
export function useVendor(id) {
  return useQuery({ queryKey: QK.vendor(id), queryFn: () => svc.getVendor(id), enabled: !!id });
}
export function useCreateVendor() {
  const qc = useQueryClient();
  const { activeOrgId } = useOrg();
  return useMutation({
    mutationFn: svc.createVendor,
    onSuccess: () => qc.invalidateQueries({ queryKey: QK.vendors(activeOrgId) }),
  });
}
export function useUpdateVendor() {
  const qc = useQueryClient();
  const { activeOrgId } = useOrg();
  return useMutation({
    mutationFn: ({ id, data }) => svc.updateVendor(id, data),
    onSuccess: () => qc.invalidateQueries({ queryKey: QK.vendors(activeOrgId) }),
  });
}

// ─── Purchase Orders ───────────────────────────────────────────────────────────

export function usePurchaseOrders(opts = {}) {
  const { activeOrgId } = useOrg();
  return useQuery({ queryKey: QK.purchaseOrders(activeOrgId, opts), queryFn: () => svc.listPurchaseOrders(activeOrgId, opts) });
}
export function usePurchaseOrder(id) {
  return useQuery({ queryKey: QK.purchaseOrder(id), queryFn: () => svc.getPurchaseOrder(id), enabled: !!id });
}
export function useCreatePurchaseOrder() {
  const qc = useQueryClient();
  const { activeOrgId } = useOrg();
  return useMutation({
    mutationFn: svc.createPurchaseOrder,
    onSuccess: () => qc.invalidateQueries({ queryKey: QK.purchaseOrders(activeOrgId) }),
  });
}
export function useUpdatePurchaseOrder() {
  const qc = useQueryClient();
  const { activeOrgId } = useOrg();
  return useMutation({
    mutationFn: ({ id, data }) => svc.updatePurchaseOrder(id, data),
    onSuccess: (_data, vars) => {
      qc.invalidateQueries({ queryKey: QK.purchaseOrders(activeOrgId) });
      qc.invalidateQueries({ queryKey: QK.purchaseOrder(vars.id) });
    },
  });
}
export function useChangePoStatus() {
  const qc = useQueryClient();
  const { activeOrgId } = useOrg();
  return useMutation({
    mutationFn: ({ id, status, ...opts }) => svc.changePoStatus(id, status, opts),
    onSuccess: (_data, vars) => {
      qc.invalidateQueries({ queryKey: QK.purchaseOrders(activeOrgId) });
      qc.invalidateQueries({ queryKey: QK.purchaseOrder(vars.id) });
    },
  });
}

// ─── PO Lines ──────────────────────────────────────────────────────────────────

export function usePoLines(poId) {
  const { activeOrgId } = useOrg();
  return useQuery({ queryKey: QK.poLines(activeOrgId, poId), queryFn: () => svc.listPoLines(activeOrgId, poId), enabled: !!poId });
}
export function useCreatePoLine() {
  const qc = useQueryClient();
  const { activeOrgId } = useOrg();
  return useMutation({
    mutationFn: svc.createPoLine,
    onSuccess: (_data, vars) => {
      qc.invalidateQueries({ queryKey: QK.poLines(activeOrgId, vars.poId) });
      qc.invalidateQueries({ queryKey: QK.purchaseOrders(activeOrgId) });
      if (vars.poId) qc.invalidateQueries({ queryKey: QK.purchaseOrder(vars.poId) });
    },
  });
}
export function useDeletePoLine() {
  const qc = useQueryClient();
  const { activeOrgId } = useOrg();
  return useMutation({
    mutationFn: svc.deletePoLine,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["poLines", activeOrgId] });
      qc.invalidateQueries({ queryKey: QK.purchaseOrders(activeOrgId) });
    },
  });
}

// ─── Receiving ─────────────────────────────────────────────────────────────────

export function useReceivingSessions(poId) {
  const { activeOrgId } = useOrg();
  return useQuery({ queryKey: QK.receivingSessions(activeOrgId, poId), queryFn: () => svc.listReceivingSessions(activeOrgId, poId), enabled: poId !== undefined });
}
export function useReceivingLines(sessionId) {
  const { activeOrgId } = useOrg();
  return useQuery({ queryKey: QK.receivingLines(activeOrgId, sessionId), queryFn: () => svc.listReceivingLines(activeOrgId, sessionId), enabled: !!sessionId });
}
export function useReceivePoLine() {
  const qc = useQueryClient();
  const { activeOrgId } = useOrg();
  return useMutation({
    mutationFn: svc.receivePoLine,
    onSuccess: (_data, vars) => {
      qc.invalidateQueries({ queryKey: ["receivingLines", activeOrgId] });
      qc.invalidateQueries({ queryKey: ["poLines", activeOrgId] });
      qc.invalidateQueries({ queryKey: QK.purchaseOrders(activeOrgId) });
      if (vars.poId) qc.invalidateQueries({ queryKey: QK.purchaseOrder(vars.poId) });
      if (vars.itemId) {
        qc.invalidateQueries({ queryKey: QK.item(vars.itemId) });
        qc.invalidateQueries({ queryKey: QK.items(activeOrgId) });
      }
      qc.invalidateQueries({ queryKey: ["invTx", activeOrgId] });
    },
  });
}
export function useCompleteReceivingSession() {
  const qc = useQueryClient();
  const { activeOrgId } = useOrg();
  return useMutation({
    mutationFn: ({ id, ...opts }) => svc.completeReceivingSession(id, opts),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["receivingSessions", activeOrgId] });
      qc.invalidateQueries({ queryKey: ["receivingLines", activeOrgId] });
    },
  });
}

// ─── Assets ─────────────────────────────────────────────────────────────────────

export function useAssets(opts = {}) {
  const { activeOrgId } = useOrg();
  return useQuery({ queryKey: QK.assets(activeOrgId, opts), queryFn: () => svc.listAssets(activeOrgId, opts) });
}
export function useAsset(id) {
  return useQuery({ queryKey: QK.asset(id), queryFn: () => svc.getAsset(id), enabled: !!id });
}
export function useCreateAsset() {
  const qc = useQueryClient();
  const { activeOrgId } = useOrg();
  return useMutation({
    mutationFn: svc.createAsset,
    onSuccess: () => qc.invalidateQueries({ queryKey: QK.assets(activeOrgId) }),
  });
}
export function useUpdateAsset() {
  const qc = useQueryClient();
  const { activeOrgId } = useOrg();
  return useMutation({
    mutationFn: ({ id, data }) => svc.updateAsset(id, data),
    onSuccess: (_data, vars) => {
      qc.invalidateQueries({ queryKey: QK.assets(activeOrgId) });
      qc.invalidateQueries({ queryKey: QK.asset(vars.id) });
    },
  });
}
export function useAssetAssignments(assetId) {
  const { activeOrgId } = useOrg();
  return useQuery({ queryKey: QK.assetAssignments(activeOrgId, assetId), queryFn: () => svc.listAssetAssignments(activeOrgId, assetId), enabled: !!assetId });
}
export function useAssignAsset() {
  const qc = useQueryClient();
  const { activeOrgId } = useOrg();
  return useMutation({
    mutationFn: svc.assignAsset,
    onSuccess: (_data, vars) => {
      qc.invalidateQueries({ queryKey: QK.assets(activeOrgId) });
      if (vars.assetId) {
        qc.invalidateQueries({ queryKey: QK.asset(vars.assetId) });
        qc.invalidateQueries({ queryKey: QK.assetAssignments(activeOrgId, vars.assetId) });
      }
    },
  });
}
export function useReturnAsset() {
  const qc = useQueryClient();
  const { activeOrgId } = useOrg();
  return useMutation({
    mutationFn: svc.returnAsset,
    onSuccess: (_data, vars) => {
      qc.invalidateQueries({ queryKey: QK.assets(activeOrgId) });
      if (vars.assetId) {
        qc.invalidateQueries({ queryKey: QK.asset(vars.assetId) });
        qc.invalidateQueries({ queryKey: QK.assetAssignments(activeOrgId, vars.assetId) });
      }
    },
  });
}

// ─── Fleet ──────────────────────────────────────────────────────────────────────

export function useFleetVehicles() {
  const { activeOrgId } = useOrg();
  return useQuery({ queryKey: QK.fleetVehicles(activeOrgId), queryFn: () => svc.listFleetVehicles(activeOrgId) });
}
export function useCreateFleetVehicle() {
  const qc = useQueryClient();
  const { activeOrgId } = useOrg();
  return useMutation({
    mutationFn: svc.createFleetVehicle,
    onSuccess: () => qc.invalidateQueries({ queryKey: QK.fleetVehicles(activeOrgId) }),
  });
}
export function useUpdateFleetVehicle() {
  const qc = useQueryClient();
  const { activeOrgId } = useOrg();
  return useMutation({
    mutationFn: ({ id, data }) => svc.updateFleetVehicle(id, data),
    onSuccess: () => qc.invalidateQueries({ queryKey: QK.fleetVehicles(activeOrgId) }),
  });
}

// ─── Maintenance ───────────────────────────────────────────────────────────────

export function useMaintenanceSchedules(assetId) {
  const { activeOrgId } = useOrg();
  return useQuery({ queryKey: QK.maintenanceSchedules(activeOrgId, assetId), queryFn: () => svc.listMaintenanceSchedules(activeOrgId, assetId) });
}
export function useCreateMaintenanceSchedule() {
  const qc = useQueryClient();
  const { activeOrgId } = useOrg();
  return useMutation({
    mutationFn: svc.createMaintenanceSchedule,
    onSuccess: () => qc.invalidateQueries({ queryKey: ["maintSchedules", activeOrgId] }),
  });
}
export function useMaintenanceRecords(assetId) {
  const { activeOrgId } = useOrg();
  return useQuery({ queryKey: QK.maintenanceRecords(activeOrgId, assetId), queryFn: () => svc.listMaintenanceRecords(activeOrgId, assetId) });
}
export function useCreateMaintenanceRecord() {
  const qc = useQueryClient();
  const { activeOrgId } = useOrg();
  return useMutation({
    mutationFn: svc.createMaintenanceRecord,
    onSuccess: (_data, vars) => {
      qc.invalidateQueries({ queryKey: ["maintRecords", activeOrgId, vars.assetId] });
      qc.invalidateQueries({ queryKey: ["maintSchedules", activeOrgId, vars.assetId] });
      if (vars.assetId) qc.invalidateQueries({ queryKey: QK.asset(vars.assetId) });
    },
  });
}

// ─── Calibration ─────────────────────────────────────────────────────────────────

export function useCalibrationRecords(assetId) {
  const { activeOrgId } = useOrg();
  return useQuery({ queryKey: QK.calibrationRecords(activeOrgId, assetId), queryFn: () => svc.listCalibrationRecords(activeOrgId, assetId), enabled: !!assetId });
}
export function useCreateCalibrationRecord() {
  const qc = useQueryClient();
  const { activeOrgId } = useOrg();
  return useMutation({
    mutationFn: svc.createCalibrationRecord,
    onSuccess: (_data, vars) => {
      qc.invalidateQueries({ queryKey: ["calRecords", activeOrgId, vars.assetId] });
    },
  });
}

// ─── Tool Checkout ──────────────────────────────────────────────────────────────

export function useToolCheckouts(opts = {}) {
  const { activeOrgId } = useOrg();
  return useQuery({ queryKey: QK.toolCheckouts(activeOrgId, opts), queryFn: () => svc.listToolCheckouts(activeOrgId, opts) });
}
export function useCreateToolCheckout() {
  const qc = useQueryClient();
  const { activeOrgId } = useOrg();
  return useMutation({
    mutationFn: svc.createToolCheckout,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["toolCheckouts", activeOrgId] });
      qc.invalidateQueries({ queryKey: QK.assets(activeOrgId) });
    },
  });
}
export function useReturnTool() {
  const qc = useQueryClient();
  const { activeOrgId } = useOrg();
  return useMutation({
    mutationFn: ({ id, ...opts }) => svc.returnTool(id, opts),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["toolCheckouts", activeOrgId] });
      qc.invalidateQueries({ queryKey: QK.assets(activeOrgId) });
    },
  });
}

// ─── Reservations ───────────────────────────────────────────────────────────────

export function useReservations(opts = {}) {
  const { activeOrgId } = useOrg();
  return useQuery({ queryKey: QK.reservations(activeOrgId, opts), queryFn: () => svc.listReservations(activeOrgId, opts) });
}
export function useCreateReservation() {
  const qc = useQueryClient();
  const { activeOrgId } = useOrg();
  return useMutation({
    mutationFn: svc.createReservation,
    onSuccess: () => qc.invalidateQueries({ queryKey: ["reservations", activeOrgId] }),
  });
}
export function useUpdateReservation() {
  const qc = useQueryClient();
  const { activeOrgId } = useOrg();
  return useMutation({
    mutationFn: ({ id, data }) => svc.updateReservation(id, data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["reservations", activeOrgId] }),
  });
}

// ─── Work Order Materials & Equipment ────────────────────────────────────────────

export function useWorkOrderMaterials(workOrderId) {
  const { activeOrgId } = useOrg();
  return useQuery({ queryKey: QK.woMaterials(activeOrgId, workOrderId), queryFn: () => svc.listWorkOrderMaterials(activeOrgId, workOrderId), enabled: !!workOrderId });
}
export function useWorkOrderEquipment(workOrderId) {
  const { activeOrgId } = useOrg();
  return useQuery({ queryKey: QK.woEquipment(activeOrgId, workOrderId), queryFn: () => svc.listWorkOrderEquipment(activeOrgId, workOrderId), enabled: !!workOrderId });
}

// ─── Dashboards ──────────────────────────────────────────────────────────────────

export function useInventoryKpis() {
  const { activeOrgId } = useOrg();
  return useQuery({ queryKey: QK.invKpis(activeOrgId), queryFn: () => svc.getInventoryKpis(activeOrgId) });
}
export function useFleetKpis() {
  const { activeOrgId } = useOrg();
  return useQuery({ queryKey: QK.fleetKpis(activeOrgId), queryFn: () => svc.getFleetKpis(activeOrgId) });
}