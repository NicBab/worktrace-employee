import React from "react";
import { useNavigate } from "react-router-dom";
import { Search, Sun, Moon, Menu, Plus, Command } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useTheme } from "@/lib/theme/ThemeContext";
import { useOrg } from "@/lib/org/OrgContext";
import OrgSwitcher from "./OrgSwitcher";
import UserMenu from "./UserMenu";
import NotificationDrawer from "./NotificationDrawer";

export default function Topbar({ onOpenMobileNav, onOpenCommand }) {
  const { theme, toggleTheme } = useTheme();
  const { activeOrg } = useOrg();
  const navigate = useNavigate();

  return (
    <header className="sticky top-0 z-30 flex h-14 items-center gap-2 border-b border-border bg-background/80 backdrop-blur px-3 md:px-4">
      <Button
        variant="ghost"
        size="icon"
        className="h-9 w-9 lg:hidden"
        onClick={onOpenMobileNav}
        aria-label="Open navigation"
      >
        <Menu className="w-4 h-4" />
      </Button>

      <div className="hidden md:block">
        <OrgSwitcher />
      </div>

      <button
        onClick={onOpenCommand}
        className="ml-auto hidden md:flex items-center gap-2 h-9 w-56 rounded-lg border border-border bg-muted/30 px-3 text-sm text-muted-foreground hover:bg-muted/60 transition-colors"
      >
        <Search className="w-3.5 h-3.5" />
        <span className="flex-1 text-left">Search…</span>
        <kbd className="inline-flex items-center gap-0.5 rounded border border-border bg-background px-1 py-0.5 text-[10px]">
          <Command className="w-2.5 h-2.5" />K
        </kbd>
      </button>

      <Button
        variant="ghost"
        size="icon"
        className="h-9 w-9 md:hidden ml-auto"
        onClick={onOpenCommand}
        aria-label="Search"
      >
        <Search className="w-4 h-4" />
      </Button>

      <Button
        variant="ghost"
        size="icon"
        className="h-9 w-9 hover:bg-accent"
        onClick={toggleTheme}
        aria-label="Toggle theme"
      >
        {theme === "dark" ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
      </Button>

      <NotificationDrawer />

      <div className="hidden sm:block">
        <Button size="sm" className="h-9 gap-1.5" onClick={() => navigate("/work-orders")}>
          <Plus className="w-3.5 h-3.5" /> <span className="hidden lg:inline">Create Work Order</span><span className="lg:hidden">New</span>
        </Button>
      </div>

      <div className="h-5 w-px bg-border mx-0.5 hidden sm:block" />

      <UserMenu />
    </header>
  );
}