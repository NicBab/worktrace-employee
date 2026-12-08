import React, { useEffect, useState } from "react";
import { PenLine, Type, ShieldCheck, AlertTriangle, Lock, CheckCircle2 } from "lucide-react";
import SectionCard from "@/components/shared/SectionCard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import SignoffBadge from "@/components/portal/SignoffBadge";
import SignatureCapture from "@/components/portal/SignatureCapture";
import { useCustomerSignoff } from "@/lib/hooks/usePortal";
import { signoffStatusOf } from "@/lib/portal/reportSignoff";
import { SIGNATURE_STATEMENTS } from "@/lib/ops/fieldConfig";
import { formatDate, formatTime } from "@/lib/format";
import { toast } from "@/components/ui/use-toast";
import { cn } from "@/lib/utils";

// Customer sign-off surface: typed or handwritten signature, comments, and
// approve / request-corrections actions. Read-only once a decision is recorded.
export default function SignoffPanel({ type, record, signer, canSign }) {
  const status = signoffStatusOf(record);
  const statement = type === "jsa" ? SIGNATURE_STATEMENTS.customer_jsa : SIGNATURE_STATEMENTS.customer_dlr;
  const mutation = useCustomerSignoff();

  const [method, setMethod] = useState("typed");
  const [typedName, setTypedName] = useState(signer?.name || "");
  const [typedTitle, setTypedTitle] = useState(signer?.title || "");
  const [drawn, setDrawn] = useState(null);
  const [comments, setComments] = useState("");
  const [agreed, setAgreed] = useState(false);

  useEffect(() => {
    setTypedName(signer?.name || "");
    setTypedTitle(signer?.title || "");
  }, [signer?.name, signer?.title]);

  useEffect(() => {
    setMethod("typed");
    setDrawn(null);
    setComments("");
    setAgreed(false);
  }, [record?.id, status]);

  const submit = (decision) => {
    if (!signer) return;
    if (decision === "signed") {
      if (!agreed) {
        toast({ title: "Please confirm the statement", variant: "destructive" });
        return;
      }
      if (method === "typed" && !typedName.trim()) {
        toast({ title: "Type your full name to sign", variant: "destructive" });
        return;
      }
      if (method === "drawn" && !drawn) {
        toast({ title: "Please draw your signature", variant: "destructive" });
        return;
      }
    }
    if (decision === "rejected" && !comments.trim()) {
      toast({ title: "Add a comment describing the correction needed", variant: "destructive" });
      return;
    }
    mutation.mutate(
      {
        type,
        record,
        decision,
        signer: {
          ...signer,
          name: method === "typed" ? typedName.trim() : signer.name,
          title: typedTitle.trim() || signer.title,
        },
        signatureDataUrl: method === "drawn" ? drawn : null,
        captureMethod: method === "drawn" && drawn ? "drawn" : "typed",
        comments: comments.trim(),
      },
      {
        onSuccess: () => {
          toast({
            title: decision === "signed" ? "Report signed" : "Corrections requested",
            description:
              decision === "signed"
                ? "The signed document is now locked and the office has been notified."
                : "The crew and office have been notified of your comments.",
          });
        },
        onError: (e) =>
          toast({ title: "Could not save your decision", description: e.message, variant: "destructive" }),
      }
    );
  };

  if (status !== "pending_signature") {
    const rejected = status === "rejected";
    return (
      <SectionCard
        title="Customer Sign-Off"
        actions={<SignoffBadge status={status} />}
        className={cn(rejected ? "border-rose-500/30" : "border-emerald-500/30")}
      >
        <div className="space-y-3">
          <div className="flex items-start gap-2.5">
            {rejected ? (
              <AlertTriangle className="w-4 h-4 text-rose-400 mt-0.5 shrink-0" />
            ) : (
              <CheckCircle2 className="w-4 h-4 text-emerald-400 mt-0.5 shrink-0" />
            )}
            <div className="min-w-0">
              <p className="text-sm font-medium">
                {rejected ? "Returned for corrections" : "Signed electronically"}
              </p>
              <p className="text-xs text-muted-foreground mt-0.5">
                {record.customerSignerName || "Customer representative"}
                {record.customerSignerTitle ? ` · ${record.customerSignerTitle}` : ""}
                {record.customerSignedAt
                  ? ` · ${formatDate(record.customerSignedAt)} at ${formatTime(record.customerSignedAt)}`
                  : ""}
              </p>
            </div>
          </div>
          {record.customerComments && (
            <div className="rounded-lg border border-border bg-muted/30 p-3">
              <p className="text-xs text-muted-foreground">Customer comments</p>
              <p className="text-sm mt-1 whitespace-pre-wrap">{record.customerComments}</p>
            </div>
          )}
          {!rejected && (
            <p className="text-[11px] text-muted-foreground flex items-center gap-1.5">
              <Lock className="w-3 h-3" /> This document is locked against modification.
            </p>
          )}
        </div>
      </SectionCard>
    );
  }

  if (!canSign) {
    return (
      <SectionCard title="Customer Sign-Off" actions={<SignoffBadge status={status} />}>
        <div className="flex items-start gap-2.5">
          <ShieldCheck className="w-4 h-4 text-muted-foreground mt-0.5 shrink-0" />
          <div>
            <p className="text-sm font-medium">Signature pending</p>
            <p className="text-xs text-muted-foreground mt-1">
              Your portal account is not authorized to sign reports for this organization. Contact your
              account administrator to have an authorized field manager complete the sign-off.
            </p>
          </div>
        </div>
      </SectionCard>
    );
  }

  return (
    <SectionCard
      title="Customer Sign-Off"
      description="Review the report, then sign or request corrections."
      actions={<SignoffBadge status={status} />}
    >
      <div className="space-y-4">
        <div className="rounded-lg border border-border bg-muted/30 p-3">
          <p className="text-xs text-muted-foreground leading-relaxed italic">{statement.text}</p>
        </div>

        <div className="flex gap-2">
          {[
            { key: "typed", label: "Type signature", icon: Type },
            { key: "drawn", label: "Draw signature", icon: PenLine },
          ].map(({ key, label, icon: Icon }) => (
            <button
              key={key}
              type="button"
              onClick={() => setMethod(key)}
              className={cn(
                "inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border text-sm transition-colors",
                method === key
                  ? "border-primary/40 bg-primary/10 text-primary font-medium"
                  : "border-border text-muted-foreground hover:bg-accent/50"
              )}
            >
              <Icon className="w-4 h-4" /> {label}
            </button>
          ))}
        </div>

        {method === "typed" ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="signer-name">Full name</Label>
              <Input
                id="signer-name"
                value={typedName}
                onChange={(e) => setTypedName(e.target.value)}
                placeholder="Type your full legal name"
                autoComplete="name"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="signer-title">Title</Label>
              <Input
                id="signer-title"
                value={typedTitle}
                onChange={(e) => setTypedTitle(e.target.value)}
                placeholder="e.g. Facilities Director"
              />
            </div>
            <div className="sm:col-span-2 rounded-lg border border-border bg-background px-4 py-5 min-h-[76px] flex items-center">
              <span className="wt-signature-script text-2xl text-foreground truncate">
                {typedName || "Your signature"}
              </span>
            </div>
          </div>
        ) : (
          <SignatureCapture onChange={setDrawn} disabled={mutation.isPending} />
        )}

        <div className="space-y-1.5">
          <Label htmlFor="signoff-comments">Comments or corrections</Label>
          <Textarea
            id="signoff-comments"
            value={comments}
            onChange={(e) => setComments(e.target.value)}
            placeholder="Add notes for the crew or office (required when requesting corrections)"
            rows={3}
          />
        </div>

        <label className="flex items-start gap-2.5 cursor-pointer">
          <Checkbox checked={agreed} onCheckedChange={(v) => setAgreed(!!v)} className="mt-0.5" />
          <span className="text-xs text-muted-foreground leading-relaxed">
            I am an authorized representative of {record.customerName || "this customer"} and agree to the
            statement above. I understand my electronic signature is legally binding.
          </span>
        </label>

        <div className="flex flex-col sm:flex-row gap-2 sm:justify-end wt-no-print">
          <Button
            variant="outline"
            onClick={() => submit("rejected")}
            disabled={mutation.isPending}
            className="border-rose-500/30 text-rose-300 hover:bg-rose-500/10 hover:text-rose-200"
          >
            <AlertTriangle className="w-4 h-4" /> Request corrections
          </Button>
          <Button onClick={() => submit("signed")} disabled={mutation.isPending}>
            <CheckCircle2 className="w-4 h-4" />
            {mutation.isPending ? "Saving…" : "Sign & approve"}
          </Button>
        </div>
      </div>
    </SectionCard>
  );
}