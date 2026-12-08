// Folder repository: CRUD operations for custom document folders.
// Uses the DocumentFolder entity for persistence.

import { base44 } from "@/api/base44Client";

const safeFilter = (items, predicate) => (items || []).filter(predicate);

// ─── List Folders ────────────────────────────────────────────────────────────
export async function listFolders(orgId, opts = {}) {
  const query = { organizationId: orgId };
  if (opts.includeArchived !== true) query.isArchived = false;
  if (opts.parentId !== undefined) {
    if (opts.parentId === null) query.parentId = null;
    else query.parentId = opts.parentId;
  }
  const items = await base44.entities.DocumentFolder.filter(query, "name", 500);
  return items;
}

export async function getFolder(id) {
  return await base44.entities.DocumentFolder.get(id);
}

// ─── Create Folder ───────────────────────────────────────────────────────────
export async function createFolder(data) {
  // Prevent circular nesting — parent must not be a descendant of the new folder
  if (data.parentId) {
    const parent = await base44.entities.DocumentFolder.get(data.parentId);
    if (parent.parentId === data.parentId) {
      throw new Error("Circular folder reference detected.");
    }
    // Check for duplicate name under the same parent
    const siblings = await base44.entities.DocumentFolder.filter({
      organizationId: data.organizationId,
      parentId: data.parentId,
      isArchived: false,
    });
    if (siblings.some((s) => s.name.toLowerCase() === data.name.toLowerCase())) {
      throw new Error("A folder with this name already exists in this location.");
    }
    data.path = parent.path ? `${parent.path}/${data.name}` : `${parent.name}/${data.name}`;
  } else {
    // Check for duplicate root name
    const roots = await base44.entities.DocumentFolder.filter({
      organizationId: data.organizationId,
      parentId: null,
      isArchived: false,
    });
    if (roots.some((r) => r.name.toLowerCase() === data.name.toLowerCase())) {
      throw new Error("A root folder with this name already exists.");
    }
    data.path = data.name;
  }
  return await base44.entities.DocumentFolder.create(data);
}

// ─── Rename Folder ───────────────────────────────────────────────────────────
export async function renameFolder(id, name) {
  const folder = await base44.entities.DocumentFolder.get(id);
  // Check for duplicate name under same parent
  const siblings = await base44.entities.DocumentFolder.filter({
    organizationId: folder.organizationId,
    parentId: folder.parentId || null,
    isArchived: false,
  });
  if (siblings.some((s) => s.id !== id && s.name.toLowerCase() === name.toLowerCase())) {
    throw new Error("A folder with this name already exists in this location.");
  }
  // Update path
  const parentPath = folder.parentId ? (await base44.entities.DocumentFolder.get(folder.parentId)).path : "";
  const newPath = parentPath ? `${parentPath}/${name}` : name;
  return await base44.entities.DocumentFolder.update(id, { name, path: newPath });
}

// ─── Move Folder ─────────────────────────────────────────────────────────────
export async function moveFolder(id, newParentId) {
  const folder = await base44.entities.DocumentFolder.get(id);
  // Prevent circular nesting — can't move into self or descendant
  if (id === newParentId) throw new Error("Cannot move a folder into itself.");
  if (newParentId) {
    let ancestor = await base44.entities.DocumentFolder.get(newParentId);
    while (ancestor) {
      if (ancestor.id === id) throw new Error("Cannot move a folder into its own descendant.");
      if (!ancestor.parentId) break;
      ancestor = await base44.entities.DocumentFolder.get(ancestor.parentId);
    }
    // Check for duplicate name under new parent
    const siblings = await base44.entities.DocumentFolder.filter({
      organizationId: folder.organizationId,
      parentId: newParentId,
      isArchived: false,
    });
    if (siblings.some((s) => s.name.toLowerCase() === folder.name.toLowerCase())) {
      throw new Error("A folder with this name already exists in the destination.");
    }
  }
  const parentPath = newParentId ? (await base44.entities.DocumentFolder.get(newParentId)).path : "";
  const newPath = parentPath ? `${parentPath}/${folder.name}` : folder.name;
  return await base44.entities.DocumentFolder.update(id, { parentId: newParentId || null, path: newPath });
}

// ─── Archive Folder ──────────────────────────────────────────────────────────
export async function archiveFolder(id) {
  return await base44.entities.DocumentFolder.update(id, { isArchived: true });
}

export async function unarchiveFolder(id) {
  return await base44.entities.DocumentFolder.update(id, { isArchived: false });
}

// ─── Delete Folder (only if empty) ───────────────────────────────────────────
export async function deleteFolder(id, orgId) {
  // Check for child folders
  const children = await base44.entities.DocumentFolder.filter({
    organizationId: orgId,
    parentId: id,
    isArchived: false,
  });
  if (children.length > 0) {
    throw new Error("Cannot delete a folder that contains sub-folders. Move or delete them first.");
  }
  // Check for documents
  const docs = await base44.entities.Document.filter({
    organizationId: orgId,
    folderId: id,
    isDeleted: false,
  }, null, 1);
  if (docs.length > 0) {
    throw new Error("Cannot delete a folder that contains documents. Move them first.");
  }
  return await base44.entities.DocumentFolder.delete(id);
}

// ─── Move Document to Folder ─────────────────────────────────────────────────
export async function moveDocumentToFolder(documentId, folderId) {
  return await base44.entities.Document.update(documentId, { folderId: folderId || null });
}

// ─── Update Folder Document Counts ──────────────────────────────────────────
export async function refreshFolderCounts(orgId) {
  const folders = await base44.entities.DocumentFolder.filter({ organizationId: orgId, isArchived: false }, "name", 500);
  const documents = await base44.entities.Document.filter({ organizationId: orgId, isDeleted: false }, null, 500);

  const updates = folders.map((f) => {
    const docCount = documents.filter((d) => d.folderId === f.id).length;
    const childCount = folders.filter((c) => c.parentId === f.id).length;
    return { id: f.id, documentCount: docCount, childCount };
  });

  if (updates.length > 0) {
    await base44.entities.DocumentFolder.bulkUpdate(updates);
  }
  return updates.length;
}