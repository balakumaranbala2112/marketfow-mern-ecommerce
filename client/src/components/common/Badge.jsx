import { Badge as UiBadge } from "@/components/ui/badge.jsx";

const variantMap = {
  pending: "warning",
  confirmed: "primary",
  processing: "primary",
  shipped: "primary",
  delivered: "success",
  cancelled: "danger",

  paid: "success",
  failed: "danger",
  refunded: "secondary",

  active: "success",
  inactive: "secondary",
  blocked: "danger",

  admin: "primary",
  customer: "secondary",
};

function Badge({ children, variant = "pending", className = "" }) {
  const mappedVariant = variantMap[variant] || "secondary";

  return (
    <UiBadge variant={mappedVariant} className={`capitalize ${className}`}>
      {children}
    </UiBadge>
  );
}

export default Badge;
