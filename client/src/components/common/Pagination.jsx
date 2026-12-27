import { ChevronLeft, ChevronRight } from "lucide-react";

function Pagination({ currentPage, totalPages, onPageChange }) {
  if (totalPages <= 1) return null;

  const pages = [];
  const maxVisible = 5;

  let start = Math.max(1, currentPage - Math.floor(maxVisible / 2));
  let end = Math.min(totalPages, start + maxVisible - 1);

  if (end - start + 1 < maxVisible) {
    start = Math.max(1, end - maxVisible + 1);
  }

  for (let i = start; i <= end; i++) {
    pages.push(i);
  }

  const btnBase =
    "flex h-10 w-10 items-center justify-center rounded-lg text-sm font-medium transition-all duration-200";

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="flex items-center gap-1.5">
        {/* Previous */}
        <button
          type="button"
          aria-label="Previous page"
          onClick={() => onPageChange(currentPage - 1)}
          disabled={currentPage <= 1}
          className={`${btnBase} border border-border bg-surface text-text-muted hover:bg-primary-50 hover:text-primary-950 disabled:cursor-not-allowed disabled:opacity-40`}
        >
          <ChevronLeft size={16} />
        </button>

        {/* First page + dots */}
        {start > 1 && (
          <>
            <button
              type="button"
              onClick={() => onPageChange(1)}
              className={`${btnBase} border border-border bg-surface text-text-muted hover:bg-primary-50 hover:text-primary-950`}
            >
              1
            </button>
            {start > 2 && <span className="px-1 text-sm text-text-soft">…</span>}
          </>
        )}

        {/* Page buttons */}
        {pages.map((page) => (
          <button
            type="button"
            key={page}
            onClick={() => onPageChange(page)}
            className={`${btnBase} ${
              page === currentPage
                ? "bg-primary-950 text-white"
                : "border border-border bg-surface text-text-muted hover:bg-primary-50 hover:text-primary-950"
            }`}
          >
            {page}
          </button>
        ))}

        {/* Dots + last page */}
        {end < totalPages && (
          <>
            {end < totalPages - 1 && (
              <span className="px-1 text-sm text-text-soft">…</span>
            )}
            <button
              type="button"
              onClick={() => onPageChange(totalPages)}
              className={`${btnBase} border border-border bg-surface text-text-muted hover:bg-primary-50 hover:text-primary-950`}
            >
              {totalPages}
            </button>
          </>
        )}

        {/* Next */}
        <button
          type="button"
          aria-label="Next page"
          onClick={() => onPageChange(currentPage + 1)}
          disabled={currentPage >= totalPages}
          className={`${btnBase} border border-border bg-surface text-text-muted hover:bg-primary-50 hover:text-primary-950 disabled:cursor-not-allowed disabled:opacity-40`}
        >
          <ChevronRight size={16} />
        </button>
      </div>

      <p className="text-xs text-text-soft">
        Page {currentPage} of {totalPages}
      </p>
    </div>
  );
}

export default Pagination;
