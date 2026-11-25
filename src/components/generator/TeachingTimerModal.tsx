"use client";

import React, { useState, useRef, useEffect } from "react";
import { createPortal } from "react-dom";
import {
  Timer,
  Play,
  Pause,
  RotateCcw,
  SkipForward,
  SkipBack,
  Volume2,
  Volume1,
  VolumeX,
  Plus,
  Minus,
  Minimize2,
  Maximize2,
  CheckCircle2,
  Bell,
  BookOpen,
  FileText,
  Activity,
  Home,
  X,
  Clock,
  Sparkles,
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  ChevronDown,
  GripVertical,
  ArrowRightToLine,
  ArrowLeftToLine,
  ArrowUpToLine,
  ArrowDownToLine,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import type { useTeachingTimer } from "@/hooks/useTeachingTimer";

interface TeachingTimerModalProps {
  timer: ReturnType<typeof useTeachingTimer>;
  open: boolean;
  onClose: () => void;
  planTitle?: string;
}

type DockEdge = "right" | "left" | "bottom" | "top";

export function TeachingTimerModal({
  timer,
  open,
  onClose,
  planTitle,
}: TeachingTimerModalProps) {
  const [isMinimized, setIsMinimized] = useState<boolean>(false);
  const [dockEdge, setDockEdge] = useState<DockEdge>("right");
  const [isTucked, setIsTucked] = useState<boolean>(false);
  const [showEdgePicker, setShowEdgePicker] = useState<boolean>(false);
  const [mounted, setMounted] = useState<boolean>(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Reset minimized/tucked state whenever modal is opened
  useEffect(() => {
    if (open) {
      setIsMinimized(false);
      setIsTucked(false);
      setDragPosition(null);
    }
  }, [open]);

  // Dragging state
  const [dragPosition, setDragPosition] = useState<{ x: number; y: number } | null>(null);
  const isDraggingRef = useRef<boolean>(false);
  const dragStartRef = useRef<{ clientX: number; clientY: number; startX: number; startY: number }>({
    clientX: 0,
    clientY: 0,
    startX: 0,
    startY: 0,
  });

  const {
    modules,
    status,
    activeModuleIndex,
    activeModule,
    secondsRemaining,
    totalSessionMinutes,
    totalSecondsRemaining,
    soundEnabled,
    volume,
    halfwayAlert,
    isWarningPhase,
    lastCompletedModule,
    start,
    pause,
    resume,
    reset,
    jumpToModule,
    skipNext,
    skipPrev,
    updateModuleMinutes,
    setAllEqualMinutes,
    toggleSound,
    setVolume,
    testSound,
  } = timer;

  const moduleIcons = [BookOpen, FileText, Activity, Home];

  // Formatting helpers
  const formatTime = (totalSec: number) => {
    const mins = Math.floor(totalSec / 60);
    const secs = totalSec % 60;
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  const formatTotalTime = (mins: number) => {
    if (mins >= 60) {
      const h = Math.floor(mins / 60);
      const m = mins % 60;
      return m > 0 ? `${h} hr ${m} min` : `${h} hr`;
    }
    return `${mins} minutes`;
  };

  const activeDurationSec = (activeModule?.minutes ?? 1) * 60;
  const activeProgressPercent = Math.max(
    0,
    Math.min(
      100,
      ((activeDurationSec - secondsRemaining) / activeDurationSec) * 100
    )
  );

  const effectiveVolume = soundEnabled ? volume : 0;
  const VolumeIcon =
    !soundEnabled || volume === 0
      ? VolumeX
      : volume < 0.5
        ? Volume1
        : Volume2;

  // Pointer drag event handlers for edge docking
  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    isDraggingRef.current = true;
    try {
      (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    } catch { }
    const rect = e.currentTarget.getBoundingClientRect();
    dragStartRef.current = {
      clientX: e.clientX,
      clientY: e.clientY,
      startX: rect.left,
      startY: rect.top,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDraggingRef.current) return;
    const dx = e.clientX - dragStartRef.current.clientX;
    const dy = e.clientY - dragStartRef.current.clientY;
    setDragPosition({
      x: Math.max(10, Math.min(window.innerWidth - 300, dragStartRef.current.startX + dx)),
      y: Math.max(10, Math.min(window.innerHeight - 80, dragStartRef.current.startY + dy)),
    });
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDraggingRef.current) return;
    isDraggingRef.current = false;
    try {
      (e.currentTarget as HTMLElement).releasePointerCapture(e.pointerId);
    } catch { }

    if (typeof window !== "undefined" && dragPosition) {
      const snapThreshold = 100;
      const { innerWidth, innerHeight } = window;
      const { x, y } = dragPosition;

      // Check proximity to any viewport edge to tuck
      if (x > innerWidth - snapThreshold - 260) {
        setDockEdge("right");
        setIsTucked(true);
        setDragPosition(null);
      } else if (x < snapThreshold) {
        setDockEdge("left");
        setIsTucked(true);
        setDragPosition(null);
      } else if (y < snapThreshold) {
        setDockEdge("top");
        setIsTucked(true);
        setDragPosition(null);
      } else if (y > innerHeight - snapThreshold - 60) {
        setDockEdge("bottom");
        setIsTucked(true);
        setDragPosition(null);
      }
    }
  };

  const dockToEdge = (edge: DockEdge) => {
    setDockEdge(edge);
    setIsTucked(true);
    setShowEdgePicker(false);
    setDragPosition(null);
  };

  if (!open || !mounted || typeof document === "undefined" || !document.body) return null;

  // 1. TUCKED STATE: Slim, unobtrusive handle flush against screen border
  if (isMinimized && isTucked) {
    return createPortal(
      <div
        role="button"
        tabIndex={0}
        onClick={() => setIsTucked(false)}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") setIsTucked(false);
        }}
        data-prepmate-modal="true"
        className={`fixed z-[150] flex items-center cursor-pointer shadow-floating backdrop-blur-md transition-all duration-200 select-none pointer-events-auto ${dockEdge === "right"
          ? "right-0 top-1/2 -translate-y-1/2 rounded-l-2xl border-y border-l border-border bg-surface/95 pl-3 pr-2 py-3.5 hover:translate-x-[-4px] flex-col gap-2"
          : dockEdge === "left"
            ? "left-0 top-1/2 -translate-y-1/2 rounded-r-2xl border-y border-r border-border bg-surface/95 pr-3 pl-2 py-3.5 hover:translate-x-[4px] flex-col gap-2"
            : dockEdge === "top"
              ? "top-0 left-1/2 -translate-x-1/2 rounded-b-2xl border-x border-b border-border bg-surface/95 pt-2 pb-3 px-5 hover:translate-y-[4px] flex-row gap-3"
              : "bottom-0 left-1/2 -translate-x-1/2 rounded-t-2xl border-x border-t border-border bg-surface/95 pb-2 pt-3 px-5 hover:translate-y-[-4px] flex-row gap-3"
          } ${isWarningPhase
            ? "border-status-warning-border bg-status-warning-bg/95 ring-2 ring-status-warning-border"
            : ""
          }`}
        title="Teaching timer docked — Click or tap to restore"
      >
        <div className="flex items-center gap-1.5 text-brand pointer-events-auto">
          {dockEdge === "right" && <ChevronLeft className="h-4 w-4 animate-pulse stroke-[2.5]" />}
          {dockEdge === "left" && <ChevronRight className="h-4 w-4 animate-pulse stroke-[2.5]" />}
          {dockEdge === "top" && <ChevronDown className="h-4 w-4 animate-pulse stroke-[2.5]" />}
          {dockEdge === "bottom" && <ChevronUp className="h-4 w-4 animate-pulse stroke-[2.5]" />}

          <div
            className={`flex h-6 w-6 items-center justify-center rounded-full pointer-events-auto ${isWarningPhase
              ? "bg-status-warning-text text-white animate-bounce"
              : status === "running"
                ? "bg-brand/10 text-brand animate-pulse"
                : "bg-surface-muted text-content-secondary"
              }`}
          >
            <Timer className="h-3.5 w-3.5" />
          </div>
        </div>

        <div className={`pointer-events-auto ${dockEdge === "right" || dockEdge === "left" ? "text-center" : "text-left"}`}>
          <span className="text-[10px] font-semibold text-content-muted block leading-none truncate max-w-[85px]">
            {activeModule.shortTitle}
          </span>
          <span
            className={`font-mono text-xs font-bold leading-tight block mt-0.5 ${isWarningPhase ? "text-status-warning-text animate-pulse" : "text-content-primary"
              }`}
          >
            {formatTime(secondsRemaining)}
          </span>
        </div>
      </div>,
      document.body
    );
  }

  // 2. MINIMIZED FLOATING PILL (Untucked)
  if (isMinimized) {
    const inlineStyle = dragPosition
      ? { left: `${dragPosition.x}px`, top: `${dragPosition.y}px` }
      : undefined;

    return createPortal(
      <div
        style={inlineStyle}
        data-prepmate-modal="true"
        className={`${dragPosition ? "fixed" : "fixed bottom-6 right-6"
          } z-[150] animate-in fade-in slide-in-from-bottom-3 duration-200 pointer-events-auto`}
      >
        <div
          className={`relative flex items-center gap-3 rounded-full border px-3 sm:px-4 py-2.5 shadow-2xl backdrop-blur-md transition-all pointer-events-auto ${isWarningPhase
            ? "border-status-warning-border bg-status-warning-bg/95 ring-2 ring-status-warning-border"
            : "border-border bg-surface/95"
            }`}
        >
          {/* Draggable Grip Handle */}
          <div
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            onLostPointerCapture={handlePointerUp}
            className="flex items-center text-content-muted hover:text-content-primary cursor-grab active:cursor-grabbing p-1 -ml-1 select-none pointer-events-auto"
            title="Drag near any screen edge to dock and tuck"
          >
            <GripVertical className="h-4 w-4" />
          </div>

          {/* Module & Countdown Info */}
          <div className="flex items-center gap-2 select-none pointer-events-auto">
            <div
              className={`flex h-8 w-8 items-center justify-center rounded-full shrink-0 pointer-events-auto ${isWarningPhase
                ? "bg-status-warning-text text-white animate-bounce"
                : status === "running"
                  ? "bg-brand text-content-inverted animate-pulse"
                  : "bg-surface-muted text-content-secondary"
                }`}
            >
              <Timer className="h-4 w-4" />
            </div>
            <div className="flex flex-col pointer-events-auto">
              <span className="text-[11px] font-semibold text-content-muted leading-tight truncate max-w-[120px]">
                {activeModule.shortTitle} ({activeModuleIndex + 1}/4)
              </span>
              <span
                className={`font-mono text-sm font-bold leading-none ${isWarningPhase ? "text-status-warning-text" : "text-content-primary"
                  }`}
              >
                {formatTime(secondsRemaining)}
              </span>
            </div>
          </div>

          {/* Controls Bar */}
          <div className="flex items-center gap-1 border-l border-border pl-2 pointer-events-auto">
            {/* Quick Mute/Unmute */}
            <button
              type="button"
              onClick={toggleSound}
              className="flex h-8 w-8 items-center justify-center rounded-full text-content-secondary hover:text-content-primary hover:bg-surface-hover transition-colors cursor-pointer pointer-events-auto"
              title={soundEnabled ? "Mute audio" : "Unmute audio"}
            >
              <VolumeIcon className="h-3.5 w-3.5" />
            </button>

            {/* Play/Pause */}
            {status === "running" ? (
              <button
                type="button"
                onClick={pause}
                className="flex h-8 w-8 items-center justify-center rounded-full bg-surface hover:bg-surface-hover text-content-primary transition-colors cursor-pointer pointer-events-auto"
                title="Pause timer"
              >
                <Pause className="h-3.5 w-3.5" />
              </button>
            ) : (
              <button
                type="button"
                onClick={status === "paused" ? resume : start}
                className="flex h-8 w-8 items-center justify-center rounded-full bg-brand hover:bg-brand-hover text-content-inverted transition-colors cursor-pointer pointer-events-auto"
                title={status === "paused" ? "Resume timer" : "Start timer"}
              >
                <Play className="h-3.5 w-3.5 ml-0.5 fill-current" />
              </button>
            )}

            {/* Next Module */}
            <button
              type="button"
              onClick={skipNext}
              disabled={activeModuleIndex >= modules.length - 1}
              className="flex h-8 w-8 items-center justify-center rounded-full text-content-secondary hover:text-content-primary hover:bg-surface-hover disabled:opacity-40 transition-colors cursor-pointer pointer-events-auto"
              title="Next module"
            >
              <SkipForward className="h-3.5 w-3.5" />
            </button>

            {/* Edge Docking Popover Trigger */}
            <div className="relative pointer-events-auto">
              <button
                type="button"
                onClick={() => setShowEdgePicker((prev) => !prev)}
                className="flex h-8 w-8 items-center justify-center rounded-full text-content-secondary hover:text-content-primary hover:bg-surface-hover transition-colors cursor-pointer pointer-events-auto"
                title="Dock and tuck to screen edge"
              >
                <ArrowRightToLine className="h-3.5 w-3.5" />
              </button>

              {showEdgePicker && (
                <div className="absolute bottom-full right-0 mb-2 p-2 rounded-xl border border-border bg-surface shadow-floating z-50 flex items-center gap-1.5 animate-in fade-in zoom-in-95 duration-150 pointer-events-auto">
                  <span className="text-[10px] font-semibold text-content-muted mr-1">Tuck to:</span>
                  <button
                    type="button"
                    onClick={() => dockToEdge("left")}
                    className="p-1.5 rounded-md hover:bg-surface-hover text-content-secondary hover:text-brand transition-colors cursor-pointer pointer-events-auto"
                    title="Tuck to Left Edge"
                  >
                    <ArrowLeftToLine className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => dockToEdge("right")}
                    className="p-1.5 rounded-md hover:bg-surface-hover text-content-secondary hover:text-brand transition-colors cursor-pointer pointer-events-auto"
                    title="Tuck to Right Edge"
                  >
                    <ArrowRightToLine className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => dockToEdge("top")}
                    className="p-1.5 rounded-md hover:bg-surface-hover text-content-secondary hover:text-brand transition-colors cursor-pointer pointer-events-auto"
                    title="Tuck to Top Edge"
                  >
                    <ArrowUpToLine className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => dockToEdge("bottom")}
                    className="p-1.5 rounded-md hover:bg-surface-hover text-content-secondary hover:text-brand transition-colors cursor-pointer pointer-events-auto"
                    title="Tuck to Bottom Edge"
                  >
                    <ArrowDownToLine className="h-3.5 w-3.5" />
                  </button>
                </div>
              )}
            </div>

            {/* Expand Modal */}
            <button
              type="button"
              onClick={() => setIsMinimized(false)}
              className="flex h-8 w-8 items-center justify-center rounded-full text-content-secondary hover:text-content-primary hover:bg-surface-hover transition-colors cursor-pointer pointer-events-auto"
              title="Expand timer modal"
            >
              <Maximize2 className="h-3.5 w-3.5" />
            </button>

            {/* Close Timer */}
            <button
              type="button"
              onClick={onClose}
              className="flex h-8 w-8 items-center justify-center rounded-full text-content-muted hover:text-status-danger-text hover:bg-surface-hover transition-colors cursor-pointer pointer-events-auto"
              title="Close timer"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>,
      document.body
    );
  }

  // 3. FULL MODAL VIEW
  return createPortal(
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
      data-prepmate-modal="true"
      className="fixed inset-0 z-[150] flex items-center justify-center p-4 sm:p-6 bg-overlay backdrop-blur-sm animate-in fade-in duration-150 pointer-events-auto"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-2xl max-h-[92vh] overflow-y-auto rounded-2xl border border-border bg-surface p-6 sm:p-8 shadow-modal animate-in zoom-in-95 duration-200 pointer-events-auto"
      >
        {/* Top Header Bar */}
        <div className="flex items-start justify-between pb-4 border-b border-border pointer-events-auto">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand/10 text-brand">
                <Timer className="h-4 w-4" />
              </div>
              <h2 className="font-heading text-lg sm:text-xl font-bold text-content-primary">
                Teaching Session Timer
              </h2>
              {status === "running" && (
                <Badge variant="brand" className="animate-pulse gap-1 text-[10px]">
                  <span className="h-1.5 w-1.5 rounded-full bg-content-inverted" />
                  Live Session
                </Badge>
              )}
            </div>
            <p className="text-xs text-content-secondary">
              Beeps at halfway checkpoint, continuous countdown beeps at 30 seconds, and auto-advances when finished.
            </p>
          </div>

          <div className="flex items-center gap-1.5 pointer-events-auto">
            <button
              type="button"
              onClick={() => setIsMinimized(true)}
              className="flex h-8 w-8 items-center justify-center rounded-md border border-border bg-surface text-content-secondary hover:text-content-primary hover:bg-surface-hover transition-colors cursor-pointer pointer-events-auto"
              title="Minimize to floating widget"
            >
              <Minimize2 className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={onClose}
              className="flex h-8 w-8 items-center justify-center rounded-md border border-border bg-surface text-content-secondary hover:text-content-primary hover:bg-surface-hover transition-colors cursor-pointer pointer-events-auto"
              title="Close modal"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Plan Title Banner */}
        {planTitle && (
          <div className="mt-3 flex items-center justify-between text-xs px-3 py-1.5 rounded-lg bg-surface-muted/60 text-content-secondary">
            <span className="truncate">
              Plan: <strong className="text-content-primary font-medium">{planTitle}</strong>
            </span>
            <span className="shrink-0 font-medium text-brand">
              Total: {formatTotalTime(totalSessionMinutes)}
            </span>
          </div>
        )}

        {/* Live Countdown Display Hero */}
        <div
          className={`mt-5 rounded-xl border p-5 text-center relative overflow-hidden shadow-inner transition-colors ${isWarningPhase
            ? "border-status-warning-border bg-status-warning-bg/40"
            : "border-border/80 bg-canvas/70"
            }`}
        >
          {/* Subtle Progress Bar */}
          <div className="absolute top-0 left-0 right-0 h-1.5 bg-surface-muted">
            <div
              className={`h-full transition-all duration-300 ${isWarningPhase ? "bg-status-warning-text" : "bg-brand"
                }`}
              style={{ width: `${activeProgressPercent}%` }}
            />
          </div>

          <div className="flex flex-col items-center justify-center space-y-1">
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-content-muted">
                Module {activeModuleIndex + 1} of 4:
              </span>
              <span className="text-xs font-bold text-brand">
                {activeModule.title}
              </span>
            </div>

            <div
              className={`font-mono text-4xl sm:text-5xl font-extrabold tracking-tight my-2 transition-colors ${isWarningPhase
                ? "text-status-warning-text animate-pulse"
                : "text-content-primary"
                }`}
            >
              {formatTime(secondsRemaining)}
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3 text-xs text-content-muted">
              <span>Allocated: {activeModule.minutes} min</span>
              <span>•</span>
              <span>Total remaining: {formatTime(totalSecondsRemaining)}</span>
              <span>•</span>
              <span>Halfway beep: {formatTime(Math.floor((activeModule.minutes * 60) / 2))}</span>
            </div>

            {/* Live Event Banners */}
            {halfwayAlert && (
              <div className="mt-2.5 inline-flex items-center gap-1.5 px-3 py-1 rounded-md bg-brand/10 border border-brand/30 text-brand text-xs font-semibold animate-in fade-in duration-200">
                <Sparkles className="h-3.5 w-3.5" />
                Halfway mark reached! 50% of {activeModule.shortTitle} elapsed.
              </div>
            )}

            {isWarningPhase && (
              <div className="mt-2.5 inline-flex items-center gap-1.5 px-3 py-1 rounded-md bg-status-warning-bg border border-status-warning-border text-status-warning-text text-xs font-semibold animate-in fade-in duration-200">
                <AlertTriangle className="h-3.5 w-3.5 animate-bounce" />
                Wrapping up! 30 seconds remaining & countdown beeping active.
              </div>
            )}

            {lastCompletedModule && !halfwayAlert && !isWarningPhase && (
              <div className="mt-2.5 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-status-success-bg border border-status-success-border text-status-success-text text-xs font-medium animate-in fade-in duration-200">
                <CheckCircle2 className="h-3.5 w-3.5" />
                Completed: {lastCompletedModule}! Now teaching {activeModule.shortTitle}.
              </div>
            )}
          </div>

          {/* Stepper Dots */}
          <div className="mt-4 pt-4 border-t border-border/60 grid grid-cols-4 gap-2">
            {modules.map((m, idx) => {
              const isPast = idx < activeModuleIndex;
              const isCurrent = idx === activeModuleIndex;
              const Icon = moduleIcons[idx];

              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => jumpToModule(idx)}
                  className={`flex flex-col items-center gap-1 p-2 rounded-lg text-xs transition-all ${isCurrent
                    ? "bg-brand/10 border border-brand/30 text-brand font-semibold shadow-sm"
                    : isPast
                      ? "bg-surface-muted/60 text-content-muted hover:text-content-primary"
                      : "text-content-muted hover:text-content-secondary hover:bg-surface-muted/40"
                    }`}
                  title={`Jump to ${m.title}`}
                >
                  <div className="flex items-center gap-1">
                    {isPast ? (
                      <CheckCircle2 className="h-3.5 w-3.5 text-status-success-text" />
                    ) : (
                      <Icon className="h-3.5 w-3.5" />
                    )}
                    <span className="truncate">{m.shortTitle}</span>
                  </div>
                  <span className="text-[10px] font-mono opacity-80">
                    {m.minutes}m
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Volume Control Bar */}
        <div className="mt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3 rounded-xl border border-border bg-surface-muted/40">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={toggleSound}
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-border bg-surface text-content-secondary hover:text-content-primary hover:bg-surface-hover transition-colors"
              title={soundEnabled ? "Mute audio" : "Unmute audio"}
            >
              <VolumeIcon className="h-4 w-4" />
            </button>

            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-content-primary">Volume:</span>
              <input
                type="range"
                min="0"
                max="1"
                step="0.05"
                value={effectiveVolume}
                onChange={(e) => {
                  const val = parseFloat(e.target.value);
                  setVolume(val);
                }}
                className="w-24 sm:w-32 h-1.5 bg-border rounded-lg appearance-none cursor-pointer accent-brand"
                title={`Volume: ${Math.round(effectiveVolume * 100)}%`}
              />
              <span className="font-mono text-xs font-bold text-content-secondary min-w-[34px]">
                {Math.round(effectiveVolume * 100)}%
              </span>
            </div>
          </div>

          <div className="flex items-center gap-1.5 self-end sm:self-center">
            {/* Quick volume presets */}
            <div className="flex items-center gap-1">
              {[0.25, 0.5, 0.75, 1.0].map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setVolume(preset)}
                  className={`px-1.5 py-0.5 rounded text-[10px] font-mono transition-colors ${Math.abs(volume - preset) < 0.05 && soundEnabled
                    ? "bg-brand text-content-inverted font-semibold"
                    : "border border-border/80 bg-surface text-content-secondary hover:bg-surface-hover"
                    }`}
                  title={`Set volume to ${Math.round(preset * 100)}%`}
                >
                  {Math.round(preset * 100)}%
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={testSound}
              className="inline-flex items-center gap-1 px-2 py-1 rounded text-xs font-medium text-brand hover:bg-brand/10 transition-colors ml-1"
              title="Test sound at current volume"
            >
              <Bell className="h-3 w-3" />
              <span>Test chime</span>
            </button>
          </div>
        </div>

        {/* Primary Action Controls */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={skipPrev}
              disabled={activeModuleIndex === 0}
              className="gap-1 text-xs cursor-pointer"
              title="Previous module"
            >
              <SkipBack className="h-3.5 w-3.5" />
              <span>Previous</span>
            </Button>

            {status === "running" ? (
              <Button
                type="button"
                variant="primary"
                size="md"
                onClick={pause}
                className="gap-2 font-semibold shadow-sm px-6 cursor-pointer"
              >
                <Pause className="h-4 w-4" />
                <span>Pause</span>
              </Button>
            ) : (
              <Button
                type="button"
                variant="primary"
                size="md"
                onClick={status === "paused" ? resume : start}
                className="gap-2 font-semibold shadow-sm px-6 bg-brand hover:bg-brand-hover text-content-inverted cursor-pointer"
              >
                <Play className="h-4 w-4 fill-current" />
                <span>{status === "paused" ? "Resume" : "Start Session"}</span>
              </Button>
            )}

            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={skipNext}
              disabled={activeModuleIndex >= modules.length - 1}
              className="gap-1 text-xs cursor-pointer"
              title="Skip to next module"
            >
              <span>Next</span>
              <SkipForward className="h-3.5 w-3.5" />
            </Button>
          </div>

          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={reset}
              className="gap-1.5 text-content-muted hover:text-content-primary text-xs cursor-pointer"
              title="Reset all timers to module beginnings"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset</span>
            </Button>

            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setIsMinimized(true)}
              className="gap-1.5 text-xs cursor-pointer"
              title="Minimize to floating pill while presenting or reading"
            >
              <Minimize2 className="h-3.5 w-3.5" />
              <span>Minimize</span>
            </Button>
          </div>
        </div>

        {/* Section: Edit Module Teaching Times */}
        <div className="mt-6 pt-5 border-t border-border">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
            <div>
              <h3 className="text-sm font-semibold text-content-primary">
                Set Time per Module
              </h3>
              <p className="text-[11px] text-content-muted">
                Adjust each module according to your class duration and pacing needs.
              </p>
            </div>

            {/* Quick Presets */}
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[11px] text-content-muted mr-1">Equal presets:</span>
              <button
                type="button"
                onClick={() => setAllEqualMinutes(10)}
                className="px-2 py-0.5 rounded text-[11px] font-medium border border-border bg-surface hover:bg-surface-hover text-content-secondary transition-colors"
                title="10 minutes per module = 40 minutes total"
              >
                10m each (40m)
              </button>
              <button
                type="button"
                onClick={() => setAllEqualMinutes(15)}
                className="px-2 py-0.5 rounded text-[11px] font-medium border border-border bg-surface hover:bg-surface-hover text-content-secondary transition-colors"
                title="15 minutes per module = 60 minutes total"
              >
                15m each (60m)
              </button>
              <button
                type="button"
                onClick={() => setAllEqualMinutes(5)}
                className="px-2 py-0.5 rounded text-[11px] font-medium border border-border bg-surface hover:bg-surface-hover text-content-secondary transition-colors"
                title="5 minutes per module = 20 minutes total"
              >
                5m each (20m)
              </button>
            </div>
          </div>

          {/* Module Duration Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {modules.map((m, idx) => {
              const Icon = moduleIcons[idx];
              const isCurrent = idx === activeModuleIndex;

              return (
                <div
                  key={m.id}
                  className={`p-3 rounded-xl border transition-all ${isCurrent
                    ? "border-brand/40 bg-surface shadow-sm ring-1 ring-brand/20"
                    : "border-border bg-surface-muted/30 hover:border-border-focus"
                    }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <div className="h-6 w-6 rounded-md bg-brand/10 text-brand flex items-center justify-center shrink-0">
                        <Icon className="h-3.5 w-3.5" />
                      </div>
                      <span className="text-xs font-semibold text-content-primary">
                        {m.title}
                      </span>
                    </div>

                    {isCurrent && (
                      <Badge variant="brand" className="text-[9px] px-1.5 py-0">
                        Active
                      </Badge>
                    )}
                  </div>

                  <div className="flex items-center justify-between gap-2">
                    {/* Stepper */}
                    <div className="flex items-center border border-border rounded-lg bg-surface">
                      <button
                        type="button"
                        onClick={() => updateModuleMinutes(idx, m.minutes - 1)}
                        disabled={m.minutes <= 1}
                        className="flex h-8 w-8 items-center justify-center text-content-secondary hover:text-content-primary hover:bg-surface-hover rounded-l-lg disabled:opacity-40 transition-colors"
                        title="Decrease by 1 minute"
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>

                      <div className="flex items-center px-2 min-w-[50px] justify-center">
                        <input
                          type="number"
                          min="1"
                          max="180"
                          value={m.minutes}
                          onChange={(e) => {
                            const val = parseInt(e.target.value, 10);
                            if (!isNaN(val)) {
                              updateModuleMinutes(idx, val);
                            }
                          }}
                          className="w-10 text-center font-mono font-bold text-sm bg-transparent border-none focus:outline-none text-content-primary"
                        />
                        <span className="text-xs text-content-muted font-normal -ml-1">
                          min
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={() => updateModuleMinutes(idx, m.minutes + 1)}
                        disabled={m.minutes >= 180}
                        className="flex h-8 w-8 items-center justify-center text-content-secondary hover:text-content-primary hover:bg-surface-hover rounded-r-lg disabled:opacity-40 transition-colors"
                        title="Increase by 1 minute"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    {/* Quick Preset Pills */}
                    <div className="flex items-center gap-1">
                      {[5, 10, 15, 20].map((preset) => (
                        <button
                          key={preset}
                          type="button"
                          onClick={() => updateModuleMinutes(idx, preset)}
                          className={`px-1.5 py-1 rounded text-[10px] font-mono font-medium transition-colors ${m.minutes === preset
                            ? "bg-brand text-content-inverted"
                            : "border border-border/80 bg-surface hover:bg-surface-hover text-content-secondary"
                            }`}
                        >
                          {preset}m
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Footer Summary Bar */}
        <div className="mt-5 pt-4 border-t border-border flex items-center justify-between text-xs text-content-secondary">
          <div className="flex items-center gap-2">
            <Clock className="h-4 w-4 text-brand" />
            <span>
              Total Lesson Duration:{" "}
              <strong className="text-content-primary font-bold">
                {totalSessionMinutes} minutes
              </strong>{" "}
              ({modules.map((m) => `${m.minutes}m`).join(" + ")})
            </span>
          </div>

          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={onClose}
            className="text-xs cursor-pointer"
          >
            Done
          </Button>
        </div>
      </div>
    </div>,
    document.body
  );
}
