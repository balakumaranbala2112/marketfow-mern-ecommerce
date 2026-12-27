const variants = {
  primary:
    "bg-primary-950 text-white shadow-xs hover:bg-primary-900 disabled:opacity-60",
  accent:
    "bg-accent-500 text-primary-950 shadow-xs hover:bg-accent-400 disabled:opacity-60",
  secondary:
    "border border-border bg-surface text-text hover:bg-primary-50 hover:border-border-strong disabled:opacity-60",
  ghost: "text-text-muted hover:bg-primary-50 hover:text-primary-950 disabled:opacity-60",
  danger: "bg-red-600 text-white hover:bg-red-700 disabled:opacity-60",
};

const sizes = {
  sm: "px-3 py-1.5 text-xs font-semibold rounded-lg",
  md: "px-4 py-2.5 text-sm font-semibold rounded-lg",
  lg: "px-6 py-3 text-sm font-semibold rounded-lg",
};

function Button({
  variant = "primary",
  size = "md",
  className = "",
  type = "button",
  as: Component = "button",
  ...props
}) {
  const base =
    "inline-flex items-center justify-center gap-2 transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-500/35 focus-visible:ring-offset-2 disabled:cursor-not-allowed";

  return (
    <Component
      type={Component === "button" ? type : undefined}
      className={`${base} ${variants[variant]} ${sizes[size]} ${className}`}
      {...props}
    />
  );
}

export default Button;
