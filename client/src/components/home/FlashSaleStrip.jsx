import { useEffect, useState } from "react";
import { Link } from "react-router";
import { ArrowRight, Clock, Zap } from "lucide-react";

import { getFlashSaleEndTime } from "../../data/homeData.js";
import routePaths from "../../routes/routePaths.js";
import { Button } from "@/components/ui/button.jsx";

function FlashSaleStrip() {
  const [endTime] = useState(() => getFlashSaleEndTime());
  const [timeLeft, setTimeLeft] = useState(() => getRemaining(endTime));

  useEffect(() => {
    const intervalId = window.setInterval(() => {
      setTimeLeft(getRemaining(endTime));
    }, 1000);
    return () => window.clearInterval(intervalId);
  }, [endTime]);

  return (
    <section className="py-4" aria-label="Flash sale">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 rounded-xl border border-primary/20 bg-primary-tint px-6 py-5 sm:flex-row sm:items-center">
          <div className="flex items-center gap-3">
            <div className="flex size-10 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <Zap className="size-5" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-text">
                Limited-time flash deals
              </h2>
              <p className="text-xs text-text-muted">
                Ends in {pad(timeLeft.hours)}h : {pad(timeLeft.minutes)}m :{" "}
                {pad(timeLeft.seconds)}s
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-primary">
              <Clock className="size-4" />
              Live now
            </span>
            <Button size="sm" asChild>
              <Link to={routePaths.products}>
                Browse deals
                <ArrowRight className="size-4" />
              </Link>
            </Button>
          </div>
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

export default FlashSaleStrip;
