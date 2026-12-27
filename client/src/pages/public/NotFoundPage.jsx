import { Link } from "react-router";
import { ArrowRight, Home, Search } from "lucide-react";

import routePaths from "../../routes/routePaths.js";
import BrandMark from "../../components/common/BrandMark.jsx";
import { Button } from "@/components/ui/button.jsx";
import { Badge } from "@/components/ui/badge.jsx";

function NotFoundPage() {
  return (
    <main className="flex min-h-screen flex-col bg-background text-text">
      <header className="border-b border-border bg-surface">
        <div className="mx-auto flex h-16 max-w-[1440px] items-center px-4 sm:px-6 lg:px-8">
          <BrandMark />
        </div>
      </header>

      <section className="mx-auto flex flex-1 w-full max-w-[1440px] items-center justify-center px-4 py-12 sm:px-6 lg:px-8">
        <div className="w-full max-w-lg rounded-xl border border-border bg-surface p-8 text-center shadow-xs sm:p-10">
          <Badge variant="primary">Navigation error</Badge>

          <div className="mx-auto mt-6 flex size-14 items-center justify-center rounded-xl bg-primary-tint text-primary">
            <Search className="size-6" />
          </div>

          <p className="mt-5 text-5xl font-semibold tracking-tight text-text sm:text-6xl">
            404
          </p>

          <h1 className="mt-3 text-xl font-semibold tracking-tight text-text sm:text-2xl">
            We couldn&apos;t find that page
          </h1>

          <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-text-muted">
            The address may be incorrect, or the page may have been moved or
            removed.
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
            <Button asChild size="lg">
              <Link to={routePaths.home}>
                <Home className="size-4" />
                Go to homepage
              </Link>
            </Button>

            <Button variant="outline" asChild size="lg">
              <Link to={routePaths.products}>
                Browse products
                <ArrowRight className="size-4" />
              </Link>
            </Button>
          </div>
        </div>
      </section>
    </main>
  );
}

export default NotFoundPage;
