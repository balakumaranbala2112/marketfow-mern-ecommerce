import { cva } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium transition-colors",
  {
    variants: {
      variant: {
        default: "border-transparent bg-primary-tint text-primary",
        primary: "border-transparent bg-primary-tint text-primary",
        secondary: "border-border bg-surface-subtle text-text-muted",
        outline: "border-border bg-surface text-text",
        success: "border-success-border bg-success-tint text-success",
        warning: "border-warning-border bg-warning-tint text-warning",
        danger: "border-danger-border bg-danger-tint text-danger",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  },
);

function Badge({ className, variant, ...props }) {
  return (
    <span
      data-slot="badge"
      className={cn(badgeVariants({ variant }), className)}
      {...props}
    />
  );
}

export { Badge };
