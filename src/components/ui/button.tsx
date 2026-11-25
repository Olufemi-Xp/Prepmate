import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "outline" | "ghost" | "danger";
  size?: "sm" | "md" | "lg" | "icon";
  isLoading?: boolean;
  asChild?: boolean;
}

const variantStyles: Record<NonNullable<ButtonProps["variant"]>, string> = {
  primary:
    "bg-brand text-content-inverted hover:bg-brand-hover active:bg-brand-active shadow-sm border border-transparent focus-visible:ring-2 focus-visible:ring-border-focus",
  secondary:
    "bg-surface text-content-primary border border-border hover:bg-surface-hover active:bg-surface-hover/80 focus-visible:ring-2 focus-visible:ring-border-focus",
  outline:
    "bg-transparent text-brand border border-brand hover:bg-brand/10 active:bg-brand/15 focus-visible:ring-2 focus-visible:ring-border-focus",
  ghost:
    "bg-transparent text-content-secondary hover:bg-surface-hover hover:text-content-primary active:bg-surface-hover/80",
  danger:
    "bg-status-danger-bg text-status-danger-text border border-status-danger-border hover:opacity-90 active:opacity-100 focus-visible:ring-2 focus-visible:ring-status-danger-text",
};

const sizeStyles: Record<NonNullable<ButtonProps["size"]>, string> = {
  sm: "h-9 px-3 text-xs rounded-sm gap-1.5",
  md: "h-11 px-5 text-sm rounded-md gap-2 font-medium", // 44px touch compliant
  lg: "h-13 px-6 text-base rounded-md gap-2.5 font-medium", // 52px
  icon: "h-10 w-10 p-0 rounded-md justify-center items-center",
};

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      variant = "primary",
      size = "md",
      isLoading = false,
      asChild = false,
      disabled,
      children,
      ...props
    },
    ref
  ) => {
    const Comp = asChild ? Slot : "button";

    return (
      <Comp
        ref={ref}
        disabled={disabled || isLoading}
        className={cn(
          "inline-flex items-center justify-center font-heading transition-colors duration-150 focus-visible:outline-none disabled:opacity-40 disabled:cursor-not-allowed select-none pointer-events-auto",
          variantStyles[variant],
          sizeStyles[size],
          className
        )}
        {...props}
      >
        {isLoading && (
          <Loader2 className="h-4 w-4 animate-spin text-current shrink-0" />
        )}
        {children}
      </Comp>
    );
  }
);

Button.displayName = "Button";

export { Button };

