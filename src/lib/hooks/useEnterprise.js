// ─── Enterprise Platform Hooks ─────────────────────────────────────────────────
// React Query hooks for enterprise data management.

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useOrg } from "@/lib/org/OrgContext";
import * as svc from "@/lib/enterprise/enterpriseService";

function useOrgId() {
  const { activeMembership } = useOrg();
  return activeMembership?.organizationId || "org-1";
}

const qk = {
  providers: (oid) => ["enterprise", "identityProviders", oid],
  policy: (oid) => ["enterprise", "identityPolicy", oid],
  serviceAccounts: (oid) => ["enterprise", "serviceAccounts", oid],
  apiKeys: (oid) => ["enterprise", "apiKeys", oid],
  scopes: (oid) => ["enterprise", "apiScopes", oid],
  oauthClients: (oid) => ["enterprise", "oauthClients", oid],
  webhookEndpoints: (oid) => ["enterprise", "webhookEndpoints", oid],
  webhookDeliveries: (oid) => ["enterprise", "webhookDeliveries", oid],
  automationWorkflows: (oid) => ["enterprise", "automationWorkflows", oid],
  automationExecutions: (oid) => ["enterprise", "automationExecutions", oid],
  domainEvents: (oid) => ["enterprise", "domainEvents", oid],
  eventSubscriptions: (oid) => ["enterprise", "eventSubscriptions", oid],
  integrations: (oid) => ["enterprise", "integrations", oid],
  syncJobs: (oid) => ["enterprise", "syncJobs", oid],
  featureFlags: (oid) => ["enterprise", "featureFlags", oid],
  plugins: (oid) => ["enterprise", "plugins", oid],
  pluginInstallations: (oid) => ["enterprise", "pluginInstallations", oid],
  marketplaceApps: () => ["enterprise", "marketplaceApps"],
  branding: (oid) => ["enterprise", "branding", oid],
  locales: (oid) => ["enterprise", "locales", oid],
  translations: (oid) => ["enterprise", "translations", oid],
  tenantConfig: (oid) => ["enterprise", "tenantConfig", oid],
  developerDocs: (oid) => ["enterprise", "developerDocs", oid],
  apiLogs: (oid) => ["enterprise", "apiLogs", oid],
};

function useEnterpriseQuery(keyFn, fetcher, opts = {}) {
  const oid = useOrgId();
  return useQuery({
    queryKey: keyFn(oid),
    queryFn: () => fetcher(oid),
    staleTime: 30_000,
    ...opts,
  });
}

function useEnterpriseMutation(keyFn, mutator, opts = {}) {
  const oid = useOrgId();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }) => (id ? mutator(id, data) : mutator(data)),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: keyFn(oid) });
    },
    ...opts,
  });
}

// ─── Identity ──────────────────────────────────────────────────────────────────
export function useIdentityProviders() {
  return useEnterpriseQuery(qk.providers, (oid) => svc.identityService.listProviders(oid));
}
export function useIdentityPolicy() {
  return useEnterpriseQuery(qk.policy, async (oid) => {
    const res = await svc.identityService.getPolicy(oid);
    return res?.[0] || null;
  });
}
export function useSavePolicy() {
  const oid = useOrgId();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, data }) => {
      if (id) return svc.identityService.savePolicy(id, data);
      return svc.identityService.createPolicy(data);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: qk.policy(oid) }),
  });
}
export function useSaveProvider() {
  return useEnterpriseMutation(qk.providers, (id, data) => (id ? svc.identityService.updateProvider(id, data) : svc.identityService.createProvider(data)));
}
export function useDeleteProvider() {
  return useEnterpriseMutation(qk.providers, (id) => svc.identityService.deleteProvider(id));
}

// ─── Service Accounts & API Keys ───────────────────────────────────────────────
export function useServiceAccounts() {
  return useEnterpriseQuery(qk.serviceAccounts, (oid) => svc.apiKeyService.listServiceAccounts(oid));
}
export function useSaveServiceAccount() {
  return useEnterpriseMutation(qk.serviceAccounts, (id, data) => (id ? svc.apiKeyService.updateServiceAccount(id, data) : svc.apiKeyService.createServiceAccount(data)));
}
export function useApiKeys() {
  return useEnterpriseQuery(qk.apiKeys, (oid) => svc.apiKeyService.listApiKeys(oid));
}
export function useSaveApiKey() {
  return useEnterpriseMutation(qk.apiKeys, (id, data) => (id ? svc.apiKeyService.updateApiKey(id, data) : svc.apiKeyService.createApiKey(data)));
}
export function useApiScopes() {
  return useEnterpriseQuery(qk.scopes, (oid) => svc.apiKeyService.listScopes(oid));
}
export function useOAuthClients() {
  return useEnterpriseQuery(qk.oauthClients, (oid) => svc.apiKeyService.listOAuthClients(oid));
}
export function useSaveOAuthClient() {
  return useEnterpriseMutation(qk.oauthClients, (id, data) => (id ? svc.apiKeyService.updateOAuthClient(id, data) : svc.apiKeyService.createOAuthClient(data)));
}
export function useApiRequestLogs(limit = 50) {
  return useEnterpriseQuery(qk.apiLogs, (oid) => svc.auditService.listApiLogs(oid, limit));
}

// ─── Webhooks ──────────────────────────────────────────────────────────────────
export function useWebhookEndpoints() {
  return useEnterpriseQuery(qk.webhookEndpoints, (oid) => svc.webhookService.listEndpoints(oid));
}
export function useSaveWebhookEndpoint() {
  return useEnterpriseMutation(qk.webhookEndpoints, (id, data) => (id ? svc.webhookService.updateEndpoint(id, data) : svc.webhookService.createEndpoint(data)));
}
export function useWebhookDeliveries(endpointId) {
  return useEnterpriseQuery(qk.webhookDeliveries, (oid) => svc.webhookService.listDeliveries(oid, endpointId));
}

// ─── Automation ────────────────────────────────────────────────────────────────
export function useAutomationWorkflows() {
  return useEnterpriseQuery(qk.automationWorkflows, (oid) => svc.automationService.listWorkflows(oid));
}
export function useSaveAutomationWorkflow() {
  return useEnterpriseMutation(qk.automationWorkflows, (id, data) => (id ? svc.automationService.updateWorkflow(id, data) : svc.automationService.createWorkflow(data)));
}
export function useAutomationExecutions(workflowId) {
  return useEnterpriseQuery(qk.automationExecutions, (oid) => svc.automationService.listExecutions(oid, workflowId));
}

// ─── Event Bus ──────────────────────────────────────────────────────────────────
export function useDomainEvents() {
  return useEnterpriseQuery(qk.domainEvents, (oid) => svc.eventBusService.listEvents(oid));
}
export function useEventSubscriptions() {
  return useEnterpriseQuery(qk.eventSubscriptions, (oid) => svc.eventBusService.listSubscriptions(oid));
}
export function useSaveSubscription() {
  return useEnterpriseMutation(qk.eventSubscriptions, (id, data) => (id ? svc.eventBusService.updateSubscription(id, data) : svc.eventBusService.createSubscription(data)));
}

// ─── Integrations ──────────────────────────────────────────────────────────────
export function useIntegrations() {
  return useEnterpriseQuery(qk.integrations, (oid) => svc.integrationService.list(oid));
}
export function useSaveIntegration() {
  return useEnterpriseMutation(qk.integrations, (id, data) => (id ? svc.integrationService.update(id, data) : svc.integrationService.create(data)));
}
export function useSyncJobs(integrationId) {
  return useEnterpriseQuery(qk.syncJobs, (oid) => svc.integrationService.listSyncJobs(oid, integrationId));
}

// ─── Feature Flags ──────────────────────────────────────────────────────────────
export function useFeatureFlags() {
  return useEnterpriseQuery(qk.featureFlags, (oid) => svc.featureFlagService.list(oid));
}
export function useSaveFeatureFlag() {
  return useEnterpriseMutation(qk.featureFlags, (id, data) => (id ? svc.featureFlagService.update(id, data) : svc.featureFlagService.create(data)));
}

// ─── Plugins ────────────────────────────────────────────────────────────────────
export function usePlugins() {
  return useEnterpriseQuery(qk.plugins, (oid) => svc.pluginService.listPlugins(oid));
}
export function usePluginInstallations() {
  return useEnterpriseQuery(qk.pluginInstallations, (oid) => svc.pluginService.listInstallations(oid));
}
export function useMarketplaceApps() {
  return useEnterpriseQuery(qk.marketplaceApps, () => svc.pluginService.listMarketplaceApps());
}

// ─── Branding ──────────────────────────────────────────────────────────────────
export function useBrandingThemes() {
  return useEnterpriseQuery(qk.branding, (oid) => svc.brandingService.list(oid));
}
export function useSaveBranding() {
  return useEnterpriseMutation(qk.branding, (id, data) => (id ? svc.brandingService.update(id, data) : svc.brandingService.create(data)));
}

// ─── Localization ──────────────────────────────────────────────────────────────
export function useLocales() {
  return useEnterpriseQuery(qk.locales, (oid) => svc.localizationService.listLocales(oid));
}
export function useSaveLocale() {
  return useEnterpriseMutation(qk.locales, (id, data) => (id ? svc.localizationService.updateLocale(id, data) : svc.localizationService.createLocale(data)));
}
export function useTranslations() {
  return useEnterpriseQuery(qk.translations, (oid) => svc.localizationService.listTranslations(oid));
}

// ─── Tenant Config ──────────────────────────────────────────────────────────────
export function useTenantConfig() {
  return useEnterpriseQuery(qk.tenantConfig, async (oid) => {
    const res = await svc.tenantService.get(oid);
    return res?.[0] || null;
  });
}
export function useSaveTenantConfig() {
  const oid = useOrgId();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, data }) => {
      if (id) return svc.tenantService.update(id, data);
      return svc.tenantService.create(data);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: qk.tenantConfig(oid) }),
  });
}

// ─── Developer Portal ───────────────────────────────────────────────────────────
export function useDeveloperDocs() {
  return useEnterpriseQuery(qk.developerDocs, (oid) => svc.developerService.listDocs(oid));
}