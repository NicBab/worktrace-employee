import React from "react";
import OpBadge from "@/components/shared/OpBadge";
import {
  ESTIMATE_STATUSES, CHANGE_ORDER_STATUSES, INVOICE_STATUSES, PAYMENT_STATUSES,
  CREDIT_MEMO_STATUSES, BILLING_CANDIDATE_STATUSES, BILLING_METHODS, SYNC_STATUSES,
  RATE_BOOK_STATUSES, EXPENSE_STATUSES,
} from "@/lib/ops/financeConfig";

export function EstimateStatusBadge({ status }) {
  const cfg = ESTIMATE_STATUSES[status] || { label: status, color: "muted" };
  return <OpBadge colorKey={cfg.color} label={cfg.label} />;
}
export function ChangeOrderStatusBadge({ status }) {
  const cfg = CHANGE_ORDER_STATUSES[status] || { label: status, color: "muted" };
  return <OpBadge colorKey={cfg.color} label={cfg.label} />;
}
export function InvoiceStatusBadge({ status }) {
  const cfg = INVOICE_STATUSES[status] || { label: status, color: "muted" };
  return <OpBadge colorKey={cfg.color} label={cfg.label} />;
}
export function PaymentStatusBadge({ status }) {
  const cfg = PAYMENT_STATUSES[status] || { label: status, color: "muted" };
  return <OpBadge colorKey={cfg.color} label={cfg.label} />;
}
export function CreditMemoStatusBadge({ status }) {
  const cfg = CREDIT_MEMO_STATUSES[status] || { label: status, color: "muted" };
  return <OpBadge colorKey={cfg.color} label={cfg.label} />;
}
export function BillingCandidateStatusBadge({ status }) {
  const cfg = BILLING_CANDIDATE_STATUSES[status] || { label: status, color: "muted" };
  return <OpBadge colorKey={cfg.color} label={cfg.label} />;
}
export function BillingMethodBadge({ method }) {
  const cfg = BILLING_METHODS[method] || { label: method, color: "muted" };
  return <OpBadge colorKey={cfg.color} label={cfg.label} />;
}
export function SyncStatusBadge({ status }) {
  const cfg = SYNC_STATUSES[status] || { label: status, color: "muted" };
  return <OpBadge colorKey={cfg.color} label={cfg.label} />;
}
export function RateBookStatusBadge({ status }) {
  const cfg = RATE_BOOK_STATUSES[status] || { label: status, color: "muted" };
  return <OpBadge colorKey={cfg.color} label={cfg.label} />;
}
export function ExpenseStatusBadge({ status }) {
  const cfg = EXPENSE_STATUSES[status] || { label: status, color: "muted" };
  return <OpBadge colorKey={cfg.color} label={cfg.label} />;
}