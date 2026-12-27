import { useEffect, useRef, useState } from "react";
import { ArrowRight, CheckCircle, Mail } from "lucide-react";
import { Button } from "@/components/ui/button.jsx";
import { Input } from "@/components/ui/input.jsx";

function NewsletterSection() {
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const successTimerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (successTimerRef.current) {
        window.clearTimeout(successTimerRef.current);
      }
    };
  }, []);

  function handleSubmit(event) {
    event.preventDefault();
    const normalizedEmail = email.trim();
    if (!normalizedEmail) return;

    setSubmitted(true);
    setEmail("");

    if (successTimerRef.current) {
      window.clearTimeout(successTimerRef.current);
    }
    successTimerRef.current = window.setTimeout(() => {
      setSubmitted(false);
    }, 4000);
  }

  return (
    <section className="py-8 sm:py-10" aria-label="Newsletter signup">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-6 rounded-xl border border-border bg-surface p-6 shadow-xs sm:p-8 lg:flex-row lg:items-center">
          <div className="max-w-xl">
            <div className="inline-flex items-center gap-2 rounded-full bg-primary-tint px-3 py-1 text-xs font-medium text-primary">
              <Mail className="size-3.5" />
              Weekly product digest
            </div>
            <h2 className="mt-3 text-xl font-semibold tracking-tight text-text sm:text-2xl">
              Stay updated on new arrivals and offers
            </h2>
            <p className="mt-1.5 text-sm text-text-muted">
              Get curated product drops and seasonal promotions straight to your
              inbox.
            </p>
          </div>

          <div className="w-full max-w-md">
            {submitted ? (
              <div className="flex items-center gap-2.5 rounded-lg border border-success-border bg-success-tint px-4 py-3 text-sm font-medium text-success">
                <CheckCircle className="size-4 shrink-0" />
                Subscribed. Check your inbox for updates.
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="flex flex-col gap-2.5 sm:flex-row">
                <Input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email address"
                  aria-label="Email address"
                  className="flex-1"
                />
                <Button type="submit">
                  Subscribe
                  <ArrowRight className="size-4" />
                </Button>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

export default NewsletterSection;
