// Sync engine — processes the offline mutation queue and applies operations to the server.
// Handles dependency resolution (local IDs → server IDs), idempotency via clientOperationId,
// retry logic, and conflict detection (version mismatch).

import { base44 } from "@/api/base44Client";
import { db, SYNC_STATUS } from "./fieldDB";
import {
  getSyncableOperations,
  markSyncing,
  markSynced,
  markFailed,
  markConflict,
  resolveLocalId,
  updateOperation,
} from "./syncQueue";
import { isOnline } from "./connectivity";

const { entities: E } = base44;

// Map entityType → Base44 entity name
const ENTITY_MAP = {
  work_order: "WorkOrder",
  work_order_status: "WorkOrder",
  jsa: "JobSafetyAnalysis",
  dlr: "DailyLaborReport",
  dlr_labor_entry: "DlrLaborEntry",
  dlr_material_entry: "DlrMaterialEntry",
  dlr_equipment_entry: "DlrEquipmentEntry",
  digital_signature: "DigitalSignature",
  field_attachment: "FieldAttachment",
  location_evidence: "LocationEvidence",
  safety_event: "SafetyEvent",
};

let syncing = false;
let listeners = new Set();

export function onSyncProgress(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

function notify(event) {
  listeners.forEach((fn) => fn(event));
}

// Process the entire sync queue. Called when connectivity returns, app becomes active,
// or manually from the Sync Center.
export async function processSyncQueue() {
  if (syncing) return { skipped: true };
  if (!isOnline()) return { skipped: true, reason: "offline" };

  syncing = true;
  notify({ type: "sync_start" });

  let processed = 0;
  let succeeded = 0;
  let failed = 0;

  try {
    while (true) {
      const ops = await getSyncableOperations(20);
      if (ops.length === 0) break;

      for (const op of ops) {
        try {
          await markSyncing(op.id);
          const result = await applyOperation(op);

          if (result.status === "conflict") {
            await handleConflict(op, result);
            failed++;
          } else {
            await markSynced(op.id, result.serverEntityId);
            // Resolve dependent operations' local IDs
            if (op.localEntityId && result.serverEntityId) {
              await resolveDependents(op.localEntityId, result.serverEntityId, op.id);
            }
            succeeded++;
          }
          processed++;
          notify({ type: "op_synced", opId: op.id, entityType: op.entityType });
        } catch (err) {
          const isConflict = err?.code === 409 || err?.message?.includes("version");
          if (isConflict) {
            await handleConflict(op, { serverVersion: err.serverVersion });
          } else {
            await markFailed(op.id, err?.code || "UNKNOWN", err?.message || String(err));
          }
          failed++;
          notify({ type: "op_failed", opId: op.id, error: err?.message });
        }
      }
    }
  } finally {
    syncing = false;
    notify({ type: "sync_end", processed, succeeded, failed });
  }

  return { processed, succeeded, failed };
}

// Apply a single operation to the server
async function applyOperation(op) {
  const payload = JSON.parse(op.payload || "{}");
  const entityName = ENTITY_MAP[op.entityType];
  if (!entityName) throw new Error(`Unknown entity type: ${op.entityType}`);

  // Resolve any local IDs in the payload to server IDs
  const resolvedPayload = await resolvePayloadIds(payload);

  switch (op.operationType) {
    case "status_change": {
      const { workOrderId, toStatus, changedByMembershipId, changedByName } = resolvedPayload;
      const updated = await E.WorkOrder.update(workOrderId, {
        status: toStatus,
        changedByMembershipId,
        changedByName,
        lastStatusChangeAt: new Date().toISOString(),
      });
      return { status: "ok", serverEntityId: workOrderId };
    }

    case "create": {
      const created = await E[entityName].create(resolvedPayload);
      return { status: "ok", serverEntityId: created.id };
    }

    case "update": {
      const { id, ...data } = resolvedPayload;
      if (!id) throw new Error("Update operation missing id");
      await E[entityName].update(id, data);
      return { status: "ok", serverEntityId: id };
    }

    case "delete": {
      await E[entityName].delete(resolvedPayload.id);
      return { status: "ok", serverEntityId: resolvedPayload.id };
    }

    case "signature": {
      const created = await E.DigitalSignature.create(resolvedPayload);
      return { status: "ok", serverEntityId: created.id };
    }

    case "photo_upload": {
      // Upload file first, then create the attachment record
      const { fileBlob, ...attachmentData } = resolvedPayload;
      let fileUrl = attachmentData.fileUrl;
      if (!fileUrl && fileBlob) {
        const upload = await base44.integrations.Core.UploadFile({ file: fileBlob });
        fileUrl = upload.file_url;
      }
      const created = await E.FieldAttachment.create({
        ...attachmentData,
        fileUrl,
      });
      return { status: "ok", serverEntityId: created.id };
    }

    default:
      throw new Error(`Unknown operation type: ${op.operationType}`);
  }
}

// Replace local_ IDs in a payload with resolved server IDs
async function resolvePayloadIds(payload) {
  if (!payload || typeof payload !== "object") return payload;
  const resolved = { ...payload };
  for (const [key, value] of Object.entries(resolved)) {
    if (typeof value === "string" && value.startsWith("local_")) {
      const serverId = await resolveLocalId(value);
      if (serverId) resolved[key] = serverId;
    }
    if (Array.isArray(value)) {
      resolved[key] = await Promise.all(
        value.map(async (v) => {
          if (typeof v === "string" && v.startsWith("local_")) {
            return (await resolveLocalId(v)) || v;
          }
          return v;
        })
      );
    }
  }
  return resolved;
}

// After a parent operation syncs, update dependent operations:
// 1. Replace their local parent IDs with the server ID in their payloads
// 2. Move them from WAITING_DEPENDENCY to PENDING
async function resolveDependents(localParentId, serverParentId, parentOpId) {
  const all = await db.syncOperations.toArray();
  const dependents = all.filter((op) => {
    if (op.status !== SYNC_STATUS.WAITING_DEPENDENCY) return false;
    const deps = (op.dependencyIds || "").split(",").filter(Boolean).map(Number);
    return deps.includes(parentOpId);
  });

  for (const dep of dependents) {
    const payload = JSON.parse(dep.payload || "{}");
    const updatedPayload = replaceIdInPayload(payload, localParentId, serverParentId);
    await updateOperation(dep.id, {
      payload: JSON.stringify(updatedPayload),
      status: SYNC_STATUS.PENDING,
    });
  }
}

function replaceIdInPayload(payload, oldId, newId) {
  const result = { ...payload };
  for (const [key, value] of Object.entries(result)) {
    if (value === oldId) result[key] = newId;
    if (Array.isArray(value)) {
      result[key] = value.map((v) => (v === oldId ? newId : v));
    }
  }
  return result;
}

// Create a conflict record and mark the operation
async function handleConflict(op, { serverVersion, serverSnapshot } = {}) {
  await db.syncConflicts.add({
    syncOperationId: op.id,
    entityType: op.entityType,
    localVersion: op.payloadVersion,
    serverVersion: serverVersion || null,
    conflictType: "version_mismatch",
    localSnapshot: op.payload,
    serverSnapshot: serverSnapshot ? JSON.stringify(serverSnapshot) : null,
    status: "unresolved",
    resolvedByMembershipId: null,
    resolutionType: null,
    resolutionNote: null,
    resolvedAt: null,
    createdAt: new Date().toISOString(),
  });
  await markConflict(op.id, null);
}

export async function getUnresolvedConflicts() {
  return db.syncConflicts.where("status").equals("unresolved").toArray();
}

export async function resolveConflict(conflictId, resolutionType, note, membershipId) {
  const conflict = await db.syncConflicts.get(conflictId);
  if (!conflict) return;

  if (resolutionType === "keep_server") {
    await updateOperation(conflict.syncOperationId, {
      status: SYNC_STATUS.CANCELLED,
      failureCode: "CONFLICT_RESOLVED_SERVER",
    });
  } else if (resolutionType === "keep_local") {
    // Re-queue with force flag or new version
    await updateOperation(conflict.syncOperationId, {
      status: SYNC_STATUS.PENDING,
      failureCode: null,
      failureMessage: null,
    });
  }

  await db.syncConflicts.update(conflictId, {
    status: "resolved",
    resolutionType,
    resolutionNote: note,
    resolvedByMembershipId: membershipId,
    resolvedAt: new Date().toISOString(),
  });

  // Retry sync after resolution
  setTimeout(() => processSyncQueue(), 100);
}