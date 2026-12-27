import { Link } from "react-router";
import { ArrowRight } from "lucide-react";

function SectionHeading({ title, subtitle, linkText, linkTo }) {
  return (
    <div className="mb-6 flex items-end justify-between gap-4">
      <div>
        <h2 className="text-xl font-semibold tracking-tight text-text sm:text-2xl">
          {title}
        </h2>
        {subtitle ? (
          <p className="mt-1 text-sm text-text-muted">{subtitle}</p>
        ) : null}
      </div>
      {linkText && linkTo ? (
        <Link
          to={linkTo}
          className="group flex shrink-0 items-center gap-1.5 text-sm font-medium text-primary hover:text-primary-hover"
        >
          {linkText}
          <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
        </Link>
      ) : null}
    </div>
  );
}

export default SectionHeading;
