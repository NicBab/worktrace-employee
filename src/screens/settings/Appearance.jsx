import React from "react";
import { Palette, Sun, Moon, Monitor, Check, Sidebar as SidebarIcon, Type, Maximize } from "lucide-react";
import PageHeader from "@/components/shared/PageHeader";
import SectionCard from "@/components/shared/SectionCard";
import { Button } from "@/components/ui/button";
import { useAppearance } from "@/lib/theme/ThemeContext";
import { cn } from "@/lib/utils";

const ACCENT_OPTIONS = [
  { key: "blue", label: "WorkTrace Blue", color: "#3b82f6" },
  { key: "indigo", label: "Indigo", color: "#6366f1" },
  { key: "emerald", label: "Emerald", color: "#10b981" },
  { key: "orange", label: "Orange", color: "#f97316" },
  { key: "crimson", label: "Crimson", color: "#e11d48" },
  { key: "purple", label: "Purple", color: "#a855f7" },
  { key: "graphite", label: "Graphite", color: "#6b7280" },
  { key: "teal", label: "Teal", color: "#14b8a6" },
];

const MODE_OPTIONS = [
  { key: "light", label: "Light", icon: Sun },
  { key: "dark", label: "Dark", icon: Moon },
  { key: "system", label: "System", icon: Monitor },
];

const DENSITY_OPTIONS = [
  { key: "comfortable", label: "Comfortable", description: "Larger spacing" },
  { key: "default", label: "Default", description: "Balanced" },
  { key: "compact", label: "Compact", description: "Dense layout" },
];

const SIDEBAR_OPTIONS = [
  { key: "expanded", label: "Expanded", icon: Maximize, description: "Full labels" },
  { key: "compact", label: "Compact", icon: SidebarIcon, description: "Icons + short labels" },
  { key: "collapsed", label: "Collapsed", icon: SidebarIcon, description: "Icons only" },
];

export default function Appearance() {
  const { mode, setMode, accent, setAccent, density, setDensity, sidebar, setSidebar } = useAppearance();

  return (
    <div className="space-y-6 max-w-4xl">
      <PageHeader
        title="Appearance"
        description="Customize the look and feel of your workspace. Changes apply immediately and persist across sessions."
        icon={Palette}
        breadcrumbs={[{ label: "Administration", to: "/admin/settings" }, { label: "Appearance" }]}
      />

      {/* Appearance Mode */}
      <SectionCard title="Appearance Mode" description="Choose light, dark, or follow system preference">
        <div className="grid grid-cols-3 gap-3">
          {MODE_OPTIONS.map((opt) => {
            const Icon = opt.icon;
            const active = mode === opt.key;
            return (
              <button
                key={opt.key}
                onClick={() => setMode(opt.key)}
                className={cn(
                  "flex flex-col items-center gap-2 rounded-lg border p-4 text-sm font-medium transition-colors",
                  active
                    ? "border-primary bg-primary/10 text-primary"
                    : "border-border hover:bg-accent hover:text-accent-foreground"
                )}
              >
                <Icon className="w-5 h-5" />
                {opt.label}
                {active && <Check className="w-3.5 h-3.5" />}
              </button>
            );
          })}
        </div>
      </SectionCard>

      {/* Accent Color */}
      <SectionCard title="Accent Color" description="Primary color used for buttons, links, selected navigation, focus rings, and charts">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {ACCENT_OPTIONS.map((opt) => {
            const active = accent === opt.key;
            return (
              <button
                key={opt.key}
                onClick={() => setAccent(opt.key)}
                className={cn(
                  "flex items-center gap-2.5 rounded-lg border p-3 text-sm font-medium transition-colors",
                  active
                    ? "border-primary bg-primary/10 text-primary"
                    : "border-border hover:bg-accent hover:text-accent-foreground"
                )}
              >
                <span
                  className="h-5 w-5 rounded-full ring-2 ring-offset-2 ring-offset-background shrink-0"
                  style={{ backgroundColor: opt.color, boxShadow: active ? `0 0 0 2px ${opt.color}` : undefined }}
                />
                <span className="truncate">{opt.label}</span>
                {active && <Check className="w-3.5 h-3.5 ml-auto shrink-0" />}
              </button>
            );
          })}
        </div>
      </SectionCard>

      {/* Density */}
      <SectionCard title="Interface Density" description="Control the spacing and compactness of the interface">
        <div className="grid grid-cols-3 gap-3">
          {DENSITY_OPTIONS.map((opt) => {
            const active = density === opt.key;
            return (
              <button
                key={opt.key}
                onClick={() => setDensity(opt.key)}
                className={cn(
                  "flex flex-col items-start gap-1 rounded-lg border p-3 text-sm transition-colors",
                  active
                    ? "border-primary bg-primary/10 text-primary"
                    : "border-border hover:bg-accent hover:text-accent-foreground"
                )}
              >
                <span className="font-medium">{opt.label}</span>
                <span className="text-[10px] text-muted-foreground">{opt.description}</span>
                {active && <Check className="w-3.5 h-3.5 self-end" />}
              </button>
            );
          })}
        </div>
      </SectionCard>

      {/* Sidebar Mode */}
      <SectionCard title="Sidebar Mode" description="Control how the navigation sidebar is displayed">
        <div className="grid grid-cols-3 gap-3">
          {SIDEBAR_OPTIONS.map((opt) => {
            const Icon = opt.icon;
            const active = sidebar === opt.key;
            return (
              <button
                key={opt.key}
                onClick={() => setSidebar(opt.key)}
                className={cn(
                  "flex flex-col items-center gap-2 rounded-lg border p-4 text-sm font-medium transition-colors",
                  active
                    ? "border-primary bg-primary/10 text-primary"
                    : "border-border hover:bg-accent hover:text-accent-foreground"
                )}
              >
                <Icon className="w-5 h-5" />
                {opt.label}
                <span className="text-[10px] text-muted-foreground">{opt.description}</span>
              </button>
            );
          })}
        </div>
      </SectionCard>

      {/* Live Preview */}
      <SectionCard title="Live Preview" description="This card uses primary color — change the accent to see it update">
        <div className="flex flex-wrap items-center gap-3">
          <Button>Primary Button</Button>
          <Button variant="outline">Outline Button</Button>
          <Button variant="ghost">Ghost Button</Button>
          <span className="text-sm font-medium text-primary hover:underline cursor-pointer">
            Sample Link
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-md bg-primary/10 px-2.5 py-0.5 text-xs font-semibold text-primary">
            Selected Badge
          </span>
          <span className="inline-flex items-center rounded-md border border-primary/30 bg-primary/5 px-2.5 py-0.5 text-xs font-medium text-primary">
            Focus Ring
          </span>
          <div className="flex items-center gap-2">
            <div className="h-2 w-16 rounded-full bg-primary" />
            <div className="h-2 w-10 rounded-full bg-primary/60" />
            <div className="h-2 w-6 rounded-full bg-primary/30" />
          </div>
        </div>
      </SectionCard>
    </div>
  );
}