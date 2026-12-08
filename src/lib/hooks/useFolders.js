// React Query hooks for document folders.
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useOrg } from "@/lib/org/OrgContext";
import * as svc from "@/lib/services/folderService";

const QK = {
  folders: (orgId) => ["doc-folders", orgId],
  folder: (id) => ["doc-folder", id],
};

export function useFolders(opts = {}) {
  const { activeOrgId } = useOrg();
  return useQuery({
    queryKey: [...QK.folders(activeOrgId), opts],
    queryFn: () => svc.listFolders(activeOrgId, opts),
    enabled: !!activeOrgId,
  });
}

export function useCreateFolder() {
  const qc = useQueryClient();
  const { activeOrgId } = useOrg();
  return useMutation({
    mutationFn: svc.createFolder,
    onSuccess: () => qc.invalidateQueries({ queryKey: QK.folders(activeOrgId) }),
  });
}

export function useRenameFolder() {
  const qc = useQueryClient();
  const { activeOrgId } = useOrg();
  return useMutation({
    mutationFn: ({ id, name }) => svc.renameFolder(id, name),
    onSuccess: () => qc.invalidateQueries({ queryKey: QK.folders(activeOrgId) }),
  });
}

export function useMoveFolder() {
  const qc = useQueryClient();
  const { activeOrgId } = useOrg();
  return useMutation({
    mutationFn: ({ id, newParentId }) => svc.moveFolder(id, newParentId),
    onSuccess: () => qc.invalidateQueries({ queryKey: QK.folders(activeOrgId) }),
  });
}

export function useArchiveFolder() {
  const qc = useQueryClient();
  const { activeOrgId } = useOrg();
  return useMutation({
    mutationFn: ({ id }) => svc.archiveFolder(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: QK.folders(activeOrgId) }),
  });
}

export function useDeleteFolder() {
  const qc = useQueryClient();
  const { activeOrgId } = useOrg();
  return useMutation({
    mutationFn: ({ id, orgId }) => svc.deleteFolder(id, orgId),
    onSuccess: () => qc.invalidateQueries({ queryKey: QK.folders(activeOrgId) }),
  });
}

export function useMoveDocumentToFolder() {
  const qc = useQueryClient();
  const { activeOrgId } = useOrg();
  return useMutation({
    mutationFn: ({ documentId, folderId }) => svc.moveDocumentToFolder(documentId, folderId),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["documents", activeOrgId] });
      qc.invalidateQueries({ queryKey: QK.folders(activeOrgId) });
    },
  });
}