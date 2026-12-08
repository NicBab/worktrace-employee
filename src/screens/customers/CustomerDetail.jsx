import React, { useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import {
  Users, MapPin, FolderKanban, ClipboardList, FileText, Receipt, Activity,
  Plus, Pencil, Phone, Mail, MoreHorizontal, Building2, ArrowLeft, ShieldAlert,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import PageHeader from "@/components/shared/PageHeader";
import SectionCard from "@/components/shared/SectionCard";
import EmptyState from "@/components/shared/EmptyState";
import { TableSkeleton } from "@/components/shared/States";
import ActivityTimeline from "@/components/shared/ActivityTimeline";
import { CustomerStatusBadge } from "@/components/ops/StatusBadges";
import { WOStatusBadge, WOPriorityBadge } from "@/components/ops/StatusBadges";
import CustomerFormDialog from "@/components/customers/CustomerFormDialog";
import ContactFormDialog from "@/components/customers/ContactFormDialog";
import SiteFormDialog from "@/components/customers/SiteFormDialog";
import { useCustomer, useContacts, useSites, useProjects, useWorkOrders } from "@/lib/hooks/useOps";
import { useInvoices, useEstimates, useCustomerFinancialSummary } from "@/lib/hooks/useFinance";
import { useDlrs, useJsas } from "@/lib/hooks/useField";
import RelatedReportsCard from "@/components/reports/RelatedReportsCard";
import { useOrg } from "@/lib/org/OrgContext";
import { formatDate, formatCurrency, relativeTime } from "@/lib/format";
import { toast } from "@/components/ui/use-toast";

export default function CustomerDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { can } = useOrg();
  const { data: customer, isLoading } = useCustomer(id);
  const { data: contacts } = useContacts(id);
  const { data: sites } = useSites(id);
  const { data: allProjects } = useProjects();
  const { data: allWOs } = useWorkOrders();
  const { data: allInvoices } = useInvoices();
  const { data: allEstimates } = useEstimates();
  const { data: finSummary } = useCustomerFinancialSummary(id);
  const { data: customerDlrs, isLoading: dlrsLoading } = useDlrs({ customerId: id });
  const { data: customerJsas, isLoading: jsasLoading } = useJsas({ customerId: id });
  const [editOpen, setEditOpen] = useState(false);
  const [contactOpen, setContactOpen] = useState(false);
  const [siteOpen, setSiteOpen] = useState(false);

  const projects = (allProjects || []).filter((p) => p.customerId === id);
  const workOrders = (allWOs || []).filter((w) => w.customerId === id);
  const openWOs = workOrders.filter((w) => !["completed", "cancelled"].includes(w.status));
  const invoices = (allInvoices || []).filter((i) => i.customerId === id);
  const estimates = (allEstimates || []).filter((e) => e.customerId === id);

  if (isLoading) return <TableSkeleton />;
  if (!customer) return <EmptyState icon={Building2} title="Customer not found" action={<Button variant="outline" size="sm" onClick={() => navigate("/customers")}>Back to customers</Button>} />;

  return (
    <div className="space-y-6 wt-animate-in">
      <PageHeader
        breadcrumbs={[{ label: "Customers", to: "/customers" }, { label: customer.name }]}
        title={customer.name}
        description={`${customer.customerNumber || "—"} · ${customer.customerTypeName || "—"}`}
        icon={Building2}
        actions={
          <>
            {can("customers", "edit") && <Button variant="outline" size="sm" className="gap-1" onClick={() => setEditOpen(true)}><Pencil className="w-3.5 h-3.5" /> Edit</Button>}
            <Button size="sm" className="gap-1" asChild><Link to={`/work-orders/new?customerId=${id}`}><ClipboardList className="w-3.5 h-3.5" /> New Work Order</Link></Button>
          </>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
        <div className="lg:col-span-1 space-y-4">
          <SectionCard title="Account">
            <div className="space-y-3 text-sm">
              <div className="flex items-center justify-between"><span className="text-muted-foreground">Status</span><CustomerStatusBadge status={customer.status} /></div>
              <div className="flex items-center justify-between"><span className="text-muted-foreground">Industry</span><span>{customer.industry || "—"}</span></div>
              <div className="flex items-center justify-between"><span className="text-muted-foreground">Type</span><span>{customer.customerTypeName || "—"}</span></div>
              <div className="flex items-center justify-between"><span className="text-muted-foreground">Open WOs</span><span className="font-medium">{openWOs.length}</span></div>
              <div className="flex items-center justify-between"><span className="text-muted-foreground">Active Projects</span><span className="font-medium">{projects.filter((p) => p.status === "active").length}</span></div>
            </div>
          </SectionCard>

          {customer.mainPhone || customer.mainEmail ? (
            <SectionCard title="Primary contact">
              <div className="space-y-2 text-sm">
                {customer.mainPhone && <a href={`tel:${customer.mainPhone}`} className="flex items-center gap-2 text-foreground hover:text-primary"><Phone className="w-3.5 h-3.5 text-muted-foreground" /> {customer.mainPhone}</a>}
                {customer.mainEmail && <a href={`mailto:${customer.mainEmail}`} className="flex items-center gap-2 text-foreground hover:text-primary truncate"><Mail className="w-3.5 h-3.5 text-muted-foreground shrink-0" /> <span className="truncate">{customer.mainEmail}</span></a>}
              </div>
            </SectionCard>
          ) : null}

          {customer.operationalInstructions && (
            <SectionCard title="Operational notes">
              <p className="text-xs text-muted-foreground leading-relaxed">{customer.operationalInstructions}</p>
            </SectionCard>
          )}

          {(customer.purchaseOrderRequired || customer.customerSignatureRequired) && (
            <SectionCard title="Requirements">
              <div className="space-y-1.5">
                {customer.purchaseOrderRequired && <p className="text-xs flex items-center gap-1.5"><ShieldAlert className="w-3 h-3 text-amber-400" /> Purchase order required</p>}
                {customer.customerSignatureRequired && <p className="text-xs flex items-center gap-1.5"><ShieldAlert className="w-3 h-3 text-amber-400" /> Customer signature required</p>}
              </div>
            </SectionCard>
          )}
        </div>

        <div className="lg:col-span-3">
          <Tabs defaultValue="overview">
            <TabsList className="bg-muted/40 h-9 flex-wrap">
              <TabsTrigger value="overview" className="text-xs">Overview</TabsTrigger>
              <TabsTrigger value="contacts" className="text-xs">Contacts</TabsTrigger>
              <TabsTrigger value="sites" className="text-xs">Sites</TabsTrigger>
              <TabsTrigger value="projects" className="text-xs">Projects</TabsTrigger>
              <TabsTrigger value="work-orders" className="text-xs">Work Orders</TabsTrigger>
              <TabsTrigger value="reports" className="text-xs">Reports</TabsTrigger>
              <TabsTrigger value="documents" className="text-xs">Documents</TabsTrigger>
              <TabsTrigger value="billing" className="text-xs">Billing</TabsTrigger>
              <TabsTrigger value="activity" className="text-xs">Activity</TabsTrigger>
            </TabsList>

            <TabsContent value="overview" className="mt-4 space-y-4">
              <SectionCard title="Customer information">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                  <div><p className="text-xs text-muted-foreground">Legal name</p><p>{customer.legalName || customer.name}</p></div>
                  <div><p className="text-xs text-muted-foreground">Website</p><p>{customer.website ? <a href={customer.website} target="_blank" rel="noreferrer" className="text-primary hover:underline">{customer.website}</a> : "—"}</p></div>
                  <div><p className="text-xs text-muted-foreground">Billing email</p><p>{customer.billingEmail || "—"}</p></div>
                  <div><p className="text-xs text-muted-foreground">Dispatch email</p><p>{customer.dispatchEmail || "—"}</p></div>
                  <div><p className="text-xs text-muted-foreground">Address</p><p>{customer.addressLine1 ? `${customer.addressLine1}, ${customer.city}, ${customer.stateRegion} ${customer.postalCode}` : "—"}</p></div>
                  <div><p className="text-xs text-muted-foreground">Preferred window</p><p>{customer.preferredServiceWindow || "—"}</p></div>
                </div>
              </SectionCard>
              <SectionCard title="Recent work orders">
                <RecentWOList workOrders={workOrders.slice(0, 5)} />
              </SectionCard>
            </TabsContent>

            <TabsContent value="contacts" className="mt-4">
              <SectionCard title="Contacts" actions={can("customers","manageContacts") && <Button size="sm" variant="outline" className="h-8 gap-1" onClick={() => setContactOpen(true)}><Plus className="w-3.5 h-3.5" /> Add</Button>} noBodyPadding>
                {(contacts || []).length === 0 ? (
                  <EmptyState icon={Users} title="No contacts" description="Add a contact for this customer." />
                ) : (
                  <div className="divide-y divide-border">
                    {(contacts || []).map((c) => (
                      <div key={c.id} className="flex items-center justify-between p-4">
                        <div>
                          <p className="text-sm font-medium">{c.firstName} {c.lastName}</p>
                          <p className="text-xs text-muted-foreground">{c.jobTitle || "—"}</p>
                        </div>
                        <div className="text-right text-xs space-y-0.5">
                          {c.email && <p className="flex items-center gap-1 justify-end"><Mail className="w-3 h-3" /> {c.email}</p>}
                          {c.mobilePhone && <p className="flex items-center gap-1 justify-end text-muted-foreground"><Phone className="w-3 h-3" /> {c.mobilePhone}</p>}
                        </div>
                        <div className="flex flex-col gap-1 ml-4">
                          {c.isPrimary && <span className="text-[10px] rounded border border-border px-1.5 py-0.5 text-muted-foreground">Primary</span>}
                          {c.isDispatch && <span className="text-[10px] rounded border border-border px-1.5 py-0.5 text-muted-foreground">Dispatch</span>}
                          {c.isAuthorizedSigner && <span className="text-[10px] rounded border border-border px-1.5 py-0.5 text-muted-foreground">Signer</span>}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </SectionCard>
            </TabsContent>

            <TabsContent value="sites" className="mt-4">
              <SectionCard title="Sites & Service Locations" actions={can("customers","manageSites") && <Button size="sm" variant="outline" className="h-8 gap-1" onClick={() => setSiteOpen(true)}><Plus className="w-3.5 h-3.5" /> Add</Button>} noBodyPadding>
                {(sites || []).length === 0 ? (
                  <EmptyState icon={MapPin} title="No sites" description="Add a service location for this customer." />
                ) : (
                  <div className="divide-y divide-border">
                    {(sites || []).map((s) => (
                      <div key={s.id} className="p-4">
                        <div className="flex items-center justify-between mb-1">
                          <p className="text-sm font-medium">{s.name}</p>
                          <span className="text-xs font-mono text-muted-foreground">{s.siteCode || ""}</span>
                        </div>
                        <p className="text-xs text-muted-foreground">{[s.addressLine1, s.city, s.stateRegion].filter(Boolean).join(", ")}</p>
                        {s.accessInstructions && <p className="text-xs text-amber-400/80 mt-1 flex items-center gap-1"><ShieldAlert className="w-3 h-3" /> {s.accessInstructions}</p>}
                      </div>
                    ))}
                  </div>
                )}
              </SectionCard>
            </TabsContent>

            <TabsContent value="projects" className="mt-4">
              <SectionCard title="Projects" noBodyPadding>
                {projects.length === 0 ? (
                  <EmptyState icon={FolderKanban} title="No projects" description="This customer has no projects yet." />
                ) : (
                  <div className="divide-y divide-border">
                    {projects.map((p) => (
                      <Link key={p.id} to={`/projects/${p.id}`} className="block p-4 hover:bg-muted/30">
                        <div className="flex items-center justify-between">
                          <div><p className="text-sm font-medium">{p.name}</p><p className="text-xs text-muted-foreground font-mono">{p.projectNumber}</p></div>
                          <WOStatusBadge status={p.status} />
                        </div>
                      </Link>
                    ))}
                  </div>
                )}
              </SectionCard>
            </TabsContent>

            <TabsContent value="work-orders" className="mt-4">
              <SectionCard title="Work Orders" noBodyPadding>
                {workOrders.length === 0 ? (
                  <EmptyState icon={ClipboardList} title="No work orders" description="No work orders for this customer." />
                ) : (
                  <div className="divide-y divide-border">
                    {workOrders.map((w) => (
                      <Link key={w.id} to={`/work-orders/${w.id}`} className="block p-4 hover:bg-muted/30">
                        <div className="flex items-center justify-between gap-2">
                          <div className="min-w-0"><p className="text-sm font-medium truncate">{w.title}</p><p className="text-xs text-muted-foreground font-mono">{w.workOrderNumber}</p></div>
                          <div className="flex items-center gap-2 shrink-0"><WOPriorityBadge priority={w.priority} /><WOStatusBadge status={w.status} /></div>
                        </div>
                      </Link>
                    ))}
                  </div>
                )}
              </SectionCard>
            </TabsContent>

            <TabsContent value="reports" className="mt-4">
              <RelatedReportsCard
                dlrs={customerDlrs || []}
                jsas={customerJsas || []}
                isLoading={dlrsLoading || jsasLoading}
              />
            </TabsContent>

            <TabsContent value="documents" className="mt-4">
              <SectionCard title="Documents" actions={<Button variant="outline" size="sm" className="gap-1" asChild><Link to="/documents"><FileText className="w-3.5 h-3.5" /> Open Document Vault</Link></Button>}>
                <EmptyState icon={FileText} title="No documents linked" description="Document management is available in the Document Vault. Upload and categorize documents there, then link them to this customer." className="py-6" />
              </SectionCard>
            </TabsContent>

            <TabsContent value="billing" className="mt-4">
              <div className="space-y-4">
                <SectionCard title="Financial Summary">
                  {finSummary ? (
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                      <div><p className="text-xs text-muted-foreground">Total Billed</p><p className="text-lg font-semibold">{formatCurrency(finSummary.totalBilled || 0)}</p></div>
                      <div><p className="text-xs text-muted-foreground">Total Paid</p><p className="text-lg font-semibold">{formatCurrency(finSummary.totalPaid || 0)}</p></div>
                      <div><p className="text-xs text-muted-foreground">Outstanding</p><p className="text-lg font-semibold text-amber-400">{formatCurrency(finSummary.outstandingBalance || 0)}</p></div>
                      <div><p className="text-xs text-muted-foreground">Past Due</p><p className="text-lg font-semibold text-rose-400">{formatCurrency(finSummary.pastDue || 0)}</p></div>
                    </div>
                  ) : (
                    <p className="text-sm text-muted-foreground">No financial activity yet.</p>
                  )}
                </SectionCard>
                <SectionCard title="Recent Invoices" noBodyPadding>
                  {invoices.length === 0 ? <EmptyState icon={Receipt} title="No invoices" description="No invoices for this customer yet." className="py-6" /> : (
                    <div className="divide-y divide-border">
                      {invoices.slice(0, 5).map((inv) => (
                        <Link key={inv.id} to={`/financial/invoices/${inv.id}`} className="block p-4 hover:bg-muted/30">
                          <div className="flex items-center justify-between gap-2">
                            <div className="min-w-0"><p className="text-sm font-medium truncate">{inv.invoiceNumber || "—"}</p><p className="text-xs text-muted-foreground">{formatCurrency(inv.totalAmount || 0)}</p></div>
                            <div className="text-xs text-muted-foreground shrink-0">{inv.status}</div>
                          </div>
                        </Link>
                      ))}
                    </div>
                  )}
                </SectionCard>
                <SectionCard title="Recent Estimates" noBodyPadding>
                  {estimates.length === 0 ? <EmptyState icon={FileText} title="No estimates" description="No estimates for this customer yet." className="py-6" /> : (
                    <div className="divide-y divide-border">
                      {estimates.slice(0, 5).map((est) => (
                        <Link key={est.id} to={`/financial/estimates/${est.id}`} className="block p-4 hover:bg-muted/30">
                          <div className="flex items-center justify-between gap-2">
                            <div className="min-w-0"><p className="text-sm font-medium truncate">{est.estimateNumber || "—"}</p><p className="text-xs text-muted-foreground">{formatCurrency(est.totalAmount || 0)}</p></div>
                            <div className="text-xs text-muted-foreground shrink-0">{est.status}</div>
                          </div>
                        </Link>
                      ))}
                    </div>
                  )}
                </SectionCard>
              </div>
            </TabsContent>

            <TabsContent value="activity" className="mt-4">
              <SectionCard title="Activity timeline">
                <ActivityTimeline items={workOrders.map((w) => ({ id: w.id, icon: "Radio", text: `${w.workOrderNumber} — ${w.title} (${w.status})`, time: w.updated_date || w.created_date }))} />
              </SectionCard>
            </TabsContent>
          </Tabs>
        </div>
      </div>

      <CustomerFormDialog open={editOpen} onOpenChange={setEditOpen} customer={customer} />
      <ContactFormDialog open={contactOpen} onOpenChange={setContactOpen} customerId={id} />
      <SiteFormDialog open={siteOpen} onOpenChange={setSiteOpen} customerId={id} />
    </div>
  );
}

function RecentWOList({ workOrders }) {
  if (workOrders.length === 0) return <EmptyState icon={ClipboardList} title="No work orders" description="No work orders yet." className="py-6" />;
  return (
    <div className="divide-y divide-border -m-4">
      {workOrders.map((w) => (
        <Link key={w.id} to={`/work-orders/${w.id}`} className="block p-4 hover:bg-muted/30">
          <div className="flex items-center justify-between gap-2">
            <div className="min-w-0"><p className="text-sm font-medium truncate">{w.title}</p><p className="text-xs text-muted-foreground font-mono">{w.workOrderNumber}</p></div>
            <div className="flex items-center gap-2 shrink-0"><WOPriorityBadge priority={w.priority} /><WOStatusBadge status={w.status} /></div>
          </div>
        </Link>
      ))}
    </div>
  );
}