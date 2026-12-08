import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { registerShortcut, initKeyboardShortcuts } from "./shortcutsRegistry";

// Registers the standard WorkTrace navigation + action shortcuts.
// Call once at the app root (inside AppShell).
export function useGlobalKeyboardShortcuts({ onOpenCommandPalette, onOpenShortcutHelp }) {
  const navigate = useNavigate();

  useEffect(() => {
    initKeyboardShortcuts();
    const unregs = [];

    // Navigation sequences (G then X)
    unregs.push(
      registerShortcut({
        id: "nav-dashboard",
        sequence: ["g", "d"],
        description: "Go to Dashboard",
        category: "Navigation",
        handler: () => navigate("/"),
      })
    );
    unregs.push(
      registerShortcut({
        id: "nav-work-orders",
        sequence: ["g", "w"],
        description: "Go to Work Orders",
        category: "Navigation",
        handler: () => navigate("/work-orders"),
      })
    );
    unregs.push(
      registerShortcut({
        id: "nav-customers",
        sequence: ["g", "c"],
        description: "Go to Customers",
        category: "Navigation",
        handler: () => navigate("/customers"),
      })
    );
    unregs.push(
      registerShortcut({
        id: "nav-projects",
        sequence: ["g", "p"],
        description: "Go to Projects",
        category: "Navigation",
        handler: () => navigate("/projects"),
      })
    );
    unregs.push(
      registerShortcut({
        id: "nav-inventory",
        sequence: ["g", "i"],
        description: "Go to Inventory",
        category: "Navigation",
        handler: () => navigate("/inventory"),
      })
    );
    unregs.push(
      registerShortcut({
        id: "nav-analytics",
        sequence: ["g", "a"],
        description: "Go to Analytics",
        category: "Navigation",
        handler: () => navigate("/analytics"),
      })
    );
    unregs.push(
      registerShortcut({
        id: "nav-dispatch",
        sequence: ["g", "s"],
        description: "Go to Dispatch",
        category: "Navigation",
        handler: () => navigate("/dispatch"),
      })
    );
    unregs.push(
      registerShortcut({
        id: "nav-documents",
        sequence: ["g", "o"],
        description: "Go to Documents",
        category: "Navigation",
        handler: () => navigate("/documents"),
      })
    );

    // New record sequences (N then X)
    unregs.push(
      registerShortcut({
        id: "new-work-order",
        sequence: ["n", "w"],
        description: "New Work Order",
        category: "Create",
        handler: () => navigate("/work-orders/new"),
      })
    );
    unregs.push(
      registerShortcut({
        id: "new-customer",
        sequence: ["n", "c"],
        description: "New Customer",
        category: "Create",
        handler: () => navigate("/customers"),
      })
    );
    unregs.push(
      registerShortcut({
        id: "new-project",
        sequence: ["n", "p"],
        description: "New Project",
        category: "Create",
        handler: () => navigate("/projects/new"),
      })
    );

    // Single-key shortcuts
    unregs.push(
      registerShortcut({
        id: "command-palette",
        keys: ["mod+k"],
        description: "Open Command Palette",
        category: "General",
        allowInInput: true,
        handler: () => onOpenCommandPalette?.(),
      })
    );
    unregs.push(
      registerShortcut({
        id: "search-focus",
        keys: ["slash"],
        description: "Focus search",
        category: "General",
        handler: () => {
          const search = document.querySelector('[data-search-input="true"]');
          if (search) search.focus();
        },
      })
    );
    unregs.push(
      registerShortcut({
        id: "shortcut-help",
        keys: ["question"],
        description: "Show keyboard shortcuts",
        category: "General",
        handler: () => onOpenShortcutHelp?.(),
      })
    );

    return () => unregs.forEach((unreg) => unreg());
  }, [navigate, onOpenCommandPalette, onOpenShortcutHelp]);
}