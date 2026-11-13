import * as React from "react";
import { cn } from "@/lib/utils";

export interface BadgeProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: "neutral" | "success" | "warning" | "danger" | "info" | "brand";
}

const variantStyles: Record<NonNullable<BadgeProps["variant"]>, string> = {
  neutral:
    "bg-surface-hover text-content-secondary border border-border",
  brand:
    "bg-brand/10 text-brand border border-brand/20",
  success:
    "bg-status-success-bg text-status-success-text border border-status-success-border",
  warning:
    "bg-status-warning-bg text-status-warning-text border border-status-warning-border",
  danger:
    "bg-status-danger-bg text-status-danger-text border border-status-danger-border",
  info:
    "bg-status-info-bg text-status-info-text border border-status-info-border",
};

export function Badge({
  className,
  variant = "neutral",
  ...props
}: BadgeProps) {
  return (
    <div
      className={cn(
        "inline-flex items-center h-6 rounded-sm px-2 text-xs font-heading font-medium tracking-wide uppercase transition-colors select-none",
        variantStyles[variant],
        className
      )}
      {...props}
    />
  );
}

