import { useState } from "react";
import { Link, useParams } from "react-router";
import {
  ArrowLeft,
  Check,
  ChevronRight,
  Heart,
  LoaderCircle,
  Minus,
  Package,
  Plus,
  ShieldCheck,
  ShoppingBag,
  ShoppingCart,
  Truck,
} from "lucide-react";

import {
  useCreateReview,
  useProduct,
  useProductReviews,
} from "../../features/products/hooks/useProducts.js";
import { useAddToCart } from "../../features/cart/hooks/useCart.js";
import {
  useAddToWishlist,
  useRemoveFromWishlist,
  useWishlist,
} from "../../features/wishlist/hooks/useWishlist.js";

import useAuthStore from "../../stores/authStore.js";
import useToastStore from "../../stores/toastStore.js";
import routePaths from "../../routes/routePaths.js";

import PageLoader from "../../components/common/PageLoader.jsx";
import StarRating from "../../components/common/StarRating.jsx";
import { Button } from "@/components/ui/button.jsx";
import { Badge } from "@/components/ui/badge.jsx";

function ProductDetailsPage() {
  const { productId } = useParams();

  const user = useAuthStore((state) => state.user);
  const addToast = useToastStore((state) => state.addToast);

  const { data: product, isLoading } = useProduct(productId);
  const { data: reviewsData } = useProductReviews(productId);

  const addToCartMutation = useAddToCart();
  const { data: wishlist } = useWishlist();
  const addToWishlistMutation = useAddToWishlist();
  const removeFromWishlistMutation = useRemoveFromWishlist();
  const createReviewMutation = useCreateReview(productId);

  const [quantity, setQuantity] = useState(1);
  const [selectedImage, setSelectedImage] = useState(0);
  const [reviewRating, setReviewRating] = useState(0);
  const [reviewComment, setReviewComment] = useState("");
  const [prevProductId, setPrevProductId] = useState(productId);

  if (prevProductId !== productId) {
    setPrevProductId(productId);
    setQuantity(1);
    setSelectedImage(0);
    setReviewRating(0);
    setReviewComment("");
  }

  if (isLoading) {
    return (
      <main className="min-h-[65vh] bg-background">
        <div className="mx-auto max-w-[1440px] px-4 py-16 sm:px-6 lg:px-8">
          <PageLoader />
        </div>
      </main>
    );
  }

  if (!product) {
    return (
      <main className="flex min-h-[70vh] items-center justify-center bg-background px-4 py-12">
        <div className="w-full max-w-md rounded-xl border border-border bg-surface p-8 text-center shadow-xs">
          <span className="mx-auto flex size-14 items-center justify-center rounded-xl bg-primary-tint text-primary">
            <ShoppingBag className="size-6" />
          </span>

          <h1 className="mt-4 text-xl font-semibold text-text">
            Product not found
          </h1>

          <p className="mt-2 text-sm text-text-muted">
            This product may have been removed or is no longer available.
          </p>

          <Button asChild className="mt-6">
            <Link to={routePaths.products}>
              Browse products
              <ChevronRight className="size-4" />
            </Link>
          </Button>
        </div>
      </main>
    );
  }

  const images = Array.isArray(product.images) ? product.images : [];
  const selectedProductImage = images[selectedImage];

  const hasDiscount =
    product.discountPrice != null &&
    product.price != null &&
    product.discountPrice < product.price;

  const finalPrice = hasDiscount ? product.discountPrice : product.price;
  const discountPercent = hasDiscount
    ? Math.round(
        ((product.price - product.discountPrice) / product.price) * 100,
      )
    : 0;

  const reviews = reviewsData?.reviews || [];
  const inStock = Number(product.stock) > 0;

  const isWishlisted =
    wishlist?.products?.some(
      (wishlistProduct) => wishlistProduct._id === product._id,
    ) || false;

  const isWishlistPending =
    addToWishlistMutation.isPending || removeFromWishlistMutation.isPending;

  function decreaseQuantity() {
    setQuantity((current) => Math.max(1, current - 1));
  }

  function increaseQuantity() {
    setQuantity((current) => Math.min(product.stock, current + 1));
  }

  function handleAddToCart() {
    if (!user) {
      addToast({
        type: "error",
        message: "Please login to add items to your cart",
      });
      return;
    }

    if (!inStock) {
      addToast({
        type: "error",
        message: "This product is currently out of stock",
      });
      return;
    }

    addToCartMutation.mutate(
      { productId: product._id, quantity },
      {
        onSuccess: () => {
          addToast({
            type: "success",
            message: `${product.name} added to cart`,
          });
        },
        onError: (error) => {
          addToast({ type: "error", message: error.message });
        },
      },
    );
  }

  function handleToggleWishlist() {
    if (!user) {
      addToast({
        type: "error",
        message: "Please login to update your wishlist",
      });
      return;
    }

    if (isWishlistPending) return;

    if (isWishlisted) {
      removeFromWishlistMutation.mutate(product._id, {
        onSuccess: () => {
          addToast({ type: "success", message: "Removed from wishlist" });
        },
        onError: (error) => {
          addToast({ type: "error", message: error.message });
        },
      });
      return;
    }

    addToWishlistMutation.mutate(
      { productId: product._id },
      {
        onSuccess: () => {
        addToast({ type: "success", message: "Added to wishlist" });
      },
      onError: (error) => {
        addToast({ type: "error", message: error.message });
      },
    });
  }

  function handleReviewSubmit(event) {
    event.preventDefault();

    if (reviewRating < 1) {
      addToast({ type: "error", message: "Please select a star rating" });
      return;
    }

    createReviewMutation.mutate(
      { rating: reviewRating, comment: reviewComment },
      {
        onSuccess: () => {
          addToast({ type: "success", message: "Review submitted successfully" });
          setReviewRating(0);
          setReviewComment("");
        },
        onError: (error) => {
          addToast({ type: "error", message: error.message });
        },
      },
    );
  }

  return (
    <main className="min-h-screen bg-background pb-14">
      <div className="border-b border-border bg-surface">
        <div className="mx-auto max-w-[1440px] px-4 py-3.5 sm:px-6 lg:px-8">
          <nav
            className="flex items-center gap-2 overflow-x-auto text-sm"
            aria-label="Breadcrumb"
          >
            <Link
              to={routePaths.products}
              className="inline-flex shrink-0 items-center gap-1.5 font-medium text-primary hover:text-primary-hover hover:underline"
            >
              <ArrowLeft className="size-4" />
              Products
            </Link>

            {product.category?.name && (
              <>
                <ChevronRight className="size-4 shrink-0 text-text-soft" />
                <Link
                  to={`${routePaths.products}?category=${product.category._id}`}
                  className="hidden truncate text-text-muted hover:text-primary hover:underline sm:block"
                >
                  {product.category.name}
                </Link>
              </>
            )}

            <ChevronRight className="size-4 shrink-0 text-text-soft" />
            <span className="truncate font-medium text-text">
              {product.name}
            </span>
          </nav>
        </div>
      </div>

      <section className="mx-auto max-w-[1440px] px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
        <div className="grid gap-6 lg:grid-cols-12 lg:gap-8">
          {/* Gallery */}
          <div className="lg:col-span-7">
            <div className="overflow-hidden rounded-xl border border-border bg-surface shadow-xs">
              <div className="relative aspect-[4/3] bg-surface-subtle">
                {selectedProductImage?.url ? (
                  <img
                    src={selectedProductImage.url}
                    alt={product.name}
                    className="h-full w-full object-contain p-4"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center text-text-soft">
                    <ShoppingBag className="size-12" />
                  </div>
                )}

                {hasDiscount && (
                  <Badge
                    variant="danger"
                    className="absolute left-4 top-4"
                  >
                    {discountPercent}% off
                  </Badge>
                )}
              </div>

              {images.length > 1 && (
                <div className="flex gap-2.5 overflow-x-auto border-t border-border p-3.5">
                  {images.map((image, index) => (
                    <button
                      key={image.publicId || index}
                      type="button"
                      onClick={() => setSelectedImage(index)}
                      className={`size-16 shrink-0 overflow-hidden rounded-lg border transition-all ${
                        selectedImage === index
                          ? "border-primary ring-2 ring-primary/25"
                          : "border-border opacity-75 hover:opacity-100"
                      }`}
                    >
                      <img
                        src={image.url}
                        alt=""
                        className="h-full w-full object-cover"
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Description & Specs */}
            <div className="mt-6 rounded-xl border border-border bg-surface p-6 shadow-xs">
              <h2 className="text-lg font-semibold text-text">
                Product overview
              </h2>
              <p className="mt-3 whitespace-pre-line text-sm leading-6 text-text-muted">
                {product.description}
              </p>

              {Array.isArray(product.specifications) &&
                product.specifications.length > 0 && (
                  <div className="mt-6 border-t border-border pt-5">
                    <h3 className="text-sm font-semibold text-text">
                      Specifications
                    </h3>
                    <dl className="mt-3 divide-y divide-border rounded-lg border border-border">
                      {product.specifications.map((spec, index) => (
                        <div
                          key={spec._id || index}
                          className="grid grid-cols-3 gap-4 px-4 py-2.5 text-sm"
                        >
                          <dt className="font-medium text-text-muted">
                            {spec.key}
                          </dt>
                          <dd className="col-span-2 text-text">{spec.value}</dd>
                        </div>
                      ))}
                    </dl>
                  </div>
                )}
            </div>
          </div>

          {/* Sticky Buy Box */}
          <div className="lg:col-span-5">
            <div className="rounded-xl border border-border bg-surface p-6 shadow-xs lg:sticky lg:top-20">
              {product.category && (
                <Link
                  to={`${routePaths.products}?category=${product.category._id}`}
                  className="text-xs font-medium text-primary hover:text-primary-hover hover:underline"
                >
                  {product.category.name}
                </Link>
              )}

              <h1 className="mt-1.5 text-2xl font-semibold tracking-tight text-text sm:text-3xl">
                {product.name}
              </h1>

              <div className="mt-3 flex flex-wrap items-center gap-3 border-b border-border pb-4">
                <StarRating rating={product.ratingsAverage || 0} size={16} />
                <span className="text-sm font-medium text-text">
                  {(product.ratingsAverage || 0).toFixed(1)}
                </span>
                <a
                  href="#customer-reviews"
                  className="text-sm font-medium text-primary hover:underline"
                >
                  {product.ratingsCount || 0}{" "}
                  {product.ratingsCount === 1 ? "review" : "reviews"}
                </a>
              </div>

              <div className="mt-5">
                <div className="flex flex-wrap items-baseline gap-2.5">
                  <span className="text-3xl font-semibold text-text">
                    ₹{Number(finalPrice || 0).toLocaleString("en-IN")}
                  </span>
                  {hasDiscount && (
                    <>
                      <span className="text-base text-text-soft line-through">
                        ₹{Number(product.price || 0).toLocaleString("en-IN")}
                      </span>
                      <Badge variant="success">Save {discountPercent}%</Badge>
                    </>
                  )}
                </div>
                <p className="mt-1 text-xs text-text-muted">
                  Inclusive of all taxes
                </p>
              </div>

              <div className="mt-5 flex items-center gap-3 rounded-lg border border-border bg-background px-4 py-3">
                {inStock ? (
                  <>
                    <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-success-tint text-success">
                      <Check className="size-4" />
                    </span>
                    <div>
                      <p className="text-sm font-medium text-success">
                        In stock
                      </p>
                      <p className="text-xs text-text-muted">
                        {product.stock} available for dispatch
                      </p>
                    </div>
                  </>
                ) : (
                  <>
                    <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-danger-tint text-danger">
                      <Package className="size-4" />
                    </span>
                    <div>
                      <p className="text-sm font-medium text-danger">
                        Out of stock
                      </p>
                      <p className="text-xs text-text-muted">
                        Currently unavailable
                      </p>
                    </div>
                  </>
                )}
              </div>

              {inStock && (
                <div className="mt-5 flex items-center justify-between">
                  <span className="text-sm font-medium text-text">
                    Quantity
                  </span>
                  <div className="inline-flex items-center rounded-lg border border-border bg-surface">
                    <button
                      type="button"
                      onClick={decreaseQuantity}
                      disabled={quantity <= 1}
                      aria-label="Decrease quantity"
                      className="flex size-9 items-center justify-center text-text-muted transition hover:bg-surface-subtle hover:text-text disabled:opacity-40"
                    >
                      <Minus className="size-4" />
                    </button>
                    <span className="min-w-10 border-x border-border px-3 text-center text-sm font-semibold text-text">
                      {quantity}
                    </span>
                    <button
                      type="button"
                      onClick={increaseQuantity}
                      disabled={quantity >= product.stock}
                      aria-label="Increase quantity"
                      className="flex size-9 items-center justify-center text-text-muted transition hover:bg-surface-subtle hover:text-text disabled:opacity-40"
                    >
                      <Plus className="size-4" />
                    </button>
                  </div>
                </div>
              )}

              <div className="mt-6 flex gap-3">
                <Button
                  type="button"
                  size="lg"
                  disabled={!inStock || addToCartMutation.isPending}
                  onClick={handleAddToCart}
                  className="flex-1"
                >
                  {addToCartMutation.isPending ? (
                    <>
                      <LoaderCircle className="size-4 animate-spin" />
                      Adding...
                    </>
                  ) : (
                    <>
                      <ShoppingCart className="size-4" />
                      {inStock ? "Add to cart" : "Out of stock"}
                    </>
                  )}
                </Button>

                <Button
                  type="button"
                  variant="outline"
                  size="lg"
                  disabled={isWishlistPending}
                  onClick={handleToggleWishlist}
                  aria-label={
                    isWishlisted ? "Remove from wishlist" : "Add to wishlist"
                  }
                  className={
                    isWishlisted
                      ? "border-danger-border bg-danger-tint text-danger"
                      : ""
                  }
                >
                  {isWishlistPending ? (
                    <LoaderCircle className="size-4 animate-spin" />
                  ) : (
                    <Heart
                      className={`size-4 ${isWishlisted ? "fill-danger" : ""}`}
                    />
                  )}
                </Button>
              </div>

              <div className="mt-6 grid gap-2.5 border-t border-border pt-5 text-xs text-text-muted">
                <div className="flex items-center gap-2.5">
                  <Truck className="size-4 text-primary" />
                  <span>Free shipping on orders over ₹5,000</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <ShieldCheck className="size-4 text-primary" />
                  <span>Protected Razorpay &amp; COD checkout</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Reviews */}
        <section
          id="customer-reviews"
          className="mt-8 rounded-xl border border-border bg-surface p-6 shadow-xs"
        >
          <div className="flex flex-col gap-2 border-b border-border pb-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-lg font-semibold text-text">
                Customer reviews
              </h2>
              <p className="text-sm text-text-muted">
                {reviews.length}{" "}
                {reviews.length === 1 ? "review" : "reviews"} for this product
              </p>
            </div>
            <div className="flex items-center gap-2">
              <StarRating rating={product.ratingsAverage || 0} size={16} />
              <span className="text-sm font-semibold text-text">
                {(product.ratingsAverage || 0).toFixed(1)} / 5
              </span>
            </div>
          </div>

          {user ? (
            <form
              onSubmit={handleReviewSubmit}
              className="mt-5 rounded-xl border border-border bg-background p-5"
            >
              <h3 className="text-sm font-semibold text-text">
                Write a review
              </h3>
              <div className="mt-3">
                <span className="mb-1.5 block text-xs font-medium text-text-muted">
                  Your rating
                </span>
                <StarRating
                  rating={reviewRating}
                  size={20}
                  interactive
                  onChange={setReviewRating}
                />
              </div>

              <div className="mt-4">
                <label
                  htmlFor="review-comment"
                  className="mb-1.5 block text-xs font-medium text-text-muted"
                >
                  Your review
                </label>
                <textarea
                  id="review-comment"
                  rows={3}
                  value={reviewComment}
                  onChange={(e) => setReviewComment(e.target.value)}
                  placeholder="Share your experience with this product..."
                  className="w-full rounded-lg border border-border bg-surface p-3 text-sm text-text placeholder:text-text-soft focus-visible:border-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/20"
                />
              </div>

              <Button
                type="submit"
                disabled={createReviewMutation.isPending}
                className="mt-4"
              >
                {createReviewMutation.isPending ? (
                  <>
                    <LoaderCircle className="size-4 animate-spin" />
                    Submitting...
                  </>
                ) : (
                  "Submit review"
                )}
              </Button>
            </form>
          ) : (
            <div className="mt-5 rounded-lg border border-border bg-background px-4 py-3 text-sm text-text-muted">
              <Link
                to={routePaths.login}
                className="font-medium text-primary hover:underline"
              >
                Sign in
              </Link>{" "}
              to write a review.
            </div>
          )}

          <div className="mt-6 flex flex-col gap-3">
            {reviews.length === 0 ? (
              <p className="py-6 text-center text-sm text-text-muted">
                No reviews yet. Be the first to review this product.
              </p>
            ) : (
              reviews.map((review) => (
                <article
                  key={review._id}
                  className="rounded-lg border border-border bg-surface p-4"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <span className="flex size-8 items-center justify-center rounded-full bg-primary-tint text-xs font-semibold text-primary">
                        {(review.user?.name || "U").charAt(0).toUpperCase()}
                      </span>
                      <div>
                        <p className="text-sm font-medium text-text">
                          {review.user?.name || "Customer"}
                        </p>
                        <p className="text-xs text-text-soft">
                          {review.createdAt
                            ? new Date(review.createdAt).toLocaleDateString()
                            : ""}
                        </p>
                      </div>
                    </div>
                    <StarRating rating={review.rating} size={14} />
                  </div>
                  {review.comment && (
                    <p className="mt-3 text-sm leading-6 text-text-muted">
                      {review.comment}
                    </p>
                  )}
                </article>
              ))
            )}
          </div>
        </section>
      </section>
    </main>
  );
}

export default ProductDetailsPage;
