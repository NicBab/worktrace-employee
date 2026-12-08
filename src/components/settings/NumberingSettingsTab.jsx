import React, { useState } from "react";
import { Hash } from "lucide-react";
import SectionCard from "@/components/shared/SectionCard";
import NumberingRow from "@/components/numbering/NumberingRow";
import NumberingDialog from "@/components/numbering/NumberingDialog";
import { useNumberingSettings } from "@/lib/hooks/useNumbering";
import {
  ORG_DOCUMENT_TYPES, configFromRecord, previewDocumentNumber,
} from "@/lib/numbering/numberingConfig";

export default function NumberingSettingsTab() {
  const { data: settings } = useNumberingSettings();
  const [editType, setEditType] = useState(null);

  const orgRecord = (type) =>
    (settings || []).find(
      (r) => r.documentType === type && (r.scope || "organization") === "organization"
    ) || null;

  return (
    <SectionCard
      title="Document numbering"
      description="Company-wide conventions. Each document type runs its own sequence."
      actions={
        <span className="text-xs text-muted-foreground inline-flex items-center gap-1">
          <Hash className="w-3 h-3" /> Organization
        </span>
      }
    >
      <div className="space-y-3">
        <p className="text-xs text-muted-foreground">
          Templates combine a prefix, optional initials, year or month, a type code, and a padded
          sequence. Employees can override the document types you allow them to.
        </p>
        <div className="divide-y divide-border rounded-lg border border-border">
          {ORG_DOCUMENT_TYPES.map((type) => {
            const record = orgRecord(type);
            const config = configFromRecord(record, type);
            return (
              <NumberingRow
                key={type}
                documentType={type}
                preview={previewDocumentNumber(config)}
                badge={record ? "Custom" : "Default"}
                hint={
                  record && record.allowEmployeeOverride === false
                    ? "Employee overrides locked"
                    : undefined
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
          scope="organization"
          record={orgRecord(editType)}
        />
      )}
    </SectionCard>
  );
}