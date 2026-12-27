function FormTextarea({ label, id, register, error, rows = 4, ...rest }) {
  return (
    <div>
      {label && (
        <label
          htmlFor={id}
          className="mb-1.5 block text-[13px] font-semibold text-primary-800"
        >
          {label}
        </label>
      )}

      <textarea
        id={id}
        rows={rows}
        className={`w-full resize-none rounded-lg border bg-surface px-3.5 py-2.5 text-sm text-text outline-none transition-all duration-200 placeholder:text-text-soft ${
          error
            ? "border-red-300 focus:border-red-500 focus:ring-2 focus:ring-red-500/15"
            : "border-border focus:border-accent-500 focus:ring-2 focus:ring-accent-500/20"
        }`}
        {...(register || {})}
        {...rest}
      />

      {error && (
        <p className="mt-1.5 text-xs font-medium text-red-600">{error}</p>
      )}
    </div>
  );
}

export default FormTextarea;
