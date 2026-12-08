"use client";
import React, { useEffect, useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "@/lib/navigation";
import { Wallet, ClipboardList, Plus, Paperclip, ArrowUpDown } from "lucide-react";
import SectionCard from "@/components/shared/SectionCard";
import TablePager from "@/components/shared/TablePager";
import EmployeeFilterBar from "@/components/employee/EmployeeFilterBar";
import ExpenseFormDialog from "@/components/finance/ExpenseFormDialog";
import { Button } from "@/components/ui/button";
import { ExpenseStatusBadge } from "@/components/finance/FinanceBadges";
import { PoStatusBadge } from "@/components/resources/ResourceStatusBadges";
import { useEmployeeContext } from "@/components/employee/EmployeeContext";
import { useMemberExpenses, useMemberPurchaseOrders } from "@/lib/hooks/useEmployee";
import { useTableState } from "@/lib/hooks/useTableState";
import { base44 } from "@/api/base44Client";
import { toast } from "@/components/ui/use-toast";
import { formatCurrency, formatDate } from "@/lib/format";
import { cn } from "@/lib/utils";

const TABS = [
  { key: "expenses", label: "My Expenses", icon: Wallet },
  { key: "pos", label: "My Purchase Orders", icon: ClipboardList },
];

const EXPENSE_STATUSES = ["draft", "submitted", "approved", "rejected", "reimbursed", "posted_to_billing"];

export default function EmployeeExpenses() {
  const navigate = useNavigate();
  const { member, can } = useEmployeeContext();
  const [params, setParams] = useSearchParams();
  const [tab, setTab] = useState("expenses");
  const [expenseOpen, setExpenseOpen] = useState(params.get("new") === "expense");
  const [status, setStatus] = useState("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");

  useEffect(() => {
    if (params.get("new") === "expense") setParams({}, { replace: true });
  }, []);

  const { data: expenses } = useMemberExpenses(member?.id);
  const { data: purchaseOrders } = useMemberPurchaseOrders(member?.id);

  const expenseRows = useMemo(
    () =>
      (expenses || []).filter((e) => {
        if (status && e.approvalStatus !== status) return false;
        if (from && String(e.expenseDate || "") < from) return false;
        if (to && String(e.expenseDate || "") > to) return false;
        return true;
      }),
    [expenses, status, from, to]
  );

  const expenseTable = useTableState({
    items: expenseRows,
    searchFields: ["description", "vendorName", "workOrderNumber", "projectName", "category", "expenseNumber"],
    initialSortKey: "expenseDate",
    initialSortDir: "desc",
    pageSize: 15,
  });

  const poTable = useTableState({
    items: purchaseOrders || [],
    searchFields: ["poNumber", "vendorName", "jobNumber", "workOrderNumber", "projectName"],
    initialSortKey: "created_date",
    initialSortDir: "desc",
    pageSize: 15,
  });

  const openReceipt = async (uri) => {
    if (!uri) return;
    try {
      if (/^https?:/i.test(uri)) {
        window.open(uri, "_blank", "noopener");
        return;
      }
      const { signed_url } = await base44.integrations.Core.CreateFileSignedUrl({ file_uri: uri });
      window.open(signed_url, "_blank", "noopener");
    } catch (err) {
      toast({ title: "Could not open receipt", description: err?.message, variant: "destructive" });
    }
  };

  const isExpenses = tab === "expenses";

  return (
    <div className="space-y-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold">Expenses & Purchasing</h1>
          <p className="text-sm text-muted-foreground">Submit job costs with receipts and request job materials.</p>
        </div>
        {isExpenses ? (
          can("expenses", "create") && (
            <Button size="sm" onClick={() => setExpenseOpen(true)}>
              <Plus className="w-3.5 h-3.5" /> New Expense
            </Button>
          )
        ) : (
          can("purchasing", "create") && (
            <Button size="sm" onClick={() => navigate("/purchase-orders/new")}>
              <Plus className="w-3.5 h-3.5" /> New Purchase Order
            </Button>
          )
        )}
      </div>

      <div className="flex gap-2">
        {TABS.map(({ key, label, icon: Icon }) => (
          <button
            key={key}
            onClick={() => { setTab(key); setStatus(""); }}
            className={cn(
              "flex items-center gap-2 h-9 px-3 rounded-lg border text-sm transition-colors",
              tab === key
                ? "border-primary/40 bg-primary/10 text-primary font-medium"
                : "border-border text-muted-foreground hover:bg-accent/50"
            )}
          >
            <Icon className="w-4 h-4" /> {label}
          </button>
        ))}
      </div>

      {isExpenses ? (
        <SectionCard noBodyPadding>
          <EmployeeFilterBar
            search={expenseTable.search}
            onSearch={expenseTable.setSearch}
            placeholder="Search description, job, vendor…"
            status={status}
            onStatus={setStatus}
            statusOptions={EXPENSE_STATUSES.map((s) => ({ value: s, label: s.replace(/_/g, " ") }))}
            from={from}
            to={to}
            onFrom={setFrom}
            onTo={setTo}
          />
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs text-muted-foreground border-b border-border">
                  <Th onClick={() => expenseTable.toggleSort("expenseDate")}>Date</Th>
                  <Th onClick={() => expenseTable.toggleSort("category")}>Category</Th>
                  <Th>Job</Th>
                  <Th>Description</Th>
                  <Th onClick={() => expenseTable.toggleSort("amount")}>Amount</Th>
                  <Th>Status</Th>
                  <Th>Receipt</Th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {expenseTable.rows.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-4 py-10 text-center text-sm text-muted-foreground">
                      No expenses submitted yet.
                    </td>
                  </tr>
                ) : (
                  expenseTable.rows.map((row) => (
                    <tr key={row.id} className="hover:bg-accent/30 transition-colors">
                      <td className="px-3 py-2.5 text-xs text-muted-foreground">{formatDate(row.expenseDate, "MMM d, yyyy")}</td>
                      <td className="px-3 py-2.5 text-xs capitalize">{(row.category || "other").replace(/_/g, " ")}</td>
                      <td className="px-3 py-2.5 font-mono text-xs text-primary">{row.workOrderNumber || row.projectName || "—"}</td>
                      <td className="px-3 py-2.5 max-w-[220px] truncate text-xs">{row.description || "—"}</td>
                      <td className="px-3 py-2.5 text-xs tabular-nums font-medium">{formatCurrency(row.amount || 0)}</td>
                      <td className="px-3 py-2.5"><ExpenseStatusBadge status={row.approvalStatus} /></td>
                      <td className="px-3 py-2.5">
                        {row.receiptFileUrl ? (
                          <button
                            onClick={() => openReceipt(row.receiptFileUrl)}
                            className="inline-flex items-center gap-1 text-xs text-primary hover:underline"
                          >
                            <Paperclip className="w-3 h-3" /> View
                          </button>
                        ) : (
                          <span className="text-xs text-muted-foreground">—</span>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
          <TablePager
            page={expenseTable.page}
            pageCount={expenseTable.pageCount}
            total={expenseTable.total}
            onPage={expenseTable.setPage}
          />
        </SectionCard>
      ) : (
        <SectionCard noBodyPadding>
          <EmployeeFilterBar
            search={poTable.search}
            onSearch={poTable.setSearch}
            placeholder="Search PO #, vendor, job…"
          />
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs text-muted-foreground border-b border-border">
                  <Th onClick={() => poTable.toggleSort("poNumber")}>PO #</Th>
                  <Th>Job</Th>
                  <Th>Vendor</Th>
                  <Th onClick={() => poTable.toggleSort("grandTotal")}>Total</Th>
                  <Th>Status</Th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {poTable.rows.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-4 py-10 text-center text-sm text-muted-foreground">
                      No purchase orders requested yet.
                    </td>
                  </tr>
                ) : (
                  poTable.rows.map((po) => (
                    <tr key={po.id} className="hover:bg-accent/30 transition-colors">
                      <td className="px-3 py-2.5">
                        <button
                          onClick={() => navigate(`/purchase-orders/${po.id}`)}
                          className="font-mono text-xs font-medium text-primary hover:underline"
                        >
                          {po.poNumber}
                        </button>
                      </td>
                      <td className="px-3 py-2.5 font-mono text-xs">{po.jobNumber || po.workOrderNumber || po.projectName || "General"}</td>
                      <td className="px-3 py-2.5 text-xs max-w-[200px] truncate">{po.vendorName || "—"}</td>
                      <td className="px-3 py-2.5 text-xs tabular-nums font-medium">{formatCurrency(po.grandTotal || 0)}</td>
                      <td className="px-3 py-2.5"><PoStatusBadge status={po.status} /></td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
          <TablePager page={poTable.page} pageCount={poTable.pageCount} total={poTable.total} onPage={poTable.setPage} />
        </SectionCard>
      )}

      <ExpenseFormDialog open={expenseOpen} onOpenChange={setExpenseOpen} member={member} />
    </div>
  );
}

function Th({ children, onClick }) {
  return (
    <th className="px-3 py-2 font-medium">
      {onClick ? (
        <button onClick={onClick} className="inline-flex items-center gap-1 hover:text-foreground">
          {children} <ArrowUpDown className="w-3 h-3 opacity-60" />
        </button>
      ) : (
        children
      )}
    </th>
  );
}