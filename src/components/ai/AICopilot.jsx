import React, { useState, useRef, useEffect } from "react";
import { Sparkles, X, Send, Loader2, Mic, ChevronDown, ThumbsUp, ThumbsDown, Quote, Brain, Shield } from "lucide-react";
import { cn } from "@/lib/utils";
import { useAICopilot } from "./AICopilotProvider";
import { useSendAIMessage, useAIMessages, useAIConversations, useCreateAIConversation, useMessageFeedback } from "@/lib/ai/useAI";
import { AI_ASSISTANT_TYPES } from "@/lib/ai/aiConfig";

const ORG_ID = "org-1";

function ChatMessage({ message, conversationId, orgId }) {
  const isUser = message.role === "user";
  const feedbackMutation = useMessageFeedback(orgId);
  const [showFeedback, setShowFeedback] = useState(false);

  const giveFeedback = (rating) => {
    feedbackMutation.mutate({
      messageId: message.id,
      conversationId,
      rating,
      comment: "",
    });
    setShowFeedback(false);
  };

  return (
    <div className={cn("flex gap-2.5", isUser ? "flex-row-reverse" : "flex-row")}>
      <div className={cn(
        "grid place-items-center h-7 w-7 rounded-lg shrink-0 text-xs font-medium",
        isUser ? "bg-primary/15 text-primary" : "bg-violet-500/15 text-violet-400"
      )}>
        {isUser ? "You" : <Sparkles className="w-3.5 h-3.5" />}
      </div>
      <div className={cn("flex-1 min-w-0 max-w-[85%]", isUser && "flex justify-end")}>
        <div className={cn(
          "rounded-lg px-3 py-2 text-sm leading-relaxed",
          isUser
            ? "bg-primary text-primary-foreground"
            : "bg-muted/60 text-foreground border border-border"
        )}>
          {message.content}
        </div>
        {!isUser && message.id && (
          <div className="flex items-center gap-1 mt-1 ml-1">
            {message.latencyMs > 0 && (
              <span className="text-[10px] text-muted-foreground">{(message.latencyMs / 1000).toFixed(1)}s</span>
            )}
            {message.modelUsed && message.modelUsed !== "automatic" && (
              <span className="text-[10px] text-muted-foreground">· {message.modelUsed}</span>
            )}
            <button
              onClick={() => setShowFeedback(!showFeedback)}
              className="text-[10px] text-muted-foreground hover:text-foreground ml-1"
            >
              Feedback
            </button>
            {showFeedback && (
              <div className="flex items-center gap-1">
                <button onClick={() => giveFeedback("helpful")} className="p-0.5 hover:bg-accent rounded">
                  <ThumbsUp className="w-3 h-3 text-green-500" />
                </button>
                <button onClick={() => giveFeedback("incorrect")} className="p-0.5 hover:bg-accent rounded">
                  <ThumbsDown className="w-3 h-3 text-red-500" />
                </button>
              </div>
            )}
            {message.feedbackRating && (
              <span className="text-[10px] text-muted-foreground">
                · {message.feedbackRating === "helpful" ? "👍" : "👎"}
              </span>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

function AssistantPicker({ value, onChange }) {
  const [open, setOpen] = useState(false);
  const current = AI_ASSISTANT_TYPES.find((a) => a.value === value) || AI_ASSISTANT_TYPES[0];

  return (
    <div className="relative">
      <button
        onClick={() => setOpen(!open)}
        className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground hover:text-foreground transition-colors"
      >
        <Sparkles className="w-3 h-3" />
        {current.label}
        <ChevronDown className="w-3 h-3" />
      </button>
      {open && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
          <div className="absolute top-full left-0 mt-1 z-50 w-56 max-h-64 overflow-y-auto rounded-lg border border-border bg-popover shadow-lg">
            {AI_ASSISTANT_TYPES.map((a) => (
              <button
                key={a.value}
                onClick={() => { onChange(a.value); setOpen(false); }}
                className={cn(
                  "w-full text-left px-3 py-2 text-xs hover:bg-accent transition-colors flex items-start gap-2",
                  a.value === value && "bg-accent"
                )}
              >
                <div className="min-w-0">
                  <div className="font-medium text-foreground">{a.label}</div>
                  <div className="text-[10px] text-muted-foreground truncate">{a.description}</div>
                </div>
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

function ContextBanner({ context }) {
  if (!context) return null;
  return (
    <div className="px-3 py-1.5 bg-violet-500/5 border-b border-violet-500/10 flex items-center gap-1.5 text-[10px] text-violet-400">
      <Brain className="w-3 h-3 shrink-0" />
      <span className="truncate">Context: {context}</span>
    </div>
  );
}

function SafetyBadge({ assistantType }) {
  if (!["safety", "estimating", "financial"].includes(assistantType)) return null;
  return (
    <div className="flex items-center gap-1 px-2 py-1 bg-amber-500/10 text-amber-500 text-[10px] rounded">
      <Shield className="w-2.5 h-2.5" />
      Human review required
    </div>
  );
}

export default function AICopilot() {
  const { isOpen, close, assistantType, setAssistantType, contextData } = useAICopilot();
  const [input, setInput] = useState("");
  const [conversationId, setConversationId] = useState(null);
  const messagesEndRef = useRef(null);

  const messagesQuery = useAIMessages(conversationId);
  const sendMutation = useSendAIMessage(ORG_ID);
  const createConversation = useCreateAIConversation(ORG_ID);

  const messages = messagesQuery.data || [];
  const isSending = sendMutation.isPending;

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length, isSending]);

  const handleSend = async () => {
    if (!input.trim() || isSending) return;
    const msg = input.trim();
    setInput("");

    let convId = conversationId;
    if (!convId) {
      const conv = await createConversation.mutateAsync({
        userId: "current-user",
        userFullName: "Current User",
        title: msg.slice(0, 60),
        assistantType,
        contextLabel: contextData || "No context",
      });
      convId = conv.id;
      setConversationId(convId);
    }

    sendMutation.mutate({
      conversationId: convId,
      message: msg,
      userId: "current-user",
      userFullName: "Current User",
      assistantType,
      context: contextData || "",
      model: "automatic",
    });
  };

  if (!isOpen) return null;

  return (
    <>
      <div className="fixed inset-0 z-40 lg:z-30 lg:relative lg:inset-auto" onClick={close} />
      <aside className="fixed right-0 top-0 bottom-0 z-50 w-full sm:w-96 flex flex-col bg-background border-l border-border shadow-2xl">
        {/* Header */}
        <header className="flex items-center justify-between px-3 py-2.5 border-b border-border bg-gradient-to-r from-violet-500/5 to-transparent">
          <div className="flex items-center gap-2 min-w-0">
            <div className="grid place-items-center h-8 w-8 rounded-lg bg-violet-500/15 text-violet-400">
              <Sparkles className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <div className="text-sm font-semibold text-foreground flex items-center gap-1.5">
                AI Copilot
                <SafetyBadge assistantType={assistantType} />
              </div>
              <AssistantPicker value={assistantType} onChange={setAssistantType} />
            </div>
          </div>
          <button onClick={close} className="p-1.5 hover:bg-accent rounded-lg text-muted-foreground">
            <X className="w-4 h-4" />
          </button>
        </header>

        <ContextBanner context={contextData} />

        {/* Messages */}
        <div className="flex-1 overflow-y-auto px-3 py-3 space-y-3">
          {messages.length === 0 && !isSending && (
            <div className="flex flex-col items-center justify-center h-full text-center gap-3 py-8">
              <div className="grid place-items-center h-14 w-14 rounded-2xl bg-violet-500/10 text-violet-400 ring-1 ring-violet-500/20">
                <Sparkles className="w-6 h-6" />
              </div>
              <div>
                <p className="text-sm font-medium text-foreground">Ask me anything</p>
                <p className="text-xs text-muted-foreground mt-1 max-w-[240px]">
                  I can search, summarize, analyze, draft documents, and provide recommendations across your operations.
                </p>
              </div>
              <div className="grid gap-1.5 w-full max-w-[260px] mt-2">
                {[
                  "Summarize my active work orders",
                  "What inventory is running low?",
                  "Find all JSAs for pump station work",
                  "Draft a customer update for project delays",
                ].map((s) => (
                  <button
                    key={s}
                    onClick={() => setInput(s)}
                    className="text-left text-xs px-2.5 py-1.5 rounded-lg border border-border bg-muted/30 hover:bg-accent hover:border-violet-500/20 transition-colors text-muted-foreground hover:text-foreground"
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          )}

          {messages.map((msg) => (
            <ChatMessage key={msg.id} message={msg} conversationId={conversationId} orgId={ORG_ID} />
          ))}

          {isSending && (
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

          <div ref={messagesEndRef} />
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
              placeholder={`Ask AI Copilot...`}
              rows={1}
              className="w-full resize-none rounded-lg border border-border bg-muted/30 px-3 py-2 pr-20 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-violet-500/30 focus:border-violet-500/30 min-h-[40px] max-h-32"
              disabled={isSending}
            />
            <div className="absolute right-2 bottom-2 flex items-center gap-1">
              <button className="p-1.5 hover:bg-accent rounded text-muted-foreground" title="Voice input">
                <Mic className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={handleSend}
                disabled={!input.trim() || isSending}
                className="p-1.5 rounded bg-violet-500 text-white hover:bg-violet-600 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
              >
                <Send className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
          <p className="text-[10px] text-muted-foreground mt-1.5 text-center">
            AI advises and drafts — all actions require human approval
          </p>
        </div>
      </aside>
    </>
  );
}