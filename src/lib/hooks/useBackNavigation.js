import { useCallback } from "react";
import { useNavigate, useLocation } from "react-router-dom";

// Maps detail-route prefixes to their parent list route.
const PARENT_ROUTES = {
  "/work-orders": "/work-orders",
  "/customers": "/customers",
  "/projects": "/projects",
  "/inventory": "/inventory",
  "/warehouses": "/warehouses",
  "/vendors": "/vendors",
  "/purchase-orders": "/purchase-orders",
  "/assets": "/assets",
  "/daily-labor-reports": "/daily-labor-reports",
  "/dlr": "/daily-labor-reports",
  "/safety/jsa": "/safety",
  "/financial/estimates": "/financial/estimates",
  "/financial/invoices": "/financial/invoices",
  "/financial/change-orders": "/financial/change-orders",
  "/financial/payments": "/financial/payments",
  "/financial/credit-memos": "/financial/credit-memos",
};

function getParentRoute(pathname) {
  const sorted = Object.keys(PARENT_ROUTES).sort((a, b) => b.length - a.length);
  for (const prefix of sorted) {
    if (pathname.startsWith(prefix + "/")) return PARENT_ROUTES[prefix];
  }
  return "/";
}

// Intelligent back navigation: prefers explicit "from" state, then browser history,
// then falls back to the parent module route instead of the home page.
export function useBackNavigation(fallbackParent) {
  const navigate = useNavigate();
  const location = useLocation();

  return useCallback(() => {
    if (location.state?.from) {
      navigate(location.state.from);
      return;
    }
    if (window.history.length > 1) {
      window.history.back();
      return;
    }
    navigate(fallbackParent || getParentRoute(location.pathname));
  }, [navigate, location.pathname, location.state, fallbackParent]);
}