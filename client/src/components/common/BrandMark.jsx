import { Link } from "react-router";
import { ShoppingBag } from "lucide-react";
import routePaths from "../../routes/routePaths.js";

function BrandMark({ showName = true, className = "" }) {
  return (
    <Link
      to={routePaths.home}
      className={`flex shrink-0 items-center gap-2.5 font-semibold tracking-tight text-text transition-opacity hover:opacity-90 ${className}`}
    >
      <span
        className="flex size-9 items-center justify-center rounded-lg bg-primary text-primary-foreground shadow-xs"
        aria-hidden="true"
      >
        <ShoppingBag className="size-4" />
      </span>
      {showName !== false ? (
        <span className="text-base font-semibold sm:text-lg">MarketFlow</span>
      ) : (
        <span className="sr-only">MarketFlow</span>
      )}
    </Link>
  );
}

export default BrandMark;
