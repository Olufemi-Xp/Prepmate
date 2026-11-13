import * as React from "react";
import { cn } from "@/lib/utils";

export interface InputProps
  extends React.InputHTMLAttributes<HTMLInputElement> {
  hasError?: boolean;
}

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, type = "text", hasError = false, disabled, ...props }, ref) => {
    return (
      <input
        type={type}
        disabled={disabled}
        ref={ref}
        className={cn(
          "flex h-11 w-full rounded-md border bg-surface px-3.5 py-2 text-sm text-content-primary placeholder:text-content-muted transition-colors duration-150",
          "focus:outline-none focus:ring-2 focus:ring-offset-1 focus:ring-offset-canvas",
          hasError
            ? "border-status-danger-border focus:border-status-danger-text focus:ring-status-danger-text/40"
            : "border-border focus:border-border-focus focus:ring-border-focus/30",
          "disabled:cursor-not-allowed disabled:opacity-40 disabled:bg-surface-hover",
          className
        )}
        {...props}
      />
    );
  }
);

Input.displayName = "Input";

export { Input };

