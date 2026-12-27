import { PackageOpen } from "lucide-react";
import { Link } from "react-router";

function EmptyState({ icon: Icon = PackageOpen, title, message, actionLabel, actionTo }) {
  return (
    <div className="animate-fade-in flex min-h-[45vh] flex-col items-center justify-center px-6 py-16 text-center">
      <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-primary-50">
        <Icon className="h-8 w-8 text-primary-500" />
      </div>

      <h3 className="mt-5 text-lg font-bold text-primary-950">{title}</h3>

      {message && (
        <p className="mt-2 max-w-sm text-sm leading-relaxed text-text-muted">
          {message}
        </p>
      )}

      {actionLabel && actionTo && (
        <Link
          to={actionTo}
          className="mt-7 inline-flex items-center rounded-lg bg-primary-950 px-5 py-2.5 text-sm font-semibold text-white transition-all duration-200 hover:bg-primary-900"
        >
          {actionLabel}
        </Link>
      )}
    </div>
  );
}

export default EmptyState;
