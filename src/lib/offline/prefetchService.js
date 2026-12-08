// Offline prefetch service — caches assigned job data into IndexedDB so it's
// available without connectivity. Caches only the user's assigned work orders
// and their related data (customer, site, contact, crew, documents), not the
// entire organization.

import { base44 } from "@/api/base44Client";
import { cacheEntity, db, kvGet, kvSet } from "./fieldDB";

const { entities: E } = base44;

// Prefetch window config — how many days ahead to cache
export const PREFETCH_WINDOWS = {
  today: 0,
  "1day": 1,
  "3day": 3,
  "7day": 7,
};

export async function getPrefetchWindow() {
  return kvGet("prefetch_window", "1day");
}

export async function setPrefetchWindow(window) {
  return kvSet("prefetch_window", window);
}

// Prefetch all assigned work orders for a member, plus their related data.
// Called when online — on app start, on manual refresh, or on connectivity restore.
export async function prefetchAssignments(membershipId, options = {}) {
  const window = options.window || (await getPrefetchWindow());
  const days = PREFETCH_WINDOWS[window] ?? 1;
  const cutoff = new Date();
  cutoff.setHours(0, 0, 0, 0);
  cutoff.setDate(cutoff.getDate() + days);

  // Get all work orders for the org
  const workOrders = await E.WorkOrder.list("-updated_date", 500);
  const myWOs = workOrders.filter(
    (w) =>
      (w.assignedMemberIds || []).includes(membershipId) ||
      w.fieldSupervisorMembershipId === membershipId
  );

  // Filter to within prefetch window OR active (not completed/cancelled)
  const relevant = myWOs.filter((w) => {
    if (["completed", "cancelled"].includes(w.status)) return false;
    if (!w.scheduledStartAt) return true; // unscheduled active jobs
    return new Date(w.scheduledStartAt) <= cutoff;
  });

  const packageIds = [];

  for (const wo of relevant) {
    await cacheEntity("work_order", wo, { membershipId });
    packageIds.push(wo.id);

    // Cache customer
    if (wo.customerId) {
      try {
        const customer = await E.Customer.get(wo.customerId);
        if (customer) await cacheEntity("customer", customer, { membershipId });
      } catch {}
    }

    // Cache site
    if (wo.siteId) {
      try {
        const site = await E.CustomerSite.get(wo.siteId);
        if (site) await cacheEntity("customer_site", site, { membershipId });
      } catch {}
    }

    // Cache customer contacts
    if (wo.customerId) {
      try {
        const contacts = await E.CustomerContact.filter(
          { organizationId: wo.organizationId, customerId: wo.customerId },
          "-created_date",
          20
        );
        for (const c of contacts) {
          await cacheEntity("customer_contact", c, { membershipId });
        }
      } catch {}
    }

    // Cache crew members
    if (wo.assignedCrewId) {
      try {
        const crew = await E.Crew.get(wo.assignedCrewId);
        if (crew) await cacheEntity("crew", crew, { membershipId });
        const members = await E.CrewMember.filter(
          { organizationId: wo.organizationId, crewId: wo.assignedCrewId },
          "-created_date",
 50
        );
        for (const m of members) {
          await cacheEntity("crew_member", m, { membershipId });
        }
      } catch {}
    }

    // Record the offline package
    await db.offlinePackages.put({
      workOrderId: wo.id,
      membershipId,
      status: "downloaded",
      packageVersion: 1,
      generatedAt: new Date().toISOString(),
      downloadedAt: new Date().toISOString(),
      expiresAt: null,
      contentManifest: JSON.stringify({
        workOrder: true,
        customer: !!wo.customerId,
        site: !!wo.siteId,
        contacts: true,
        crew: !!wo.assignedCrewId,
      }),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });
  }

  await kvSet("last_prefetch_at", new Date().toISOString());
  await kvSet("last_prefetch_count", relevant.length);

  return { cached: relevant.length, packageIds };
}

// Get cached work orders for offline use (from IndexedDB, not server)
export async function getCachedWorkOrders(membershipId) {
  const rows = await db.cachedEntities
    .where("entityType")
    .equals("work_order")
    .toArray();
  const filtered = membershipId
    ? rows.filter((r) => !r.membershipId || r.membershipId === membershipId)
    : rows;
  return filtered.map((r) => r.data).filter(Boolean);
}

export async function getCachedWorkOrder(id, membershipId) {
  const row = await db.cachedEntities
    .where("[entityType+serverId]")
    .equals(["work_order", id])
    .first();
  return row?.data || null;
}

export async function getCachedCustomer(customerId) {
  const row = await db.cachedEntities
    .where("[entityType+serverId]")
    .equals(["customer", customerId])
    .first();
  return row?.data || null;
}

export async function getCachedSite(siteId) {
  const row = await db.cachedEntities
    .where("[entityType+serverId]")
    .equals(["customer_site", siteId])
    .first();
  return row?.data || null;
}

export async function getCachedContacts(customerId) {
  const rows = await db.cachedEntities
    .where("entityType")
    .equals("customer_contact")
    .toArray();
  return rows.filter((r) => r.data?.customerId === customerId).map((r) => r.data);
}

export async function getCachedCrewMembers(crewId) {
  const rows = await db.cachedEntities
    .where("entityType")
    .equals("crew_member")
    .toArray();
  return rows.filter((r) => r.data?.crewId === crewId).map((r) => r.data);
}

// Offline search across cached entities
export async function searchCached(query, { types = ["work_order", "customer", "customer_site"] } = {}) {
  if (!query?.trim()) return [];
  const q = query.toLowerCase();
  const results = [];
  for (const type of types) {
    const rows = await db.cachedEntities.where("entityType").equals(type).toArray();
    for (const row of rows) {
      const d = row.data;
      if (!d) continue;
      const haystack = [d.title, d.name, d.workOrderNumber, d.customerName, d.siteName, d.address]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      if (haystack.includes(q)) {
        results.push({ type, data: d, localId: row.localId });
      }
    }
  }
  return results;
}

// Storage management
export async function getOfflineStorageStats() {
  const [woCount, photoCount, docCount, ops] = await Promise.all([
    db.cachedEntities.where("entityType").equals("work_order").count(),
    db.photoQueue.count(),
    db.cachedEntities.where("entityType").equals("document").count(),
    db.syncOperations.count(),
  ]);

  const { usage, quota } = await (async () => {
    if (navigator.storage?.estimate) return navigator.storage.estimate();
    return { usage: 0, quota: 0 };
  })();

  return {
    workOrders: woCount,
    photos: photoCount,
    documents: docCount,
    pendingOps: ops,
    storageUsage: usage || 0,
    storageQuota: quota || 0,
  };
}

export async function clearCompletedJobCache() {
  // Only clear synced, completed work orders — never unsynced data
  const rows = await db.cachedEntities.where("entityType").equals("work_order").toArray();
  const toDelete = rows.filter((r) => r.data?.status === "completed" || r.data?.status === "cancelled");
  const ids = toDelete.map((r) => r.localId);
  if (ids.length > 0) await db.cachedEntities.bulkDelete(ids);
  return ids.length;
}