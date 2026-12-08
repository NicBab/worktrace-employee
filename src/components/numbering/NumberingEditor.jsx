import React, { useEffect, useState } from "react";
import { Save, Loader2, Info } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { toast } from "@/components/ui/use-toast";
import { useSaveNumberingSetting } from "@/lib/hooks/useNumbering";
import {
  DOCUMENT_TYPES, NUMBER_TOKENS, configFromRecord, previewDocumentNumber,
} from "@/lib/numbering/numberingConfig";

function toForm(record, documentType, scope) {
  const config = configFromRecord(record, documentType);
  return {
    formatTemplate: config.formatTemplate,
    prefix: config.prefix,
    segment: config.segment,
    initials: config.initials,
    suffix: config.suffix,
    startingNumber: config.startingNumber,
    nextNumber: config.nextNumber,
    paddingLength: config.paddingLength,
    annualReset: config.annualReset,
    autoSequence: config.autoSequence,
    allowEmployeeOverride: scope === "organization" ? config.allowEmployeeOverride : true,
    isActive: record ? record.isActive !== false : true,
  };
}

export default function NumberingEditor({ documentType, scope, member, record, onSaved }) {
  const def = DOCUMENT_TYPES[documentType];
  const saveMut = useSaveNumberingSetting();
  const [form, setForm] = useState(() => toForm(record, documentType, scope));
  const [useCompanyDefault, setUseCompanyDefault] = useState(
    scope === "member" ? (record ? record.isActive === false : true) : false
  );

  useEffect(() => {
    setForm(toForm(record, documentType, scope));
    setUseCompanyDefault(scope === "member" ? (record ? record.isActive === false : true) : false);
  }, [record?.id, record?.updated_date, documentType, scope]);

  const set = (key, value) => setForm((f) => ({ ...f, [key]: value }));
  const preview = previewDocumentNumber(form, { member });
  const disabled = scope === "member" && useCompanyDefault;

  const handleSave = () => {
    const payload = {
      documentType,
      scope,
      ...form,
      isActive: scope === "member" ? !useCompanyDefault : true,
    };
    if (scope === "member") {
      payload.memberId = member?.id;
      payload.memberName = `${member?.firstName || ""} ${member?.lastName || ""}`.trim();
    }
    saveMut.mutate(payload, {
      onSuccess: () => {
        toast({
          title: `${def.label} numbering saved`,
          description: scope === "member" && useCompanyDefault ? "Using the company convention" : preview,
        });
        onSaved?.();
      },
      onError: (err) =>
        toast({ title: "Could not save numbering", description: err?.message, variant: "destructive" }),
    });
  };

  return (
    <div className="space-y-4">
      {scope === "member" && (
        <label className="flex items-center justify-between gap-3 rounded-lg border border-border bg-muted/20 px-3 py-2">
          <span className="text-xs text-muted-foreground">Use the company numbering convention</span>
          <Switch checked={useCompanyDefault} onCheckedChange={setUseCompanyDefault} />
        </label>
      )}

      {!disabled && (
        <>
          <div className="rounded-lg border border-primary/30 bg-primary/5 px-3 py-2">
            <p className="text-[11px] uppercase tracking-wide text-muted-foreground">Preview</p>
            <p className="font-mono text-lg text-primary truncate">{preview}</p>
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs">Format template</Label>
            <Input
              value={form.formatTemplate}
              onChange={(e) => set("formatTemplate", e.target.value)}
              className="h-9 font-mono text-xs"
              placeholder="{prefix}{yy}-{seq}"
            />
            <div className="flex flex-wrap gap-1 pt-1">
              {NUMBER_TOKENS.map(({ token, label }) => (
                <button
                  key={token}
                  type="button"
                  onClick={() => set("formatTemplate", `${form.formatTemplate}${token}`)}
                  className="rounded border border-border bg-muted/40 px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground hover:text-foreground hover:border-primary/40"
                  title={label}
                >
                  {token}
                </button>
              ))}
            </div>
            <p className="text-[11px] text-muted-foreground flex items-start gap-1 pt-1">
              <Info className="w-3 h-3 mt-0.5 shrink-0" />
              Dashes and literal text stay as typed. The sequence is appended automatically if
              <span className="font-mono mx-1">{"{seq}"}</span> is missing.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <Field label="Prefix" value={form.prefix} onChange={(v) => set("prefix", v.toUpperCase())} mono maxLength={8} />
            <Field label="Type code" value={form.segment} onChange={(v) => set("segment", v.toUpperCase())} mono maxLength={8} placeholder="JSA" />
            <Field label="Initials" value={form.initials} onChange={(v) => set("initials", v.toUpperCase())} mono maxLength={4} placeholder={member ? "from name" : "EM"} />
            <Field label="Suffix" value={form.suffix} onChange={(v) => set("suffix", v.toUpperCase())} mono maxLength={8} />
          </div>

          <div className="grid grid-cols-3 gap-2">
            <Field label="Start at" type="number" value={form.startingNumber} onChange={(v) => set("startingNumber", Number(v))} />
            <Field label="Next" type="number" value={form.nextNumber} onChange={(v) => set("nextNumber", Number(v))} />
            <Field label="Digits" type="number" value={form.paddingLength} onChange={(v) => set("paddingLength", Number(v))} />
          </div>

          <div className="grid gap-2">
            <Toggle label="Auto-sequence" hint="Increment on every new record" checked={form.autoSequence} onChange={(v) => set("autoSequence", v)} />
            <Toggle label="Annual reset" hint="Restart at the starting number each year" checked={form.annualReset} onChange={(v) => set("annualReset", v)} />
            {scope === "organization" && (
              <Toggle
                label="Allow employee overrides"
                hint="Field staff can run their own convention for this document"
                checked={form.allowEmployeeOverride}
                onChange={(v) => set("allowEmployeeOverride", v)}
              />
            )}
          </div>
        </>
      )}

      <div className="flex items-center justify-between gap-2 pt-1">
        <p className="text-[11px] text-muted-foreground">
          Existing records keep their numbers.
        </p>
        <Button size="sm" onClick={handleSave} disabled={saveMut.isPending}>
          {saveMut.isPending ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
          Save
        </Button>
      </div>
    </div>
  );
}

function Field({ label, value, onChange, type = "text", mono, placeholder, maxLength }) {
  return (
    <div className="space-y-1">
      <Label className="text-[11px] text-muted-foreground">{label}</Label>
      <Input
        type={type}
        min={type === "number" ? 1 : undefined}
        value={value ?? ""}
        onChange={(e) => onChange(e.target.value)}
        className={`h-8 text-xs ${mono ? "font-mono" : ""}`}
        placeholder={placeholder}
        maxLength={maxLength}
      />
    </div>
  );
}

function Toggle({ label, hint, checked, onChange }) {
  return (
    <label className="flex items-center justify-between gap-3 rounded-lg border border-border px-3 py-2">
      <span className="min-w-0">
        <span className="block text-xs font-medium text-foreground">{label}</span>
        {hint && <span className="block text-[11px] text-muted-foreground">{hint}</span>}
      </span>
      <Switch checked={checked} onCheckedChange={onChange} />
    </label>
  );
}