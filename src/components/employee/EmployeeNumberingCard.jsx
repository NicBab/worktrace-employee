import React, { useState } from "react";
import { Hash } from "lucide-react";
import SectionCard from "@/components/shared/SectionCard";
import NumberingRow from "@/components/numbering/NumberingRow";
import NumberingDialog from "@/components/numbering/NumberingDialog";
import { useEmployeeContext } from "@/components/employee/EmployeeContext";
import { useNumberingSettings } from "@/lib/hooks/useNumbering";
import {
  MEMBER_DOCUMENT_TYPES, configFromRecord, memberInitials, previewDocumentNumber,
} from "@/lib/numbering/numberingConfig";

// Each employee can run their own convention for the documents they create,
// unless the company has locked that document type.
export default function EmployeeNumberingCard() {
  const { member } = useEmployeeContext();
  const { data: settings } = useNumberingSettings();
  const [editType, setEditType] = useState(null);

  const findRecord = (type, scope) =>
    (settings || []).find(
      (r) =>
        r.documentType === type &&
        (r.scope || "organization") === scope &&
        (scope !== "member" || r.memberId === member?.id)
    ) || null;

  const initials = memberInitials(member);

  return (
    <SectionCard
      title="My document numbering"
      description="Formats applied to the reports, purchase orders, and expenses you create."
    >
      <div className="space-y-3">
        <p className="text-xs text-muted-foreground">
          Use <span className="font-mono">{"{initials}"}</span> in a template to stamp your initials
          {initials ? ` (${initials})` : ""}. Existing documents keep their numbers.
        </p>
        <div className="divide-y divide-border rounded-lg border border-border">
          {MEMBER_DOCUMENT_TYPES.map((type) => {
            const orgRecord = findRecord(type, "organization");
            const memberRecord = findRecord(type, "member");
            const overrideAllowed = !orgRecord || orgRecord.allowEmployeeOverride !== false;
            const mine = memberRecord && memberRecord.isActive !== false && overrideAllowed;
            const effective = mine ? memberRecord : orgRecord;

            return (
              <NumberingRow
                key={type}
                documentType={type}
                preview={previewDocumentNumber(configFromRecord(effective, type), { member })}
                badge={mine ? "Mine" : "Company"}
                locked={!overrideAllowed}
                hint={
                  !overrideAllowed
                    ? "Company convention locked by your administrator"
                    : mine
                      ? "Your personal convention"
                      : "Using the company default"
                }
                onEdit={() => setEditType(type)}
              />
            );
          })}
        </div>
      </div>

      {editType && (
        <NumberingDialog
          open={!!editType}
          onOpenChange={(open) => !open && setEditType(null)}
          documentType={editType}
          scope="member"
          member={member}
          record={findRecord(editType, "member")}
        />
      )}
    </SectionCard>
  );
}