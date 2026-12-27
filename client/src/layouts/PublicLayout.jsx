import { useState } from "react";
import { Link, Outlet, useLocation, useNavigate } from "react-router";
import {
  ChevronDown,
  Heart,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  Search,
  ShoppingCart,
  User,
  X,
} from "lucide-react";

import routePaths from "../routes/routePaths.js";
import useAuthStore from "../stores/authStore.js";
import { useCart } from "../features/cart/hooks/useCart.js";
import { useCategories } from "../features/categories/hooks/useCategories.js";

import Toast from "../components/common/Toast.jsx";
import BrandMark from "../components/common/BrandMark.jsx";
import { Button } from "@/components/ui/button.jsx";
import { Input } from "@/components/ui/input.jsx";
import { Badge } from "@/components/ui/badge.jsx";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu.jsx";

const navItems = [
  { label: "Home", path: routePaths.home },
  { label: "Products", path: routePaths.products },
  { label: "Deals", path: `${routePaths.products}?isFeatured=true` },
];

const footerShopLinks = [
  { label: "All products", to: routePaths.products },
  { label: "Featured products", to: `${routePaths.products}?isFeatured=true` },
  { label: "New arrivals", to: `${routePaths.products}?sort=-createdAt` },
];

const footerAccountLinks = [
  { label: "Profile", to: routePaths.profile },
  { label: "Orders", to: routePaths.orders },
  { label: "Wishlist", to: routePaths.wishlist },
  { label: "Cart", to: routePaths.cart },
];

function PublicLayout() {
  const navigate = useNavigate();
  const location = useLocation();

  const user = useAuthStore((state) => state.user);
  const clearAuth = useAuthStore((state) => state.clearAuth);
  const { data: cart } = useCart();
  const { data: categories = [] } = useCategories();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const locationKey = `${location.pathname}${location.search}`;
  const [prevLocationKey, setPrevLocationKey] = useState(locationKey);
  if (prevLocationKey !== locationKey) {
    setPrevLocationKey(locationKey);
    setMobileMenuOpen(false);
  }

  const cartCount =
    cart?.items?.reduce(
      (total, item) => total + Number(item.quantity || 0),
      0,
    ) || 0;

  function handleSearchSubmit(event) {
    event.preventDefault();
    const trimmed = searchQuery.trim();
    if (trimmed) {
      navigate(`${routePaths.products}?search=${encodeURIComponent(trimmed)}`);
    } else {
      navigate(routePaths.products);
    }
    setMobileMenuOpen(false);
  }

  function handleLogout() {
    clearAuth();
    navigate(routePaths.home);
  }

  const isNavActive = (path) => {
    if (path === routePaths.home) {
      return location.pathname === "/";
    }
    if (path.includes("isFeatured=true")) {
      return (
        location.pathname === routePaths.products &&
        location.search.includes("isFeatured=true")
      );
    }
    return (
      location.pathname === path &&
      !location.search.includes("isFeatured=true")
    );
  };

  return (
    <div className="flex min-h-screen flex-col bg-background text-text">
      <Toast />

      <header className="sticky top-0 z-40 border-b border-border bg-surface">
        <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-6">
            <BrandMark />

            <nav
              className="hidden items-center gap-1 lg:flex"
              aria-label="Main navigation"
            >
              {navItems.map((item) => {
                const active = isNavActive(item.path);
                return (
                  <Link
                    key={item.label}
                    to={item.path}
                    className={`rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                      active
                        ? "bg-primary-tint text-primary"
                        : "text-text-muted hover:bg-surface-subtle hover:text-text"
                    }`}
                  >
                    {item.label}
                  </Link>
                );
              })}

              {categories.length > 0 && (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <button
                      type="button"
                      className="inline-flex items-center gap-1 rounded-lg px-3 py-2 text-sm font-medium text-text-muted transition-colors hover:bg-surface-subtle hover:text-text"
                    >
                      Categories
                      <ChevronDown className="size-4" />
                    </button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="start" className="w-56">
                    <DropdownMenuGroup>
                      {categories.slice(0, 8).map((cat) => (
                        <DropdownMenuItem key={cat._id} asChild>
                          <Link to={`${routePaths.products}?category=${cat._id}`}>
                            {cat.name}
                          </Link>
                        </DropdownMenuItem>
                      ))}
                    </DropdownMenuGroup>
                    <DropdownMenuSeparator />
                    <DropdownMenuGroup>
                      <DropdownMenuItem asChild>
                        <Link
                          to={routePaths.products}
                          className="font-medium text-primary"
                        >
                          All categories
                        </Link>
                      </DropdownMenuItem>
                    </DropdownMenuGroup>
                  </DropdownMenuContent>
                </DropdownMenu>
              )}
            </nav>
          </div>

          <form
            onSubmit={handleSearchSubmit}
            className="hidden max-w-md flex-1 items-center gap-2 md:flex"
            role="search"
          >
            <div className="relative w-full">
              <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-text-soft" />
              <Input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search products..."
                aria-label="Search products"
                className="pl-9"
              />
            </div>
          </form>

          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              asChild
              className="relative gap-2"
            >
              <Link to={routePaths.cart} aria-label={`Cart (${cartCount} items)`}>
                <ShoppingCart className="size-4" />
                <span className="hidden sm:inline">Cart</span>
                {cartCount > 0 && (
                  <Badge variant="primary" className="px-1.5 py-0 text-[11px]">
                    {cartCount}
                  </Badge>
                )}
              </Link>
            </Button>

            {user ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" size="sm" className="gap-2">
                    <User className="size-4" />
                    <span className="hidden max-w-[110px] truncate sm:inline">
                      {user.name}
                    </span>
                    <ChevronDown className="size-3.5 text-text-muted" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-52">
                  <div className="px-2.5 py-2">
                    <p className="truncate text-sm font-medium text-text">
                      {user.name}
                    </p>
                    <p className="truncate text-xs text-text-muted">
                      {user.email}
                    </p>
                  </div>
                  <DropdownMenuSeparator />
                  <DropdownMenuGroup>
                    {user.role === "admin" && (
                      <DropdownMenuItem asChild>
                        <Link to={routePaths.adminDashboard}>
                          <LayoutDashboard className="size-4" />
                          Admin dashboard
                        </Link>
                      </DropdownMenuItem>
                    )}
                    <DropdownMenuItem asChild>
                      <Link to={routePaths.profile}>
                        <User className="size-4" />
                        Profile
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                      <Link to={routePaths.orders}>
                        <Package className="size-4" />
                        Orders
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                      <Link to={routePaths.wishlist}>
                        <Heart className="size-4" />
                        Wishlist
                      </Link>
                    </DropdownMenuItem>
                  </DropdownMenuGroup>
                  <DropdownMenuSeparator />
                  <DropdownMenuGroup>
                    <DropdownMenuItem
                      onClick={handleLogout}
                      className="text-danger focus:bg-danger-tint focus:text-danger"
                    >
                      <LogOut className="size-4" />
                      Sign out
                    </DropdownMenuItem>
                  </DropdownMenuGroup>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <div className="hidden items-center gap-2 sm:flex">
                <Button variant="ghost" size="sm" asChild>
                  <Link to={routePaths.login}>Sign in</Link>
                </Button>
                <Button size="sm" asChild>
                  <Link to={routePaths.register}>Get started</Link>
                </Button>
              </div>
            )}

            <Button
              type="button"
              variant="outline"
              size="icon"
              className="lg:hidden"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
              aria-expanded={mobileMenuOpen}
            >
              {mobileMenuOpen ? <X className="size-4" /> : <Menu className="size-4" />}
            </Button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="border-t border-border bg-surface px-4 py-4 lg:hidden">
            <form onSubmit={handleSearchSubmit} className="mb-4 flex gap-2" role="search">
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-text-soft" />
                <Input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search products..."
                  className="pl-9"
                />
              </div>
              <Button type="submit" size="md">
                Search
              </Button>
            </form>

            <nav className="flex flex-col gap-1" aria-label="Mobile navigation">
              {navItems.map((item) => (
                <Link
                  key={item.label}
                  to={item.path}
                  className={`rounded-lg px-3 py-2 text-sm font-medium ${
                    isNavActive(item.path)
                      ? "bg-primary-tint text-primary"
                      : "text-text-muted hover:bg-surface-subtle hover:text-text"
                  }`}
                >
                  {item.label}
                </Link>
              ))}
            </nav>

            {categories.length > 0 && (
              <div className="mt-4 border-t border-border pt-3">
                <p className="px-3 text-xs font-medium text-text-soft">
                  Categories
                </p>
                <div className="mt-2 grid grid-cols-2 gap-1">
                  {categories.slice(0, 6).map((cat) => (
                    <Link
                      key={cat._id}
                      to={`${routePaths.products}?category=${cat._id}`}
                      className="rounded-lg px-3 py-1.5 text-sm text-text-muted hover:bg-surface-subtle hover:text-text"
                    >
                      {cat.name}
                    </Link>
                  ))}
                </div>
              </div>
            )}

            {!user && (
              <div className="mt-4 flex gap-2 border-t border-border pt-4 sm:hidden">
                <Button variant="outline" className="flex-1" asChild>
                  <Link to={routePaths.login}>Sign in</Link>
                </Button>
                <Button className="flex-1" asChild>
                  <Link to={routePaths.register}>Get started</Link>
                </Button>
              </div>
            )}
          </div>
        )}
      </header>

      <div className="flex-1">
        <Outlet />
      </div>

      <footer className="border-t border-border bg-surface">
        <div className="mx-auto max-w-[1440px] px-4 py-10 sm:px-6 lg:px-8">
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            <div className="sm:col-span-2">
              <BrandMark />
              <p className="mt-3 max-w-sm text-sm leading-6 text-text-muted">
                Modern commerce platform built for fast discovery, transparent
                checkout, and reliable order tracking.
              </p>
            </div>

            <div>
              <h3 className="text-sm font-semibold text-text">Shop</h3>
              <ul className="mt-3 flex flex-col gap-2">
                {footerShopLinks.map((item) => (
                  <li key={item.label}>
                    <Link
                      to={item.to}
                      className="text-sm text-text-muted transition-colors hover:text-primary"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="text-sm font-semibold text-text">Account</h3>
              <ul className="mt-3 flex flex-col gap-2">
                {footerAccountLinks.map((item) => (
                  <li key={item.label}>
                    <Link
                      to={item.to}
                      className="text-sm text-text-muted transition-colors hover:text-primary"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="mt-8 flex flex-col items-start justify-between gap-2 border-t border-border pt-6 text-xs text-text-soft sm:flex-row sm:items-center">
            <p>© {new Date().getFullYear()} MarketFlow. All rights reserved.</p>
            <p>Built with React, Express, and MongoDB.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default PublicLayout;
