import React, { useState } from "react";
import { MessageSquare, Send } from "lucide-react";
import PageHeader from "@/components/shared/PageHeader";
import SectionCard from "@/components/shared/SectionCard";
import EmptyState from "@/components/shared/EmptyState";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { usePortalCustomer } from "@/lib/hooks/usePortal";
import { relativeTime } from "@/lib/format";

// Local message state — in production this would sync with a Messages entity.
export default function PortalMessages() {
  const customer = usePortalCustomer();
  const [messages, setMessages] = useState([
    { id: 1, from: "Support Team", body: "Welcome to your customer portal! Feel free to send us a message anytime.", created_date: new Date(Date.now() - 86400000).toISOString(), outgoing: false },
  ]);
  const [draft, setDraft] = useState("");

  const send = () => {
    if (!draft.trim()) return;
    setMessages(prev => [...prev, { id: Date.now(), from: "You", body: draft.trim(), created_date: new Date().toISOString(), outgoing: true }]);
    setDraft("");
  };

  return (
    <div className="space-y-4 max-w-3xl">
      <PageHeader title="Messages" description="Communicate with your service team" icon={MessageSquare} />

      <SectionCard title="Conversation" bodyClassName="space-y-3">
        {messages.length === 0 ? (
          <EmptyState icon={MessageSquare} title="No messages yet" description="Start a conversation with your service team." />
        ) : (
          messages.map(msg => (
            <div key={msg.id} className={`flex ${msg.outgoing ? "justify-end" : "justify-start"}`}>
              <div className={`max-w-[75%] rounded-lg px-3 py-2 text-sm ${msg.outgoing ? "bg-primary text-primary-foreground" : "bg-muted"}`}>
                <p className="text-xs font-medium mb-0.5 opacity-70">{msg.from}</p>
                <p>{msg.body}</p>
                <p className="text-[10px] opacity-50 mt-1">{relativeTime(msg.created_date)}</p>
              </div>
            </div>
          ))
        )}
      </SectionCard>

      <SectionCard title="Send a Message">
        <div className="flex gap-2">
          <Textarea value={draft} onChange={(e) => setDraft(e.target.value)} placeholder="Type your message..." rows={3} className="flex-1" />
          <Button onClick={send} disabled={!draft.trim()} className="self-end">
            <Send className="w-4 h-4" /> Send
          </Button>
        </div>
      </SectionCard>
    </div>
  );
}