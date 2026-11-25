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
    label: "Primary 1 to 3",
    subLabel: "Early elementary, ages 6 to 9",
    description: "Short sentences, foundational vocabulary, visual analogies, and concrete classroom activities.",
    badge: "Primary 1 to 3",
  },
  {
    value: "primary_4_6",
    label: "Primary 4 to 6",
    subLabel: "Upper elementary, ages 9 to 12",
    description: "Step-by-step reasoning, real-world examples, structured summaries, and group exercises.",
    badge: "Primary 4 to 6",
  },
  {
    value: "secondary_1_3",
    label: "Secondary 1 to 3",
    subLabel: "Junior secondary, ages 12 to 15",
    description: "Systematic formulas, analytical thinking, formal terminology, and comprehension questions.",
    badge: "Secondary 1 to 3",
  },
  {
    value: "secondary_4_6",
    label: "Secondary 4 to 6",
    subLabel: "Senior secondary, ages 15 to 18",
    description: "Academic prose, multi-step problem solving, and curriculum exam preparation.",
    badge: "Secondary 4 to 6",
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
      <div className="flex items-center justify-between">
        <label className="flex items-center gap-2 text-xs font-heading font-semibold text-content-primary">
          <GraduationCap className="h-4 w-4 text-brand" />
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
                "relative flex flex-col justify-between rounded-xl border p-4 text-left transition-all duration-150 select-none",
                isSelected
                  ? "border-brand bg-brand/5 shadow-sm ring-1 ring-brand"
                  : "border-border bg-surface hover:border-brand/40 hover:bg-surface-hover/60"
              )}
            >
              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-1">
                  <h4 className="text-sm font-heading font-bold text-content-primary">
                    {option.label}
                  </h4>
                  {isSelected ? (
                    <CheckCircle2 className="h-4 w-4 text-brand shrink-0" />
                  ) : (
                    <Badge variant="neutral" className="text-[9px] h-4 px-1 py-0">
                      {option.badge}
                    </Badge>
                  )}
                </div>
                <p className="text-[11px] font-medium text-brand">
                  {option.subLabel}
                </p>
                <p className="text-[11px] text-content-secondary leading-snug line-clamp-3">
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

