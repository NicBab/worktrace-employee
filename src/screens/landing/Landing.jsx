import React from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import Logo from "@/components/brand/Logo";
import {
  ArrowRight, ClipboardList, Radio, HardHat, FileText, ShieldCheck,
  BarChart3, Receipt, Users, CheckCircle2, Menu,
} from "lucide-react";

const NAV_LINKS = [
  { label: "Features", href: "#features" },
  { label: "Workflow", href: "#workflow" },
  { label: "Pricing", href: "#pricing" },
  { label: "Customers", href: "#customers" },
  { label: "FAQ", href: "#faq" },
];

const WORKFLOW = [
  { icon: Radio, label: "Dispatch", desc: "Schedule and route crews intelligently." },
  { icon: ShieldCheck, label: "Safety", desc: "Job Safety Analysis with approval gates." },
  { icon: HardHat, label: "Execute", desc: "Crews execute with field-ready tools." },
  { icon: FileText, label: "Report", desc: "Daily Labor Reports with photos & GPS." },
  { icon: CheckCircle2, label: "Approve", desc: "Supervisor and customer signatures." },
  { icon: Receipt, label: "Bill", desc: "Convert approved reports to invoices." },
  { icon: BarChart3, label: "Analyze", desc: "Operational analytics across every job." },
];

const FEATURES = [
  { icon: ClipboardList, title: "Work Orders", desc: "Create, assign, and track every job end-to-end." },
  { icon: Radio, title: "Dispatch", desc: "Live crew map with status and routing." },
  { icon: FileText, title: "Daily Labor Reports", desc: "Capture hours, materials, weather, and signatures." },
  { icon: HardHat, title: "Job Safety Analysis", desc: "Hazard identification, PPE, and approval workflows." },
  { icon: Users, title: "Customers & Projects", desc: "Organize work by customer and project." },
  { icon: BarChart3, title: "Analytics", desc: "Revenue, utilization, and labor insights." },
];

export default function Landing() {
  return (
    <div className="min-h-screen bg-background">
      {/* Marketing header */}
      <header className="sticky top-0 z-40 border-b border-border bg-background/80 backdrop-blur">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <Logo />
          <nav className="hidden md:flex items-center gap-7">
            {NAV_LINKS.map((l) => (
              <a key={l.label} href={l.href} className="text-sm text-muted-foreground hover:text-foreground transition-colors">{l.label}</a>
            ))}
          </nav>
          <div className="flex items-center gap-2">
            <Button asChild variant="ghost" size="sm" className="hidden sm:inline-flex"><Link to="/login">Sign in</Link></Button>
            <Button asChild size="sm"><Link to="/register">Start free trial <ArrowRight className="w-3.5 h-3.5 ml-1" /></Link></Button>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden border-b border-border">
        <div className="absolute inset-0 bg-gradient-to-b from-primary/10 to-transparent" />
        <div className="absolute inset-0 opacity-[0.03]" style={{ backgroundImage: "linear-gradient(hsl(var(--foreground)) 1px, transparent 1px), linear-gradient(90deg, hsl(var(--foreground)) 1px, transparent 1px)", backgroundSize: "48px 48px" }} />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-20 md:py-28 text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-primary/20 bg-primary/10 px-3 py-1 text-xs font-medium text-primary mb-6">
            <ShieldCheck className="w-3 h-3" /> Built for industrial field operations
          </span>
          <h1 className="text-4xl md:text-6xl font-semibold tracking-tight leading-[1.05] max-w-4xl mx-auto">
            Every Job. Every Hour.<br />Every Document. <span className="text-primary">Tracked.</span>
          </h1>
          <p className="mt-6 text-base md:text-lg text-muted-foreground max-w-2xl mx-auto leading-relaxed">
            WorkTrace connects the entire field-service lifecycle into one auditable system —
            from dispatch to safety, reporting, approval, billing, and analytics.
          </p>
          <div className="mt-8 flex items-center justify-center gap-3">
            <Button asChild size="lg"><Link to="/register">Start 14-day free trial <ArrowRight className="w-4 h-4 ml-1" /></Link></Button>
            <Button asChild size="lg" variant="outline"><Link to="/login">Sign in</Link></Button>
          </div>
          <p className="mt-4 text-xs text-muted-foreground">No credit card required · Cancel anytime</p>
        </div>
      </section>

      {/* Workflow */}
      <section id="workflow" className="border-b border-border">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16">
          <div className="text-center mb-12">
            <h2 className="text-2xl md:text-3xl font-semibold tracking-tight">One lifecycle, fully auditable</h2>
            <p className="mt-3 text-muted-foreground max-w-2xl mx-auto">From the first dispatch to the final invoice — every step connected.</p>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-3">
            {WORKFLOW.map((step, i) => (
              <div key={step.label} className="wt-surface p-4 text-center">
                <div className="grid place-items-center h-10 w-10 rounded-xl bg-primary/10 text-primary ring-1 ring-primary/20 mx-auto mb-3">
                  <step.icon className="w-4 h-4" />
                </div>
                <p className="text-sm font-medium">{step.label}</p>
                <p className="text-xs text-muted-foreground mt-1">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="border-b border-border">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16">
          <div className="text-center mb-12">
            <h2 className="text-2xl md:text-3xl font-semibold tracking-tight">Everything your field operation needs</h2>
            <p className="mt-3 text-muted-foreground max-w-2xl mx-auto">A modular platform that grows with your team.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {FEATURES.map((f) => (
              <div key={f.title} className="wt-surface p-6">
                <div className="grid place-items-center h-10 w-10 rounded-xl bg-primary/10 text-primary ring-1 ring-primary/20 mb-4">
                  <f.icon className="w-4 h-4" />
                </div>
                <h3 className="text-sm font-semibold">{f.title}</h3>
                <p className="text-sm text-muted-foreground mt-1.5">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing teaser */}
      <section id="pricing" className="border-b border-border">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 py-16 text-center">
          <h2 className="text-2xl md:text-3xl font-semibold tracking-tight">Plans that scale with your crew</h2>
          <p className="mt-3 text-muted-foreground">Starting at $99/month with a 14-day free trial.</p>
          <div className="mt-8 grid grid-cols-2 md:grid-cols-4 gap-3">
            {[["Starter", 99, 2], ["Business", 189, 5], ["Pro", 299, 10], ["Enterprise", 499, 15]].map(([name, price, users]) => (
              <div key={name} className="wt-surface p-5">
                <p className="text-sm font-medium">{name}</p>
                <p className="text-2xl font-semibold mt-2">${price}<span className="text-xs text-muted-foreground font-normal">/mo</span></p>
                <p className="text-xs text-muted-foreground mt-1">{users} users included</p>
                {name === "Enterprise" && (
                  <p className="text-[11px] text-muted-foreground mt-0.5">+ $15/user/mo additional</p>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="border-b border-border">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16 text-center">
          <h2 className="text-2xl md:text-3xl font-semibold tracking-tight">Ready to trace every job?</h2>
          <p className="mt-3 text-muted-foreground">Start your free trial today. No credit card required.</p>
          <Button asChild size="lg" className="mt-6"><Link to="/register">Get started <ArrowRight className="w-4 h-4 ml-1" /></Link></Button>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10 flex flex-col md:flex-row items-center justify-between gap-4">
          <Logo />
          <p className="text-xs text-muted-foreground">© {new Date().getFullYear()} WorkTrace. All rights reserved.</p>
          <div className="flex items-center gap-5 text-xs text-muted-foreground">
            <span className="text-muted-foreground/60 hover:text-foreground cursor-default">Privacy</span>
                    <span className="text-muted-foreground/60 hover:text-foreground cursor-default">Terms</span>
                    <span className="text-muted-foreground/60 hover:text-foreground cursor-default">Contact</span>
          </div>
        </div>
      </footer>
    </div>
  );
}