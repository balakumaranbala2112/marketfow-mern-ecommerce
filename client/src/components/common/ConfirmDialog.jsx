import { AlertTriangle, X } from "lucide-react";

function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel = "Confirm",
  onConfirm,
  onCancel,
  variant = "danger",
}) {
  if (!open) return null;

  const btnColor =
    variant === "danger"
      ? "bg-red-600 hover:bg-red-700 text-white"
      : "bg-primary-950 hover:bg-primary-900 text-white";

  return (
    <div
      className="fixed inset-0 z-[90] flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
    >
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-primary-950/45 backdrop-blur-xs"
        onClick={onCancel}
      />

      {/* Dialog */}
      <div className="animate-fade-in-scale relative w-full max-w-md rounded-xl border border-border bg-surface p-6 shadow-lg">
        <button
          type="button"
          onClick={onCancel}
          aria-label="Close dialog"
          className="absolute right-4 top-4 rounded-lg p-1.5 text-text-soft transition-colors hover:bg-primary-50 hover:text-primary-950"
        >
          <X size={16} />
        </button>

        <div className="flex items-start gap-4">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-red-50">
            <AlertTriangle className="h-5 w-5 text-red-600" />
          </div>

          <div className="pt-0.5">
            <h3 className="text-base font-bold text-primary-950">{title}</h3>
            <p className="mt-1.5 text-sm leading-relaxed text-text-muted">
              {message}
            </p>
          </div>
        </div>

        <div className="mt-7 flex justify-end gap-3">
          <button
            type="button"
            onClick={onCancel}
            className="rounded-lg border border-border bg-surface px-4 py-2.5 text-sm font-semibold text-text transition-all duration-200 hover:bg-primary-50 hover:border-border-strong"
          >
            Cancel
          </button>

          <button
            type="button"
            onClick={onConfirm}
            className={`rounded-lg px-4 py-2.5 text-sm font-semibold transition-all duration-200 ${btnColor}`}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

export default ConfirmDialog;