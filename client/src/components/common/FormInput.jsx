import { Input } from "@/components/ui/input.jsx";

function FormInput({ label, id, type = "text", register, error, className = "", ...rest }) {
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

      <Input
        id={id}
        type={type}
        aria-invalid={Boolean(error)}
        className={className}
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

export default FormInput;
