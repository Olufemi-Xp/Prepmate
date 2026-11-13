import * as React from "react";
import { cn } from "@/lib/utils";

export interface TextareaProps
  extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  hasError?: boolean;
}

const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className, hasError = false, disabled, ...props }, ref) => {
    return (
      <textarea
        ref={ref}
        disabled={disabled}
        className={cn(
          "flex min-h-[100px] w-full rounded-md border bg-surface px-3.5 py-3 text-sm text-content-primary placeholder:text-content-muted transition-colors duration-150 resize-y",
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

Textarea.displayName = "Textarea";

export { Textarea };

