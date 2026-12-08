import React, { useState } from "react";
import { Plus, Trash2, Zap, Play, Pause, CheckSquare, Clock, ArrowRight } from "lucide-react";
import PageHeader from "@/components/shared/PageHeader";
import SectionCard from "@/components/shared/SectionCard";
import EnterpriseNav from "@/components/enterprise/EnterpriseNav";
import { EnterpriseIcon } from "@/components/enterprise/EnterpriseIcons";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/shared/States";
import EmptyState from "@/components/shared/EmptyState";
import { AUTOMATION_TRIGGERS, AUTOMATION_ACTIONS, AUTOMATION_TEMPLATES } from "@/lib/enterprise/enterpriseConfig";
import { useAutomationWorkflows, useSaveAutomationWorkflow, useAutomationExecutions } from "@/lib/hooks/useEnterprise";
import { useOrg } from "@/lib/org/OrgContext";
import { toast } from "@/components/ui/use-toast";
import { cn } from "@/lib/utils";

export default function AutomationBuilder() {
  const { activeMembership } = useOrg();
  const orgId = activeMembership?.organizationId || "org-1";
  const { data: workflows, isLoading } = useAutomationWorkflows();
  const { data: executions } = useAutomationExecutions();
  const saveMutation = useSaveAutomationWorkflow();
  const [showTemplates, setShowTemplates] = useState(false);
  const [selectedWorkflow, setSelectedWorkflow] = useState(null);

  const handleCreateFromTemplate = async (template) => {
    await saveMutation.mutateAsync({
      data: {
        organizationId: orgId,
        name: template.name,
        description: template.description,
        triggerType: template.trigger.includes("schedule") ? "schedule" : "event",
        triggerEvent: template.trigger,
        conditionsJson: JSON.stringify(template.conditions || []),
        actionsJson: JSON.stringify(template.actions),
        variablesJson: "{}",
        retryPolicy: "retry_3",
        maxRetries: 3,
        errorHandlingMode: "notify_admin",
        approvalRequired: false,
        timeoutMinutes: 60,
        status: "draft",
        version: 1,
        totalExecutions: 0,
        successfulExecutions: 0,
        failedExecutions: 0,
      },
    });
    setShowTemplates(false);
    toast({ title: "Automation created", description: template.name });
  };

  const handleToggleStatus = async (wf) => {
    const newStatus = wf.status === "active" ? "paused" : "active";
    await saveMutation.mutateAsync({ id: wf.id, data: { status: newStatus } });
    toast({ title: `Automation ${newStatus === "active" ? "activated" : "paused"}` });
  };

  return (
    <div className="flex h-full">
      <EnterpriseNav />
      <div className="flex-1 overflow-y-auto p-6 space-y-6">
        <PageHeader
          icon={Zap}
          title="Automation Builder"
          description="No-code workflow automation with triggers, conditions, and actions"
          actions={
            <Button size="sm" onClick={() => setShowTemplates(!showTemplates)}>
              <Plus className="w-3.5 h-3.5" /> New Automation
            </Button>
          }
        />

        {showTemplates && (
          <SectionCard title="Automation Templates" description="Start from a pre-built automation pattern">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
              {AUTOMATION_TEMPLATES.map((t) => (
                <div key={t.key} className="p-3 rounded-lg border border-border hover:border-primary/30 transition-colors">
                  <div className="flex items-start gap-2 mb-2">
                    <div className="grid place-items-center h-8 w-8 rounded-lg bg-primary/10 text-primary shrink-0">
                      <Zap className="w-3.5 h-3.5" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-medium text-foreground">{t.name}</p>
                      <p className="text-[10px] text-muted-foreground mt-0.5">{t.description}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1 flex-wrap mb-2">
                    <Badge variant="outline" className="text-[9px]">
                      <ArrowRight className="w-2.5 h-2.5 mr-1" />
                      {AUTOMATION_TRIGGERS.find((tr) => tr.key === t.trigger)?.name || t.trigger}
                    </Badge>
                    {t.actions.map((a) => {
                      const action = AUTOMATION_ACTIONS.find((ac) => ac.key === a);
                      return (
                        <Badge key={a} variant="secondary" className="text-[9px]">
                          {action?.name || a}
                        </Badge>
                      );
                    })}
                  </div>
                  <Button size="sm" variant="outline" className="w-full" onClick={() => handleCreateFromTemplate(t)}>
                    Use Template
                  </Button>
                </div>
              ))}
            </div>
          </SectionCard>
        )}

        <SectionCard title="Automations" description="Active and draft workflow automations">
          {isLoading ? (
            <div className="space-y-2">{[1, 2, 3].map((i) => <Skeleton key={i} className="h-20" />)}</div>
          ) : !workflows?.length ? (
            <EmptyState icon={Zap} title="No automations yet" description="Create an automation to streamline repetitive tasks" action={
              <Button size="sm" onClick={() => setShowTemplates(true)}><Plus className="w-3.5 h-3.5" /> Browse Templates</Button>
            } />
          ) : (
            <div className="space-y-2">
              {workflows.map((wf) => (
                <div key={wf.id} className="p-3 rounded-lg border border-border">
                  <div className="flex items-center gap-3">
                    <div className="grid place-items-center h-9 w-9 rounded-lg bg-primary/10 text-primary shrink-0">
                      <Zap className="w-4 h-4" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{wf.name}</p>
                      <p className="text-[10px] text-muted-foreground truncate">{wf.description}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      {wf.approvalRequired && (
                        <Badge variant="outline" className="text-[9px]">
                          <CheckSquare className="w-2.5 h-2.5 mr-1" /> Approval
                        </Badge>
                      )}
                      <Badge className={cn(
                        "text-[9px]",
                        wf.status === "active" ? "bg-success/15 text-success" : "",
                        wf.status === "paused" ? "bg-warning/15 text-warning" : "",
                        wf.status === "error" ? "bg-destructive/15 text-destructive" : ""
                      )}>
                        {wf.status}
                      </Badge>
                      <Button size="sm" variant="ghost" onClick={() => handleToggleStatus(wf)}>
                        {wf.status === "active" ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
                      </Button>
                      <Button size="sm" variant="ghost" onClick={() => setSelectedWorkflow(selectedWorkflow === wf.id ? null : wf.id)}>
                        <ArrowRight className={cn("w-3 h-3 transition-transform", selectedWorkflow === wf.id && "rotate-90")} />
                      </Button>
                    </div>
                  </div>
                  <div className="flex items-center gap-4 mt-2 text-[10px] text-muted-foreground">
                    <span>Trigger: <span className="text-foreground">{AUTOMATION_TRIGGERS.find((t) => t.key === wf.triggerEvent)?.name || wf.triggerEvent}</span></span>
                    <span>{wf.totalExecutions || 0} runs</span>
                    <span className="text-success">{wf.successfulExecutions || 0} success</span>
                    {wf.failedExecutions > 0 && <span className="text-destructive">{wf.failedExecutions} failed</span>}
                  </div>
                </div>
              ))}
            </div>
          )}
        </SectionCard>

        {executions?.length > 0 && (
          <SectionCard title="Recent Executions" description="Latest automation workflow runs">
            <div className="space-y-2">
              {executions.slice(0, 10).map((ex) => (
                <div key={ex.id} className="flex items-center gap-3 p-2 rounded-lg border border-border">
                  <div className={cn(
                    "grid place-items-center h-6 w-6 rounded shrink-0",
                    ex.status === "completed" ? "bg-success/10 text-success" : "",
                    ex.status === "failed" ? "bg-destructive/10 text-destructive" : "",
                    ex.status === "running" ? "bg-primary/10 text-primary" : "",
                    ex.status === "awaiting_approval" ? "bg-warning/10 text-warning" : ""
                  )}>
                    {ex.status === "completed" ? <CheckSquare className="w-3 h-3" /> : <Clock className="w-3 h-3" />}
                  </div>
                  <p className="text-xs font-medium flex-1 truncate">{ex.workflowName}</p>
                  <Badge variant="outline" className="text-[9px]">{ex.status}</Badge>
                  {ex.durationMs && <span className="text-[10px] text-muted-foreground">{(ex.durationMs / 1000).toFixed(1)}s</span>}
                </div>
              ))}
            </div>
          </SectionCard>
        )}

        {/* Trigger & Action Reference */}
        <SectionCard title="Available Triggers & Actions" description="Building blocks for custom automations">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div>
              <p className="text-xs font-medium text-foreground mb-2">Triggers</p>
              <div className="space-y-1">
                {AUTOMATION_TRIGGERS.map((t) => (
                  <div key={t.key} className="flex items-center gap-2 p-2 rounded-lg border border-border">
                    <EnterpriseIcon name={t.icon} className="w-3.5 h-3.5 text-primary shrink-0" />
                    <div className="flex-1 min-w-0">
                      <p className="text-[11px] font-medium">{t.name}</p>
                      <p className="text-[9px] text-muted-foreground truncate">{t.description}</p>
                    </div>
                    <Badge variant="outline" className="text-[9px]">{t.category}</Badge>
                  </div>
                ))}
              </div>
            </div>
            <div>
              <p className="text-xs font-medium text-foreground mb-2">Actions</p>
              <div className="space-y-1">
                {AUTOMATION_ACTIONS.map((a) => (
                  <div key={a.key} className="flex items-center gap-2 p-2 rounded-lg border border-border">
                    <EnterpriseIcon name={a.icon} className="w-3.5 h-3.5 text-primary shrink-0" />
                    <div className="flex-1 min-w-0">
                      <p className="text-[11px] font-medium">{a.name}</p>
                      <p className="text-[9px] text-muted-foreground truncate">{a.description}</p>
                    </div>
                    <Badge variant="outline" className="text-[9px]">{a.category}</Badge>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </SectionCard>
      </div>
    </div>
  );
}