"use client";

import React, { useState } from "react";
import { Camera, ImageOff, Maximize2, X } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";

interface CapturedVisualCardProps {
  src?: string | null;
  caption?: string;
  compact?: boolean;
}

export function CapturedVisualCard({
  src,
  caption = "Captured Source Visual",
  compact = false,
}: CapturedVisualCardProps) {
  const [zoomOpen, setZoomOpen] = useState(false);
  const [hasError, setHasError] = useState(false);

  if (!src) return null;

  if (hasError) {
    return (
      <div className="my-3 flex items-center gap-2.5 rounded-lg border border-border bg-canvas p-3 text-xs text-content-muted">
        <ImageOff className="h-4 w-4 shrink-0" />
        <span>Captured reference image could not be loaded.</span>
      </div>
    );
  }

  return (
    <>
      <figure className="mb-4 overflow-hidden rounded-xl border border-border bg-canvas shadow-xs">
        <div className="flex items-center justify-between gap-2 border-b border-border bg-surface/80 px-3 py-1.5">
          <div className="flex items-center gap-1.5 min-w-0 text-[11px] font-semibold text-content-secondary">
            <Camera className="h-3.5 w-3.5 text-brand shrink-0" />
            <span className="truncate">{caption}</span>
          </div>
          <button
            type="button"
            onClick={() => setZoomOpen(true)}
            className="inline-flex items-center gap-1 rounded px-2 py-0.5 text-[11px] font-medium text-content-secondary hover:bg-surface-hover hover:text-content-primary transition-colors shrink-0 cursor-pointer"
            title="Enlarge captured image"
          >
            <Maximize2 className="h-3 w-3" />
            <span>Zoom</span>
          </button>
        </div>

        <button
          type="button"
          onClick={() => setZoomOpen(true)}
          className="block w-full bg-black/5 dark:bg-black/20 p-2 text-center cursor-zoom-in"
          aria-label="Enlarge captured source visual"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={src}
            alt={caption}
            onError={() => setHasError(true)}
            className={`mx-auto w-auto max-w-full rounded object-contain ${
              compact ? "max-h-[180px]" : "max-h-[260px]"
            }`}
          />
        </button>
      </figure>

      <Dialog open={zoomOpen} onOpenChange={setZoomOpen}>
        <DialogContent className="max-w-4xl">
          <DialogHeader className="flex flex-row items-center justify-between">
            <DialogTitle className="text-base font-heading truncate pr-4">
              {caption}
            </DialogTitle>
            <button
              type="button"
              onClick={() => setZoomOpen(false)}
              className="rounded-md p-1 text-content-muted hover:bg-surface-hover hover:text-content-primary"
              aria-label="Close enlarged image"
            >
              <X className="h-4 w-4" />
            </button>
          </DialogHeader>
          <div className="max-h-[75vh] overflow-auto rounded-lg bg-black/5 dark:bg-black/20 p-2">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={src}
              alt={caption}
              className="mx-auto max-w-full h-auto rounded object-contain"
            />
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
