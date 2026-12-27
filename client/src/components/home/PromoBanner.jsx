import { useEffect, useState } from "react";
import { Link } from "react-router";
import { ArrowRight, Clock, Sparkles, Truck, Zap } from "lucide-react";

import { getFlashSaleEndTime, promoBanners } from "../../data/homeData.js";
import { Badge } from "@/components/ui/badge.jsx";

function PromoBanner() {
  const [endTime] = useState(() => getFlashSaleEndTime());
  const [timeLeft, setTimeLeft] = useState(() => getRemaining(endTime));

  const flashSale = promoBanners[0];
  const shippingOffer = promoBanners[1];
  const newArrivals = promoBanners[2];

  useEffect(() => {
    const intervalId = window.setInterval(() => {
      setTimeLeft(getRemaining(endTime));
    }, 1000);
    return () => window.clearInterval(intervalId);
  }, [endTime]);

  return (
    <section className="py-4 sm:py-6" aria-label="Promotions">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
        <div className="grid gap-4 md:grid-cols-3">
          <Link
            to={flashSale.ctaLink}
            className="group flex flex-col justify-between rounded-xl border border-primary/20 bg-primary-tint p-6 transition-colors hover:border-primary/40"
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <Badge variant="primary" className="bg-surface">
                  <Zap className="size-3.5" />
                  Flash Sale
                </Badge>
                <span className="inline-flex items-center gap-1 text-xs font-medium text-primary">
                  <Clock className="size-3.5" />
                  {pad(timeLeft.hours)}:{pad(timeLeft.minutes)}:
                  {pad(timeLeft.seconds)}
                </span>
              </div>
              <h3 className="mt-4 text-lg font-semibold text-text">
                {flashSale.title}
              </h3>
              <p className="mt-1 text-sm text-text-muted">
                {flashSale.subtitle}
              </p>
            </div>
            <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-medium text-primary">
              Shop deals
              <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
            </span>
          </Link>

          <Link
            to={shippingOffer.ctaLink}
            className="group flex flex-col justify-between rounded-xl border border-border bg-surface p-6 shadow-xs transition-colors hover:border-primary/40"
          >
            <div>
              <div className="flex size-10 items-center justify-center rounded-lg bg-primary-tint text-primary">
                <Truck className="size-5" />
              </div>
              <h3 className="mt-4 text-lg font-semibold text-text">
                {shippingOffer.title}
              </h3>
              <p className="mt-1 text-sm text-text-muted">
                {shippingOffer.subtitle}
              </p>
            </div>
            <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-medium text-primary">
              {shippingOffer.cta}
              <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
            </span>
          </Link>

          <Link
            to={newArrivals.ctaLink}
            className="group flex flex-col justify-between rounded-xl border border-border bg-surface p-6 shadow-xs transition-colors hover:border-primary/40"
          >
            <div>
              <div className="flex size-10 items-center justify-center rounded-lg bg-primary-tint text-primary">
                <Sparkles className="size-5" />
              </div>
              <h3 className="mt-4 text-lg font-semibold text-text">
                {newArrivals.title}
              </h3>
              <p className="mt-1 text-sm text-text-muted">
                {newArrivals.subtitle}
              </p>
            </div>
            <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-medium text-primary">
              {newArrivals.cta}
              <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
            </span>
          </Link>
        </div>
      </div>
    </section>
  );
}

function getRemaining(endTime) {
  const diff = Math.max(0, endTime - Date.now());
  return {
    hours: Math.floor(diff / (1000 * 60 * 60)),
    minutes: Math.floor((diff / (1000 * 60)) % 60),
    seconds: Math.floor((diff / 1000) % 60),
  };
}

function pad(value) {
  return String(value).padStart(2, "0");
}

export default PromoBanner;
