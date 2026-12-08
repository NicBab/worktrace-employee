import React from "react";
import { Code, BookOpen, FileJson, Terminal, Hash, Download, ExternalLink } from "lucide-react";
import PageHeader from "@/components/shared/PageHeader";
import SectionCard from "@/components/shared/SectionCard";
import EnterpriseNav from "@/components/enterprise/EnterpriseNav";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { API_RESOURCES, API_SCOPES } from "@/lib/enterprise/enterpriseConfig";

export default function DeveloperPortal() {
  return (
    <div className="flex h-full">
      <EnterpriseNav />
      <div className="flex-1 overflow-y-auto p-6 space-y-6">
        <PageHeader
          icon={Code}
          title="Developer Portal"
          description="API documentation, OpenAPI specs, SDKs, and integration guides"
          actions={
            <div className="flex gap-2">
              <Button size="sm" variant="outline"><Download className="w-3.5 h-3.5" /> OpenAPI Spec</Button>
              <Button size="sm" variant="outline"><Download className="w-3.5 h-3.5" /> Postman Collection</Button>
            </div>
          }
        />

        {/* Quick Links */}
        <SectionCard title="Documentation" description="Getting started guides and references">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {[
              { icon: BookOpen, title: "Getting Started", desc: "Authentication, first API call, and core concepts" },
              { icon: Code, title: "API Reference", desc: "Full REST API endpoint documentation" },
              { icon: Terminal, title: "Authentication", desc: "API keys, OAuth 2.0, and service accounts" },
              { icon: FileJson, title: "Webhooks", desc: "Event types, payloads, and signature verification" },
              { icon: Hash, title: "OAuth 2.0", desc: "Client registration and authorization flows" },
              { icon: Download, title: "SDKs", desc: "Official SDKs for JavaScript, Python, and more" },
            ].map((doc) => (
              <div key={doc.title} className="p-3 rounded-lg border border-border hover:border-primary/30 transition-colors cursor-pointer">
                <div className="flex items-start gap-2">
                  <div className="grid place-items-center h-8 w-8 rounded-lg bg-primary/10 text-primary shrink-0">
                    <doc.icon className="w-3.5 h-3.5" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-medium">{doc.title}</p>
                    <p className="text-[10px] text-muted-foreground mt-0.5">{doc.desc}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </SectionCard>

        {/* API Resources */}
        <SectionCard title="API Resources" description="Versioned REST API endpoints — /api/v1">
          <div className="space-y-1">
            {API_RESOURCES.map((r) => (
              <div key={r.key} className="flex items-center gap-2 p-2.5 rounded-lg border border-border">
                <Badge variant="outline" className="text-[9px] font-mono uppercase">GET</Badge>
                <code className="text-[10px] font-mono text-primary flex-1 truncate">{r.basePath}</code>
                <span className="text-xs font-medium">{r.name}</span>
                <div className="flex gap-1">
                  {r.scopes.map((s) => <Badge key={s} variant="secondary" className="text-[9px]">{s}</Badge>)}
                </div>
              </div>
            ))}
          </div>
        </SectionCard>

        {/* API Scopes */}
        <SectionCard title="API Scopes" description="Permission scopes for API access control">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
            {API_SCOPES.map((s) => (
              <div key={s.key} className="p-2 rounded-lg border border-border">
                <code className="text-[10px] font-mono text-primary">{s.key}</code>
                <p className="text-[10px] text-muted-foreground mt-0.5">{s.name}</p>
                <div className="flex items-center gap-1 mt-1">
                  {s.permissions.map((p) => <Badge key={p} variant="outline" className="text-[8px] uppercase">{p}</Badge>)}
                </div>
              </div>
            ))}
          </div>
        </SectionCard>

        {/* API Standards */}
        <SectionCard title="API Standards" description="Every endpoint supports these capabilities">
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2">
            {["Pagination", "Filtering", "Sorting", "Sparse Fields", "Includes", "Validation", "Rate Limiting", "Error Codes", "Idempotency", "Versioning", "CORS", "ETag Caching"].map((std) => (
              <div key={std} className="flex items-center gap-1.5 p-2 rounded border border-border">
                <div className="w-1.5 h-1.5 rounded-full bg-success" />
                <span className="text-[10px] font-medium">{std}</span>
              </div>
            ))}
          </div>
        </SectionCard>

        {/* Code Example */}
        <SectionCard title="Quick Start Example" description="Authenticate and make your first API call">
          <div className="rounded-lg bg-card border border-border p-4 font-mono text-[11px] overflow-x-auto">
            <pre className="text-muted-foreground">
<span className="text-success">{"# 1. Authenticate with your API key"}</span>{"\n"}
<span className="text-primary">curl</span> -X GET {"\\"}{"\n"}
{"  "}https://api.worktrace.com/api/v1/work-orders {"\\"}{"\n"}
{"  "}-H <span className="text-warning">"Authorization: Bearer wtk_your_api_key"</span> {"\\"}{"\n"}
{"  "}-H <span className="text-warning">"Content-Type: application/json"</span>{"\n\n"}
<span className="text-success">{"# 2. Response (200 OK)"}</span>{"\n"}
{"{"}{"\n"}
{"  "}<span className="text-primary">"data"</span>: [{"\n"}
{"    {"}{"\n"}
{"      "}<span className="text-primary">"id"</span>: <span className="text-warning">"wo_123"</span>,{"\n"}
{"      "}<span className="text-primary">"work_order_number"</span>: <span className="text-warning">"WO-2026-0001"</span>,{"\n"}
{"      "}<span className="text-primary">"status"</span>: <span className="text-warning">"in_progress"</span>,{"\n"}
{"      "}<span className="text-primary">"customer"</span>: {"{ "}<span className="text-primary">"id"</span>: <span className="text-warning">"cust_456"</span>, <span className="text-primary">"name"</span>: <span className="text-warning">"City of Plano"</span> {" }"}{"\n"}
{"    "}{"}"}{"\n"}
{"  "}],{"\n"}
{"  "}<span className="text-primary">"meta"</span>: {"{ "}<span className="text-primary">"page"</span>: 1, <span className="text-primary">"per_page"</span>: 50, <span className="text-primary">"total"</span>: 1 {"}"}{"\n"}
{"}"}
            </pre>
          </div>
        </SectionCard>
      </div>
    </div>
  );
}