import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useOrg } from "@/lib/org/OrgContext";
import { useCustomers } from "@/lib/hooks/useOps";
import * as opsSvc from "@/lib/services/opsService";
import * as signoff from "@/lib/portal/reportSignoff";

// Returns the customer record for the portal user.
// In production, this maps the authenticated user to their customer account.
// During development, uses the first customer in the organization.
export function usePortalCustomer() {
  const { data: customers } = useCustomers();
  return customers?.[0] || null;
}

// Resolves the customer's field manager (authorized signer) contact.
// Signing requires the contact to be flagged as an authorized signer.
export function usePortalSigner() {
  const { activeOrgId } = useOrg();
  const customer = usePortalCustomer();
  const { data: contacts, isLoading } = useQuery({
    queryKey: ["portalContacts", activeOrgId, customer?.id],
    queryFn: () => opsSvc.listContactsByCustomer(activeOrgId, customer.id),
    enabled: !!customer?.id,
  });
  const list = contacts || [];
  const signer = list.find((c) => c.isAuthorizedSigner) || list.find((c) => c.isPrimary) || null;
  return {
    customer,
    signer: signer
      ? {
          contactId: signer.id,
          name: `${signer.firstName} ${signer.lastName}`.trim(),
          title: signer.jobTitle || "",
          email: signer.email || "",
          company: customer?.name || "",
        }
      : null,
    canSign: !!signer?.isAuthorizedSigner,
    isLoading,
  };
}

export function usePortalReports(type) {
  const { activeOrgId } = useOrg();
  const customer = usePortalCustomer();
  return useQuery({
    queryKey: ["portalReports", activeOrgId, customer?.id, type],
    queryFn: () => signoff.listCustomerReports({ organizationId: activeOrgId, customerId: customer.id, type }),
    enabled: !!customer?.id,
  });
}

export function usePortalReport(type, id) {
  const { activeOrgId } = useOrg();
  const customer = usePortalCustomer();
  return useQuery({
    queryKey: ["portalReport", activeOrgId, type, id],
    queryFn: () => signoff.getCustomerReport({ organizationId: activeOrgId, customerId: customer.id, type, id }),
    enabled: !!id && !!customer?.id,
  });
}

export function useSignoffRecords(type, id) {
  const { activeOrgId } = useOrg();
  return useQuery({
    queryKey: ["signoffRecords", activeOrgId, type, id],
    queryFn: () => signoff.listSignoffRecords({ organizationId: activeOrgId, type, recordId: id }),
    enabled: !!id,
  });
}

export function useCustomerSignoff() {
  const qc = useQueryClient();
  const { activeOrgId } = useOrg();
  return useMutation({
    mutationFn: (payload) => signoff.submitCustomerSignoff({ ...payload, organizationId: activeOrgId }),
    onSuccess: (_r, { type, record }) => {
      qc.invalidateQueries({ queryKey: ["portalReports"] });
      qc.invalidateQueries({ queryKey: ["portalReport", activeOrgId, type, record.id] });
      qc.invalidateQueries({ queryKey: ["signoffRecords"] });
      qc.invalidateQueries({ queryKey: ["dlr", record.id] });
      qc.invalidateQueries({ queryKey: ["jsa", record.id] });
      qc.invalidateQueries({ queryKey: ["dlrs", activeOrgId] });
      qc.invalidateQueries({ queryKey: ["jsas", activeOrgId] });
    },
  });
}