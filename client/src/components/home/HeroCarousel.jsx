import { useState, useEffect, useCallback } from "react";
import { Link } from "react-router";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";

import { heroSlides } from "../../data/homeData.js";
import { Button } from "@/components/ui/button.jsx";
import { Badge } from "@/components/ui/badge.jsx";

function HeroCarousel() {
  const [current, setCurrent] = useState(0);
  const slideCount = heroSlides.length;

  const next = useCallback(() => {
    setCurrent((previous) => (previous + 1) % slideCount);
  }, [slideCount]);

  const prev = useCallback(() => {
    setCurrent((previous) => (previous - 1 + slideCount) % slideCount);
  }, [slideCount]);

  useEffect(() => {
    const timer = window.setInterval(next, 6000);
    return () => window.clearInterval(timer);
  }, [next]);

  const slide = heroSlides[current];

  return (
    <section
      className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8"
      aria-label="Featured MarketFlow collections"
      aria-roledescription="carousel"
    >
      <div className="overflow-hidden rounded-xl border border-border bg-surface shadow-xs">
        <div className="grid items-center gap-6 p-6 sm:p-8 lg:grid-cols-12 lg:gap-10 lg:p-10">
          <div className="flex flex-col items-start lg:col-span-6">
            <Badge variant="primary">{slide.badge}</Badge>

            <h1 className="mt-4 whitespace-pre-line text-3xl font-semibold tracking-tight text-text sm:text-4xl">
              {slide.heading}
            </h1>

            <p className="mt-3 max-w-lg text-sm leading-6 text-text-muted sm:text-base">
              {slide.copy}
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <Button asChild size="lg">
                <Link to={slide.ctaLink}>
                  {slide.cta}
                  <ArrowRight className="size-4" />
                </Link>
              </Button>

              <div className="flex items-center gap-1.5">
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  onClick={prev}
                  aria-label="Previous slide"
                >
                  <ChevronLeft className="size-4" />
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  onClick={next}
                  aria-label="Next slide"
                >
                  <ChevronRight className="size-4" />
                </Button>
              </div>
            </div>

            <div className="mt-6 flex items-center gap-2">
              {heroSlides.map((s, idx) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setCurrent(idx)}
                  aria-label={`Go to slide ${idx + 1}`}
                  className={`h-1.5 rounded-full transition-all ${
                    idx === current
                      ? "w-6 bg-primary"
                      : "w-2 bg-border-strong hover:bg-text-soft"
                  }`}
                />
              ))}
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="aspect-[16/10] w-full overflow-hidden rounded-lg border border-border bg-surface-subtle">
              <img
                src={slide.image}
                alt={slide.heading.replace("\n", " ")}
                className="h-full w-full object-cover"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default HeroCarousel;
