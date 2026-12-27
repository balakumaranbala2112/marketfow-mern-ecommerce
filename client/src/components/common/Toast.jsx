import { CheckCircle2, AlertCircle, Info, X } from "lucide-react";
import useToastStore from "../../stores/toastStore.js";

const toastConfig = {
  success: {
    icon: CheckCircle2,
    wrapper: "border-success-border bg-surface",
    iconClass: "bg-success-tint text-success",
    progress: "bg-success",
  },
  error: {
    icon: AlertCircle,
    wrapper: "border-danger-border bg-surface",
    iconClass: "bg-danger-tint text-danger",
    progress: "bg-danger",
  },
  info: {
    icon: Info,
    wrapper: "border-border bg-surface",
    iconClass: "bg-primary-tint text-primary",
    progress: "bg-primary",
  },
};

function Toast() {
  const toasts = useToastStore((state) => state.toasts);
  const removeToast = useToastStore((state) => state.removeToast);

  if (!toasts.length) return null;

  return (
    <div
      className="fixed inset-x-4 top-4 z-50 flex flex-col gap-3 sm:left-auto sm:right-5 sm:w-[380px]"
      aria-live="polite"
    >
      {toasts.map((toast) => {
        const config = toastConfig[toast.type] || toastConfig.info;
        const Icon = config.icon;

        return (
          <article
            key={toast.id}
            className={`animate-slide-in-right overflow-hidden rounded-xl border shadow-lg ${config.wrapper}`}
            role="status"
          >
            <div className="flex items-start gap-3 px-4 py-3.5">
              <span
                className={`mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg ${config.iconClass}`}
              >
                <Icon className="size-4" strokeWidth={2.2} />
              </span>

              <p className="flex-1 pt-0.5 text-sm font-medium leading-5 text-text">
                {toast.message}
              </p>

              <button
                type="button"
                onClick={() => removeToast(toast.id)}
                className="flex size-7 shrink-0 items-center justify-center rounded-md text-text-muted transition hover:bg-surface-subtle hover:text-text"
                aria-label="Close notification"
              >
                <X className="size-4" />
              </button>
            </div>

            <div className="h-0.5 bg-surface-subtle">
              <div
                className={`h-full animate-toast-progress ${config.progress}`}
              />
            </div>
          </article>
        );
      })}
    </div>
  );
}

export default Toast;
