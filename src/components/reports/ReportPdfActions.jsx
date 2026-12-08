import React, { useState } from "react";
import { Eye, Download, Loader2 } from "lucide-react";
import { downloadPdf, viewPdf } from "@/lib/reports/reportPdf";
import { toast } from "@/components/ui/use-toast";

// Builds the PDF lazily on click so large lists stay fast.
export default function ReportPdfActions({ build, filename }) {
  const [busy, setBusy] = useState(null);

  const view = () => {
    setBusy("view");
    try {
      viewPdf(build());
    } catch (err) {
      toast({ title: "Could not open PDF", description: err?.message, variant: "destructive" });
    } finally {
      setBusy(null);
    }
  };

  const download = () => {
    setBusy("download");
    try {
      downloadPdf(build(), filename);
    } catch (err) {
      toast({ title: "Could not download PDF", description: err?.message, variant: "destructive" });
    } finally {
      setBusy(null);
    }
  };

  return (
    <div className="flex items-center gap-0.5">
      <button
        type="button"
        onClick={view}
        className="grid place-items-center h-8 w-8 rounded-md text-muted-foreground hover:bg-accent hover:text-foreground"
        title="View PDF"
        aria-label="View PDF"
      >
        {busy === "view" ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Eye className="w-3.5 h-3.5" />}
      </button>
      <button
        type="button"
        onClick={download}
        className="grid place-items-center h-8 w-8 rounded-md text-muted-foreground hover:bg-accent hover:text-foreground"
        title="Download PDF"
        aria-label="Download PDF"
      >
        {busy === "download" ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Download className="w-3.5 h-3.5" />}
      </button>
    </div>
  );
}