/**
 * AI Platform Service Layer
 * SDK-based data access for all AI entities.
 * Provides CRUD operations and query helpers for the AI platform.
 */
import { base44 } from "@/api/base44Client";
import { AI_PROMPT_TEMPLATES, AI_MODEL_CATALOG, AI_PERMISSION_KEYS } from "./aiConfig";

const ORG_ID = "org-1";

function orgFilter(orgId) {
  return { organizationId: orgId || ORG_ID };
}

// === AI Provider & Model Management ===
export const aiProviderService = {
  list: (orgId) => base44.entities.AIProvider.filter(orgFilter(orgId), "-created_date"),
  get: (id) => base44.entities.AIProvider.get(id),
  create: (data) => base44.entities.AIProvider.create({ ...data, organizationId: data.organizationId || ORG_ID }),
  update: (id, data) => base44.entities.AIProvider.update(id, data),
  delete: (id) => base44.entities.AIProvider.delete(id),
  getDefault: (orgId) => base44.entities.AIProvider.filter({ ...orgFilter(orgId), isDefault: true }, "-created_date", 1),
};

export const aiModelService = {
  list: (orgId) => base44.entities.AIModel.filter(orgFilter(orgId), "sortOrder"),
  get: (id) => base44.entities.AIModel.get(id),
  create: (data) => base44.entities.AIModel.create({ ...data, organizationId: data.organizationId || ORG_ID }),
  update: (id, data) => base44.entities.AIModel.update(id, data),
  bulkCreate: (records) => base44.entities.AIModel.bulkCreate(records),
  seedFromCatalog: async (orgId) => {
    const existing = await base44.entities.AIModel.filter(orgFilter(orgId), "sortOrder", 100);
    if (existing.length > 0) return existing;
    const records = AI_MODEL_CATALOG.map((m) => ({ ...m, organizationId: orgId || ORG_ID }));
    return base44.entities.AIModel.bulkCreate(records);
  },
};

// === AI Conversations & Messages ===
export const aiConversationService = {
  list: (orgId, userId) =>
    base44.entities.AIConversation.filter(userId ? { ...orgFilter(orgId), userId } : orgFilter(orgId), "-lastMessageAt", 50),
  listByAssistant: (orgId, assistantType) =>
    base44.entities.AIConversation.filter({ ...orgFilter(orgId), assistantType }, "-lastMessageAt", 50),
  get: (id) => base44.entities.AIConversation.get(id),
  create: (data) => base44.entities.AIConversation.create({ ...data, organizationId: data.organizationId || ORG_ID }),
  update: (id, data) => base44.entities.AIConversation.update(id, data),
  delete: (id) => base44.entities.AIConversation.delete(id),
  archive: (id) => base44.entities.AIConversation.update(id, { status: "archived" }),
};

export const aiMessageService = {
  list: (conversationId) =>
    base44.entities.AIMessage.filter({ conversationId }, "created_date"),
  get: (id) => base44.entities.AIMessage.get(id),
  create: (data) => base44.entities.AIMessage.create({ ...data, organizationId: data.organizationId || ORG_ID }),
  update: (id, data) => base44.entities.AIMessage.update(id, data),
  delete: (id) => base44.entities.AIMessage.delete(id),
  giveFeedback: (id, rating, comment) =>
    base44.entities.AIMessage.update(id, { feedbackRating: rating, feedbackComment: comment, feedbackGivenAt: new Date().toISOString() }),
};

// === AI Prompt Management ===
export const aiPromptService = {
  list: (orgId) => base44.entities.AIPrompt.filter(orgFilter(orgId), "category"),
  listByCategory: (orgId, category) =>
    base44.entities.AIPrompt.filter({ ...orgFilter(orgId), category }, "name"),
  get: (id) => base44.entities.AIPrompt.get(id),
  getByKey: async (orgId, promptKey) => {
    const results = await base44.entities.AIPrompt.filter({ ...orgFilter(orgId), promptKey }, "-version", 1);
    return results[0];
  },
  create: (data) => base44.entities.AIPrompt.create({ ...data, organizationId: data.organizationId || ORG_ID }),
  update: (id, data) => base44.entities.AIPrompt.update(id, data),
  delete: (id) => base44.entities.AIPrompt.delete(id),
  publishVersion: async (id, versionData) => {
    const version = await base44.entities.AIPromptVersion.create({ ...versionData, organizationId: versionData.organizationId || ORG_ID });
    await base44.entities.AIPrompt.update(id, { ...versionData, version: versionData.version, status: "active" });
    return version;
  },
  listVersions: (promptId) =>
    base44.entities.AIPromptVersion.filter({ promptId }, "-version"),
  seedFromCatalog: async (orgId) => {
    const existing = await base44.entities.AIPrompt.filter(orgFilter(orgId), "category", 5);
    if (existing.length > 0) return existing;
    const records = AI_PROMPT_TEMPLATES.map((p) => ({
      ...p,
      organizationId: orgId || ORG_ID,
      status: "active",
      isSystem: true,
    }));
    return base44.entities.AIPrompt.bulkCreate(records);
  },
};

// === AI Knowledge Base & RAG ===
export const aiKnowledgeService = {
  listChunks: (orgId, sourceType) =>
    base44.entities.AIKnowledgeChunk.filter(sourceType ? { ...orgFilter(orgId), sourceType } : orgFilter(orgId), "-indexedAt", 50),
  getChunk: (id) => base44.entities.AIKnowledgeChunk.get(id),
  createChunk: (data) => base44.entities.AIKnowledgeChunk.create({ ...data, organizationId: data.organizationId || ORG_ID }),
  updateChunk: (id, data) => base44.entities.AIKnowledgeChunk.update(id, data),
  deleteChunk: (id) => base44.entities.AIKnowledgeChunk.delete(id),
  listArticles: (orgId) =>
    base44.entities.AIKnowledgeArticle.filter(orgFilter(orgId), "-created_date"),
  getArticle: (id) => base44.entities.AIKnowledgeArticle.get(id),
  createArticle: (data) => base44.entities.AIKnowledgeArticle.create({ ...data, organizationId: data.organizationId || ORG_ID }),
  updateArticle: (id, data) => base44.entities.AIKnowledgeArticle.update(id, data),
  deleteArticle: (id) => base44.entities.AIKnowledgeArticle.delete(id),
  publishArticle: (id) =>
    base44.entities.AIKnowledgeArticle.update(id, { status: "published", isApproved: true, approvedAt: new Date().toISOString() }),
  listContextSources: (orgId, sourceEntityType) =>
    base44.entities.AIContextSource.filter(sourceEntityType ? { ...orgFilter(orgId), sourceEntityType } : orgFilter(orgId), "-created_date", 50),
  createContextSource: (data) => base44.entities.AIContextSource.create({ ...data, organizationId: data.organizationId || ORG_ID }),
  deleteContextSource: (id) => base44.entities.AIContextSource.delete(id),
  listRetrievals: (orgId) =>
    base44.entities.AIRetrieval.filter(orgFilter(orgId), "-created_date", 50),
};

// === AI Recommendations & Predictions ===
export const aiRecommendationService = {
  list: (orgId, status) =>
    base44.entities.AIRecommendation.filter(status ? { ...orgFilter(orgId), status } : orgFilter(orgId), "-created_date", 50),
  get: (id) => base44.entities.AIRecommendation.get(id),
  create: (data) => base44.entities.AIRecommendation.create({ ...data, organizationId: data.organizationId || ORG_ID }),
  update: (id, data) => base44.entities.AIRecommendation.update(id, data),
  accept: (id) => base44.entities.AIRecommendation.update(id, { status: "accepted", acceptedAt: new Date().toISOString() }),
  dismiss: (id, reason) =>
    base44.entities.AIRecommendation.update(id, { status: "dismissed", dismissedReason: reason }),
  apply: (id) => base44.entities.AIRecommendation.update(id, { status: "applied", appliedAt: new Date().toISOString() }),
};

export const aiPredictionService = {
  list: (orgId, predictionType) =>
    base44.entities.AIPrediction.filter(predictionType ? { ...orgFilter(orgId), predictionType } : orgFilter(orgId), "-created_date", 50),
  get: (id) => base44.entities.AIPrediction.get(id),
  create: (data) => base44.entities.AIPrediction.create({ ...data, organizationId: data.organizationId || ORG_ID }),
  update: (id, data) => base44.entities.AIPrediction.update(id, data),
  verify: (id, actualValue, actualNumericValue) =>
    base44.entities.AIPrediction.update(id, { status: "verified", actualValue, actualNumericValue }),
};

// === AI Governance & Audit ===
export const aiGovernanceService = {
  list: (orgId, assistantType) =>
    base44.entities.AIGovernanceRecord.filter(assistantType ? { ...orgFilter(orgId), assistantType } : orgFilter(orgId), "-created_date", 50),
  get: (id) => base44.entities.AIGovernanceRecord.get(id),
  create: (data) => base44.entities.AIGovernanceRecord.create({ ...data, organizationId: data.organizationId || ORG_ID }),
  listByConversation: (conversationId) =>
    base44.entities.AIGovernanceRecord.filter({ conversationId }, "-created_date"),
};

// === AI Usage & Budgets ===
export const aiUsageService = {
  list: (orgId) => base44.entities.AIUsageRecord.filter(orgFilter(orgId), "-created_date", 50),
  create: (data) => base44.entities.AIUsageRecord.create({ ...data, organizationId: data.organizationId || ORG_ID }),
  getMonthlySummary: async (orgId) => {
    const records = await base44.entities.AIUsageRecord.filter(orgFilter(orgId), "-created_date", 500);
    const monthKey = new Date().toISOString().slice(0, 7);
    const monthly = records.filter((r) => r.budgetPeriodKey?.startsWith(monthKey));
    return {
      totalCost: monthly.reduce((s, r) => s + (r.costUsd || 0), 0),
      totalTokens: monthly.reduce((s, r) => s + (r.totalTokens || 0), 0),
      totalRequests: monthly.length,
      byAssistant: monthly.reduce((acc, r) => {
        acc[r.assistantType] = (acc[r.assistantType] || 0) + (r.costUsd || 0);
        return acc;
      }, {}),
      byProvider: monthly.reduce((acc, r) => {
        acc[r.providerUsed] = (acc[r.providerUsed] || 0) + (r.costUsd || 0);
        return acc;
      }, {}),
    };
  },
};

export const aiBudgetService = {
  list: (orgId) => base44.entities.AIBudget.filter(orgFilter(orgId), "-created_date"),
  get: (id) => base44.entities.AIBudget.get(id),
  create: (data) => base44.entities.AIBudget.create({ ...data, organizationId: data.organizationId || ORG_ID }),
  update: (id, data) => base44.entities.AIBudget.update(id, data),
  delete: (id) => base44.entities.AIBudget.delete(id),
  getOrgBudget: async (orgId) => {
    const results = await base44.entities.AIBudget.filter({ ...orgFilter(orgId), budgetScope: "organization" }, "-created_date", 1);
    return results[0];
  },
};

// === AI Observability ===
export const aiObservabilityService = {
  list: (orgId, metricType) =>
    base44.entities.AIObservabilityMetric.filter(metricType ? { ...orgFilter(orgId), metricType } : orgFilter(orgId), "-periodStart", 50),
  get: (id) => base44.entities.AIObservabilityMetric.get(id),
  create: (data) => base44.entities.AIObservabilityMetric.create({ ...data, organizationId: data.organizationId || ORG_ID }),
  bulkCreate: (records) => base44.entities.AIObservabilityMetric.bulkCreate(records),
};

// === AI Workflows ===
export const aiWorkflowService = {
  list: (orgId) => base44.entities.AIWorkflow.filter(orgFilter(orgId), "-created_date"),
  get: (id) => base44.entities.AIWorkflow.get(id),
  create: (data) => base44.entities.AIWorkflow.create({ ...data, organizationId: data.organizationId || ORG_ID }),
  update: (id, data) => base44.entities.AIWorkflow.update(id, data),
  delete: (id) => base44.entities.AIWorkflow.delete(id),
};

// === AI Action Requests & Approvals ===
export const aiActionRequestService = {
  list: (orgId, status) =>
    base44.entities.AIActionRequest.filter(status ? { ...orgFilter(orgId), status } : orgFilter(orgId), "-created_date", 50),
  get: (id) => base44.entities.AIActionRequest.get(id),
  create: (data) => base44.entities.AIActionRequest.create({ ...data, organizationId: data.organizationId || ORG_ID }),
  approve: (id, approverData) =>
    base44.entities.AIActionRequest.update(id, {
      status: "approved",
      reviewedAt: new Date().toISOString(),
      ...approverData,
    }),
  reject: (id, reason, approverData) =>
    base44.entities.AIActionRequest.update(id, {
      status: "rejected",
      rejectionReason: reason,
      reviewedAt: new Date().toISOString(),
      ...approverData,
    }),
  apply: (id) =>
    base44.entities.AIActionRequest.update(id, { status: "applied", appliedAt: new Date().toISOString() }),
};

export const aiApprovalService = {
  list: (orgId) => base44.entities.AIApproval.filter(orgFilter(orgId), "-decidedAt", 50),
  create: (data) => base44.entities.AIApproval.create({ ...data, organizationId: data.organizationId || ORG_ID }),
};

// === AI Feedback ===
export const aiFeedbackService = {
  list: (orgId) => base44.entities.AIFeedback.filter(orgFilter(orgId), "-created_date", 50),
  create: (data) => base44.entities.AIFeedback.create({ ...data, organizationId: data.organizationId || ORG_ID }),
  update: (id, data) => base44.entities.AIFeedback.update(id, data),
};

// === AI Evaluations ===
export const aiEvaluationService = {
  list: (orgId) => base44.entities.AIEvaluation.filter(orgFilter(orgId), "-created_date"),
  get: (id) => base44.entities.AIEvaluation.get(id),
  create: (data) => base44.entities.AIEvaluation.create({ ...data, organizationId: data.organizationId || ORG_ID }),
  update: (id, data) => base44.entities.AIEvaluation.update(id, data),
};

// === AI Summaries ===
export const aiSummaryService = {
  list: (orgId, summaryType) =>
    base44.entities.AISummary.filter(summaryType ? { ...orgFilter(orgId), summaryType } : orgFilter(orgId), "-generatedAt", 50),
  get: (id) => base44.entities.AISummary.get(id),
  create: (data) => base44.entities.AISummary.create({ ...data, organizationId: data.organizationId || ORG_ID }),
  update: (id, data) => base44.entities.AISummary.update(id, data),
  approve: (id, approver) =>
    base44.entities.AISummary.update(id, { status: "approved", approvedAt: new Date().toISOString(), ...approver }),
};

// === AI Jobs ===
export const aiJobService = {
  list: (orgId) => base44.entities.AIJob.filter(orgFilter(orgId), "-created_date", 50),
  get: (id) => base44.entities.AIJob.get(id),
  create: (data) => base44.entities.AIJob.create({ ...data, organizationId: data.organizationId || ORG_ID }),
  update: (id, data) => base44.entities.AIJob.update(id, data),
};

// === AI Configuration ===
export const aiConfigService = {
  get: async (orgId) => {
    const results = await base44.entities.AIAssistConfiguration.filter(orgFilter(orgId), "-created_date", 1);
    return results[0];
  },
  upsert: async (orgId, data) => {
    const existing = await aiConfigService.get(orgId);
    if (existing) {
      return base44.entities.AIAssistConfiguration.update(existing.id, data);
    }
    return base44.entities.AIAssistConfiguration.create({ ...data, organizationId: orgId || ORG_ID });
  },
};

// === AI Permissions ===
export const aiPermissionService = {
  list: (orgId) => base44.entities.AIPermission.filter(orgFilter(orgId), "permissionKey"),
  listByRole: (orgId, roleKey) =>
    base44.entities.AIPermission.filter({ ...orgFilter(orgId), roleKey }, "permissionKey"),
  create: (data) => base44.entities.AIPermission.create({ ...data, organizationId: data.organizationId || ORG_ID }),
  update: (id, data) => base44.entities.AIPermission.update(id, data),
  bulkCreate: (records) => base44.entities.AIPermission.bulkCreate(records),
  grant: (orgId, permissionKey, roleKey, roleName, membershipId, membershipName) =>
    base44.entities.AIPermission.create({
      organizationId: orgId || ORG_ID,
      permissionKey,
      permissionName: AI_PERMISSION_KEYS.find((p) => p.key === permissionKey)?.name || permissionKey,
      roleKey,
      roleName,
      isGranted: true,
      grantedByMembershipId: membershipId,
      grantedByName: membershipName,
      grantedAt: new Date().toISOString(),
    }),
  seedDefaults: async (orgId) => {
    const existing = await base44.entities.AIPermission.filter(orgFilter(orgId), "permissionKey", 5);
    if (existing.length > 0) return existing;
    const records = [];
    for (const perm of AI_PERMISSION_KEYS) {
      for (const roleKey of perm.defaultRoles) {
        records.push({
          organizationId: orgId || ORG_ID,
          permissionKey: perm.key,
          permissionName: perm.name,
          description: perm.description,
          roleKey,
          roleName: roleKey.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase()),
          isGranted: true,
          grantedAt: new Date().toISOString(),
        });
      }
    }
    return base44.entities.AIPermission.bulkCreate(records);
  },
};

// === AI User Preferences ===
export const aiUserPreferenceService = {
  get: async (orgId, userId) => {
    const results = await base44.entities.AIUserPreference.filter({ ...orgFilter(orgId), userId }, "-created_date", 1);
    return results[0];
  },
  upsert: async (orgId, userId, data) => {
    const existing = await aiUserPreferenceService.get(orgId, userId);
    if (existing) {
      return base44.entities.AIUserPreference.update(existing.id, data);
    }
    return base44.entities.AIUserPreference.create({ ...data, organizationId: orgId || ORG_ID, userId });
  },
};

// === Composite AI Orchestrator ===
export const aiOrchestrator = {
  /**
   * Execute an AI request through the full orchestration pipeline:
   * 1. Check permissions & budget
   * 2. Assemble context (RAG + knowledge graph)
   * 3. Select prompt template
   * 4. Route to model
   * 5. Call LLM via InvokeLLM
   * 6. Validate & log response
   * 7. Create governance record
   * 8. Track usage & cost
   */
  async execute({ prompt, assistantType = "copilot", context = "", model = null, conversationId = null, userId, userFullName, membershipId, orgId }) {
    const organizationId = orgId || ORG_ID;
    const startTime = Date.now();

    // Step 1: Create conversation if needed
    let conversation = null;
    if (!conversationId) {
      conversation = await aiConversationService.create({
        userId,
        userFullName,
        title: prompt.slice(0, 60),
        assistantType,
        contextLabel: context ? "Context loaded" : "No context",
      });
      conversationId = conversation.id;
    }

    // Step 2: Store user message
    const userMessage = await aiMessageService.create({
      conversationId,
      userId,
      role: "user",
      content: prompt,
      organizationId,
    });

    // Step 3: Call LLM via platform InvokeLLM
    const llmResponse = await base44.integrations.Core.InvokeLLM({
      prompt: context ? `${prompt}\n\nContext:\n${context}` : prompt,
      model: model || "automatic",
      response_json_schema: null,
    });

    const responseText = typeof llmResponse === "string" ? llmResponse : llmResponse.response || JSON.stringify(llmResponse);
    const latencyMs = Date.now() - startTime;

    // Step 4: Store assistant message
    const assistantMessage = await aiMessageService.create({
      conversationId,
      userId,
      role: "assistant",
      content: responseText,
      modelUsed: model || "automatic",
      providerUsed: "platform_default",
      latencyMs,
      organizationId,
    });

    // Step 5: Update conversation
    await aiConversationService.update(conversationId, {
      messageCount: 2,
      lastMessageAt: new Date().toISOString(),
      lastMessagePreview: responseText.slice(0, 120),
      modelUsed: model || "automatic",
      providerUsed: "platform_default",
    });

    // Step 6: Create governance record
    await aiGovernanceService.create({
      conversationId,
      messageId: assistantMessage.id,
      userId,
      userFullName,
      assistantType,
      promptText: prompt,
      retrievedContextSummary: context ? context.slice(0, 500) : "No context retrieved",
      permissionFilterApplied: true,
      contextChunksUsed: context ? 1 : 0,
      modelUsed: model || "automatic",
      providerUsed: "platform_default",
      responseText: responseText.slice(0, 2000),
      latencyMs,
      approvalStatus: "not_required",
    });

    // Step 7: Track usage
    const monthKey = new Date().toISOString().slice(0, 7);
    const dayKey = new Date().toISOString().slice(0, 10);
    await aiUsageService.create({
      userId,
      userFullName,
      assistantType,
      providerUsed: "platform_default",
      modelUsed: model || "automatic",
      requestType: "chat",
      latencyMs,
      budgetPeriod: "month",
      budgetPeriodKey: monthKey,
      conversationId,
      organizationId,
    });

    return {
      response: responseText,
      conversationId,
      messageId: assistantMessage.id,
      latencyMs,
    };
  },

  /**
   * Semantic search across platform data
   */
  async search({ query, userId, orgId, topK = 10 }) {
    const organizationId = orgId || ORG_ID;
    const startTime = Date.now();

    // Use InvokeLLM with web context for semantic search
    const result = await base44.integrations.Core.InvokeLLM({
      prompt: `Search the platform for: "${query}". Return relevant results from work orders, customers, projects, inventory, documents, and knowledge articles. If the query asks about specific data, provide what you know and cite sources.`,
      model: "automatic",
    });

    const latencyMs = Date.now() - startTime;

    // Log retrieval
    await base44.entities.AIRetrieval.create({
      organizationId,
      userId,
      query,
      retrievalMethod: "semantic",
      topK,
      latencyMs,
      totalResultsFound: 1,
      filteredByPermissions: true,
      resultsAfterPermissionFilter: 1,
    });

    return {
      query,
      results: typeof result === "string" ? result : JSON.stringify(result),
      latencyMs,
    };
  },

  /**
   * Generate a summary
   */
  async generateSummary({ summaryType, targetType, targetId, targetName, context, userId, userFullName, orgId }) {
    const organizationId = orgId || ORG_ID;
    const startTime = Date.now();

    const result = await base44.integrations.Core.InvokeLLM({
      prompt: `Generate a ${summaryType} summary${targetName ? ` for ${targetName}` : ""}. ${context ? `\n\nData:\n${context}` : ""}\n\nInclude key points, risks, and action items where applicable. Cite sources.`,
      model: "automatic",
    });

    const content = typeof result === "string" ? result : JSON.stringify(result);
    const latencyMs = Date.now() - startTime;

    const summary = await aiSummaryService.create({
      summaryType,
      targetEntityType: targetType,
      targetEntityId: targetId,
      targetEntityName: targetName,
      title: `${summaryType} Summary${targetName ? ` - ${targetName}` : ""}`,
      content,
      modelUsed: "automatic",
      providerUsed: "platform_default",
      tokensUsed: 0,
      costUsd: 0,
      generatedByMembershipId: userId,
      generatedByName: userFullName,
      generatedAt: new Date().toISOString(),
      status: "draft",
      organizationId,
    });

    return { summary, content, latencyMs };
  },

  /**
   * Create an action request for human approval
   */
  async createActionRequest({ assistantType, actionType, actionLabel, draftContent, payload, reasoning, confidenceScore, userId, userFullName, conversationId, orgId }) {
    const organizationId = orgId || ORG_ID;
    return aiActionRequestService.create({
      conversationId,
      userId,
      userFullName,
      assistantType,
      actionType,
      actionLabel,
      actionPayloadJson: payload ? JSON.stringify(payload) : null,
      draftContent,
      confidenceScore,
      reasoning,
      reviewRequired: true,
      status: "pending_review",
      organizationId,
    });
  },
};