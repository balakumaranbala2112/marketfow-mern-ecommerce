import { PackageOpen } from "lucide-react";
import { Link } from "react-router";
import { Button } from "@/components/ui/button.jsx";

function EmptyState({ icon: Icon = PackageOpen, title, message, actionLabel, actionTo }) {
  return (
    <div className="animate-fade-in flex min-h-[38vh] flex-col items-center justify-center rounded-xl border border-dashed border-border bg-surface px-6 py-14 text-center">
      <div className="flex size-14 items-center justify-center rounded-xl bg-primary-tint text-primary">
        <Icon className="size-7" />
      </div>

      <h3 className="mt-4 text-base font-semibold text-text">{title}</h3>

      {message && (
        <p className="mt-1.5 max-w-sm text-sm leading-6 text-text-muted">
          {message}
        </p>
      )}

      {actionLabel && actionTo && (
        <Button asChild className="mt-6">
          <Link to={actionTo}>{actionLabel}</Link>
        </Button>
      )}
    </div>
  );
}

export default EmptyState;
