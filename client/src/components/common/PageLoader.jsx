import { Loader2 } from "lucide-react";

function PageLoader() {
  return (
    <div className="flex min-h-[45vh] items-center justify-center">
      <div className="flex items-center gap-3 rounded-xl border border-border bg-surface px-5 py-3.5 shadow-xs">
        <Loader2 className="size-4 animate-spin text-primary" />
        <span className="text-sm font-medium text-text-muted">Loading...</span>
      </div>
    </div>
  );
}

export default PageLoader;
