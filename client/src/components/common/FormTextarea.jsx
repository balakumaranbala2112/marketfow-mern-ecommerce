import { cn } from "@/lib/utils";

function FormTextarea({ label, id, register, error, rows = 4, className = "", ...rest }) {
  return (
    <div className="flex flex-col gap-1.5">
      {label && (
        <label
          htmlFor={id}
          className="text-[13px] font-medium text-text"
        >
          {label}
        </label>
      )}

      <textarea
        id={id}
        rows={rows}
        aria-invalid={Boolean(error)}
        className={cn(
          "w-full resize-none rounded-lg border border-border bg-surface px-3 py-2.5 text-sm text-text shadow-xs transition-colors placeholder:text-text-soft focus-visible:border-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/20 disabled:cursor-not-allowed disabled:bg-surface-subtle disabled:opacity-60 aria-invalid:border-danger aria-invalid:focus-visible:ring-danger/20",
          className,
        )}
        {...(register || {})}
        {...rest}
      />

      {error && (
        <p className="text-xs font-medium text-danger" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}

export default FormTextarea;
