"use client";

import React from "react";
import type { GradeLevel } from "@/types";
import { cn } from "@/lib/utils";
import { CheckCircle2, GraduationCap } from "lucide-react";
import { Badge } from "@/components/ui/badge";

interface GradeOption {
  value: GradeLevel;
  label: string;
  subLabel: string;
  description: string;
  badge: string;
}

const GRADE_OPTIONS: GradeOption[] = [
  {
    value: "primary_1_3",
    label: "Primary 1–3",
    subLabel: "Early Elementary · Ages 6–9",
    description: "Short sentences, foundational vocabulary, and concrete hands-on activities.",
    badge: "P1–3",
  },
  {
    value: "primary_4_6",
    label: "Primary 4–6",
    subLabel: "Upper Elementary · Ages 9–12",
    description: "Step-by-step reasoning, real-world examples, and group exercises.",
    badge: "P4–6",
  },
  {
    value: "secondary_1_3",
    label: "Junior Secondary 1–3",
    subLabel: "JSS 1–3 · Ages 12–15",
    description: "Systematic formulas, analytical thinking, and formal terminology.",
    badge: "JSS 1–3",
  },
  {
    value: "secondary_4_6",
    label: "Senior Secondary 1–3",
    subLabel: "SSS 1–3 · Ages 15–18",
    description: "Academic prose, multi-step problem solving, and exam preparation.",
    badge: "SSS 1–3",
  },
];

interface GradeSelectorProps {
  value: GradeLevel;
  onChange: (value: GradeLevel) => void;
  hasError?: boolean;
  className?: string;
}

export const GradeSelector = React.memo(function GradeSelector({
  value,
  onChange,
  hasError = false,
  className,
}: GradeSelectorProps) {
  return (
    <div className={cn("space-y-3", className)}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <label className="flex items-center gap-2 text-xs font-heading font-semibold text-content-primary">
          <GraduationCap className="h-4 w-4 text-brand shrink-0" />
          <span>Target grade level</span>
          <span className="text-status-danger-text">*</span>
        </label>
        <span className="text-[11px] text-content-muted">
          Sets vocabulary difficulty and exercise depth
        </span>
      </div>

      <div
        className={cn(
          "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3",
          hasError && "p-1 rounded-lg border border-status-danger-border"
        )}
      >
        {GRADE_OPTIONS.map((option) => {
          const isSelected = value === option.value;
          return (
            <button
              key={option.value}
              type="button"
              onClick={() => onChange(option.value)}
              className={cn(
                "relative flex min-w-0 flex-col justify-between rounded-xl border p-4 text-left transition-all duration-150 select-none",
                isSelected
                  ? "border-brand bg-brand/5 shadow-sm ring-1 ring-brand"
                  : "border-border bg-surface hover:border-brand/40 hover:bg-surface-hover/60"
              )}
            >
              <div className="space-y-1.5 min-w-0">
                <div className="flex items-start justify-between gap-2">
                  <h4 className="text-sm font-heading font-bold text-content-primary leading-snug">
                    {option.label}
                  </h4>
                  {isSelected ? (
                    <CheckCircle2 className="h-4 w-4 text-brand shrink-0 mt-0.5" />
                  ) : (
                    <Badge variant="neutral" className="text-[10px] h-5 px-1.5 py-0 shrink-0 whitespace-nowrap">
                      {option.badge}
                    </Badge>
                  )}
                </div>
                <p className="text-[11px] font-medium text-brand">
                  {option.subLabel}
                </p>
                <p className="text-xs text-content-secondary leading-relaxed">
                  {option.description}
                </p>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
});

