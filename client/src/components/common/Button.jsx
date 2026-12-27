import { Button as UiButton } from "@/components/ui/button.jsx";

function Button({
  variant = "primary",
  size = "md",
  className = "",
  type = "button",
  as: Component,
  ...props
}) {
  if (Component && Component !== "button") {
    return (
      <UiButton variant={variant} size={size} className={className} asChild>
        <Component {...props} />
      </UiButton>
    );
  }

  return (
    <UiButton
      type={type}
      variant={variant}
      size={size}
      className={className}
      {...props}
    />
  );
}

export default Button;
