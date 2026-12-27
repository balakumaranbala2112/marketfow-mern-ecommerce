import { Headphones, RotateCcw, ShieldCheck, Users } from "lucide-react";

const benefits = [
  {
    icon: ShieldCheck,
    title: "Secure payment",
    description: "Protected checkout with verified signatures",
  },
  {
    icon: RotateCcw,
    title: "Easy returns",
    description: "Simple 30-day return process",
  },
  {
    icon: Headphones,
    title: "Customer support",
    description: "Dedicated help when you need it",
  },
  {
    icon: Users,
    title: "Trusted storefront",
    description: "Verified buyer reviews on every item",
  },
];

function BenefitsRow() {
  return (
    <section className="py-8 sm:py-10" aria-label="Store benefits">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {benefits.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="flex items-start gap-3.5 rounded-xl border border-border bg-surface p-4 shadow-xs"
              >
                <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary-tint text-primary">
                  <Icon className="size-5" />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-text">
                    {item.title}
                  </h3>
                  <p className="mt-1 text-xs leading-5 text-text-muted">
                    {item.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export default BenefitsRow;
