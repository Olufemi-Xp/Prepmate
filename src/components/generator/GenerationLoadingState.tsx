"use client";

import React, { useEffect, useState } from "react";
import { Sparkles, Loader2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";

const LOADING_STATUSES = [
  "Running multimodal OCR extraction on curriculum source...",
  "Calibrating vocabulary and exercises to selected grade tier...",
  "Formatting Lesson Note with clear learning objectives...",
  "Synthesizing high-retention student summaries...",
  "Designing interactive classroom activities & homework sets...",
  "Finalizing structured output modules...",
];

export function GenerationLoadingState() {
  const [statusIndex, setStatusIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setStatusIndex((prev) => (prev + 1) % LOADING_STATUSES.length);
    }, 2200);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="rounded-xl border border-border bg-surface p-6 sm:p-8 space-y-6 shadow-floating animate-in fade-in duration-200">
      {/* Real-Time Pulse Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-border pb-4">
        <div className="flex items-center gap-2.5">
          <div className="h-8 w-8 rounded-md bg-brand/10 text-brand flex items-center justify-center shrink-0">
            <Loader2 className="h-4 w-4 animate-spin text-brand" />
          </div>
          <div>
            <h3 className="text-sm font-heading font-bold text-content-primary">
              AI Generation in Progress
            </h3>
            <p className="text-xs text-brand font-medium animate-pulse">
              {LOADING_STATUSES[statusIndex]}
            </p>
          </div>
        </div>
        <Badge variant="brand" className="text-[10px] w-fit">
          <Sparkles className="h-3 w-3 mr-1" />
          Multimodal Synthesis
        </Badge>
      </div>

      {/* 4 Module Skeleton Wireframe Blocks */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {[
          "1. Lesson Note Skeleton",
          "2. Summary Skeleton",
          "3. Class Exercise Skeleton",
          "4. Assignment Skeleton",
        ].map((_, i) => (
          <div
            key={i}
            className="rounded-lg border border-border bg-canvas/60 p-4 space-y-3"
          >
            <div className="flex items-center justify-between">
              <div className="h-4 w-28 rounded bg-surface-hover animate-pulse" />
              <div className="h-3 w-12 rounded bg-surface-hover animate-pulse" />
            </div>
            <div className="space-y-2">
              <div className="h-5 w-3/4 rounded bg-surface-hover animate-pulse" />
              <div className="h-3 w-full rounded bg-surface-hover animate-pulse" />
              <div className="h-3 w-5/6 rounded bg-surface-hover animate-pulse" />
              <div className="h-3 w-2/3 rounded bg-surface-hover animate-pulse" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
