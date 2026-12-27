import { Loader2 } from "lucide-react";

function PageLoader() {
  return (
    <div className="flex min-h-[50vh] items-center justify-center">
      <div className="flex items-center gap-3 rounded-xl border border-border bg-surface px-6 py-4 shadow-xs">
        <Loader2 className="h-5 w-5 animate-spin text-accent-600" />
        <span className="text-sm font-medium text-text-muted">Loading…</span>
      </div>
    </div>
  );
}

export default PageLoader;
