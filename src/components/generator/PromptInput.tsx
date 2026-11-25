"use client";

import React from "react";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { Edit3 } from "lucide-react";

const MAX_PROMPT_CHARS = 1000;

interface PromptInputProps {
  value: string;
  onChange: (value: string) => void;
  hasError?: boolean;
  className?: string;
}

export const PromptInput = React.memo(function PromptInput({
  value = "",
  onChange,
  hasError = false,
  className,
}: PromptInputProps) {
  const safeValue = typeof value === "string" ? value : "";
  const currentLength = safeValue.length;
  const isNearLimit = currentLength > 900;

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    try {
      const text = e.target?.value ?? "";
      if (text.length <= MAX_PROMPT_CHARS) {
        onChange(text);
      }
    } catch (err) {
      console.error("[PromptInput] Failed to handle input change:", err);
    }
  };

  return (
    <div className={cn("space-y-2", className)}>
      <div className="flex items-center justify-between">
        <label className="flex items-center gap-2 text-xs font-heading font-semibold text-content-primary">
          <Edit3 className="h-4 w-4 text-brand" />
          <span>Topic notes or custom instructions (optional)</span>
        </label>
        <span
          className={cn(
            "text-[11px] font-mono tabular-nums",
            isNearLimit ? "text-accent-secondary font-semibold" : "text-content-muted"
          )}
        >
          {currentLength} / {MAX_PROMPT_CHARS}
        </span>
      </div>

      <Textarea
        value={safeValue}
        onChange={handleChange}
        hasError={hasError}
        rows={4}
        placeholder="e.g. Topic: Photosynthesis and Plant Cells. Include a 10-minute leaf-rubbing pair activity and 5 true/false homework questions."
        className="text-xs sm:text-sm leading-relaxed"
      />

      <p className="text-[11px] text-content-muted">
        If you are not uploading a file, enter your topic or curriculum notes here.
      </p>
    </div>
  );
});

