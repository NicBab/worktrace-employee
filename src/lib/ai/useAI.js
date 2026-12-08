/**
 * AI Platform React Hooks
 * React Query-based hooks for all AI platform data access.
 */
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useCallback } from "react";
import {
  aiProviderService,
  aiModelService,
  aiConversationService,
  aiMessageService,
  aiPromptService,
  aiKnowledgeService,
  aiRecommendationService,
  aiPredictionService,
  aiGovernanceService,
  aiUsageService,
  aiBudgetService,
  aiObservabilityService,
  aiWorkflowService,
  aiActionRequestService,
  aiApprovalService,
  aiFeedbackService,
  aiEvaluationService,
  aiSummaryService,
  aiJobService,
  aiConfigService,
  aiPermissionService,
  aiUserPreferenceService,
  aiOrchestrator,
} from "./aiService";

const ORG_ID = "org-1";

// === Generic query key factory ===
const keys = {
  providers: (orgId) => ["ai", "providers", orgId],
  models: (orgId) => ["ai", "models", orgId],
  conversations: (orgId, userId) => ["ai", "conversations", orgId, userId],
  conversationMessages: (conversationId) => ["ai", "messages", conversationId],
  prompts: (orgId) => ["ai", "prompts", orgId],
  promptVersions: (promptId) => ["ai", "promptVersions", promptId],
  knowledgeChunks: (orgId) => ["ai", "knowledgeChunks", orgId],
  knowledgeArticles: (orgId) => ["ai", "knowledgeArticles", orgId],
  contextSources: (orgId) => ["ai", "contextSources", orgId],
  retrievals: (orgId) => ["ai", "retrievals", orgId],
  recommendations: (orgId, status) => ["ai", "recommendations", orgId, status],
  predictions: (orgId, type) => ["ai", "predictions", orgId, type],
  governance: (orgId, type) => ["ai", "governance", orgId, type],
  usage: (orgId) => ["ai", "usage", orgId],
  usageSummary: (orgId) => ["ai", "usageSummary", orgId],
  budgets: (orgId) => ["ai", "budgets", orgId],
  orgBudget: (orgId) => ["ai", "orgBudget", orgId],
  observability: (orgId, type) => ["ai", "observability", orgId, type],
  workflows: (orgId) => ["ai", "workflows", orgId],
  actionRequests: (orgId, status) => ["ai", "actionRequests", orgId, status],
  approvals: (orgId) => ["ai", "approvals", orgId],
  feedback: (orgId) => ["ai", "feedback", orgId],
  evaluations: (orgId) => ["ai", "evaluations", orgId],
  summaries: (orgId, type) => ["ai", "summaries", orgId, type],
  jobs: (orgId) => ["ai", "jobs", orgId],
  config: (orgId) => ["ai", "config", orgId],
  permissions: (orgId) => ["ai", "permissions", orgId],
  userPrefs: (orgId, userId) => ["ai", "userPrefs", orgId, userId],
};

// === Providers & Models ===
export function useAIProviders(orgId = ORG_ID) {
  return useQuery({
    queryKey: keys.providers(orgId),
    queryFn: () => aiProviderService.list(orgId),
  });
}

export function useAIModels(orgId = ORG_ID) {
  return useQuery({
    queryKey: keys.models(orgId),
    queryFn: () => aiModelService.list(orgId),
  });
}

export function useSeedAIModels(orgId = ORG_ID) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => aiModelService.seedFromCatalog(orgId),
    onSuccess: () => qc.invalidateQueries({ queryKey: keys.models(orgId) }),
  });
}

// === Conversations & Messages ===
export function useAIConversations(orgId = ORG_ID, userId) {
  return useQuery({
    queryKey: keys.conversations(orgId, userId),
    queryFn: () => aiConversationService.list(orgId, userId),
  });
}

export function useAIMessages(conversationId) {
  return useQuery({
    queryKey: keys.conversationMessages(conversationId),
    queryFn: () => conversationId ? aiMessageService.list(conversationId) : Promise.resolve([]),
    enabled: !!conversationId,
  });
}

export function useCreateAIConversation(orgId = ORG_ID) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data) => aiConversationService.create(data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["ai", "conversations"] }),
  });
}

export function useSendAIMessage(orgId = ORG_ID) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ conversationId, message, userId, userFullName, assistantType, context, model }) =>
      aiOrchestrator.execute({
        prompt: message,
        assistantType,
        context,
        model,
        conversationId,
        userId,
        userFullName,
        orgId,
      }),
    onSuccess: (_data, vars) => {
      qc.invalidateQueries({ queryKey: keys.conversationMessages(vars.conversationId) });
      qc.invalidateQueries({ queryKey: ["ai", "conversations"] });
      qc.invalidateQueries({ queryKey: keys.governance(orgId) });
      qc.invalidateQueries({ queryKey: keys.usageSummary(orgId) });
    },
  });
}

export function useMessageFeedback(orgId = ORG_ID) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ messageId, rating, comment }) => aiMessageService.giveFeedback(messageId, rating, comment),
    onSuccess: (_data, vars) => {
      qc.invalidateQueries({ queryKey: keys.conversationMessages(vars.conversationId) });
      qc.invalidateQueries({ queryKey: keys.feedback(orgId) });
    },
  });
}

// === Prompts ===
export function useAIPrompts(orgId = ORG_ID) {
  return useQuery({
    queryKey: keys.prompts(orgId),
    queryFn: () => aiPromptService.list(orgId),
  });
}

export function useAIPromptVersions(promptId) {
  return useQuery({
    queryKey: keys.promptVersions(promptId),
    queryFn: () => promptId ? aiPromptService.listVersions(promptId) : Promise.resolve([]),
    enabled: !!promptId,
  });
}

export function useSeedAIPrompts(orgId = ORG_ID) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => aiPromptService.seedFromCatalog(orgId),
    onSuccess: () => qc.invalidateQueries({ queryKey: keys.prompts(orgId) }),
  });
}

// === Knowledge Base ===
export function useKnowledgeChunks(orgId = ORG_ID) {
  return useQuery({
    queryKey: keys.knowledgeChunks(orgId),
    queryFn: () => aiKnowledgeService.listChunks(orgId),
  });
}

export function useKnowledgeArticles(orgId = ORG_ID) {
  return useQuery({
    queryKey: keys.knowledgeArticles(orgId),
    queryFn: () => aiKnowledgeService.listArticles(orgId),
  });
}

export function useContextSources(orgId = ORG_ID) {
  return useQuery({
    queryKey: keys.contextSources(orgId),
    queryFn: () => aiKnowledgeService.listContextSources(orgId),
  });
}

// === Recommendations ===
export function useRecommendations(orgId = ORG_ID, status) {
  return useQuery({
    queryKey: keys.recommendations(orgId, status),
    queryFn: () => aiRecommendationService.list(orgId, status),
  });
}

export function useUpdateRecommendation(orgId = ORG_ID) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, action, reason }) => {
      if (action === "accept") return aiRecommendationService.accept(id);
      if (action === "dismiss") return aiRecommendationService.dismiss(id, reason);
      if (action === "apply") return aiRecommendationService.apply(id);
      return aiRecommendationService.update(id, { status: action });
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["ai", "recommendations"] }),
  });
}

// === Predictions ===
export function usePredictions(orgId = ORG_ID, predictionType) {
  return useQuery({
    queryKey: keys.predictions(orgId, predictionType),
    queryFn: () => aiPredictionService.list(orgId, predictionType),
  });
}

// === Governance ===
export function useGovernanceRecords(orgId = ORG_ID, assistantType) {
  return useQuery({
    queryKey: keys.governance(orgId, assistantType),
    queryFn: () => aiGovernanceService.list(orgId, assistantType),
  });
}

// === Usage & Budgets ===
export function useAIUsage(orgId = ORG_ID) {
  return useQuery({
    queryKey: keys.usage(orgId),
    queryFn: () => aiUsageService.list(orgId),
  });
}

export function useAIUsageSummary(orgId = ORG_ID) {
  return useQuery({
    queryKey: keys.usageSummary(orgId),
    queryFn: () => aiUsageService.getMonthlySummary(orgId),
  });
}

export function useAIBudgets(orgId = ORG_ID) {
  return useQuery({
    queryKey: keys.budgets(orgId),
    queryFn: () => aiBudgetService.list(orgId),
  });
}

export function useOrgBudget(orgId = ORG_ID) {
  return useQuery({
    queryKey: keys.orgBudget(orgId),
    queryFn: () => aiBudgetService.getOrgBudget(orgId),
  });
}

// === Observability ===
export function useObservability(orgId = ORG_ID, metricType) {
  return useQuery({
    queryKey: keys.observability(orgId, metricType),
    queryFn: () => aiObservabilityService.list(orgId, metricType),
  });
}

// === Workflows ===
export function useAIWorkflows(orgId = ORG_ID) {
  return useQuery({
    queryKey: keys.workflows(orgId),
    queryFn: () => aiWorkflowService.list(orgId),
  });
}

// === Action Requests & Approvals ===
export function useActionRequests(orgId = ORG_ID, status) {
  return useQuery({
    queryKey: keys.actionRequests(orgId, status),
    queryFn: () => aiActionRequestService.list(orgId, status),
  });
}

export function useReviewActionRequest(orgId = ORG_ID) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, decision, reason, reviewer }) =>
      decision === "approved"
        ? aiActionRequestService.approve(id, reviewer)
        : aiActionRequestService.reject(id, reason, reviewer),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["ai", "actionRequests"] });
      qc.invalidateQueries({ queryKey: keys.approvals(orgId) });
    },
  });
}

// === Feedback ===
export function useFeedback(orgId = ORG_ID) {
  return useQuery({
    queryKey: keys.feedback(orgId),
    queryFn: () => aiFeedbackService.list(orgId),
  });
}

// === Evaluations ===
export function useEvaluations(orgId = ORG_ID) {
  return useQuery({
    queryKey: keys.evaluations(orgId),
    queryFn: () => aiEvaluationService.list(orgId),
  });
}

// === Summaries ===
export function useSummaries(orgId = ORG_ID, summaryType) {
  return useQuery({
    queryKey: keys.summaries(orgId, summaryType),
    queryFn: () => aiSummaryService.list(orgId, summaryType),
  });
}

export function useGenerateSummary(orgId = ORG_ID) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (params) => aiOrchestrator.generateSummary({ ...params, orgId }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["ai", "summaries"] }),
  });
}

// === Jobs ===
export function useAIJobs(orgId = ORG_ID) {
  return useQuery({
    queryKey: keys.jobs(orgId),
    queryFn: () => aiJobService.list(orgId),
  });
}

// === Configuration ===
export function useAIConfig(orgId = ORG_ID) {
  return useQuery({
    queryKey: keys.config(orgId),
    queryFn: () => aiConfigService.get(orgId),
  });
}

export function useUpdateAIConfig(orgId = ORG_ID) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data) => aiConfigService.upsert(orgId, data),
    onSuccess: () => qc.invalidateQueries({ queryKey: keys.config(orgId) }),
  });
}

// === Permissions ===
export function useAIPermissions(orgId = ORG_ID) {
  return useQuery({
    queryKey: keys.permissions(orgId),
    queryFn: () => aiPermissionService.list(orgId),
  });
}

export function useSeedAIPermissions(orgId = ORG_ID) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => aiPermissionService.seedDefaults(orgId),
    onSuccess: () => qc.invalidateQueries({ queryKey: keys.permissions(orgId) }),
  });
}

// === User Preferences ===
export function useAIUserPrefs(orgId = ORG_ID, userId) {
  return useQuery({
    queryKey: keys.userPrefs(orgId, userId),
    queryFn: () => userId ? aiUserPreferenceService.get(orgId, userId) : Promise.resolve(null),
    enabled: !!userId,
  });
}

export function useUpdateAIUserPrefs(orgId = ORG_ID, userId) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data) => aiUserPreferenceService.upsert(orgId, userId, data),
    onSuccess: () => qc.invalidateQueries({ queryKey: keys.userPrefs(orgId, userId) }),
  });
}

// === AI Orchestrator (direct calls) ===
export function useAISearch(orgId = ORG_ID) {
  return useMutation({
    mutationFn: ({ query, userId }) => aiOrchestrator.search({ query, userId, orgId }),
  });
}

export function useAIActionRequest(orgId = ORG_ID) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (params) => aiOrchestrator.createActionRequest({ ...params, orgId }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["ai", "actionRequests"] }),
  });
}