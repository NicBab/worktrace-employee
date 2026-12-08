import React from "react";
import { useParams, Link } from "react-router-dom";
import { Receipt, Download } from "lucide-react";
import PageHeader from "@/components/shared/PageHeader";
import SectionCard from "@/components/shared/SectionCard";
import EmptyState from "@/components/shared/EmptyState";
import { TableSkeleton } from "@/components/shared/States";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useInvoice, useInvoiceLines } from "@/lib/hooks/useFinance";
import { formatCurrency, formatDate } from "@/lib/format";

export default function PortalInvoiceDetail() {
  const { id } = useParams();
  const { data: invoice, isLoading } = useInvoice(id);
  const { data: lines } = useInvoiceLines(id);

  if (isLoading) return <TableSkeleton rows={6} cols={3} />;
  if (!invoice) return <EmptyState icon={Receipt} title="Invoice not found" />;

  return (
    <div className="space-y-4 max-w-4xl">
      <PageHeader
        title={invoice.invoiceNumber}
        description={`Issued ${invoice.issueDate ? formatDate(invoice.issueDate) : "—"}`}
        icon={Receipt}
        breadcrumbs={[{ label: "Invoices", to: "/portal/invoices" }, { label: invoice.invoiceNumber }]}
        actions={
          <div className="flex items-center gap-2">
            <Badge variant={invoice.status === "paid" ? "default" : invoice.status === "void" ? "destructive" : "secondary"}>{invoice.status}</Badge>
            {invoice.fileUrl && (
              <Button variant="outline" onClick={() => window.open(invoice.fileUrl, "_blank")}>
                <Download className="w-4 h-4" /> Download PDF
              </Button>
            )}
          </div>
        }
      />

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <div className="wt-surface p-3"><p className="text-xs text-muted-foreground">Issue Date</p><p className="text-sm font-medium mt-1">{invoice.issueDate ? formatDate(invoice.issueDate) : "—"}</p></div>
        <div className="wt-surface p-3"><p className="text-xs text-muted-foreground">Due Date</p><p className="text-sm font-medium mt-1">{invoice.dueDate ? formatDate(invoice.dueDate) : "—"}</p></div>
        <div className="wt-surface p-3"><p className="text-xs text-muted-foreground">Total</p><p className="text-sm font-medium mt-1">{formatCurrency(invoice.total || 0)}</p></div>
        <div className="wt-surface p-3"><p className="text-xs text-muted-foreground">Balance Due</p><p className="text-sm font-medium mt-1 text-primary">{formatCurrency(invoice.balanceDue || 0)}</p></div>
      </div>

      <SectionCard title="Line Items" noBodyPadding>
        {(lines || []).length === 0 ? (
          <EmptyState icon={Receipt} title="No line items" />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead><tr className="border-b border-border text-left text-xs text-muted-foreground">
                <th className="px-4 py-2 font-medium">Description</th>
                <th className="px-4 py-2 font-medium text-right">Qty</th>
                <th className="px-4 py-2 font-medium text-right">Unit Price</th>
                <th className="px-4 py-2 font-medium text-right">Amount</th>
              </tr></thead>
              <tbody>
                {(lines || []).map(line => (
                  <tr key={line.id} className="border-b border-border/50">
                    <td className="px-4 py-2">{line.description}</td>
                    <td className="px-4 py-2 text-right">{line.quantity}</td>
                    <td className="px-4 py-2 text-right">{formatCurrency(line.unitPrice || 0)}</td>
                    <td className="px-4 py-2 text-right font-medium">{formatCurrency(line.amount || ((line.quantity || 0) * (line.unitPrice || 0)))}</td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="border-t-2 border-border">
                  <td colSpan={3} className="px-4 py-3 text-right font-medium">Total</td>
                  <td className="px-4 py-3 text-right text-lg font-bold text-primary">{formatCurrency(invoice.total || 0)}</td>
                </tr>
              </tfoot>
            </table>
          </div>
        )}
      </SectionCard>
    </div>
  );
}