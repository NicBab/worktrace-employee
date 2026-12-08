import React from "react";
import { useSearchParams } from "react-router-dom";
import { FolderOpen, FileText, ShieldCheck } from "lucide-react";
import PageHeader from "@/components/shared/PageHeader";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import PortalDocumentList from "@/components/portal/PortalDocumentList";
import PortalReportList from "@/components/portal/PortalReportList";

const TABS = [
  { key: "documents", label: "Documents", icon: FolderOpen },
  { key: "dlr", label: "Daily Labor Reports", icon: FileText },
  { key: "jsa", label: "Job Safety Reports", icon: ShieldCheck },
];

export default function PortalDocuments() {
  const [params, setParams] = useSearchParams();
  const requested = params.get("tab");
  const tab = TABS.some((t) => t.key === requested) ? requested : "documents";

  return (
    <div className="space-y-4 max-w-5xl">
      <PageHeader
        title="Documents"
        description="View shared documents, review reports, and sign off as the customer representative"
        icon={FolderOpen}
      />

      <Tabs value={tab} onValueChange={(v) => setParams(v === "documents" ? {} : { tab: v }, { replace: true })}>
        <TabsList className="bg-muted/40 h-auto p-1 flex w-full sm:w-auto overflow-x-auto justify-start">
          {TABS.map(({ key, label, icon: Icon }) => (
            <TabsTrigger key={key} value={key} className="text-xs gap-1.5 whitespace-nowrap flex-none">
              <Icon className="w-3.5 h-3.5" /> {label}
            </TabsTrigger>
          ))}
        </TabsList>

        <TabsContent value="documents" className="mt-4">
          <PortalDocumentList />
        </TabsContent>
        <TabsContent value="dlr" className="mt-4">
          <PortalReportList type="dlr" />
        </TabsContent>
        <TabsContent value="jsa" className="mt-4">
          <PortalReportList type="jsa" />
        </TabsContent>
      </Tabs>
    </div>
  );
}