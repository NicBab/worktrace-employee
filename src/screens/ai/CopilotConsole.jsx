import React, { useState } from "react";
import { MessageSquare, Sparkles, Send, Loader2, Plus, History, Trash2 } from "lucide-react";
import PageHeader from "@/components/shared/PageHeader";
import SectionCard from "@/components/shared/SectionCard";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { AILayout } from "@/components/ai/AIShared";
import { useAIConversations, useAIMessages, useCreateAIConversation, useSendAIMessage } from "@/lib/ai/useAI";
import { AI_ASSISTANT_TYPES } from "@/lib/ai/aiConfig";

export default function CopilotConsole() {
  const [activeConvId, setActiveConvId] = useState(null);
  const [input, setInput] = useState("");
  const [assistantType, setAssistantType] = useState("copilot");
  const convsQuery = useAIConversations();
  const messagesQuery = useAIMessages(activeConvId);
  const createConv = useCreateAIConversation();
  const sendMutation = useSendAIMessage();

  const conversations = convsQuery.data || [];
  const messages = messagesQuery.data || [];

  const handleNewChat = async () => {
    const conv = await createConv.mutateAsync({
      userId: "current-user",
      userFullName: "Current User",
      title: "New conversation",
      assistantType,
      contextLabel: "No context",
    });
    setActiveConvId(conv.id);
  };

  const handleSend = async () => {
    if (!input.trim() || sendMutation.isPending) return;
    let convId = activeConvId;
    if (!convId) {
      const conv = await createConv.mutateAsync({
        userId: "current-user",
        userFullName: "Current User",
        title: input.slice(0, 60),
        assistantType,
      });
      convId = conv.id;
      setActiveConvId(convId);
    }
    const msg = input;
    setInput("");
    sendMutation.mutate({
      conversationId: convId,
      message: msg,
      userId: "current-user",
      userFullName: "Current User",
      assistantType,
      context: "",
      model: "automatic",
    });
  };

  return (
    <AILayout>
      <PageHeader
        icon={MessageSquare}
        title="Copilot Console"
        description="Full-screen AI chat with conversation history and assistant switching"
      />

      <div className="flex gap-4 mt-6 h-[calc(100vh-220px)]">
        {/* Conversation List */}
        <div className="w-64 shrink-0 flex flex-col">
          <Button size="sm" className="mb-2" onClick={handleNewChat}>
            <Plus className="w-3.5 h-3.5 mr-1" />New Conversation
          </Button>
          <div className="flex-1 overflow-y-auto space-y-1">
            {conversations.map((c) => (
              <button
                key={c.id}
                onClick={() => setActiveConvId(c.id)}
                className={cn(
                  "w-full text-left px-3 py-2 rounded-lg text-xs transition-colors",
                  activeConvId === c.id ? "bg-violet-500/10 text-violet-400 border border-violet-500/20" : "hover:bg-accent text-muted-foreground"
                )}
              >
                <div className="font-medium truncate">{c.title}</div>
                <div className="text-[10px] text-muted-foreground mt-0.5 capitalize">{c.assistantType}</div>
              </button>
            ))}
            {conversations.length === 0 && (
              <div className="text-center py-8 text-xs text-muted-foreground">
                <History className="w-6 h-6 mx-auto mb-2 opacity-50" />
                No conversations yet
              </div>
            )}
          </div>
        </div>

        {/* Chat Area */}
        <div className="flex-1 flex flex-col wt-surface">
          {/* Assistant Picker */}
          <div className="px-4 py-2.5 border-b border-border flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-violet-400" />
            <select
              value={assistantType}
              onChange={(e) => setAssistantType(e.target.value)}
              className="text-xs bg-transparent text-foreground border-0 focus:ring-0 cursor-pointer"
            >
              {AI_ASSISTANT_TYPES.map((a) => (
                <option key={a.value} value={a.value}>{a.label}</option>
              ))}
            </select>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto px-4 py-3 space-y-3">
            {messages.length === 0 && (
              <div className="flex flex-col items-center justify-center h-full text-center gap-3">
                <div className="grid place-items-center h-14 w-14 rounded-2xl bg-violet-500/10 text-violet-400 ring-1 ring-violet-500/20">
                  <Sparkles className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-sm font-medium text-foreground">Start a conversation</p>
                  <p className="text-xs text-muted-foreground mt-1">Ask questions, search, summarize, or draft content</p>
                </div>
              </div>
            )}
            {messages.map((m) => (
              <div key={m.id} className={cn("flex gap-2.5", m.role === "user" ? "flex-row-reverse" : "")}>
                <div className={cn(
                  "grid place-items-center h-7 w-7 rounded-lg shrink-0 text-xs font-medium",
                  m.role === "user" ? "bg-primary/15 text-primary" : "bg-violet-500/15 text-violet-400"
                )}>
                  {m.role === "user" ? "You" : <Sparkles className="w-3.5 h-3.5" />}
                </div>
                <div className={cn("flex-1 max-w-[80%]")}>
                  <div className={cn(
                    "rounded-lg px-3 py-2 text-sm",
                    m.role === "user" ? "bg-primary text-primary-foreground" : "bg-muted/60 border border-border text-foreground"
                  )}>
                    {m.content}
                  </div>
                </div>
              </div>
            ))}
            {sendMutation.isPending && (
              <div className="flex gap-2.5">
                <div className="grid place-items-center h-7 w-7 rounded-lg bg-violet-500/15 text-violet-400 shrink-0">
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                </div>
                <div className="rounded-lg px-3 py-2 bg-muted/60 border border-border">
                  <div className="flex gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-muted-foreground/50 animate-bounce" style={{ animationDelay: "0ms" }} />
                    <span className="w-1.5 h-1.5 rounded-full bg-muted-foreground/50 animate-bounce" style={{ animationDelay: "150ms" }} />
                    <span className="w-1.5 h-1.5 rounded-full bg-muted-foreground/50 animate-bounce" style={{ animationDelay: "300ms" }} />
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Input */}
          <div className="border-t border-border p-3">
            <div className="relative">
              <textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    handleSend();
                  }
                }}
                placeholder="Ask AI Copilot..."
                rows={1}
                className="w-full resize-none rounded-lg border border-border bg-muted/30 px-3 py-2 pr-10 text-sm focus:outline-none focus:ring-1 focus:ring-violet-500/30 min-h-[40px] max-h-32"
                disabled={sendMutation.isPending}
              />
              <button
                onClick={handleSend}
                disabled={!input.trim() || sendMutation.isPending}
                className="absolute right-2 bottom-2 p-1.5 rounded bg-violet-500 text-white hover:bg-violet-600 disabled:opacity-40"
              >
                <Send className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </AILayout>
  );
}