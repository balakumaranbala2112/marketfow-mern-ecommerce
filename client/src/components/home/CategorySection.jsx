import { Link } from "react-router";
import { Dumbbell, Home, Laptop, Shirt, Sparkles, Tag } from "lucide-react";

import routePaths from "../../routes/routePaths.js";
import { fallbackCategories } from "../../data/homeData.js";
import SectionHeading from "../common/SectionHeading.jsx";

const iconMap = {
  Shirt,
  Sparkles,
  Laptop,
  Home,
  Dumbbell,
  Tag,
};

function CategorySection({ categories }) {
  const hasApiCategories = Array.isArray(categories) && categories.length > 0;

  return (
    <section
      className="py-8 sm:py-10"
      aria-labelledby="category-section-title"
    >
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
        <div id="category-section-title">
          <SectionHeading
            title="Shop by category"
            subtitle="Explore our most popular departments"
            linkText="View all"
            linkTo={routePaths.products}
          />
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-6">
          {hasApiCategories
            ? categories.slice(0, 6).map((category) => (
                <Link
                  key={category._id}
                  to={`${routePaths.products}?category=${category._id}`}
                  className="group flex flex-col items-center justify-center gap-3 rounded-xl border border-border bg-surface p-5 text-center shadow-xs transition-colors hover:border-primary/40 hover:bg-primary-tint/40"
                >
                  <div className="flex size-12 items-center justify-center overflow-hidden rounded-lg border border-border bg-surface-subtle text-primary">
                    {category.image?.url ? (
                      <img
                        src={category.image.url}
                        alt={category.name}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <Tag className="size-5" />
                    )}
                  </div>
                  <span className="line-clamp-1 text-sm font-medium text-text group-hover:text-primary">
                    {category.name}
                  </span>
                </Link>
              ))
            : fallbackCategories.map((cat) => {
                const Icon = iconMap[cat.icon] || Tag;
                const to = cat.searchParam
                  ? `${routePaths.products}?search=${cat.searchParam}`
                  : routePaths.products;

                return (
                  <Link
                    key={cat.name}
                    to={to}
                    className="group flex flex-col items-center justify-center gap-3 rounded-xl border border-border bg-surface p-5 text-center shadow-xs transition-colors hover:border-primary/40 hover:bg-primary-tint/40"
                  >
                    <div className="flex size-12 items-center justify-center rounded-lg bg-primary-tint text-primary">
                      <Icon className="size-5" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-text group-hover:text-primary">
                        {cat.name}
                      </p>
                      <p className="mt-0.5 text-xs text-text-muted">
                        {cat.itemCount}+ items
                      </p>
                    </div>
                  </Link>
                );
              })}
        </div>
      </div>
    </section>
  );
}

export default CategorySection;
