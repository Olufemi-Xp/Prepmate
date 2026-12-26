"use client";

import React from "react";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { BookMarked, X } from "lucide-react";

const SUBJECT_PRESETS = [
  "Mathematics",
  "English Language",
  "Basic Science",
  "Introductory Technology",
  "Social Studies",
  "Biology",
  "Physics",
  "Chemistry",
  "Computer Studies",
];

interface SubjectInputProps {
  value: string;
  onChange: (value: string) => void;
  className?: string;
}

export const SubjectInput = React.memo(function SubjectInput({
  value,
  onChange,
  className,
}: SubjectInputProps) {
  const safeValue = typeof value === "string" ? value : "";

  return (
    <div className={cn("space-y-2.5", className)}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <label
          htmlFor="prepmate-subject-input"
          className="flex items-center gap-2 text-xs font-heading font-semibold text-content-primary"
        >
          <BookMarked className="h-4 w-4 text-brand shrink-0" />
          <span>Subject (optional)</span>
        </label>
        <span className="text-[11px] text-content-muted">
          Grounds terminology, symbols, and examples
        </span>
      </div>

      <div className="relative">
        <Input
          id="prepmate-subject-input"
          type="text"
          value={safeValue}
          onChange={(e) => onChange(e.target.value.slice(0, 80))}
          placeholder="e.g. Mathematics, Basic Science, Intro Tech, or type your own..."
          className="pr-9 text-sm"
        />
        {safeValue && (
          <button
            type="button"
            onClick={() => onChange("")}
            aria-label="Clear subject"
            className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-content-muted hover:text-content-primary hover:bg-surface-hover transition-colors"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        )}
      </div>

      {/* Quick Preset Pills */}
      <div className="flex flex-wrap gap-1.5 pt-0.5">
        {SUBJECT_PRESETS.map((preset) => {
          const isActive = safeValue.trim().toLowerCase() === preset.toLowerCase();
          return (
            <button
              key={preset}
              type="button"
              onClick={() => onChange(isActive ? "" : preset)}
              className={cn(
                "rounded-full border px-2.5 py-1 text-[11px] font-medium transition-colors cursor-pointer select-none",
                isActive
                  ? "border-brand bg-brand/10 text-brand font-semibold"
                  : "border-border bg-canvas text-content-secondary hover:border-brand/40 hover:text-content-primary"
              )}
            >
              {preset}
            </button>
          );
        })}
      </div>
    </div>
  );
});
