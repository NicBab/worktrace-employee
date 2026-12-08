import React, { useEffect, useMemo } from "react";
import { useParams, Link } from "react-router-dom";
import { FileText, ShieldCheck, Eye, Download, Printer } from "lucide-react";
import PageHeader from "@/components/shared/PageHeader";
import EmptyState from "@/components/shared/EmptyState";
import { TableSkeleton } from "@/components/shared/States";
import { Button } from "@/components/ui/button";
import SignoffPanel from "@/components/portal/SignoffPanel";
import SignoffTrail from "@/components/portal/SignoffTrail";
import ReportDocumentView from "@/components/portal/ReportDocumentView";
import { usePortalReport, useSignoffRecords, usePortalSigner } from "@/lib/hooks/usePortal";
import { reportNumber, reportTypeLabel } from "@/lib/portal/reportSignoff";
import { dlrPdf, jsaPdf, downloadPdf, viewPdf } from "@/lib/reports/reportPdf";

export default function PortalReportDetail() {
  const { type, id } = useParams();
  const validType = type === "dlr" || type === "jsa";
  const { data: record, isLoading } = usePortalReport(validType ? type : "dlr", id);
  const { data: signoffRecords } = useSignoffRecords(validType ? type : "dlr", id);
  const { signer, canSign } = usePortalSigner();

  const notFound = !isLoading && (!validType || !record);

  useEffect(() => {
    if (!notFound) return undefined;
    const meta = document.createElement("meta");
    meta.name = "prerender-status-code";
    meta.content = "404";
    document.head.appendChild(meta);
    return () => meta.remove();
  }, [notFound]);

  const latestSignature = useMemo(
    () => (signoffRecords || []).find((s) => s.decision !== "rejected") || signoffRecords?.[0] || null,
    [signoffRecords]
  );

  const buildPdf = () =>
    type === "jsa" ? jsaPdf(record, latestSignature) : dlrPdf(record, latestSignature);

  if (isLoading) return <TableSkeleton rows={8} cols={3} />;

  if (notFound) {
    return (
      <div className="space-y-4 max-w-3xl">
        <EmptyState
          icon={FileText}
          title="Report not found"
          description="This report does not exist or is not available to your organization."
          action={
            <Button asChild variant="outline" size="sm">
              <Link to={`/portal/documents?tab=${validType ? type : "documents"}`}>Back to documents</Link>
            </Button>
          }
        />
      </div>
    );
  }

  const Icon = type === "jsa" ? ShieldCheck : FileText;
  const number = reportNumber(record, type);

  return (
    <div className="space-y-4 max-w-5xl wt-print-region">
      <div className="wt-no-print">
        <PageHeader
          breadcrumbs={[
            { label: "Documents", to: `/portal/documents?tab=${type}` },
            { label: number },
          ]}
          title={`${number} — ${reportTypeLabel(type)}`}
          description={[record.workOrderNumber || record.projectNumber, record.customerName, record.siteName]
            .filter(Boolean)
            .join(" · ")}
          icon={Icon}
          actions={
            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm" onClick={() => viewPdf(buildPdf())}>
                <Eye className="w-4 h-4" /> <span className="hidden sm:inline">View PDF</span>
              </Button>
              <Button variant="outline" size="sm" onClick={() => downloadPdf(buildPdf(), `${number}.pdf`)}>
                <Download className="w-4 h-4" /> <span className="hidden sm:inline">Download</span>
              </Button>
              <Button variant="outline" size="sm" onClick={() => window.print()}>
                <Printer className="w-4 h-4" /> <span className="hidden sm:inline">Print</span>
              </Button>
            </div>
          }
        />
      </div>

      <SignoffPanel type={type} record={record} signer={signer} canSign={canSign} />

      <ReportDocumentView type={type} record={record} signature={latestSignature} />

      <SignoffTrail records={signoffRecords} />
    </div>
  );
}