/**
 * Mock data for the MarketFlow home page.
 * Used by hero carousel, category fallbacks, promo banners, benefits, and flash sale.
 */

export const heroSlides = [
  {
    id: 1,
    badge: "New Collection",
    heading: "Everyday Essentials,\nBuilt to Last",
    copy: "Curated apparel, workspace tech, and home goods with transparent pricing.",
    cta: "Shop Now",
    ctaLink: "/products?search=fashion",
    image:
      "https://images.unsplash.com/photo-1483985988355-763728e1935b?w=800&h=600&fit=crop",
  },
  {
    id: 2,
    badge: "Up to 40% Off",
    heading: "Tech Deals\nWorth Upgrading For",
    copy: "Audio gear, laptops, and accessories tested for daily reliability.",
    cta: "Explore Tech",
    ctaLink: "/products?search=electronics",
    image:
      "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&h=600&fit=crop",
  },
  {
    id: 3,
    badge: "Best Sellers",
    heading: "Home Essentials\nFor Every Room",
    copy: "Thoughtfully designed kitchen and living essentials ready to ship.",
    cta: "Shop Home",
    ctaLink: "/products?search=home",
    image:
      "https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=800&h=600&fit=crop",
  },
  {
    id: 4,
    badge: "Fresh Drops",
    heading: "Sport & Fitness\nGear Up Now",
    copy: "Durable training equipment to keep your routine consistent.",
    cta: "Shop Fitness",
    ctaLink: "/products?search=fitness",
    image:
      "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=800&h=600&fit=crop",
  },
];

export const sideOfferCards = [
  {
    id: 1,
    title: "Today's Deal",
    subtitle: "Wireless Earbuds",
    discount: "50% Off",
    cta: "Grab Now",
    ctaLink: "/products",
    image:
      "https://images.unsplash.com/photo-1590658268037-6bf12f032f55?w=300&h=200&fit=crop",
  },
  {
    id: 2,
    title: "New Arrivals",
    subtitle: "Smart Watches",
    discount: "Just Launched",
    cta: "Explore",
    ctaLink: "/products?sort=-createdAt",
    image:
      "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=300&h=200&fit=crop",
  },
];

export const fallbackCategories = [
  { name: "Fashion", icon: "Shirt", itemCount: 340, searchParam: "fashion" },
  { name: "Beauty", icon: "Sparkles", itemCount: 190, searchParam: "beauty" },
  { name: "Electronics", icon: "Laptop", itemCount: 120, searchParam: "electronics" },
  { name: "Home & Living", icon: "Home", itemCount: 210, searchParam: "home" },
  { name: "Sports", icon: "Dumbbell", itemCount: 85, searchParam: "sports" },
  { name: "More", icon: "Tag", itemCount: 500, searchParam: "" },
];

export const promoBanners = [
  {
    id: 1,
    title: "Flash Sale",
    subtitle: "Limited time deals",
    type: "flash-sale",
    ctaLink: "/products",
    image:
      "https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?w=300&h=200&fit=crop",
  },
  {
    id: 2,
    title: "Free Shipping",
    subtitle: "On orders over ₹5,000",
    type: "info",
    ctaLink: "/products",
    icon: "Truck",
    cta: "Shop now",
  },
  {
    id: 3,
    title: "New Arrivals",
    subtitle: "Explore the latest additions",
    type: "info",
    ctaLink: "/products?sort=-createdAt",
    icon: "Sparkles",
    cta: "Shop now",
  },
];

export const benefitsData = [
  { icon: "ShieldCheck", title: "Secure Payment", desc: "Protected checkout flow" },
  { icon: "RotateCcw", title: "Easy Returns", desc: "30-day return policy" },
  { icon: "Headphones", title: "Dedicated Support", desc: "Help when you need it" },
  { icon: "Users", title: "Trusted Storefront", desc: "Verified customer reviews" },
];

/**
 * Flash sale end time — 24 hours from now.
 */
export function getFlashSaleEndTime() {
  const end = new Date();
  end.setHours(end.getHours() + 24);
  return end.getTime();
}
