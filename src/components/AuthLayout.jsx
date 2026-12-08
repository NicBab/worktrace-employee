import React from "react";
import Logo from "@/components/brand/Logo";
import { Link } from "react-router-dom";

// WorkTrace branded premium auth layout. Preserves the AuthLayout props contract
// (icon, title, subtitle, footer, children) used by the platform auth pages.
export default function AuthLayout({ icon: Icon, title, subtitle, footer, children }) {
  return (
    <div className="min-h-screen flex bg-background">
      {/* Brand panel */}
      <div className="hidden lg:flex lg:w-1/2 relative flex-col justify-between p-10 overflow-hidden border-r border-border">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-transparent to-transparent" />
        <div
          className="absolute inset-0 opacity-[0.04]"
          style={{
            backgroundImage:
              "linear-gradient(hsl(var(--foreground)) 1px, transparent 1px), linear-gradient(90deg, hsl(var(--foreground)) 1px, transparent 1px)",
            backgroundSize: "44px 44px",
          }}
        />
        <div className="relative z-10">
          <Link to="/"><Logo size="lg" /></Link>
        </div>
        <div className="relative z-10 max-w-md">
          <h2 className="text-3xl font-semibold tracking-tight leading-tight">
            Every Job. Every Hour.<br />Every Document. Tracked.
          </h2>
          <p className="text-sm text-muted-foreground mt-4 leading-relaxed">
            WorkTrace connects the entire field-service lifecycle into one auditable system —
            from dispatch to safety, reporting, approval, billing, and analytics.
          </p>
          <div className="mt-8 flex flex-wrap gap-2">
            {["Dispatch", "Safety", "Execute", "Report", "Approve", "Bill", "Analyze"].map((step, i) => (
              <span key={step} className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card/60 px-2.5 py-1 text-xs text-muted-foreground">
                <span className="w-1.5 h-1.5 rounded-full bg-primary/70" />
                {step}
              </span>
            ))}
          </div>
        </div>
        <p className="relative z-10 text-xs text-muted-foreground/70">
          © {new Date().getFullYear()} WorkTrace. All rights reserved.
        </p>
      </div>

      {/* Form panel */}
      <div className="flex flex-1 items-center justify-center px-4 py-10">
        <div className="w-full max-w-sm">
          <div className="lg:hidden mb-8 flex justify-center">
            <Logo size="md" />
          </div>
          <div className="text-center mb-7">
            {Icon && (
              <div className="inline-grid place-items-center w-11 h-11 rounded-xl bg-primary/10 text-primary ring-1 ring-primary/20 mb-4">
                <Icon className="w-5 h-5" aria-hidden="true" />
              </div>
            )}
            <h1 className="text-xl font-semibold tracking-tight text-foreground">{title}</h1>
            {subtitle && <p className="text-sm text-muted-foreground mt-1.5">{subtitle}</p>}
          </div>
          <div className="bg-card rounded-xl border border-border p-6 shadow-[0_1px_2px_0_rgba(0,0,0,0.3),0_8px_24px_-12px_rgba(0,0,0,0.5)]">
            {children}
          </div>
          {footer && <p className="text-center text-sm text-muted-foreground mt-5">{footer}</p>}
          <p className="text-center text-xs text-muted-foreground/60 mt-6">
            By continuing you agree to the{" "}
            <span className="text-muted-foreground">Terms</span> and{" "}
                      <span className="text-muted-foreground">Privacy Policy</span>.
          </p>
        </div>
      </div>
    </div>
  );
}