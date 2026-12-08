import React from "react";
import OpBadge from "@/components/shared/OpBadge";
import { signoffStatusByKey } from "@/lib/portal/reportSignoff";

// Shared badge for the customer sign-off status of a DLR or JSA.
// Used in the customer portal, employee portal, and management app.
export default function SignoffBadge({ status, className }) {
  const s = signoffStatusByKey(status || "pending_signature");
  return <OpBadge color={s.badge} label={s.label} className={className} />;
}