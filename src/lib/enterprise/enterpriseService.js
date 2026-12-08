// ─── Enterprise Platform Service Layer ─────────────────────────────────────────
// SDK wrapper for all enterprise entity operations.

import { base44 } from "@/api/base44Client";

const ENTITY_MAP = {
  IdentityProvider: "IdentityProvider",
  OrganizationIdentityPolicy: "OrganizationIdentityPolicy",
  ServiceAccount: "ServiceAccount",
  ApiKey: "ApiKey",
  ApiScope: "ApiScope",
  OAuthClient: "OAuthClient",
  WebhookEndpoint: "WebhookEndpoint",
  WebhookDelivery: "WebhookDelivery",
  AutomationWorkflow: "AutomationWorkflow",
  AutomationExecution: "AutomationExecution",
  DomainEvent: "DomainEvent",
  EventSubscription: "EventSubscription",
  Plugin: "Plugin",
  PluginInstallation: "PluginInstallation",
  FeatureFlag: "FeatureFlag",
  BrandingTheme: "BrandingTheme",
  MarketplaceApp: "MarketplaceApp",
  Integration: "Integration",
  SyncJob: "SyncJob",
  Locale: "Locale",
  Translation: "Translation",
  TenantConfiguration: "TenantConfiguration",
  DeveloperPortalDoc: "DeveloperPortalDoc",
  ApiRequestLog: "ApiRequestLog",
};

function getEntity(name) {
  const e = base44.entities[ENTITY_MAP[name]];
  if (!e) throw new Error(`Enterprise entity ${name} not found`);
  return e;
}

export async function listEntity(entityName, orgId, sort = "-updated_date", limit = 50) {
  return getEntity(entityName).filter({ organizationId: orgId }, sort, limit);
}

export async function getEntityById(entityName, id) {
  return getEntity(entityName).get(id);
}

export async function createEntity(entityName, data) {
  return getEntity(entityName).create(data);
}

export async function updateEntity(entityName, id, data) {
  return getEntity(entityName).update(id, data);
}

export async function deleteEntity(entityName, id) {
  return getEntity(entityName).delete(id);
}

export async function bulkCreateEntity(entityName, records) {
  return getEntity(entityName).bulkCreate(records);
}

// ─── Identity Providers ────────────────────────────────────────────────────────
export const identityService = {
  listProviders: (orgId) => listEntity("IdentityProvider", orgId),
  getProvider: (id) => getEntityById("IdentityProvider", id),
  createProvider: (data) => createEntity("IdentityProvider", data),
  updateProvider: (id, data) => updateEntity("IdentityProvider", id, data),
  deleteProvider: (id) => deleteEntity("IdentityProvider", id),
  getPolicy: (orgId) => getEntity("OrganizationIdentityPolicy").filter({ organizationId: orgId }, "-updated_date", 1),
  savePolicy: (id, data) => updateEntity("OrganizationIdentityPolicy", id, data),
  createPolicy: (data) => createEntity("OrganizationIdentityPolicy", data),
};

// ─── Service Accounts & API Keys ──────────────────────────────────────────────
export const apiKeyService = {
  listServiceAccounts: (orgId) => listEntity("ServiceAccount", orgId),
  createServiceAccount: (data) => createEntity("ServiceAccount", data),
  updateServiceAccount: (id, data) => updateEntity("ServiceAccount", id, data),
  deleteServiceAccount: (id) => deleteEntity("ServiceAccount", id),
  listApiKeys: (orgId) => listEntity("ApiKey", orgId),
  createApiKey: (data) => createEntity("ApiKey", data),
  updateApiKey: (id, data) => updateEntity("ApiKey", id, data),
  deleteApiKey: (id) => deleteEntity("ApiKey", id),
  listScopes: (orgId) => listEntity("ApiScope", orgId),
  createScope: (data) => createEntity("ApiScope", data),
  listOAuthClients: (orgId) => listEntity("OAuthClient", orgId),
  createOAuthClient: (data) => createEntity("OAuthClient", data),
  updateOAuthClient: (id, data) => updateEntity("OAuthClient", id, data),
  deleteOAuthClient: (id) => deleteEntity("OAuthClient", id),
  listRequestLogs: (orgId, limit = 50) => getEntity("ApiRequestLog").filter({ organizationId: orgId }, "-requestedAt", limit),
};

// ─── Webhooks ──────────────────────────────────────────────────────────────────
export const webhookService = {
  listEndpoints: (orgId) => listEntity("WebhookEndpoint", orgId),
  createEndpoint: (data) => createEntity("WebhookEndpoint", data),
  updateEndpoint: (id, data) => updateEntity("WebhookEndpoint", id, data),
  deleteEndpoint: (id) => deleteEntity("WebhookEndpoint", id),
  listDeliveries: (orgId, endpointId, limit = 50) => {
    const q = endpointId ? { organizationId: orgId, webhookEndpointId: endpointId } : { organizationId: orgId };
    return getEntity("WebhookDelivery").filter(q, "-scheduledAt", limit);
  },
};

// ─── Automation ────────────────────────────────────────────────────────────────
export const automationService = {
  listWorkflows: (orgId) => listEntity("AutomationWorkflow", orgId),
  getWorkflow: (id) => getEntityById("AutomationWorkflow", id),
  createWorkflow: (data) => createEntity("AutomationWorkflow", data),
  updateWorkflow: (id, data) => updateEntity("AutomationWorkflow", id, data),
  deleteWorkflow: (id) => deleteEntity("AutomationWorkflow", id),
  listExecutions: (orgId, workflowId, limit = 50) => {
    const q = workflowId ? { organizationId: orgId, automationWorkflowId: workflowId } : { organizationId: orgId };
    return getEntity("AutomationExecution").filter(q, "-startedAt", limit);
  },
};

// ─── Event Bus ──────────────────────────────────────────────────────────────────
export const eventBusService = {
  listEvents: (orgId, limit = 50) => listEntity("DomainEvent", orgId, "-publishedAt", limit),
  listSubscriptions: (orgId) => listEntity("EventSubscription", orgId),
  createSubscription: (data) => createEntity("EventSubscription", data),
  updateSubscription: (id, data) => updateEntity("EventSubscription", id, data),
  deleteSubscription: (id) => deleteEntity("EventSubscription", id),
};

// ─── Integrations ──────────────────────────────────────────────────────────────
export const integrationService = {
  list: (orgId) => listEntity("Integration", orgId),
  get: (id) => getEntityById("Integration", id),
  create: (data) => createEntity("Integration", data),
  update: (id, data) => updateEntity("Integration", id, data),
  delete: (id) => deleteEntity("Integration", id),
  listSyncJobs: (orgId, integrationId, limit = 50) => {
    const q = integrationId ? { organizationId: orgId, integrationId } : { organizationId: orgId };
    return getEntity("SyncJob").filter(q, "-startedAt", limit);
  },
};

// ─── Feature Flags ──────────────────────────────────────────────────────────────
export const featureFlagService = {
  list: (orgId) => listEntity("FeatureFlag", orgId),
  get: (id) => getEntityById("FeatureFlag", id),
  create: (data) => createEntity("FeatureFlag", data),
  update: (id, data) => updateEntity("FeatureFlag", id, data),
  delete: (id) => deleteEntity("FeatureFlag", id),
};

// ─── Plugins & Marketplace ──────────────────────────────────────────────────────
export const pluginService = {
  listPlugins: (orgId) => listEntity("Plugin", orgId),
  listInstallations: (orgId) => listEntity("PluginInstallation", orgId),
  createPlugin: (data) => createEntity("Plugin", data),
  updatePlugin: (id, data) => updateEntity("Plugin", id, data),
  installPlugin: (data) => createEntity("PluginInstallation", data),
  uninstallPlugin: (id) => deleteEntity("PluginInstallation", id),
  updateInstallation: (id, data) => updateEntity("PluginInstallation", id, data),
  listMarketplaceApps: (limit = 50) => getEntity("MarketplaceApp").filter({ status: "published" }, "-featuredRank", limit),
};

// ─── Branding ──────────────────────────────────────────────────────────────────
export const brandingService = {
  list: (orgId) => listEntity("BrandingTheme", orgId),
  get: (id) => getEntityById("BrandingTheme", id),
  create: (data) => createEntity("BrandingTheme", data),
  update: (id, data) => updateEntity("BrandingTheme", id, data),
  delete: (id) => deleteEntity("BrandingTheme", id),
};

// ─── Localization ──────────────────────────────────────────────────────────────
export const localizationService = {
  listLocales: (orgId) => listEntity("Locale", orgId),
  createLocale: (data) => createEntity("Locale", data),
  updateLocale: (id, data) => updateEntity("Locale", id, data),
  deleteLocale: (id) => deleteEntity("Locale", id),
  listTranslations: (orgId, limit = 100) => listEntity("Translation", orgId, "-updated_date", limit),
  createTranslation: (data) => createEntity("Translation", data),
  updateTranslation: (id, data) => updateEntity("Translation", id, data),
};

// ─── Tenant Configuration ──────────────────────────────────────────────────────
export const tenantService = {
  get: (orgId) => getEntity("TenantConfiguration").filter({ organizationId: orgId }, "-updated_date", 1),
  create: (data) => createEntity("TenantConfiguration", data),
  update: (id, data) => updateEntity("TenantConfiguration", id, data),
};

// ─── Developer Portal ───────────────────────────────────────────────────────────
export const developerService = {
  listDocs: (orgId) => listEntity("DeveloperPortalDoc", orgId),
  getDoc: (id) => getEntityById("DeveloperPortalDoc", id),
  createDoc: (data) => createEntity("DeveloperPortalDoc", data),
  updateDoc: (id, data) => updateEntity("DeveloperPortalDoc", id, data),
  deleteDoc: (id) => deleteEntity("DeveloperPortalDoc", id),
};

// ─── Audit / API Request Logs ───────────────────────────────────────────────────
export const auditService = {
  listApiLogs: (orgId, limit = 100) => listEntity("ApiRequestLog", orgId, "-requestedAt", limit),
  listAllEvents: (orgId, limit = 50) => listEntity("DomainEvent", orgId, "-publishedAt", limit),
};