"use client";

import React from "react";
import { Textarea } from "@/components/ui/textarea";
import { useSpeechRecognition } from "@/hooks/useSpeechRecognition";
import { cn } from "@/lib/utils";
import { Edit3, Mic, Square, AlertCircle, X } from "lucide-react";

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

  const {
    isSupported,
    isListening,
    error: speechError,
    toggleListening,
    clearError,
  } = useSpeechRecognition({
    currentValue: safeValue,
    maxLength: MAX_PROMPT_CHARS,
    onTranscriptChange: onChange,
  });

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    try {
      if (speechError) {
        clearError();
      }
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
      <div className="flex flex-wrap items-center justify-between gap-2">
        <label className="flex items-center gap-2 text-xs font-heading font-semibold text-content-primary">
          <Edit3 className="h-4 w-4 text-brand shrink-0" />
          <span>Topic notes or custom instructions (optional)</span>
        </label>
        <div className="flex items-center gap-2.5">
          {isListening && (
            <span
              role="status"
              aria-live="polite"
              className="inline-flex items-center gap-1.5 rounded-full bg-status-danger-bg border border-status-danger-border px-2 py-0.5 text-[11px] font-medium text-status-danger-text"
            >
              <span className="h-1.5 w-1.5 rounded-full bg-status-danger-text animate-ping" />
              <span>Listening...</span>
            </span>
          )}
          <span
            className={cn(
              "text-[11px] font-mono tabular-nums",
              isNearLimit ? "text-accent-secondary font-semibold" : "text-content-muted"
            )}
          >
            {currentLength} / {MAX_PROMPT_CHARS}
          </span>
        </div>
      </div>

      <div className="relative">
        <Textarea
          value={safeValue}
          onChange={handleChange}
          hasError={hasError}
          rows={4}
          placeholder="e.g. Topic: Photosynthesis and Plant Cells. Include a 10-minute leaf-rubbing pair activity and 5 true/false homework questions."
          className={cn(
            "text-xs sm:text-sm leading-relaxed pr-14 pb-10",
            isListening && "border-brand ring-1 ring-brand/30"
          )}
        />

        {/* Voice-to-Text Microphone Control */}
        <button
          type="button"
          onClick={toggleListening}
          aria-pressed={isListening}
          aria-label={
            !isSupported
              ? "Voice input not supported in this browser"
              : isListening
              ? "Stop voice recording"
              : "Start voice-to-text dictation"
          }
          title={
            !isSupported
              ? "Voice input is not supported in this browser (try Chrome, Edge, or Safari)"
              : isListening
              ? "Stop recording"
              : "Dictate with microphone"
          }
          className={cn(
            "absolute bottom-2.5 right-2.5 inline-flex items-center justify-center gap-1.5 rounded-lg border transition-all duration-150 focus:outline-none focus:ring-2 focus:ring-border-focus",
            isListening
              ? "h-8 px-2.5 border-status-danger-border bg-status-danger-bg text-status-danger-text shadow-sm animate-pulse hover:opacity-90"
              : isSupported
              ? "h-8 w-8 border-border bg-canvas text-content-secondary hover:border-brand/50 hover:text-brand hover:bg-brand/5"
              : "h-8 w-8 border-border/60 bg-canvas/60 text-content-muted opacity-70 hover:opacity-100"
          )}
        >
          {isListening ? (
            <>
              <Square className="h-3 w-3 fill-current shrink-0" />
              <span className="text-[11px] font-semibold">Stop</span>
            </>
          ) : (
            <Mic className="h-4 w-4 shrink-0" />
          )}
        </button>
      </div>

      {/* Speech Recognition Error / Unsupported Notice */}
      {speechError && (
        <div
          role="alert"
          className="flex items-start justify-between gap-2 rounded-md bg-status-danger-bg border border-status-danger-border px-3 py-2 text-xs text-status-danger-text animate-in fade-in duration-150"
        >
          <div className="flex items-start gap-2 min-w-0">
            <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
            <span className="leading-relaxed">{speechError}</span>
          </div>
          <button
            type="button"
            onClick={clearError}
            aria-label="Dismiss voice input message"
            className="shrink-0 rounded p-0.5 hover:bg-black/5 dark:hover:bg-white/10"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      <p className="text-[11px] text-content-muted">
        If you also snapped or uploaded a photo, your notes here guide the AI&apos;s focus, tone, and activities for that page.
      </p>
    </div>
  );
});

