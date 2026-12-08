import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useOrg } from "@/lib/org/OrgContext";
import * as svc from "@/lib/numbering/numberingService";

const QK = {
  settings: (orgId) => ["numberingSettings", orgId],
};

export function useNumberingSettings() {
  const { activeOrgId } = useOrg();
  return useQuery({
    queryKey: QK.settings(activeOrgId),
    queryFn: () => svc.listNumberingSettings(activeOrgId),
  });
}

export function useSaveNumberingSetting() {
  const qc = useQueryClient();
  const { activeOrgId } = useOrg();
  return useMutation({
    mutationFn: (data) => svc.saveNumberingSetting({ organizationId: activeOrgId, ...data }),
    onSuccess: () => qc.invalidateQueries({ queryKey: QK.settings(activeOrgId) }),
  });
}