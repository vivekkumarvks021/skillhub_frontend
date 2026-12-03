import { forwardRef } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const FormField = forwardRef(function FormField(
  { label, name, type = "text", error, required = false, ...props },
  ref,
) {
  return (
    <div className="space-y-2">
      <Label htmlFor={name}>
        {label}

        {required && <span className="text-destructive">*</span>}
      </Label>

      <Input
        {...props}
        ref={ref}
        id={name}
        name={name}
        type={type}
        required={required}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${name}-error` : undefined}
      />

      {error && (
        <p
          id={`${name}-error`}
          className="text-sm text-destructive"
          role="alert"
        >
          {error}
        </p>
      )}
    </div>
  );
});

export default FormField;
