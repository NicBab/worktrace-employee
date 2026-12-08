// Resource management service layer — real persistence via Base44 entities.
// All queries and mutations are scoped to the active organization (organizationId).
// Inventory quantities are NEVER updated directly — every change creates a transaction.

import { base44 } from "@/api/base44Client";
import { canTransitionPO, getCalibrationStatus } from "@/lib/ops/resourceConfig";
import { reserveDocumentNumber } from "@/lib/numbering/numberingService";

const { entities: E } = base44;

// ─── Shared helpers ───────────────────────────────────────────────────────────

async function logAudit({ organizationId, action, module, entityType, entityId, metadata, userName }) {
  try {
    return await E.AuditEvent.create({
      organizationId,
      userId: null,
      userName: userName || "System",
      action,
      module,
      entityType,
      entityId,
      metadata,
      ipAddress: null,
      device: null,
    });
  } catch {
    // audit failures should never break the main operation
  }
}

function genTxNumber() {
  return `ITX-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;
}

function genPoNumber() {
  return `PO-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).slice(2, 5).toUpperCase()}`;
}

function genReservationNumber() {
  return `RES-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).slice(2, 5).toUpperCase()}`;
}

// ─── Warehouses ────────────────────────────────────────────────────────────────

export async function listWarehouses(orgId) {
  return E.Warehouse.filter({ organizationId: orgId }, "-updated_date", 200);
}
export async function getWarehouse(id) {
  return E.Warehouse.get(id);
}
export async function createWarehouse(data) {
  return E.Warehouse.create(data);
}
export async function updateWarehouse(id, data) {
  return E.Warehouse.update(id, data);
}

// ─── Warehouse Bins ─────────────────────────────────────────────────────────────

export async function listBins(orgId, warehouseId) {
  const q = { organizationId: orgId };
  if (warehouseId) q.warehouseId = warehouseId;
  return E.WarehouseBin.filter(q, "fullBinCode", 500);
}
export async function createBin(data) {
  return E.WarehouseBin.create(data);
}
export async function updateBin(id, data) {
  return E.WarehouseBin.update(id, data);
}
export async function deleteBin(id) {
  return E.WarehouseBin.delete(id);
}

// ─── Inventory Categories ─────────────────────────────────────────────────────

export async function listCategories(orgId) {
  return E.InventoryCategory.filter({ organizationId: orgId }, "sortOrder", 500);
}
export async function createCategory(data) {
  return E.InventoryCategory.create(data);
}
export async function updateCategory(id, data) {
  return E.InventoryCategory.update(id, data);
}

// ─── Inventory Items ──────────────────────────────────────────────────────────

export async function listItems(orgId, opts = {}) {
  const q = { organizationId: orgId };
  if (opts.categoryId) q.categoryId = opts.categoryId;
  if (opts.warehouseId) q.defaultWarehouseId = opts.warehouseId;
  return E.InventoryItem.filter(q, "-updated_date", 500);
}
export async function getItem(id) {
  return E.InventoryItem.get(id);
}
export async function createItem(data) {
  return E.InventoryItem.create(data);
}
export async function updateItem(id, data) {
  return E.InventoryItem.update(id, data);
}

// Recalculate cached quantity fields on an item from its transaction history.
// This is the core invariant: onHand/allocated/reserved/available are ALWAYS
// derived from transactions, never set directly by a caller.
export async function recalcItemQuantities(itemId) {
  const item = await E.InventoryItem.get(itemId);
  if (!item) return null;

  const txs = await E.InventoryTransaction.filter(
    { organizationId: item.organizationId, itemId },
    "-created_date",
    5000
  );

  let onHand = 0, allocated = 0, reserved = 0, onOrder = 0;

  for (const tx of txs) {
    const qty = tx.quantity || 0;
    switch (tx.transactionType) {
      case "receive":
      case "purchase":
      case "return":
        onHand += qty;
        break;
      case "issue":
      case "consumption":
      case "scrap":
      case "damage":
        onHand -= qty;
        break;
      case "adjustment":
      case "cycle_count":
        onHand += qty; // adjustment quantity is the signed delta
        break;
      case "allocation":
        allocated += qty;
        break;
      case "deallocation":
        allocated -= qty;
        break;
      case "reservation":
        reserved += qty;
        break;
      case "transfer":
        // transfers net to zero on onHand globally; specific warehouse tracking
        // would require per-warehouse recalc, but global onHand is unchanged
        break;
      default:
        break;
    }
  }

  const available = onHand - allocated - reserved;
  return E.InventoryItem.update(itemId, {
    onHand,
    allocated,
    reserved,
    available,
    onOrder,
  });
}

// ─── Inventory Transactions ───────────────────────────────────────────────────
// The ONLY way to change inventory quantities. Every call:
//   1. Creates an immutable transaction record
//   2. Recalculates the item's cached quantities from the full transaction history
//   3. Logs an audit event

export async function listTransactions(orgId, opts = {}) {
  const q = { organizationId: orgId };
  if (opts.itemId) q.itemId = opts.itemId;
  if (opts.warehouseId) q.warehouseId = opts.warehouseId;
  if (opts.workOrderId) q.workOrderId = opts.workOrderId;
  if (opts.transactionType) q.transactionType = opts.transactionType;
  return E.InventoryTransaction.filter(q, "-created_date", 500);
}

export async function getTransaction(id) {
  return E.InventoryTransaction.get(id);
}

export async function createTransaction(data) {
  const tx = await E.InventoryTransaction.create({
    ...data,
    transactionNumber: data.transactionNumber || genTxNumber(),
    transactionDate: data.transactionDate || new Date().toISOString(),
  });

  // Recalculate the affected item's quantities
  if (tx.itemId) {
    await recalcItemQuantities(tx.itemId);
  }

  await logAudit({
    organizationId: data.organizationId,
    action: `inventory.${data.transactionType}`,
    module: "inventory",
    entityType: "InventoryItem",
    entityId: data.itemId,
    metadata: { transactionNumber: tx.transactionNumber, quantity: data.quantity },
    userName: data.memberName,
  });

  return tx;
}

// Convenience: receive inventory into a warehouse/bin
export async function receiveInventory({ organizationId, itemId, itemNumber, itemName, warehouseId, warehouseName, binId, binCode, quantity, unitCost, lotId, lotNumber, serialId, serialNumber, purchaseOrderId, poNumber, receivingSessionId, vendorId, vendorName, membershipId, memberName, reference, notes }) {
  return createTransaction({
    organizationId,
    transactionType: "receive",
    itemId, itemNumber, itemName,
    warehouseId, warehouseName, binId, binCode,
    lotId, lotNumber, serialId, serialNumber,
    quantity, unitCost,
    totalCost: (unitCost || 0) * quantity,
    purchaseOrderId, poNumber, receivingSessionId,
    vendorId, vendorName,
    membershipId, memberName,
    reference, notes,
  });
}

// Convenience: issue/consume inventory from a warehouse
export async function issueInventory({ organizationId, itemId, itemNumber, itemName, warehouseId, warehouseName, binId, binCode, quantity, unitCost, workOrderId, workOrderNumber, dlrId, membershipId, memberName, reason, notes }) {
  // Validate available stock
  const item = await E.InventoryItem.get(itemId);
  if (item && item.trackQuantity) {
    await recalcItemQuantities(itemId);
    const refreshed = await E.InventoryItem.get(itemId);
    if ((refreshed.available || 0) < quantity) {
      throw new Error(`Insufficient available stock. Available: ${refreshed.available || 0}, Requested: ${quantity}`);
    }
  }

  return createTransaction({
    organizationId,
    transactionType: "issue",
    itemId, itemNumber, itemName,
    warehouseId, warehouseName, binId, binCode,
    quantity, unitCost,
    totalCost: (unitCost || 0) * quantity,
    workOrderId, workOrderNumber, dlrId,
    membershipId, memberName,
    reason, notes,
  });
}

// Convenience: transfer inventory between warehouses/bins
export async function transferInventory({ organizationId, itemId, itemNumber, itemName, fromWarehouseId, fromWarehouseName, fromBinId, fromBinCode, toWarehouseId, toWarehouseName, toBinId, toBinCode, quantity, membershipId, memberName, notes }) {
  return createTransaction({
    organizationId,
    transactionType: "transfer",
    itemId, itemNumber, itemName,
    fromWarehouseId, fromWarehouseName, fromBinId, fromBinCode,
    toWarehouseId, toWarehouseName, toBinId, toBinCode,
    quantity,
    membershipId, memberName,
    notes,
  });
}

// Convenience: adjust inventory (cycle count / correction)
export async function adjustInventory({ organizationId, itemId, itemNumber, itemName, warehouseId, warehouseName, binId, binCode, newQuantity, currentQuantity, membershipId, memberName, reason, notes }) {
  const delta = newQuantity - (currentQuantity || 0);
  return createTransaction({
    organizationId,
    transactionType: "adjustment",
    itemId, itemNumber, itemName,
    warehouseId, warehouseName, binId, binCode,
    quantity: delta,
    membershipId, memberName,
    reason: reason || `Adjusted from ${currentQuantity || 0} to ${newQuantity}`,
    notes,
  });
}

// ─── Lots & Serials ────────────────────────────────────────────────────────────

export async function listLots(orgId, itemId) {
  const q = { organizationId: orgId };
  if (itemId) q.itemId = itemId;
  return E.InventoryLot.filter(q, "-receivedDate", 500);
}
export async function listSerials(orgId, itemId) {
  const q = { organizationId: orgId };
  if (itemId) q.itemId = itemId;
  return E.InventorySerial.filter(q, "-receivedDate", 500);
}

// ─── Vendors ───────────────────────────────────────────────────────────────────

export async function listVendors(orgId) {
  return E.Vendor.filter({ organizationId: orgId }, "name", 500);
}
export async function getVendor(id) {
  return E.Vendor.get(id);
}
export async function createVendor(data) {
  return E.Vendor.create(data);
}
export async function updateVendor(id, data) {
  return E.Vendor.update(id, data);
}

// ─── Purchase Orders ───────────────────────────────────────────────────────────

export async function listPurchaseOrders(orgId, opts = {}) {
  const q = { organizationId: orgId };
  if (opts.status) q.status = opts.status;
  if (opts.vendorId) q.vendorId = opts.vendorId;
  return E.PurchaseOrder.filter(q, "-updated_date", 500);
}
export async function getPurchaseOrder(id) {
  return E.PurchaseOrder.get(id);
}
export async function createPurchaseOrder(data) {
  const poNumber =
    data.poNumber ||
    (await reserveDocumentNumber({
      organizationId: data.organizationId,
      documentType: "purchase_order",
      memberId: data.requestedByMembershipId || data.buyerMembershipId || data.createdByMembershipId,
    }));
  const po = await E.PurchaseOrder.create({
    ...data,
    poNumber,
  });
  await logAudit({
    organizationId: data.organizationId,
    action: "po.created",
    module: "inventory",
    entityType: "PurchaseOrder",
    entityId: po.id,
    metadata: { poNumber: po.poNumber, vendorName: data.vendorName },
    userName: data.buyerName,
  });
  return po;
}
export async function updatePurchaseOrder(id, data) {
  return E.PurchaseOrder.update(id, data);
}

export async function changePoStatus(id, newStatus, opts = {}) {
  const po = await E.PurchaseOrder.get(id);
  if (!po) throw new Error("Purchase order not found");
  if (!canTransitionPO(po.status, newStatus)) {
    throw new Error(`Cannot transition from "${po.status}" to "${newStatus}"`);
  }
  const updates = { status: newStatus };
  const now = new Date().toISOString();
  if (newStatus === "pending_approval") updates.submittedAt = now;
  if (newStatus === "ordered") updates.orderedAt = now;
  if (newStatus === "approved") {
    updates.approvedAt = now;
    updates.approvedByMembershipId = opts.membershipId;
    updates.approvedByName = opts.memberName;
  }
  if (newStatus === "closed") updates.closedAt = now;
  const updated = await E.PurchaseOrder.update(id, updates);
  await logAudit({
    organizationId: po.organizationId,
    action: `po.status_changed`,
    module: "inventory",
    entityType: "PurchaseOrder",
    entityId: id,
    metadata: { from: po.status, to: newStatus },
    userName: opts.memberName,
  });
  return updated;
}

// ─── PO Lines ──────────────────────────────────────────────────────────────────

export async function listPoLines(orgId, poId) {
  const q = { organizationId: orgId };
  if (poId) q.poId = poId;
  return E.PurchaseOrderLine.filter(q, "lineNumber", 500);
}
export async function createPoLine(data) {
  const line = await E.PurchaseOrderLine.create({
    ...data,
    remainingQuantity: data.remainingQuantity ?? data.quantity,
    lineTotal: (data.unitCost || 0) * (data.quantity || 0),
  });
  await recalcPoTotals(data.poId);
  return line;
}
export async function updatePoLine(id, data) {
  const line = await E.PurchaseOrderLine.update(id, data);
  if (line.poId) await recalcPoTotals(line.poId);
  return line;
}
export async function deletePoLine(id) {
  const line = await E.PurchaseOrderLine.get(id);
  await E.PurchaseOrderLine.delete(id);
  if (line?.poId) await recalcPoTotals(line.poId);
  return line;
}

export async function recalcPoTotals(poId) {
  const po = await E.PurchaseOrder.get(poId);
  if (!po) return null;
  const lines = await E.PurchaseOrderLine.filter({ poId }, "lineNumber", 500);
  const subtotal = lines.reduce((sum, l) => sum + (l.lineTotal || 0), 0);
  const grandTotal = subtotal + (po.taxTotal || 0) - (po.discountTotal || 0);
  // Update PO status based on line receiving
  const allReceived = lines.length > 0 && lines.every(l => l.status === "received");
  const anyReceived = lines.some(l => l.receivedQuantity > 0);
  let status = po.status;
  if (allReceived && po.status !== "closed" && po.status !== "cancelled") {
    status = "received";
  } else if (anyReceived && po.status === "ordered") {
    status = "partially_received";
  }
  return E.PurchaseOrder.update(poId, { subtotal, grandTotal, status });
}

// ─── Receiving ──────────────────────────────────────────────────────────────────

export async function listReceivingSessions(orgId, poId) {
  const q = { organizationId: orgId };
  if (poId) q.poId = poId;
  return E.ReceivingSession.filter(q, "-created_date", 500);
}
export async function getReceivingSession(id) {
  return E.ReceivingSession.get(id);
}
export async function createReceivingSession(data) {
  return E.ReceivingSession.create(data);
}
export async function listReceivingLines(orgId, sessionId) {
  const q = { organizationId: orgId };
  if (sessionId) q.receivingSessionId = sessionId;
  return E.ReceivingLine.filter(q, "-created_date", 500);
}

// Receive a line item: creates receiving line, updates PO line, creates inventory transaction
export async function receivePoLine({ organizationId, receivingSessionId, poId, poNumber, poLineId, itemId, itemNumber, itemName, quantityOrdered, quantityReceived, quantityDamaged, quantityRejected, lotNumber, serialNumbers, binId, binCode, condition, photoUrl, unitCost, membershipId, memberName, notes }) {
  const goodQty = quantityReceived - (quantityDamaged || 0) - (quantityRejected || 0);
  if (goodQty < 0) throw new Error("Damaged + rejected exceeds received quantity");

  // 1. Create the receiving line record
  const recvLine = await E.ReceivingLine.create({
    organizationId, receivingSessionId, poId, poNumber, poLineId,
    itemId, itemNumber, itemName,
    quantityOrdered, quantityReceived, quantityDamaged, quantityRejected,
    lotNumber, serialNumbers, binId, binCode,
    condition: condition || "good", photoUrl, notes,
  });

  // 2. Update the PO line
  const poLine = await E.PurchaseOrderLine.get(poLineId);
  if (poLine) {
    const newReceivedQty = (poLine.receivedQuantity || 0) + quantityReceived;
    const newRemaining = (poLine.quantity || 0) - newReceivedQty;
    const lineStatus = newReceivedQty >= (poLine.quantity || 0) ? "received" : newReceivedQty > 0 ? "partially_received" : "open";
    await E.PurchaseOrderLine.update(poLineId, {
      receivedQuantity: newReceivedQty,
      remainingQuantity: Math.max(0, newRemaining),
      status: lineStatus,
    });
  }

  // 3. Create inventory transaction for the good quantity received
  if (goodQty > 0) {
    const po = await E.PurchaseOrder.get(poId);
    const whId = po?.warehouseId;
    const whName = po?.warehouseName;
    await receiveInventory({
      organizationId,
      itemId, itemNumber, itemName,
      warehouseId: whId, warehouseName: whName,
      binId, binCode,
      quantity: goodQty,
      unitCost: unitCost || poLine?.unitCost || 0,
      lotNumber,
      purchaseOrderId: poId, poNumber,
      receivingSessionId,
      vendorId: po?.vendorId, vendorName: po?.vendorName,
      membershipId, memberName,
      reference: `Receiving: ${poNumber || poId}`,
      notes,
    });
  }

  // 4. Handle damaged/rejected as separate transactions
  if (quantityDamaged > 0) {
    await createTransaction({
      organizationId,
      transactionType: "damage",
      itemId, itemNumber, itemName,
      quantity: quantityDamaged,
      purchaseOrderId: poId, poNumber,
      receivingSessionId,
      membershipId, memberName,
      reference: `Receiving damage: ${poNumber || poId}`,
      notes: `${quantityDamaged} units damaged during receiving`,
    });
  }

  // 5. Recalc PO totals (which also updates PO status)
  await recalcPoTotals(poId);

  return recvLine;
}

export async function completeReceivingSession(id, opts = {}) {
  const updated = await E.ReceivingSession.update(id, {
    status: "completed",
    completedAt: new Date().toISOString(),
  });
  await logAudit({
    organizationId: updated.organizationId,
    action: "receiving.completed",
    module: "inventory",
    entityType: "ReceivingSession",
    entityId: id,
    metadata: { poNumber: updated.poNumber },
    userName: opts.memberName,
  });
  return updated;
}

// ─── Assets ─────────────────────────────────────────────────────────────────────

export async function listAssets(orgId, opts = {}) {
  const q = { organizationId: orgId };
  if (opts.category) q.category = opts.category;
  if (opts.status) q.status = opts.status;
  return E.Asset.filter(q, "-updated_date", 500);
}
export async function getAsset(id) {
  return E.Asset.get(id);
}
export async function createAsset(data) {
  return E.Asset.create(data);
}
export async function updateAsset(id, data) {
  return E.Asset.update(id, data);
}

// ─── Asset Assignment History ─────────────────────────────────────────────────

export async function listAssetAssignments(orgId, assetId) {
  const q = { organizationId: orgId };
  if (assetId) q.assetId = assetId;
  return E.AssetAssignment.filter(q, "-startedAt", 500);
}

export async function assignAsset({ organizationId, assetId, assetNumber, assetName, assignmentType, assignedToId, assignedToName, assignedByMembershipId, assignedByName, notes }) {
  // Close any existing open assignment for this asset
  const existing = await E.AssetAssignment.filter({ organizationId, assetId, endedAt: null }, "-startedAt", 10);
  const now = new Date().toISOString();
  for (const a of existing) {
    await E.AssetAssignment.update(a.id, { endedAt: now, endedByMembershipId: assignedByMembershipId, endedByName: assignedByName, endReason: "reassigned" });
  }

  // Create new assignment record
  const assignment = await E.AssetAssignment.create({
    organizationId, assetId, assetNumber, assetName,
    assignmentType, assignedToId, assignedToName,
    assignedByMembershipId, assignedByName,
    startedAt: now,
    notes,
  });

  // Update asset status and assignment fields
  const assetUpdates = {
    status: assignmentType === "warehouse" ? "available" : "assigned",
    assignedMembershipId: assignmentType === "employee" ? assignedToId : null,
    assignedMemberName: assignmentType === "employee" ? assignedToName : null,
    assignedCrewId: assignmentType === "crew" ? assignedToId : null,
    assignedCrewName: assignmentType === "crew" ? assignedToName : null,
    assignedWorkOrderId: assignmentType === "work_order" ? assignedToId : null,
    assignedWorkOrderNumber: assignmentType === "work_order" ? assignedToName : null,
    assignedProjectId: assignmentType === "project" ? assignedToId : null,
    assignedProjectName: assignmentType === "project" ? assignedToName : null,
    assignedVehicleId: assignmentType === "vehicle" ? assignedToId : null,
    assignedVehicleName: assignmentType === "vehicle" ? assignedToName : null,
    assignedWarehouseId: assignmentType === "warehouse" ? assignedToId : null,
    assignedWarehouseName: assignmentType === "warehouse" ? assignedToName : null,
  };
  await E.Asset.update(assetId, assetUpdates);

  await logAudit({
    organizationId,
    action: `asset.assigned_${assignmentType}`,
    module: "assets",
    entityType: "Asset",
    entityId: assetId,
    metadata: { assignedTo: assignedToName },
    userName: assignedByName,
  });

  return assignment;
}

export async function returnAsset({ organizationId, assetId, returnedByMembershipId, returnedByName, endReason, notes }) {
  // Close current assignment
  const existing = await E.AssetAssignment.filter({ organizationId, assetId, endedAt: null }, "-startedAt", 1);
  const now = new Date().toISOString();
  if (existing.length > 0) {
    await E.AssetAssignment.update(existing[0].id, {
      endedAt: now,
      endedByMembershipId: returnedByMembershipId,
      endedByName: returnedByName,
      endReason: endReason || "returned",
      notes,
    });
  }

  // Mark asset as available
  return E.Asset.update(assetId, {
    status: "available",
    assignedMembershipId: null, assignedMemberName: null,
    assignedCrewId: null, assignedCrewName: null,
    assignedWorkOrderId: null, assignedWorkOrderNumber: null,
    assignedProjectId: null, assignedProjectName: null,
    assignedVehicleId: null, assignedVehicleName: null,
    assignedWarehouseId: null, assignedWarehouseName: null,
  });
}

// ─── Fleet Vehicles ────────────────────────────────────────────────────────────

export async function listFleetVehicles(orgId) {
  return E.FleetVehicle.filter({ organizationId: orgId }, "-updated_date", 500);
}
export async function getFleetVehicle(id) {
  return E.FleetVehicle.get(id);
}
export async function createFleetVehicle(data) {
  return E.FleetVehicle.create(data);
}
export async function updateFleetVehicle(id, data) {
  return E.FleetVehicle.update(id, data);
}

// ─── Maintenance ───────────────────────────────────────────────────────────────

export async function listMaintenanceSchedules(orgId, assetId) {
  const q = { organizationId: orgId };
  if (assetId) q.assetId = assetId;
  return E.MaintenanceSchedule.filter(q, "-nextDueDate", 500);
}
export async function createMaintenanceSchedule(data) {
  return E.MaintenanceSchedule.create(data);
}
export async function updateMaintenanceSchedule(id, data) {
  return E.MaintenanceSchedule.update(id, data);
}
export async function listMaintenanceRecords(orgId, assetId) {
  const q = { organizationId: orgId };
  if (assetId) q.assetId = assetId;
  return E.MaintenanceRecord.filter(q, "-completedDate", 500);
}
export async function createMaintenanceRecord(data) {
  const record = await E.MaintenanceRecord.create(data);
  // Update the schedule if linked
  if (data.scheduleId) {
    await E.MaintenanceSchedule.update(data.scheduleId, {
      lastPerformedDate: data.completedDate,
      lastPerformedValue: data.meterReading,
      status: "completed",
    });
  }
  await logAudit({
    organizationId: data.organizationId,
    action: "maintenance.completed",
    module: "assets",
    entityType: "Asset",
    entityId: data.assetId,
    metadata: { taskName: data.taskName },
    userName: data.completedByName,
  });
  return record;
}

// ─── Calibration ─────────────────────────────────────────────────────────────────

export async function listCalibrationRecords(orgId, assetId) {
  const q = { organizationId: orgId };
  if (assetId) q.assetId = assetId;
  return E.CalibrationRecord.filter(q, "-performedDate", 500);
}
export async function createCalibrationRecord(data) {
  const status = getCalibrationStatus(data.expirationDate);
  const record = await E.CalibrationRecord.create({ ...data, status });
  await logAudit({
    organizationId: data.organizationId,
    action: "calibration.recorded",
    module: "assets",
    entityType: "Asset",
    entityId: data.assetId,
    metadata: { certificateNumber: data.certificateNumber, result: data.result },
    userName: data.performedBy,
  });
  return record;
}

// Check if an asset has expired calibration — used to warn dispatch before assignment
export async function checkCalibrationStatus(orgId, assetId) {
  const records = await E.CalibrationRecord.filter(
    { organizationId: orgId, assetId },
    "-performedDate",
    10
  );
  if (records.length === 0) return { hasCalibration: false, status: null, expired: false };
  const latest = records[0];
  return {
    hasCalibration: true,
    status: latest.status,
    expired: latest.status === "expired",
    expiringSoon: latest.status === "expiring_soon",
    expirationDate: latest.expirationDate,
  };
}

// ─── Tool Checkout ──────────────────────────────────────────────────────────────

export async function listToolCheckouts(orgId, opts = {}) {
  const q = { organizationId: orgId };
  if (opts.status) q.status = opts.status;
  if (opts.membershipId) q.checkedOutByMembershipId = opts.membershipId;
  return E.ToolCheckout.filter(q, "-checkedOutAt", 500);
}
export async function createToolCheckout(data) {
  const checkout = await E.ToolCheckout.create({
    ...data,
    checkedOutAt: data.checkedOutAt || new Date().toISOString(),
    status: "checked_out",
  });
  // Mark asset as assigned
  await E.Asset.update(data.assetId, { status: "assigned", assignedMembershipId: data.checkedOutByMembershipId, assignedMemberName: data.checkedOutByName });
  await logAudit({
    organizationId: data.organizationId,
    action: "tool.checked_out",
    module: "assets",
    entityType: "Asset",
    entityId: data.assetId,
    metadata: { checkedOutBy: data.checkedOutByName },
    userName: data.checkedOutByName,
  });
  return checkout;
}
export async function returnTool(id, opts = {}) {
  const checkout = await E.ToolCheckout.get(id);
  if (!checkout) throw new Error("Tool checkout not found");
  const now = new Date().toISOString();
  const updated = await E.ToolCheckout.update(id, {
    actualReturnAt: now,
    returnedToMembershipId: opts.returnedToMembershipId,
    returnedToName: opts.returnedToName,
    returnCondition: opts.condition || "good",
    status: opts.condition === "lost" ? "lost" : opts.condition === "damaged" ? "damaged" : "returned",
    notes: opts.notes,
  });
  // Mark asset as available again (unless lost)
  if (opts.condition !== "lost") {
    await E.Asset.update(checkout.assetId, {
      status: opts.condition === "damaged" ? "out_of_service" : "available",
      assignedMembershipId: null,
      assignedMemberName: null,
    });
  } else {
    await E.Asset.update(checkout.assetId, { status: "lost" });
  }
  return updated;
}

// ─── Reservations ───────────────────────────────────────────────────────────────

export async function listReservations(orgId, opts = {}) {
  const q = { organizationId: orgId };
  if (opts.workOrderId) q.workOrderId = opts.workOrderId;
  if (opts.status) q.status = opts.status;
  return E.InventoryReservation.filter(q, "-created_date", 500);
}
export async function createReservation(data) {
  return E.InventoryReservation.create({
    ...data,
    reservationNumber: data.reservationNumber || genReservationNumber(),
    requestedAt: data.requestedAt || new Date().toISOString(),
  });
}
export async function updateReservation(id, data) {
  return E.InventoryReservation.update(id, data);
}

// ─── Work Order Materials & Equipment ────────────────────────────────────────────

export async function listWorkOrderMaterials(orgId, workOrderId) {
  const q = { organizationId: orgId };
  if (workOrderId) q.workOrderId = workOrderId;
  return E.WorkOrderMaterial.filter(q, "-consumedAt", 500);
}
export async function createWorkOrderMaterial(data) {
  return E.WorkOrderMaterial.create({
    ...data,
    consumedAt: data.consumedAt || new Date().toISOString(),
    totalCost: (data.unitCost || 0) * (data.quantity || 0),
  });
}
export async function listWorkOrderEquipment(orgId, workOrderId) {
  const q = { organizationId: orgId };
  if (workOrderId) q.workOrderId = workOrderId;
  return E.WorkOrderEquipment.filter(q, "-assignedAt", 500);
}
export async function createWorkOrderEquipment(data) {
  return E.WorkOrderEquipment.create({
    ...data,
    assignedAt: data.assignedAt || new Date().toISOString(),
  });
}

// ─── Dashboard / KPI helpers ─────────────────────────────────────────────────────

export async function getInventoryKpis(orgId) {
  const items = await E.InventoryItem.filter({ organizationId: orgId }, "-updated_date", 500);
  const lowStock = items.filter(i => (i.reorderPoint || 0) > 0 && (i.onHand || 0) <= i.reorderPoint);
  const outOfStock = items.filter(i => (i.onHand || 0) <= 0);
  const pos = await E.PurchaseOrder.filter({ organizationId: orgId }, "-updated_date", 500);
  const pendingApproval = pos.filter(p => p.status === "pending_approval");
  const toReorder = items.filter(i => (i.reorderPoint || 0) > 0 && (i.onHand || 0) <= (i.minimumStock || i.reorderPoint));
  const totalValue = items.reduce((sum, i) => sum + (i.onHand || 0) * (i.standardCost || 0), 0);

  return {
    totalItems: items.length,
    totalValue,
    lowStockCount: lowStock.length,
    outOfStockCount: outOfStock.length,
    pendingApprovalCount: pendingApproval.length,
    toReorderCount: toReorder.length,
  };
}

export async function getFleetKpis(orgId) {
  const vehicles = await E.FleetVehicle.filter({ organizationId: orgId }, "-updated_date", 500);
  const assets = await E.Asset.filter({ organizationId: orgId }, "-updated_date", 500);
  const tools = await E.ToolCheckout.filter({ organizationId: orgId, status: "checked_out" }, "-checkedOutAt", 500);
  const now = new Date();
  const maintenanceDue = vehicles.filter(v => v.maintenanceDueDate && new Date(v.maintenanceDueDate) <= now);
  const outOfService = assets.filter(a => a.status === "out_of_service" || a.status === "maintenance");
  const calibrations = await E.CalibrationRecord.filter({ organizationId: orgId, status: "expired" }, "-performedDate", 500);

  return {
    totalVehicles: vehicles.length,
    activeVehicles: vehicles.filter(v => v.status === "in_use" || v.status === "assigned").length,
    maintenanceDueCount: maintenanceDue.length,
    calibrationExpiredCount: calibrations.length,
    toolsCheckedOut: tools.length,
    outOfServiceCount: outOfService.length,
  };
}