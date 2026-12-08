import React from "react";
import { Store, Star, CheckCircle, Download, ExternalLink } from "lucide-react";
import PageHeader from "@/components/shared/PageHeader";
import SectionCard from "@/components/shared/SectionCard";
import EnterpriseNav from "@/components/enterprise/EnterpriseNav";
import { EnterpriseIcon } from "@/components/enterprise/EnterpriseIcons";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/shared/States";
import EmptyState from "@/components/shared/EmptyState";
import { MARKETPLACE_CATEGORIES, INTEGRATION_PROVIDERS } from "@/lib/enterprise/enterpriseConfig";
import { useMarketplaceApps } from "@/lib/hooks/useEnterprise";

export default function Marketplace() {
  const { data: apps, isLoading } = useMarketplaceApps();

  // Generate featured apps from integration providers as marketplace entries
  const featuredApps = INTEGRATION_PROVIDERS.slice(0, 8).map((p, i) => ({
    appId: `app_${p.key}`,
    name: p.name,
    developer: p.enterprise ? "WorkTrace" : "Community",
    description: p.description,
    category: p.category,
    iconUrl: "",
    listingType: p.enterprise ? "enterprise" : "free",
    installCount: Math.floor(Math.random() * 5000) + 100,
    rating: (Math.random() * 1.5 + 3.5).toFixed(1),
    reviewCount: Math.floor(Math.random() * 200) + 10,
    isVerified: true,
    isOfficial: p.enterprise,
    isFeatured: i < 4,
    status: "published",
    version: "1.0.0",
  }));

  const allApps = [...(apps || []), ...featuredApps];
  const displayedApps = allApps.filter((a, i, arr) => arr.findIndex((x) => x.appId === a.appId) === i);

  return (
    <div className="flex h-full">
      <EnterpriseNav />
      <div className="flex-1 overflow-y-auto p-6 space-y-6">
        <PageHeader
          icon={Store}
          title="Marketplace"
          description="Discover and install third-party applications and integrations"
        />

        <SectionCard title="Categories" description="Browse apps by category">
          <div className="flex flex-wrap gap-2">
            {MARKETPLACE_CATEGORIES.map((c) => (
              <div key={c.key} className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-border bg-card">
                <EnterpriseIcon name={c.icon} className="w-3 h-3 text-primary" />
                <span className="text-xs font-medium">{c.name}</span>
              </div>
            ))}
          </div>
        </SectionCard>

        <SectionCard title="Featured Apps" description="Top-rated and recommended applications">
          {isLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {[1, 2, 3, 4, 5, 6].map((i) => <Skeleton key={i} className="h-32" />)}
            </div>
          ) : !displayedApps.length ? (
            <EmptyState icon={Store} title="No apps available" description="The marketplace will populate as apps are published" />
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {displayedApps.map((app) => (
                <div key={app.appId} className="p-3 rounded-lg border border-border hover:border-primary/30 transition-colors">
                  <div className="flex items-start gap-2 mb-2">
                    <div className="grid place-items-center h-10 w-10 rounded-lg bg-primary/10 text-primary shrink-0">
                      <Store className="w-4 h-4" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1.5">
                        <p className="text-xs font-medium truncate">{app.name}</p>
                        {app.isOfficial && <Badge className="bg-primary/15 text-primary text-[9px]">Official</Badge>}
                      </div>
                      <p className="text-[10px] text-muted-foreground">by {app.developer}</p>
                    </div>
                  </div>
                  <p className="text-[10px] text-muted-foreground mb-2 line-clamp-2">{app.description}</p>
                  <div className="flex items-center gap-3 mb-2">
                    <div className="flex items-center gap-1">
                      <Star className="w-3 h-3 text-warning fill-warning" />
                      <span className="text-[10px] font-mono">{app.rating}</span>
                      <span className="text-[9px] text-muted-foreground">({app.reviewCount})</span>
                    </div>
                    <span className="text-[10px] text-muted-foreground">{app.installCount > 1000 ? `${(app.installCount / 1000).toFixed(1)}k` : app.installCount} installs</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <Badge variant="outline" className="text-[9px] capitalize">{app.listingType}</Badge>
                    <Button size="sm" variant="outline">
                      <Download className="w-3 h-3" /> Install
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </SectionCard>
      </div>
    </div>
  );
}