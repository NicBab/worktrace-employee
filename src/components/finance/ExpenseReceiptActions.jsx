import React, { useState } from "react";
import { Eye, Download, Loader2 } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/use-toast";

// Receipts are stored privately, so a short-lived signed URL is minted on demand.
async function resolveReceiptUrl(fileRef) {
  if (/^https?:\/\//i.test(fileRef)) return fileRef;
  const { signed_url } = await base44.integrations.Core.CreateFileSignedUrl({
    file_uri: fileRef,
    expires_in: 300,
  });
  return signed_url;
}

export default function ExpenseReceiptActions({ expense, showLabels = false }) {
  const [busy, setBusy] = useState(null);
  const uri = expense?.receiptFileUrl;

  if (!uri) return <span className="text-xs text-muted-foreground">No receipt</span>;

  const view = async () => {
    setBusy("view");
    try {
      const url = await resolveReceiptUrl(uri);
      window.open(url, "_blank", "noopener,noreferrer");
    } catch (err) {
      toast({ title: "Could not open receipt", description: err?.message, variant: "destructive" });
    } finally {
      setBusy(null);
    }
  };

  const download = async () => {
    setBusy("download");
    try {
      const url = await resolveReceiptUrl(uri);
      const res = await fetch(url);
      if (!res.ok) throw new Error("Download failed");
      const blob = await res.blob();
      const objectUrl = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = objectUrl;
      a.download = expense.receiptFileName || `receipt-${expense.expenseNumber || expense.id}`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(objectUrl);
    } catch {
      // Storage may block cross-origin reads — fall back to opening it so the user can save.
      try {
        const url = await resolveReceiptUrl(uri);
        window.open(url, "_blank", "noopener,noreferrer");
      } catch {
        toast({ title: "Could not download receipt", variant: "destructive" });
      }
    } finally {
      setBusy(null);
    }
  };

  return (
    <div className="flex items-center gap-1">
      <Button
        type="button"
        variant="ghost"
        size="sm"
        className="h-8 gap-1 px-2 text-xs"
        onClick={view}
        disabled={!!busy}
        title="View receipt"
      >
        {busy === "view" ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Eye className="w-3.5 h-3.5" />}
        {showLabels && "View"}
      </Button>
      <Button
        type="button"
        variant="ghost"
        size="sm"
        className="h-8 gap-1 px-2 text-xs"
        onClick={download}
        disabled={!!busy}
        title="Download receipt"
      >
        {busy === "download" ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Download className="w-3.5 h-3.5" />}
        {showLabels && "Download"}
      </Button>
    </div>
  );
}