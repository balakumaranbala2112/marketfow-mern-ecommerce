import { Link } from "react-router";
import { Heart, LoaderCircle, ShoppingBag, ShoppingCart } from "lucide-react";

import StarRating from "../common/StarRating.jsx";
import { Badge } from "@/components/ui/badge.jsx";
import { Button } from "@/components/ui/button.jsx";

import {
  useAddToWishlist,
  useRemoveFromWishlist,
  useWishlist,
} from "../../features/wishlist/hooks/useWishlist.js";
import { useAddToCart } from "../../features/cart/hooks/useCart.js";

import useAuthStore from "../../stores/authStore.js";
import useToastStore from "../../stores/toastStore.js";

function ProductCard({ product }) {
  const user = useAuthStore((state) => state.user);
  const addToast = useToastStore((state) => state.addToast);

  const { data: wishlist } = useWishlist();
  const addToCartMutation = useAddToCart();
  const addToWishlistMutation = useAddToWishlist();
  const removeFromWishlistMutation = useRemoveFromWishlist();

  const isWishlisted =
    wishlist?.products?.some(
      (wishlistProduct) => wishlistProduct._id === product._id,
    ) || false;

  const image = product.images?.[0]?.url;

  const hasDiscount =
    product.discountPrice != null &&
    product.price != null &&
    product.discountPrice < product.price;

  const discountPercent = hasDiscount
    ? Math.round(
        ((product.price - product.discountPrice) / product.price) * 100,
      )
    : 0;

  const displayPrice = hasDiscount ? product.discountPrice : product.price;
  const inStock = Number(product.stock) > 0;
  const isWishlistPending =
    addToWishlistMutation.isPending || removeFromWishlistMutation.isPending;

  function handleWishlistClick(event) {
    event.preventDefault();
    event.stopPropagation();

    if (!user) {
      addToast({
        type: "error",
        message: "Please login to add products to your wishlist",
      });
      return;
    }

    if (isWishlistPending) return;

    if (isWishlisted) {
      removeFromWishlistMutation.mutate(product._id, {
        onSuccess: () => {
          addToast({ type: "success", message: "Removed from wishlist" });
        },
        onError: (err) => {
          addToast({
            type: "error",
            message: err.message || "Could not remove from wishlist",
          });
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
      onError: (err) => {
        addToast({
          type: "error",
          message: err.message || "Could not add to wishlist",
        });
      },
    });
  }

  function handleAddToCart(event) {
    event.preventDefault();
    event.stopPropagation();

    if (!user) {
      addToast({
        type: "error",
        message: "Please login to add products to your cart",
      });
      return;
    }

    if (!inStock || addToCartMutation.isPending) return;

    addToCartMutation.mutate(
      { productId: product._id, quantity: 1 },
      {
        onSuccess: () => {
          addToast({ type: "success", message: "Added to cart" });
        },
        onError: (err) => {
          addToast({
            type: "error",
            message: err.message || "Could not add to cart",
          });
        },
      },
    );
  }

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-xl border border-border bg-surface shadow-xs transition-all hover:border-border-strong hover:shadow-sm">
      <div className="relative aspect-[4/3] overflow-hidden bg-surface-subtle">
        <Link to={`/products/${product._id}`} className="block h-full w-full">
          {image ? (
            <img
              src={image}
              alt={product.name}
              className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
              loading="lazy"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-text-soft">
              <ShoppingBag className="size-8" />
            </div>
          )}
        </Link>

        <div className="absolute left-2.5 top-2.5 flex flex-wrap gap-1.5">
          {hasDiscount && (
            <Badge variant="danger">{discountPercent}% off</Badge>
          )}
          {!inStock && (
            <Badge variant="secondary">Out of stock</Badge>
          )}
        </div>

        <button
          type="button"
          onClick={handleWishlistClick}
          disabled={isWishlistPending}
          className={`absolute right-2.5 top-2.5 flex size-9 items-center justify-center rounded-lg border bg-surface shadow-xs transition-colors ${
            isWishlisted
              ? "border-danger-border text-danger"
              : "border-border text-text-muted hover:border-danger-border hover:text-danger"
          } disabled:cursor-not-allowed disabled:opacity-60`}
          aria-label={
            isWishlisted
              ? `Remove ${product.name} from wishlist`
              : `Add ${product.name} to wishlist`
          }
          aria-pressed={isWishlisted}
        >
          {isWishlistPending ? (
            <LoaderCircle className="size-4 animate-spin" />
          ) : (
            <Heart
              className={`size-4 ${isWishlisted ? "fill-danger" : ""}`}
            />
          )}
        </button>
      </div>

      <div className="flex flex-1 flex-col p-4">
        {product.category?.name && (
          <p className="text-xs font-medium text-text-muted">
            {product.category.name}
          </p>
        )}

        <Link
          to={`/products/${product._id}`}
          className="mt-1 line-clamp-2 text-sm font-semibold text-text transition-colors hover:text-primary"
        >
          {product.name}
        </Link>

        <div className="mt-2 flex items-center gap-1.5">
          <StarRating rating={product.ratingsAverage || 0} size={14} />
          <span className="text-xs text-text-muted">
            ({product.ratingsCount || 0})
          </span>
        </div>

        <div className="mt-auto pt-4">
          <div className="flex items-baseline gap-2">
            <span className="text-base font-semibold text-text">
              ₹{Number(displayPrice || 0).toLocaleString("en-IN")}
            </span>
            {hasDiscount && (
              <span className="text-xs text-text-soft line-through">
                ₹{Number(product.price || 0).toLocaleString("en-IN")}
              </span>
            )}
          </div>

          <Button
            type="button"
            variant={inStock ? "primary" : "secondary"}
            size="sm"
            disabled={!inStock || addToCartMutation.isPending}
            onClick={handleAddToCart}
            className="mt-3 w-full"
          >
            {addToCartMutation.isPending ? (
              <>
                <LoaderCircle className="size-3.5 animate-spin" />
                Adding...
              </>
            ) : (
              <>
                <ShoppingCart className="size-3.5" />
                {inStock ? "Add to cart" : "Unavailable"}
              </>
            )}
          </Button>
        </div>
      </div>
    </article>
  );
}

export default ProductCard;
