import React from "react";
import {
  Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle,
} from "@/components/ui/dialog";
import NumberingEditor from "@/components/numbering/NumberingEditor";
import { DOCUMENT_TYPES } from "@/lib/numbering/numberingConfig";

export default function NumberingDialog({
  open, onOpenChange, documentType, scope, member, record,
}) {
  const def = DOCUMENT_TYPES[documentType];
  if (!def) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{def.label} numbering</DialogTitle>
          <DialogDescription>
            {scope === "member"
              ? "Your personal convention for documents you create."
              : "Company-wide convention applied to every new record."}
          </DialogDescription>
        </DialogHeader>
        <NumberingEditor
          documentType={documentType}
          scope={scope}
          member={member}
          record={record}
          onSaved={() => onOpenChange(false)}
        />
      </DialogContent>
    </Dialog>
  );
}