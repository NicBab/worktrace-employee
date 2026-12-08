import React, { useState } from "react";
import { Plus, Languages, Globe2, Check, AlertCircle } from "lucide-react";
import PageHeader from "@/components/shared/PageHeader";
import SectionCard from "@/components/shared/SectionCard";
import EnterpriseNav from "@/components/enterprise/EnterpriseNav";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/shared/States";
import EmptyState from "@/components/shared/EmptyState";
import { useLocales, useSaveLocale, useTranslations } from "@/lib/hooks/useEnterprise";
import { useOrg } from "@/lib/org/OrgContext";
import { toast } from "@/components/ui/use-toast";
import { cn } from "@/lib/utils";

const COMMON_LOCALES = [
  { code: "en-US", name: "English (US)", native: "English", region: "United States", rtl: false, currency: "USD", date: "MM/DD/YYYY", measurement: "imperial" },
  { code: "en-GB", name: "English (UK)", native: "English", region: "United Kingdom", rtl: false, currency: "GBP", date: "DD/MM/YYYY", measurement: "metric" },
  { code: "es-ES", name: "Spanish (Spain)", native: "Español", region: "Spain", rtl: false, currency: "EUR", date: "DD/MM/YYYY", measurement: "metric" },
  { code: "es-MX", name: "Spanish (Mexico)", native: "Español", region: "Mexico", rtl: false, currency: "MXN", date: "DD/MM/YYYY", measurement: "metric" },
  { code: "fr-FR", name: "French", native: "Français", region: "France", rtl: false, currency: "EUR", date: "DD/MM/YYYY", measurement: "metric" },
  { code: "de-DE", name: "German", native: "Deutsch", region: "Germany", rtl: false, currency: "EUR", date: "DD.MM.YYYY", measurement: "metric" },
  { code: "pt-BR", name: "Portuguese (Brazil)", native: "Português", region: "Brazil", rtl: false, currency: "BRL", date: "DD/MM/YYYY", measurement: "metric" },
  { code: "ar-SA", name: "Arabic", native: "العربية", region: "Saudi Arabia", rtl: true, currency: "SAR", date: "DD/MM/YYYY", measurement: "metric" },
  { code: "he-IL", name: "Hebrew", native: "עברית", region: "Israel", rtl: true, currency: "ILS", date: "DD/MM/YYYY", measurement: "metric" },
  { code: "ja-JP", name: "Japanese", native: "日本語", region: "Japan", rtl: false, currency: "JPY", date: "YYYY/MM/DD", measurement: "metric" },
];

export default function Localization() {
  const { activeMembership } = useOrg();
  const orgId = activeMembership?.organizationId || "org-1";
  const { data: locales, isLoading } = useLocales();
  const { data: translations } = useTranslations();
  const saveMutation = useSaveLocale();
  const [showAdd, setShowAdd] = useState(false);

  const handleAddLocale = async (locale) => {
    await saveMutation.mutateAsync({
      data: {
        organizationId: orgId,
        localeCode: locale.code,
        languageName: locale.name,
        nativeName: locale.native,
        region: locale.region,
        dateFormat: locale.date,
        timeFormat: "h:mm A",
        firstDayOfWeek: 0,
        currencyCode: locale.currency,
        currencySymbol: "$",
        currencyPosition: "before",
        numberFormat: locale.code,
        measurementSystem: locale.measurement,
        isRtl: locale.rtl,
        isActive: true,
        isDefault: false,
        sortOrder: 0,
        translationCompletionPercent: locale.code === "en-US" ? 100 : 0,
        totalStrings: 0,
        translatedStrings: 0,
      },
    });
    toast({ title: `${locale.name} added` });
  };

  const isAdded = (code) => locales?.some((l) => l.localeCode === code);

  return (
    <div className="flex h-full">
      <EnterpriseNav />
      <div className="flex-1 overflow-y-auto p-6 space-y-6">
        <PageHeader
          icon={Languages}
          title="Localization & i18n"
          description="Multi-language support, currencies, formats, and RTL readiness"
          actions={
            <Button size="sm" onClick={() => setShowAdd(!showAdd)}>
              <Plus className="w-3.5 h-3.5" /> Add Language
            </Button>
          }
        />

        {showAdd && (
          <SectionCard title="Available Languages" description="Add a supported locale to your organization">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
              {COMMON_LOCALES.map((l) => (
                <div key={l.code} className={cn(
                  "flex items-center gap-2 p-2.5 rounded-lg border transition-colors",
                  isAdded(l.code) ? "border-success/30 bg-success/5" : "border-border hover:border-primary/30"
                )}>
                  <Globe2 className="w-3.5 h-3.5 text-primary shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-medium truncate">{l.name}</p>
                    <p className="text-[9px] text-muted-foreground">{l.native} · {l.currency}</p>
                  </div>
                  {l.rtl && <Badge variant="outline" className="text-[9px]">RTL</Badge>}
                  {isAdded(l.code) ? (
                    <Check className="w-3.5 h-3.5 text-success" />
                  ) : (
                    <Button size="sm" variant="ghost" onClick={() => handleAddLocale(l)}>Add</Button>
                  )}
                </div>
              ))}
            </div>
          </SectionCard>
        )}

        <SectionCard title="Active Locales" description="Languages configured for this organization">
          {isLoading ? (
            <div className="space-y-2">{[1, 2].map((i) => <Skeleton key={i} className="h-16" />)}</div>
          ) : !locales?.length ? (
            <EmptyState icon={Languages} title="No locales configured" description="Add a language to enable localization" />
          ) : (
            <div className="space-y-2">
              {locales.map((l) => (
                <div key={l.id} className="flex items-center gap-3 p-3 rounded-lg border border-border">
                  <div className="grid place-items-center h-8 w-8 rounded-lg bg-primary/10 text-primary shrink-0">
                    <Globe2 className="w-3.5 h-3.5" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-medium">{l.languageName}</p>
                      <span className="text-[10px] text-muted-foreground">({l.nativeName})</span>
                      {l.isDefault && <Badge className="bg-primary/15 text-primary text-[9px]">Default</Badge>}
                      {l.isRtl && <Badge variant="outline" className="text-[9px]">RTL</Badge>}
                    </div>
                    <p className="text-[10px] text-muted-foreground mt-0.5">
                      {l.currencyCode} · {l.dateFormat} · {l.measurementSystem}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-[10px] text-muted-foreground">Translation</p>
                    <div className="flex items-center gap-1.5">
                      <div className="w-16 h-1.5 rounded-full bg-muted overflow-hidden">
                        <div className="h-full bg-success" style={{ width: `${l.translationCompletionPercent || 0}%` }} />
                      </div>
                      <span className="text-[10px] font-mono">{l.translationCompletionPercent || 0}%</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </SectionCard>

        {translations?.length > 0 && (
          <SectionCard title="Recent Translations" description="Latest translation entries">
            <div className="space-y-1">
              {translations.slice(0, 10).map((t) => (
                <div key={t.id} className="flex items-center gap-2 p-2 rounded border border-border">
                  <Badge variant="outline" className="text-[9px]">{t.localeCode}</Badge>
                  <code className="text-[10px] text-muted-foreground flex-1 truncate">{t.translationKey}</code>
                  <p className="text-[10px] text-foreground truncate max-w-[200px]">{t.translationValue}</p>
                  {t.isApproved ? <Check className="w-3 h-3 text-success" /> : <AlertCircle className="w-3 h-3 text-warning" />}
                </div>
              ))}
            </div>
          </SectionCard>
        )}
      </div>
    </div>
  );
}