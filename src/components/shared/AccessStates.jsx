import React from "react";
import { Lock, ArrowUpRight } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";

export function UpgradePrompt({ title = "Upgrade to unlock", description, featureLabel, className }) {
  return (
    <div className={className}>
      <div className="wt-surface p-6 flex flex-col items-center text-center max-w-md mx-auto">
        <div className="grid place-items-center h-11 w-11 rounded-xl bg-primary/10 text-primary ring-1 ring-primary/20 mb-4">
          <Lock className="w-5 h-5" />
        </div>
        <h3 className="text-sm font-medium">{title}</h3>
        <p className="text-xs text-muted-foreground mt-1.5 max-w-xs">
          {description || `${featureLabel || "This module"} is available on a higher plan. Upgrade your subscription to enable it.`}
        </p>
        <Button asChild size="sm" className="mt-4">
          <Link to="/admin/subscription">
            View plans <ArrowUpRight className="w-3.5 h-3.5 ml-1" />
          </Link>
        </Button>
      </div>
    </div>
  );
}

export function PermissionDenied({ title = "Permission required", description }) {
  return (
    <div className="wt-surface p-6 flex flex-col items-center text-center max-w-md mx-auto">
      <div className="grid place-items-center h-11 w-11 rounded-xl bg-amber-500/10 text-amber-400 ring-1 ring-amber-500/20 mb-4">
        <Lock className="w-5 h-5" />
      </div>
      <h3 className="text-sm font-medium">{title}</h3>
      <p className="text-xs text-muted-foreground mt-1.5 max-w-xs">
        {description || "You don't have permission to access this area. Contact your organization administrator."}
      </p>
    </div>
  );
}