"use client";

import React, { useState, useRef, useCallback, useEffect } from "react";
import {
  Camera,
  ImageOff,
  Maximize2,
  Minimize2,
  X,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  Sparkles,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";

interface CapturedVisualCardProps {
  src?: string | null;
  originalSrc?: string | null;
  cleanupApplied?: boolean;
  caption?: string;
  compact?: boolean;
}

const MIN_SCALE = 1;
const MAX_SCALE = 4;

export function CapturedVisualCard({
  src,
  originalSrc,
  cleanupApplied = true,
  caption = "Captured Source Visual",
  compact = false,
}: CapturedVisualCardProps) {
  const [zoomOpen, setZoomOpen] = useState(false);
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [showOriginal, setShowOriginal] = useState(false);
  const [hasError, setHasError] = useState(false);

  // Interactive pan & pinch-zoom state (hardware-accelerated transform)
  const [scale, setScale] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [isGesturing, setIsGesturing] = useState(false);

  const viewportRef = useRef<HTMLDivElement>(null);
  const activePointersRef = useRef<Map<number, { x: number; y: number }>>(new Map());
  const pinchStartRef = useRef<{ dist: number; scale: number } | null>(null);
  const panStartRef = useRef<{ x: number; y: number; origX: number; origY: number } | null>(null);
  const lastTapRef = useRef<number>(0);

  const activeSrc = showOriginal && originalSrc ? originalSrc : src;

  const resetView = useCallback(() => {
    setScale(1);
    setOffset({ x: 0, y: 0 });
  }, []);

  useEffect(() => {
    if (!zoomOpen) {
      resetView();
      activePointersRef.current.clear();
      pinchStartRef.current = null;
      panStartRef.current = null;
      setIsGesturing(false);
    }
  }, [zoomOpen, resetView]);

  const clampScale = (next: number) => Math.min(MAX_SCALE, Math.max(MIN_SCALE, next));

  const handleZoomIn = () => {
    setScale((prev) => clampScale(Number((prev + 0.5).toFixed(2))));
  };

  const handleZoomOut = () => {
    setScale((prev) => {
      const next = clampScale(Number((prev - 0.5).toFixed(2)));
      if (next <= 1) setOffset({ x: 0, y: 0 });
      return next;
    });
  };

  const getDistance = (p1: { x: number; y: number }, p2: { x: number; y: number }) =>
    Math.hypot(p2.x - p1.x, p2.y - p1.y);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture?.(e.pointerId);
    activePointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    setIsGesturing(true);

    const pts = Array.from(activePointersRef.current.values());
    if (pts.length === 2) {
      pinchStartRef.current = {
        dist: getDistance(pts[0], pts[1]),
        scale,
      };
      panStartRef.current = null;
    } else if (pts.length === 1) {
      const now = Date.now();
      if (now - lastTapRef.current < 280) {
        if (scale > 1.05) {
          resetView();
        } else {
          setScale(2.2);
        }
        lastTapRef.current = 0;
        return;
      }
      lastTapRef.current = now;

      if (scale > 1) {
        panStartRef.current = {
          x: e.clientX,
          y: e.clientY,
          origX: offset.x,
          origY: offset.y,
        };
      }
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!activePointersRef.current.has(e.pointerId)) return;
    activePointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const pts = Array.from(activePointersRef.current.values());

    if (pts.length === 2 && pinchStartRef.current) {
      const newDist = getDistance(pts[0], pts[1]);
      if (pinchStartRef.current.dist > 0) {
        const nextScale = clampScale(
          pinchStartRef.current.scale * (newDist / pinchStartRef.current.dist)
        );
        setScale(nextScale);
        if (nextScale <= 1) {
          setOffset({ x: 0, y: 0 });
        }
      }
    } else if (pts.length === 1 && panStartRef.current && scale > 1) {
      const dx = e.clientX - panStartRef.current.x;
      const dy = e.clientY - panStartRef.current.y;
      setOffset({
        x: panStartRef.current.origX + dx,
        y: panStartRef.current.origY + dy,
      });
    }
  };

  const handlePointerUpOrCancel = (e: React.PointerEvent<HTMLDivElement>) => {
    activePointersRef.current.delete(e.pointerId);
    try {
      e.currentTarget.releasePointerCapture?.(e.pointerId);
    } catch {
      // Ignore release errors
    }
    const pts = Array.from(activePointersRef.current.values());
    if (pts.length < 2) {
      pinchStartRef.current = null;
    }
    if (pts.length === 1 && scale > 1) {
      panStartRef.current = {
        x: pts[0].x,
        y: pts[0].y,
        origX: offset.x,
        origY: offset.y,
      };
    } else if (pts.length === 0) {
      panStartRef.current = null;
      setIsGesturing(false);
    }
  };

  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    e.preventDefault();
    const delta = e.deltaY < 0 ? 0.25 : -0.25;
    setScale((prev) => {
      const next = clampScale(Number((prev + delta).toFixed(2)));
      if (next <= 1) setOffset({ x: 0, y: 0 });
      return next;
    });
  };

  if (!activeSrc) return null;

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
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border bg-surface/80 px-3 py-1.5">
          <div className="flex items-center gap-1.5 min-w-0 text-[11px] font-semibold text-content-secondary">
            <Camera className="h-3.5 w-3.5 text-brand shrink-0" />
            <span className="truncate">{caption}</span>
            {cleanupApplied && !showOriginal && (
              <span className="hidden sm:inline-flex items-center gap-0.5 rounded bg-brand/10 px-1.5 py-0.5 text-[10px] font-medium text-brand shrink-0">
                <Sparkles className="h-2.5 w-2.5" />
                Restored
              </span>
            )}
          </div>

          <div className="flex items-center gap-1 shrink-0">
            {originalSrc && (
              <button
                type="button"
                onClick={() => setShowOriginal((prev) => !prev)}
                className="rounded px-2 py-1 text-[11px] font-medium text-content-secondary hover:bg-surface-hover hover:text-content-primary transition-colors cursor-pointer touch-manipulation"
                title={showOriginal ? "Switch to cleaned page" : "View original camera photo"}
              >
                {showOriginal ? "Show Cleaned" : "Original"}
              </button>
            )}

            <button
              type="button"
              onClick={() => setIsCollapsed((prev) => !prev)}
              className="inline-flex items-center gap-1 rounded px-2 py-1 text-[11px] font-medium text-content-secondary hover:bg-surface-hover hover:text-content-primary transition-colors cursor-pointer touch-manipulation"
              aria-expanded={!isCollapsed}
              title={isCollapsed ? "Show image" : "Minimize image"}
            >
              {isCollapsed ? (
                <>
                  <ChevronDown className="h-3 w-3" />
                  <span>Show</span>
                </>
              ) : (
                <>
                  <ChevronUp className="h-3 w-3" />
                  <span className="hidden sm:inline">Minimize</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => setZoomOpen(true)}
              className="inline-flex items-center gap-1 rounded px-2 py-1 text-[11px] font-medium text-brand hover:bg-brand/10 transition-colors cursor-pointer touch-manipulation"
              title="Open interactive pinch-to-zoom viewer"
            >
              <Maximize2 className="h-3 w-3" />
              <span>Expand</span>
            </button>
          </div>
        </div>

        {!isCollapsed && (
          <button
            type="button"
            onClick={() => setZoomOpen(true)}
            className="block w-full bg-black/5 dark:bg-black/20 p-2 text-center cursor-zoom-in touch-manipulation"
            aria-label="Open interactive zoom viewer for captured source visual"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={activeSrc}
              alt={caption}
              onError={() => setHasError(true)}
              className={`mx-auto w-auto max-w-full rounded object-contain ${
                compact ? "max-h-[180px]" : "max-h-[260px]"
              }`}
            />
          </button>
        )}
      </figure>

      {/* Interactive Pinch-to-Zoom & Pan Lightbox */}
      <Dialog open={zoomOpen} onOpenChange={setZoomOpen}>
        <DialogContent className="max-w-5xl w-[96vw] h-[88dvh] sm:h-[85dvh] p-0 flex flex-col overflow-hidden gap-0">
          <DialogHeader className="flex flex-row items-center justify-between gap-2 border-b border-border bg-surface px-3 sm:px-4 py-2.5 shrink-0">
            <DialogTitle className="text-sm sm:text-base font-heading truncate">
              {caption}
            </DialogTitle>
            <div className="flex items-center gap-1.5 shrink-0">
              {originalSrc && (
                <button
                  type="button"
                  onClick={() => setShowOriginal((prev) => !prev)}
                  className="rounded-md border border-border bg-canvas px-2.5 py-1.5 text-xs font-medium text-content-secondary hover:text-content-primary touch-manipulation"
                >
                  {showOriginal ? "Cleaned" : "Original"}
                </button>
              )}
              <button
                type="button"
                onClick={() => setZoomOpen(false)}
                className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-border bg-canvas text-content-secondary hover:bg-surface-hover hover:text-content-primary touch-manipulation"
                aria-label="Minimize and close viewer"
                title="Minimize back to lesson"
              >
                <Minimize2 className="h-4 w-4 sm:hidden" />
                <X className="h-4 w-4 hidden sm:block" />
              </button>
            </div>
          </DialogHeader>

          {/* Touch-first Pan & Pinch-Zoom Surface */}
          <div
            ref={viewportRef}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUpOrCancel}
            onPointerCancel={handlePointerUpOrCancel}
            onWheel={handleWheel}
            style={{ touchAction: "none" }}
            className="relative flex-1 min-h-0 overflow-hidden bg-black/90 flex items-center justify-center select-none"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={activeSrc}
              alt={caption}
              draggable={false}
              style={{
                transform: `translate3d(${offset.x}px, ${offset.y}px, 0) scale(${scale})`,
                transition: isGesturing ? "none" : "transform 160ms ease-out",
                willChange: "transform",
              }}
              className="max-h-full max-w-full object-contain pointer-events-none select-none"
            />
          </div>

          {/* Bottom Zoom Controls Bar */}
          <div className="flex items-center justify-between gap-2 border-t border-border bg-surface px-3 sm:px-4 py-2.5 pb-[max(0.625rem,env(safe-area-inset-bottom))] shrink-0">
            <span className="text-[11px] text-content-muted hidden sm:inline">
              Pinch or scroll to zoom · Drag to pan · Double-tap to toggle zoom
            </span>
            <span className="text-[11px] text-content-muted sm:hidden">
              Pinch to zoom · Drag to pan
            </span>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={handleZoomOut}
                disabled={scale <= MIN_SCALE}
                aria-label="Zoom out"
                className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-border bg-canvas text-content-primary disabled:opacity-40 touch-manipulation active:scale-95"
              >
                <ZoomOut className="h-4 w-4" />
              </button>
              <span className="w-12 text-center font-mono text-xs font-semibold text-content-primary tabular-nums">
                {Math.round(scale * 100)}%
              </span>
              <button
                type="button"
                onClick={handleZoomIn}
                disabled={scale >= MAX_SCALE}
                aria-label="Zoom in"
                className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-border bg-canvas text-content-primary disabled:opacity-40 touch-manipulation active:scale-95"
              >
                <ZoomIn className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={resetView}
                disabled={scale === 1 && offset.x === 0 && offset.y === 0}
                aria-label="Reset zoom and fit to screen"
                title="Fit to screen"
                className="inline-flex h-10 px-2.5 items-center gap-1 rounded-md border border-border bg-canvas text-xs font-medium text-content-secondary hover:text-content-primary disabled:opacity-40 touch-manipulation active:scale-95"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Fit</span>
              </button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
