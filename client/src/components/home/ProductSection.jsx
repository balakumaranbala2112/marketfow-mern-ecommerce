import SectionHeading from "../common/SectionHeading.jsx";
import ProductCard from "./ProductCard.jsx";
import { Skeleton } from "@/components/ui/skeleton.jsx";

function ProductSection({
  title,
  subtitle,
  linkText,
  linkTo,
  products,
  isLoading = false,
}) {
  if (!isLoading && (!Array.isArray(products) || products.length === 0)) {
    return null;
  }

  return (
    <section
      className="py-8 sm:py-10"
      aria-labelledby={`product-section-${createSectionId(title)}`}
    >
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
        <div id={`product-section-${createSectionId(title)}`}>
          <SectionHeading
            title={title}
            subtitle={subtitle}
            linkText={linkText}
            linkTo={linkTo}
          />
        </div>

        <div className="grid grid-cols-2 gap-4 sm:gap-5 md:grid-cols-3 lg:grid-cols-4">
          {isLoading
            ? Array.from({ length: 4 }, (_, idx) => (
                <div
                  key={idx}
                  className="flex flex-col gap-3 rounded-xl border border-border bg-surface p-4"
                >
                  <Skeleton className="aspect-[4/3] w-full" />
                  <Skeleton className="h-4 w-3/4" />
                  <Skeleton className="h-4 w-1/2" />
                  <Skeleton className="mt-2 h-9 w-full" />
                </div>
              ))
            : products.map((product) => (
                <ProductCard key={product._id} product={product} />
              ))}
        </div>
      </div>
    </section>
  );
}

function createSectionId(title) {
  return String(title || "section")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export default ProductSection;
