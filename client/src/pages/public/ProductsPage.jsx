import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router";
import {
  Check,
  Filter,
  Search,
  ShoppingBag,
  SlidersHorizontal,
  X,
} from "lucide-react";

import { useProducts } from "../../features/products/hooks/useProducts.js";
import { useCategories } from "../../features/categories/hooks/useCategories.js";

import Pagination from "../../components/common/Pagination.jsx";
import EmptyState from "../../components/common/EmptyState.jsx";
import ProductCard from "../../components/home/ProductCard.jsx";
import { Button } from "@/components/ui/button.jsx";
import { Input } from "@/components/ui/input.jsx";
import { Badge } from "@/components/ui/badge.jsx";
import { Skeleton } from "@/components/ui/skeleton.jsx";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select.jsx";

function ProductsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [showFilters, setShowFilters] = useState(false);

  const page = Number(searchParams.get("page")) || 1;
  const search = searchParams.get("search") || "";
  const category = searchParams.get("category") || "";
  const sort = searchParams.get("sort") || "-createdAt";
  const minPrice = searchParams.get("minPrice") || "";
  const maxPrice = searchParams.get("maxPrice") || "";
  const isFeatured = searchParams.get("isFeatured") || "";

  const [searchInput, setSearchInput] = useState(search);
  const [prevSearch, setPrevSearch] = useState(search);

  if (prevSearch !== search) {
    setPrevSearch(search);
    setSearchInput(search);
  }

  useEffect(() => {
    if (!showFilters) return undefined;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [showFilters]);

  const requestParams = {
    page,
    limit: 12,
    isActive: "true",
  };
  if (search) requestParams.search = search;
  if (category) requestParams.category = category;
  if (minPrice) requestParams.minPrice = minPrice;
  if (maxPrice) requestParams.maxPrice = maxPrice;
  if (isFeatured) requestParams.isFeatured = isFeatured;

  if (sort) {
    if (sort.startsWith("-")) {
      requestParams.sort = sort.slice(1);
      requestParams.order = "desc";
    } else {
      requestParams.sort = sort;
      requestParams.order = "asc";
    }
  }

  const { data, isLoading } = useProducts(requestParams);
  const { data: categories } = useCategories();

  const products = data?.products || [];
  const totalPages = data?.meta?.pagination?.totalPages || 1;
  const resultCount =
    data?.meta?.pagination?.totalItems ??
    data?.meta?.pagination?.totalProducts ??
    data?.meta?.count ??
    products.length;

  const selectedCategory = useMemo(
    () => categories?.find((item) => item._id === category),
    [categories, category],
  );

  const activeFilterCount = [
    search,
    category,
    minPrice,
    maxPrice,
    isFeatured,
  ].filter(Boolean).length;
  const hasFilters = activeFilterCount > 0;

  function updateParam(key, value) {
    const nextParams = new URLSearchParams(searchParams);
    if (value) {
      nextParams.set(key, value);
    } else {
      nextParams.delete(key);
    }
    if (key !== "page") {
      nextParams.set("page", "1");
    }
    setSearchParams(nextParams);
  }

  function handleSearch(event) {
    event.preventDefault();
    updateParam("search", searchInput.trim());
  }

  function clearFilters() {
    const nextParams = new URLSearchParams();
    if (sort && sort !== "-createdAt") {
      nextParams.set("sort", sort);
    }
    setSearchParams(nextParams);
    setSearchInput("");
    setShowFilters(false);
  }

  return (
    <main className="min-h-screen bg-background">
      <section className="border-b border-border bg-surface">
        <div className="mx-auto max-w-[1440px] px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-xs font-medium text-primary">
                MarketFlow Catalog
              </p>
              <h1 className="mt-1 text-2xl font-semibold tracking-tight text-text sm:text-3xl">
                {selectedCategory ? selectedCategory.name : "All products"}
              </h1>
              <p className="mt-1 text-sm text-text-muted">
                Browse curated products with category, price, and sort filters.
              </p>
            </div>

            <div className="inline-flex w-fit items-center gap-2 rounded-lg border border-border bg-background px-3.5 py-2 text-sm text-text-muted">
              <ShoppingBag className="size-4 text-primary" />
              <span>
                <strong className="font-semibold text-text">
                  {isLoading ? "..." : resultCount}
                </strong>{" "}
                {resultCount === 1 ? "product" : "products"}
              </span>
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-[1440px] px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
        <div className="grid gap-6 md:grid-cols-[260px_minmax(0,1fr)] lg:gap-8">
          <aside className="hidden md:block">
            <div className="sticky top-20 rounded-xl border border-border bg-surface p-5 shadow-xs">
              <FilterContent
                categories={categories}
                category={category}
                minPrice={minPrice}
                maxPrice={maxPrice}
                isFeatured={isFeatured}
                hasFilters={hasFilters}
                updateParam={updateParam}
                clearFilters={clearFilters}
              />
            </div>
          </aside>

          <section className="min-w-0">
            <div className="rounded-xl border border-border bg-surface p-4 shadow-xs">
              <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                <form
                  onSubmit={handleSearch}
                  className="flex flex-1 items-center gap-2"
                  role="search"
                >
                  <div className="relative flex-1">
                    <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-text-soft" />
                    <Input
                      type="search"
                      value={searchInput}
                      onChange={(e) => setSearchInput(e.target.value)}
                      placeholder="Search by product name or keyword..."
                      aria-label="Search products"
                      className="pl-9"
                    />
                  </div>
                  <Button type="submit" size="md">
                    Search
                  </Button>
                </form>

                <div className="flex items-center gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setShowFilters(true)}
                    className="flex-1 md:hidden"
                  >
                    <SlidersHorizontal className="size-4 text-primary" />
                    Filters
                    {hasFilters && (
                      <Badge variant="primary" className="px-1.5 py-0 text-[11px]">
                        {activeFilterCount}
                      </Badge>
                    )}
                  </Button>

                  <div className="w-48">
                    <Select
                      value={sort}
                      onValueChange={(value) => updateParam("sort", value)}
                    >
                      <SelectTrigger aria-label="Sort products">
                        <SelectValue placeholder="Sort by" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectGroup>
                          <SelectItem value="-createdAt">Newest first</SelectItem>
                          <SelectItem value="price">Price: low to high</SelectItem>
                          <SelectItem value="-price">Price: high to low</SelectItem>
                          <SelectItem value="-ratingsAverage">Top rated</SelectItem>
                        </SelectGroup>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </div>

              {hasFilters && (
                <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-border pt-3">
                  {search && (
                    <FilterChip
                      label={`Search: "${search}"`}
                      onRemove={() => {
                        setSearchInput("");
                        updateParam("search", "");
                      }}
                    />
                  )}
                  {selectedCategory && (
                    <FilterChip
                      label={selectedCategory.name}
                      onRemove={() => updateParam("category", "")}
                    />
                  )}
                  {(minPrice || maxPrice) && (
                    <FilterChip
                      label={`Price: ₹${minPrice || "0"} – ₹${maxPrice || "Any"}`}
                      onRemove={() => {
                        const nextParams = new URLSearchParams(searchParams);
                        nextParams.delete("minPrice");
                        nextParams.delete("maxPrice");
                        nextParams.set("page", "1");
                        setSearchParams(nextParams);
                      }}
                    />
                  )}
                  {isFeatured && (
                    <FilterChip
                      label="Featured products"
                      onRemove={() => updateParam("isFeatured", "")}
                    />
                  )}
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={clearFilters}
                    className="text-primary hover:text-primary-hover"
                  >
                    Clear all
                  </Button>
                </div>
              )}
            </div>

            <div className="mt-6">
              {isLoading ? (
                <div className="grid grid-cols-2 gap-4 sm:gap-5 lg:grid-cols-3">
                  {Array.from({ length: 6 }, (_, idx) => (
                    <div
                      key={idx}
                      className="flex flex-col gap-3 rounded-xl border border-border bg-surface p-4"
                    >
                      <Skeleton className="aspect-[4/3] w-full" />
                      <Skeleton className="h-4 w-3/4" />
                      <Skeleton className="h-4 w-1/2" />
                      <Skeleton className="mt-2 h-9 w-full" />
                    </div>
                  ))}
                </div>
              ) : products.length === 0 ? (
                <EmptyState
                  icon={ShoppingBag}
                  title="No matching products found"
                  message="Try removing a filter or searching with a broader keyword."
                />
              ) : (
                <>
                  <div className="grid grid-cols-2 gap-4 sm:gap-5 lg:grid-cols-3">
                    {products.map((product) => (
                      <ProductCard key={product._id} product={product} />
                    ))}
                  </div>

                  {totalPages > 1 && (
                    <div className="mt-8 border-t border-border pt-6">
                      <Pagination
                        currentPage={page}
                        totalPages={totalPages}
                        onPageChange={(nextPage) =>
                          updateParam("page", String(nextPage))
                        }
                      />
                    </div>
                  )}
                </>
              )}
            </div>
          </section>
        </div>
      </div>

      {showFilters && (
        <div
          className="fixed inset-0 z-50 flex justify-end md:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Product filters"
        >
          <div
            className="fixed inset-0 bg-text/40 backdrop-blur-[1px]"
            onClick={() => setShowFilters(false)}
          />
          <div className="relative z-10 flex h-full w-full max-w-xs flex-col bg-surface shadow-lg">
            <div className="flex items-center justify-between border-b border-border px-5 py-4">
              <div className="flex items-center gap-2">
                <Filter className="size-4 text-primary" />
                <h2 className="text-base font-semibold text-text">Filters</h2>
              </div>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={() => setShowFilters(false)}
                aria-label="Close filters"
              >
                <X className="size-4" />
              </Button>
            </div>

            <div className="flex-1 overflow-y-auto p-5">
              <FilterContent
                categories={categories}
                category={category}
                minPrice={minPrice}
                maxPrice={maxPrice}
                isFeatured={isFeatured}
                hasFilters={hasFilters}
                updateParam={updateParam}
                clearFilters={clearFilters}
                mobile
              />
            </div>

            <div className="grid grid-cols-2 gap-3 border-t border-border p-4">
              <Button
                type="button"
                variant="outline"
                disabled={!hasFilters}
                onClick={clearFilters}
              >
                Reset
              </Button>
              <Button type="button" onClick={() => setShowFilters(false)}>
                Apply
              </Button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}

function FilterContent({
  categories,
  category,
  minPrice,
  maxPrice,
  isFeatured,
  hasFilters,
  updateParam,
  clearFilters,
  mobile = false,
}) {
  return (
    <div>
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Filter className="size-4 text-primary" />
          <h2 className="text-sm font-semibold text-text">Filters</h2>
        </div>

        {!mobile && hasFilters && (
          <button
            type="button"
            onClick={clearFilters}
            className="text-xs font-medium text-primary hover:text-primary-hover hover:underline"
          >
            Clear all
          </button>
        )}
      </div>

      <div className="mt-5 border-t border-border pt-4">
        <h3 className="text-xs font-semibold text-text-muted">Category</h3>
        <div className="mt-2.5 flex flex-col gap-1">
          <CategoryFilterButton
            label="All categories"
            active={!category}
            onClick={() => updateParam("category", "")}
          />
          {categories?.map((cat) => (
            <CategoryFilterButton
              key={cat._id}
              label={cat.name}
              active={category === cat._id}
              onClick={() => updateParam("category", cat._id)}
            />
          ))}
        </div>
      </div>

      <div className="mt-5 border-t border-border pt-4">
        <h3 className="text-xs font-semibold text-text-muted">
          Price range (₹)
        </h3>
        <div className="mt-2.5 grid grid-cols-2 gap-2">
          <Input
            type="number"
            min="0"
            value={minPrice}
            onChange={(e) => updateParam("minPrice", e.target.value)}
            placeholder="Min"
            aria-label="Minimum price"
          />
          <Input
            type="number"
            min="0"
            value={maxPrice}
            onChange={(e) => updateParam("maxPrice", e.target.value)}
            placeholder="Max"
            aria-label="Maximum price"
          />
        </div>
      </div>

      <div className="mt-5 border-t border-border pt-4">
        <h3 className="text-xs font-semibold text-text-muted">Highlights</h3>
        <button
          type="button"
          onClick={() =>
            updateParam("isFeatured", isFeatured === "true" ? "" : "true")
          }
          className={`mt-2.5 flex w-full items-center justify-between rounded-lg border px-3 py-2 text-sm font-medium transition-colors ${
            isFeatured === "true"
              ? "border-primary bg-primary-tint text-primary"
              : "border-border bg-surface text-text hover:bg-surface-subtle"
          }`}
        >
          <span>Featured only</span>
          {isFeatured === "true" && <Check className="size-4" />}
        </button>
      </div>
    </div>
  );
}

function CategoryFilterButton({ label, active, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex items-center justify-between rounded-lg px-3 py-2 text-left text-sm transition-colors ${
        active
          ? "bg-primary-tint font-medium text-primary"
          : "text-text-muted hover:bg-surface-subtle hover:text-text"
      }`}
    >
      <span className="truncate">{label}</span>
      {active && <Check className="size-3.5 shrink-0" />}
    </button>
  );
}

function FilterChip({ label, onRemove }) {
  return (
    <Badge variant="primary" className="gap-1.5 pr-1.5">
      <span>{label}</span>
      <button
        type="button"
        onClick={onRemove}
        className="rounded-full p-0.5 hover:bg-primary/15"
        aria-label={`Remove ${label}`}
      >
        <X className="size-3" />
      </button>
    </Badge>
  );
}

export default ProductsPage;
