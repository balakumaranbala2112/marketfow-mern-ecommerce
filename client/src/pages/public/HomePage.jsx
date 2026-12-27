import { useProducts } from "../../features/products/hooks/useProducts.js";
import { useCategories } from "../../features/categories/hooks/useCategories.js";
import routePaths from "../../routes/routePaths.js";

import HeroCarousel from "../../components/home/HeroCarousel.jsx";
import CategorySection from "../../components/home/CategorySection.jsx";
import PromoBanner from "../../components/home/PromoBanner.jsx";
import ProductSection from "../../components/home/ProductSection.jsx";
import NewsletterSection from "../../components/home/NewsletterSection.jsx";
import BenefitsRow from "../../components/home/BenefitsRow.jsx";

function HomePage() {
  const { data: featuredData, isLoading: featuredLoading } = useProducts({
    isFeatured: "true",
    limit: 8,
    isActive: "true",
  });

  const { data: newData, isLoading: newLoading } = useProducts({
    sort: "createdAt",
    order: "desc",
    limit: 8,
    isActive: "true",
  });

  const { data: topRatedData, isLoading: topRatedLoading } = useProducts({
    sort: "ratingsAverage",
    order: "desc",
    limit: 4,
    isActive: "true",
  });

  const { data: categories } = useCategories();

  const featuredProducts = featuredData?.products || [];
  const newProducts = newData?.products || [];
  const topRatedProducts = topRatedData?.products || [];

  return (
    <main className="bg-background">
      <div className="py-6 sm:py-8">
        <HeroCarousel />
      </div>

      <CategorySection categories={categories} />

      <PromoBanner />

      <div className="border-y border-border bg-surface">
        <ProductSection
          title="Featured Picks"
          subtitle="Carefully selected products worth discovering"
          linkText="View all"
          linkTo={`${routePaths.products}?isFeatured=true`}
          products={featuredProducts}
          isLoading={featuredLoading}
        />

        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
          <div className="h-px bg-border" />
        </div>

        <ProductSection
          title="New Arrivals"
          subtitle="Fresh products recently added to MarketFlow"
          linkText="View all"
          linkTo={`${routePaths.products}?sort=-createdAt`}
          products={newProducts}
          isLoading={newLoading}
        />
      </div>

      <ProductSection
        title="Top Rated"
        subtitle="Products with the highest customer ratings"
        linkText="Explore products"
        linkTo={routePaths.products}
        products={topRatedProducts}
        isLoading={topRatedLoading}
      />

      <NewsletterSection />

      <div className="border-t border-border bg-surface">
        <BenefitsRow />
      </div>
    </main>
  );
}

export default HomePage;
