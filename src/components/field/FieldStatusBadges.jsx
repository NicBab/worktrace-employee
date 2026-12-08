import React from "react";
import OpBadge from "@/components/shared/OpBadge";
import { JSA_STATUSES, DLR_STATUSES, SESSION_STATUSES, RISK_BANDS, SAFETY_EVENT_TYPES, SAFETY_SEVERITY_LEVELS } from "@/lib/ops/fieldConfig";

export function JsaStatusBadge({ status }) {
  const s = JSA_STATUSES.find((x) => x.key === status);
  return <OpBadge color={s?.badge || "muted"} label={s?.label || status || "—"} />;
}

export function DlrStatusBadge({ status }) {
  const s = DLR_STATUSES.find((x) => x.key === status);
  return <OpBadge color={s?.badge || "muted"} label={s?.label || status || "—"} />;
}

export function SessionStatusBadge({ status }) {
  const s = SESSION_STATUSES.find((x) => x.key === status);
  return <OpBadge color={s?.badge || "muted"} label={s?.label || status || "—"} />;
}

export function RiskBandBadge({ band }) {
  const b = RISK_BANDS.find((x) => x.key === band);
  return <OpBadge color={b?.badge || "muted"} label={b?.label || band || "—"} />;
}

export function SafetyEventTypeBadge({ type }) {
  const t = SAFETY_EVENT_TYPES.find((x) => x.key === type);
  return <OpBadge color={t?.badge || "muted"} label={t?.label || type || "—"} />;
}

export function SafetySeverityBadge({ severity }) {
  const s = SAFETY_SEVERITY_LEVELS.find((x) => x.key === severity);
  return <OpBadge color={s?.badge || "muted"} label={s?.label || severity || "—"} />;
}