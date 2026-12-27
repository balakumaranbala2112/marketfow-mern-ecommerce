import { useEffect, useState } from "react";
import { Link, NavLink, Outlet, useLocation } from "react-router";
import {
  ArrowLeft,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  PanelLeftClose,
  PanelLeftOpen,
  Percent,
  ShoppingBag,
  Tag,
  Users,
  X,
} from "lucide-react";

import useAuthStore from "../stores/authStore.js";
import Toast from "../components/common/Toast.jsx";
import routePaths from "../routes/routePaths.js";
import { Badge } from "@/components/ui/badge.jsx";
import { Button } from "@/components/ui/button.jsx";

const adminNavItems = [
  { label: "Dashboard", path: routePaths.adminDashboard, icon: LayoutDashboard },
  { label: "Products", path: routePaths.adminProducts, icon: Package },
  { label: "Categories", path: routePaths.adminCategories, icon: Tag },
  { label: "Orders", path: routePaths.adminOrders, icon: ShoppingBag },
  { label: "Users", path: routePaths.adminUsers, icon: Users },
  { label: "Coupons", path: routePaths.adminCoupons, icon: Percent },
];

function AdminLayout() {
  const location = useLocation();
  const user = useAuthStore((state) => state.user);
  const clearAuth = useAuthStore((state) => state.clearAuth);

  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [prevPathname, setPrevPathname] = useState(location.pathname);

  if (prevPathname !== location.pathname) {
    setPrevPathname(location.pathname);
    setMobileNavOpen(false);
  }

  useEffect(() => {
    if (!mobileNavOpen) return undefined;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [mobileNavOpen]);

  const activeItem =
    adminNavItems.find((item) => location.pathname.startsWith(item.path)) ||
    adminNavItems[0];

  const sidebarWidth = sidebarCollapsed ? "md:w-[72px]" : "md:w-[260px]";
  const mainPadding = sidebarCollapsed ? "md:pl-[72px]" : "md:pl-[260px]";

  return (
    <div className="min-h-screen bg-background text-text">
      <Toast />

      {mobileNavOpen && (
        <button
          type="button"
          className="fixed inset-0 z-40 bg-text/40 backdrop-blur-[1px] md:hidden"
          aria-label="Close admin navigation"
          onClick={() => setMobileNavOpen(false)}
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-[260px] flex-col border-r border-border bg-surface transition-all duration-200 ${sidebarWidth} ${
          mobileNavOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"
        }`}
      >
        <div className="flex h-16 items-center justify-between border-b border-border px-4">
          <Link
            to={routePaths.adminDashboard}
            className="inline-flex items-center gap-2.5 overflow-hidden"
          >
            <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <ShoppingBag className="size-4" />
            </span>

            {!sidebarCollapsed && (
              <span className="min-w-0">
                <span className="block truncate text-sm font-semibold text-text">
                  MarketFlow
                </span>
                <span className="block text-[11px] text-text-muted">
                  Admin Console
                </span>
              </span>
            )}
          </Link>

          <button
            type="button"
            onClick={() => setMobileNavOpen(false)}
            className="flex size-8 items-center justify-center rounded-lg text-text-muted hover:bg-surface-subtle hover:text-text md:hidden"
            aria-label="Close navigation"
          >
            <X className="size-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-3 py-4">
          {!sidebarCollapsed && (
            <p className="px-3 text-[11px] font-medium text-text-soft">
              Operations
            </p>
          )}

          <nav className="mt-2 flex flex-col gap-1" aria-label="Admin navigation">
            {adminNavItems.map((item) => {
              const Icon = item.icon;

              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  title={sidebarCollapsed ? item.label : undefined}
                  className={({ isActive }) =>
                    `flex h-10 items-center gap-3 rounded-lg px-3 text-sm font-medium transition-colors ${
                      sidebarCollapsed ? "justify-center px-0" : ""
                    } ${
                      isActive
                        ? "bg-primary-tint text-primary"
                        : "text-text-muted hover:bg-surface-subtle hover:text-text"
                    }`
                  }
                >
                  <Icon className="size-4 shrink-0" />
                  {!sidebarCollapsed && <span>{item.label}</span>}
                </NavLink>
              );
            })}
          </nav>
        </div>

        <div className="border-t border-border p-3">
          {!sidebarCollapsed && user && (
            <div className="mb-3 flex items-center gap-2.5 rounded-lg border border-border bg-background px-3 py-2.5">
              <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary-tint text-xs font-semibold text-primary">
                {(user.name || "A").charAt(0).toUpperCase()}
              </span>
              <div className="min-w-0">
                <p className="truncate text-xs font-semibold text-text">
                  {user.name}
                </p>
                <p className="truncate text-[11px] text-text-muted">
                  {user.email}
                </p>
              </div>
            </div>
          )}

          <div className="flex flex-col gap-1">
            <Link
              to={routePaths.home}
              title={sidebarCollapsed ? "Back to Store" : undefined}
              className={`flex h-9 items-center gap-2.5 rounded-lg px-3 text-xs font-medium text-text-muted transition-colors hover:bg-surface-subtle hover:text-text ${
                sidebarCollapsed ? "justify-center px-0" : ""
              }`}
            >
              <ArrowLeft className="size-4 shrink-0" />
              {!sidebarCollapsed && <span>Back to Store</span>}
            </Link>

            <button
              type="button"
              onClick={clearAuth}
              title={sidebarCollapsed ? "Sign out" : undefined}
              className={`flex h-9 w-full items-center gap-2.5 rounded-lg px-3 text-xs font-medium text-danger transition-colors hover:bg-danger-tint ${
                sidebarCollapsed ? "justify-center px-0" : ""
              }`}
            >
              <LogOut className="size-4 shrink-0" />
              {!sidebarCollapsed && <span>Sign out</span>}
            </button>
          </div>
        </div>
      </aside>

      <div className={`flex min-h-screen flex-col transition-all duration-200 ${mainPadding}`}>
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-border bg-surface px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <Button
              type="button"
              variant="outline"
              size="icon"
              onClick={() => setMobileNavOpen(true)}
              className="md:hidden"
              aria-label="Open admin navigation"
            >
              <Menu className="size-4" />
            </Button>

            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={() => setSidebarCollapsed((c) => !c)}
              className="hidden md:inline-flex"
              aria-label={sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
            >
              {sidebarCollapsed ? (
                <PanelLeftOpen className="size-4" />
              ) : (
                <PanelLeftClose className="size-4" />
              )}
            </Button>

            <div>
              <h1 className="text-sm font-semibold text-text sm:text-base">
                {activeItem.label}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {user?.isDemo && <Badge variant="warning">Demo (Read-only)</Badge>}
            <Badge variant="success">Admin</Badge>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <div className="mx-auto max-w-[1440px]">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}

export default AdminLayout;
