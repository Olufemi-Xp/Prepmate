"use client";

import React, { useState, useEffect, useCallback, useRef } from "react";
import { createPortal } from "react-dom";
import type { LessonPlanRow } from "@/types";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { VisualIllustration } from "./VisualIllustration";
import { CapturedVisualCard } from "./CapturedVisualCard";
import {
  X,
  ChevronLeft,
  ChevronRight,
  BookOpen,
  FileText,
  Activity,
  Home,
  Tv,
  Timer,
  Play,
  Pause,
  RotateCcw,
  Volume2,
  VolumeX,
  ArrowRightToLine,
  ArrowLeftToLine,
  ArrowUpToLine,
  ArrowDownToLine,
  Minimize2,
  Maximize2,
  Plus,
  Minus,
  SkipBack,
  SkipForward,
  GripVertical,
} from "lucide-react";
import type { useTeachingTimer } from "@/hooks/useTeachingTimer";

type PresentationDockEdge = "right" | "left" | "top" | "bottom";

interface LivePresentationModalProps {
  plan: LessonPlanRow;
  open: boolean;
  onClose: () => void;
  timer?: ReturnType<typeof useTeachingTimer>;
  onOpenTimer?: () => void;
}

export function LivePresentationModal({
  plan,
  open,
  onClose,
  timer,
  onOpenTimer,
}: LivePresentationModalProps) {
  const [mounted, setMounted] = useState<boolean>(false);
  const [currentStep, setCurrentStep] = useState<number>(0);
  const [slideDirection, setSlideDirection] = useState<"forward" | "reverse">("forward");
  const canvasRef = useRef<HTMLElement | null>(null);
  const prevTimerModuleRef = useRef<number | null>(null);

  // Dockable minimized timer states inside Presentation Mode
  const [timerDocked, setTimerDocked] = useState<boolean>(true);
  const [dockEdge, setDockEdge] = useState<PresentationDockEdge>("right");
  const [timerDragPos, setTimerDragPos] = useState<{ x: number; y: number } | null>(null);
  const [showEdgePicker, setShowEdgePicker] = useState<boolean>(false);
  const isDraggingTimerRef = useRef<boolean>(false);
  const hasDraggedRef = useRef<boolean>(false);
  const timerDragStartRef = useRef<{ clientX: number; clientY: number; startX: number; startY: number }>({
    clientX: 0,
    clientY: 0,
    startX: 0,
    startY: 0,
  });

  const dockToEdge = (edge: PresentationDockEdge) => {
    setDockEdge(edge);
    setTimerDocked(true);
    setShowEdgePicker(false);
    setTimerDragPos(null);
  };

  const handleTimerPointerDown = (e: React.PointerEvent) => {
    if (e.button !== 0) return;
    const currentX = timerDragPos?.x ?? (window.innerWidth - 340);
    const currentY = timerDragPos?.y ?? (window.innerHeight - 200);

    hasDraggedRef.current = false;
    timerDragStartRef.current = {
      clientX: e.clientX,
      clientY: e.clientY,
      startX: currentX,
      startY: currentY,
    };
    isDraggingTimerRef.current = true;
    try {
      (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId);
    } catch {}
  };

  const handleTimerPointerMove = (e: React.PointerEvent) => {
    if (!isDraggingTimerRef.current) return;
    const dx = e.clientX - timerDragStartRef.current.clientX;
    const dy = e.clientY - timerDragStartRef.current.clientY;

    if (Math.abs(dx) > 6 || Math.abs(dy) > 6) {
      hasDraggedRef.current = true;
    }

    const newX = Math.max(16, Math.min(window.innerWidth - 320, timerDragStartRef.current.startX + dx));
    const newY = Math.max(80, Math.min(window.innerHeight - 180, timerDragStartRef.current.startY + dy));

    setTimerDragPos({ x: newX, y: newY });
  };

  const handleTimerPointerUp = (e: React.PointerEvent) => {
    if (!isDraggingTimerRef.current) return;
    isDraggingTimerRef.current = false;
    try {
      (e.currentTarget as HTMLElement).releasePointerCapture?.(e.pointerId);
    } catch {}

    // Only auto-dock if the teacher genuinely dragged the widget near an edge
    if (hasDraggedRef.current) {
      const x = e.clientX;
      const y = e.clientY;
      const threshold = 80;

      if (x >= window.innerWidth - threshold) {
        dockToEdge("right");
      } else if (x <= threshold) {
        dockToEdge("left");
      } else if (y <= threshold + 72) {
        dockToEdge("top");
      } else if (y >= window.innerHeight - threshold - 80) {
        dockToEdge("bottom");
      }
    }
  };

  const formatTimerClock = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
  };

  // Mount flag for safe client-side portal rendering
  useEffect(() => {
    setMounted(true);
  }, []);

  // Lock body scroll while presentation mode is open
  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [open]);

  // Reset scroll position to top when switching modules
  useEffect(() => {
    if (canvasRef.current) {
      canvasRef.current.scrollTop = 0;
    }
  }, [currentStep]);

  const steps = [
    {
      title: "1. Lesson note",
      shortTitle: "Lesson Note",
      badge: "Lesson note",
      icon: BookOpen,
      content: plan.lesson_note,
    },
    {
      title: "2. Summary",
      shortTitle: "Summary",
      badge: "Summary",
      icon: FileText,
      content: plan.summary,
    },
    {
      title: "3. Class exercise",
      shortTitle: "Class Exercise",
      badge: "Class exercise",
      icon: Activity,
      content: plan.class_exercise,
    },
    {
      title: "4. Homework assignment",
      shortTitle: "Homework Assignment",
      badge: "Assignment",
      icon: Home,
      content: plan.assignment,
    },
  ];

  const goToStep = useCallback(
    (target: number) => {
      if (target === currentStep || target < 0 || target >= steps.length) return;
      setSlideDirection(target > currentStep ? "forward" : "reverse");
      setCurrentStep(target);
    },
    [currentStep, steps.length]
  );

  const handleNext = useCallback(() => {
    if (currentStep < steps.length - 1) {
      setSlideDirection("forward");
      setCurrentStep((prev) => prev + 1);
    }
  }, [currentStep, steps.length]);

  const handlePrev = useCallback(() => {
    if (currentStep > 0) {
      setSlideDirection("reverse");
      setCurrentStep((prev) => prev - 1);
    }
  }, [currentStep]);

  // Automatically sync presentation slide ONLY when timer advances to a new module
  useEffect(() => {
    if (!open || !timer) {
      prevTimerModuleRef.current = null;
      return;
    }
    const prevIdx = prevTimerModuleRef.current;
    prevTimerModuleRef.current = timer.activeModuleIndex;
    if (
      timer.status === "running" &&
      prevIdx !== null &&
      prevIdx !== timer.activeModuleIndex
    ) {
      setSlideDirection(timer.activeModuleIndex > prevIdx ? "forward" : "reverse");
      setCurrentStep(timer.activeModuleIndex);
    }
  }, [open, timer]);

  // Keyboard navigation shortcuts
  useEffect(() => {
    if (!open) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      } else if (e.key === "ArrowRight") {
        handleNext();
      } else if (e.key === "ArrowLeft") {
        handlePrev();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open, onClose, handleNext, handlePrev]);

  if (!open || !mounted) return null;

  const activeStep = steps[currentStep];
  const StepIcon = activeStep.icon;

  const renderPresentationText = (raw: string) => {
    const svgFenceRegex = /(?:```(?:svg|xml|html)?\s*)?(<svg[\s\S]*?<\/svg>)(?:\s*```)?/gi;
    const blocks: Array<{ type: "text"; content: string } | { type: "svg"; content: string }> = [];
    let lastIndex = 0;
    let svgMatch: RegExpExecArray | null;

    while ((svgMatch = svgFenceRegex.exec(raw)) !== null) {
      if (svgMatch.index > lastIndex) {
        blocks.push({ type: "text", content: raw.slice(lastIndex, svgMatch.index) });
      }
      blocks.push({ type: "svg", content: svgMatch[1] });
      lastIndex = svgMatch.index + svgMatch[0].length;
    }
    if (lastIndex < raw.length) {
      blocks.push({ type: "text", content: raw.slice(lastIndex) });
    }

    return blocks.map((block, bIdx) => {
      if (block.type === "svg") {
        return <VisualIllustration key={`pres-svg-${bIdx}`} svgCode={block.content} caption="Lesson Visual Diagram" />;
      }

      const lines = block.content.split("\n");
      return lines.map((line, idx) => {
        const key = `${bIdx}-${idx}`;
        const trimmed = line.trim();

        if (!trimmed) {
          return <div key={key} className="h-4" />;
        }

        if (trimmed.startsWith("### ")) {
          return (
            <h3
              key={key}
              className="text-xl sm:text-2xl font-heading font-bold text-content-primary mt-6 mb-3"
            >
              {trimmed.replace(/^###\s+/, "")}
            </h3>
          );
        }

        if (trimmed.startsWith("## ")) {
          return (
            <h2
              key={key}
              className="text-2xl sm:text-3xl font-heading font-bold text-content-primary mt-8 mb-4 border-b border-border/80 pb-2"
            >
              {trimmed.replace(/^##\s+/, "")}
            </h2>
          );
        }

        if (trimmed.startsWith("- ") || trimmed.startsWith("* ") || trimmed.startsWith("• ")) {
          const text = trimmed.replace(/^[-*•]\s+/, "");
          return (
            <li key={key} className="flex items-start gap-3 ml-4 my-2.5 text-lg sm:text-xl text-content-secondary leading-relaxed">
              <span className="text-brand font-bold text-xl select-none">•</span>
              <span>{text}</span>
            </li>
          );
        }

        if (/^\d+\.\s+/.test(trimmed)) {
          const match = trimmed.match(/^(\d+\.)\s+(.*)$/);
          if (match) {
            return (
              <div key={key} className="flex items-start gap-3 ml-4 my-2.5 text-lg sm:text-xl text-content-secondary leading-relaxed">
                <span className="font-mono font-bold text-content-primary text-lg select-none">
                  {match[1]}
                </span>
                <span>{match[2]}</span>
              </div>
            );
          }
        }

        return (
          <p
            key={key}
            className="text-lg sm:text-xl text-content-secondary leading-relaxed my-3"
          >
            {line}
          </p>
        );
      });
    });
  };

  const modalContent = (
    <div
      data-prepmate-modal="true"
      className="fixed inset-0 z-[100] h-[100dvh] w-full bg-canvas text-content-primary flex flex-col overflow-hidden select-text animate-in fade-in duration-150 pointer-events-auto"
    >
      {/* Top Presentation Bar */}
      <header className="flex h-16 sm:h-18 items-center justify-between gap-2 border-b border-border bg-surface px-3 sm:px-12 shrink-0 z-20">
        {/* Left: Clean, high-contrast Presentation Mode rectangular box */}
        <div className="flex items-center gap-2 sm:gap-3 min-w-0">
          <div className="inline-flex items-center justify-center gap-1.5 sm:gap-2 h-9 sm:h-10 px-2.5 sm:px-4 rounded-lg border border-border bg-canvas/80 text-content-primary shadow-xs select-none shrink-0">
            <Tv className="h-4 w-4 text-brand shrink-0" />
            <span className="font-heading font-semibold text-xs sm:text-sm tracking-normal text-content-primary whitespace-nowrap">
              Presentation mode
            </span>
          </div>
          {plan?.title && (
            <span className="text-xs sm:text-sm font-medium text-content-secondary hidden sm:inline truncate max-w-xs md:max-w-md">
              • {plan.title}
            </span>
          )}
        </div>

        {/* Center: Restored 4 Module Navigation Buttons */}
        <nav
          aria-label="Presentation modules"
          className="hidden md:flex items-center gap-1.5 bg-canvas p-1 rounded-lg border border-border"
        >
          {steps.map((step, idx) => {
            const isActive = currentStep === idx;
            return (
              <button
                key={idx}
                type="button"
                onClick={() => goToStep(idx)}
                className={`px-3.5 py-1.5 rounded-md text-xs font-semibold transition-all cursor-pointer ${
                  isActive
                    ? "bg-brand text-content-inverted shadow-sm"
                    : "text-content-secondary hover:text-content-primary hover:bg-surface"
                }`}
              >
                {step.shortTitle}
              </button>
            );
          })}
        </nav>

        {/* Right Section: Timer Controls & Close Button */}
        <div className="flex items-center gap-3">
          {timer && (
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={onOpenTimer}
                className={`flex items-center gap-2 px-3 py-1.5 rounded-lg border text-xs font-semibold transition-all cursor-pointer ${
                  timer.isWarningPhase
                    ? "border-status-warning-border bg-status-warning-bg text-status-warning-text animate-pulse shadow-sm"
                    : timer.status === "running"
                    ? "border-brand/40 bg-brand/10 text-brand shadow-sm"
                    : timer.status === "paused"
                    ? "border-status-warning-border bg-status-warning-bg text-status-warning-text"
                    : "border-border bg-surface hover:bg-surface-hover text-content-secondary"
                }`}
                title="Open teaching timer settings"
              >
                <Timer
                  className={`h-3.5 w-3.5 ${
                    timer.status === "running" ? "animate-pulse" : ""
                  }`}
                />
                <span className="font-mono font-bold">
                  {Math.floor(timer.secondsRemaining / 60)
                    .toString()
                    .padStart(2, "0")}
                  :
                  {(timer.secondsRemaining % 60)
                    .toString()
                    .padStart(2, "0")}
                </span>
                <span className="text-[10px] hidden sm:inline opacity-75">
                  ({timer.activeModule.shortTitle})
                </span>
              </button>

              {timer.status === "running" ? (
                <button
                  type="button"
                  onClick={timer.pause}
                  className="flex h-8 w-8 items-center justify-center rounded-md border border-border bg-surface text-content-secondary hover:text-content-primary hover:bg-surface-hover transition-colors cursor-pointer"
                  title="Pause session timer"
                >
                  <Pause className="h-3.5 w-3.5" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={timer.status === "paused" ? timer.resume : timer.start}
                  className="flex h-8 w-8 items-center justify-center rounded-md border border-brand bg-brand text-content-inverted hover:bg-brand-hover transition-colors cursor-pointer"
                  title="Start session timer"
                >
                  <Play className="h-3.5 w-3.5 ml-0.5 fill-current" />
                </button>
              )}
            </div>
          )}

          {/* Close Button */}
          <button
            type="button"
            onClick={onClose}
            className="flex h-11 w-11 sm:h-10 sm:w-10 shrink-0 items-center justify-center rounded-md border border-border bg-surface text-content-secondary hover:text-content-primary hover:bg-surface-hover active:scale-95 transition-all cursor-pointer touch-manipulation"
            aria-label="Exit Presentation Mode"
            title="Exit Fullscreen (Esc)"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
      </header>

      {/* Mobile Module Quick-Jump Bar */}
      <nav
        aria-label="Presentation modules mobile"
        className="flex md:hidden items-center gap-1.5 overflow-x-auto border-b border-border bg-surface/90 px-3 py-2 shrink-0 z-20"
      >
        {steps.map((step, idx) => {
          const isActive = currentStep === idx;
          return (
            <button
              key={idx}
              type="button"
              onClick={() => goToStep(idx)}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold whitespace-nowrap shrink-0 transition-all cursor-pointer touch-manipulation select-none ${
                isActive
                  ? "bg-brand text-content-inverted shadow-xs"
                  : "bg-canvas text-content-secondary border border-border active:bg-surface-hover"
              }`}
            >
              {idx + 1}. {step.shortTitle}
            </button>
          );
        })}
      </nav>

      {/* Main Slide Reading Canvas with min-h-0 and native smooth vertical scroll */}
      <main
        ref={canvasRef}
        tabIndex={0}
        className="flex-1 min-h-0 overflow-y-auto overscroll-contain px-4 sm:px-16 lg:px-24 py-6 sm:py-12 focus:outline-none"
      >
        <div
          key={currentStep}
          className={`max-w-4xl mx-auto space-y-8 ${
            slideDirection === "forward" ? "animate-slide-in-right" : "animate-slide-in-left"
          }`}
        >
          {/* Step Header */}
          <div className="flex items-center justify-between border-b border-border pb-5">
            <div className="flex items-center gap-3">
              <div className="h-11 w-11 rounded-xl bg-brand/10 text-brand flex items-center justify-center shrink-0">
                <StepIcon className="h-5 w-5" />
              </div>
              <div>
                <h1 className="text-2xl sm:text-3xl lg:text-4xl font-heading font-extrabold text-content-primary tracking-tight">
                  {activeStep.title}
                </h1>
                <Badge variant="neutral" className="text-xs mt-1">
                  {activeStep.badge}
                </Badge>
              </div>
            </div>

            <div className="text-sm font-mono font-semibold text-content-muted">
              Module {currentStep + 1} of {steps.length}
            </div>
          </div>

          {/* Large High-Contrast Content */}
          <div className="prose-readable py-2">
            {typeof (plan.input_metadata as Record<string, unknown> | undefined)?.captured_image_url === "string" && (
              <CapturedVisualCard
                src={(plan.input_metadata as Record<string, unknown>).captured_image_url as string}
                originalSrc={
                  typeof (plan.input_metadata as Record<string, unknown>).original_image_url === "string"
                    ? ((plan.input_metadata as Record<string, unknown>).original_image_url as string)
                    : null
                }
                cleanupApplied={(plan.input_metadata as Record<string, unknown>).image_cleanup_applied !== false}
                caption={
                  typeof (plan.input_metadata as Record<string, unknown>).subject === "string"
                    ? `${(plan.input_metadata as Record<string, unknown>).subject as string} — Captured Visual`
                    : "Captured Source Visual"
                }
              />
            )}
            {renderPresentationText(activeStep.content)}
          </div>
        </div>
      </main>

      {/* Clean Footer Navigation — Previous Module (Bottom-Left) & Next Module (Bottom-Right) ONLY */}
      <footer className="flex items-center justify-between gap-2.5 border-t border-border bg-surface px-3 sm:px-12 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] shrink-0 select-none z-30 pointer-events-auto">
        {/* Bottom-Left: Previous Module */}
        <Button
          type="button"
          variant="secondary"
          size="lg"
          onClick={handlePrev}
          disabled={currentStep === 0}
          className="flex-1 sm:flex-initial justify-center gap-1.5 sm:gap-2 min-h-[44px] h-11 px-3 sm:px-5 text-xs sm:text-sm font-semibold shadow-xs cursor-pointer disabled:cursor-not-allowed touch-manipulation active:scale-[0.98]"
        >
          <ChevronLeft className="h-4 w-4 shrink-0" />
          <span className="sm:hidden">Previous</span>
          <span className="hidden sm:inline">Previous Module</span>
        </Button>

        {/* Bottom-Right: Next Module */}
        <Button
          type="button"
          variant={currentStep === steps.length - 1 ? "secondary" : "primary"}
          size="lg"
          onClick={handleNext}
          disabled={currentStep === steps.length - 1}
          className="flex-1 sm:flex-initial justify-center gap-1.5 sm:gap-2 min-h-[44px] h-11 px-3 sm:px-5 text-xs sm:text-sm font-semibold shadow-xs cursor-pointer disabled:cursor-not-allowed touch-manipulation active:scale-[0.98]"
        >
          <span className="whitespace-nowrap">Next Module</span>
          <ChevronRight className="h-4 w-4 shrink-0" />
        </Button>
      </footer>

      {/* Docked Timer Handle Tab */}
      {timer && timerDocked && (
        <div
          role="button"
          tabIndex={0}
          onClick={() => setTimerDocked(false)}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") setTimerDocked(false);
          }}
          data-prepmate-modal="true"
          className={`fixed z-[110] flex items-center cursor-pointer shadow-floating backdrop-blur-md transition-all duration-200 select-none pointer-events-auto ${
            dockEdge === "right"
              ? "right-0 top-1/2 -translate-y-1/2 rounded-l-2xl border-y border-l border-border bg-surface/95 pl-3 pr-2 py-3.5 hover:translate-x-[-4px] flex-col gap-2"
              : dockEdge === "left"
              ? "left-0 top-1/2 -translate-y-1/2 rounded-r-2xl border-y border-r border-border bg-surface/95 pr-3 pl-2 py-3.5 hover:translate-x-[4px] flex-col gap-2"
              : dockEdge === "top"
              ? "top-20 left-1/2 -translate-x-1/2 rounded-b-2xl border-x border-b border-border bg-surface/95 pt-2 pb-3 px-5 hover:translate-y-[4px] flex-row gap-3"
              : "bottom-22 left-1/2 -translate-x-1/2 rounded-t-2xl border-x border-t border-border bg-surface/95 pb-2 pt-3 px-5 hover:translate-y-[-4px] flex-row gap-3"
          } ${
            timer.isWarningPhase
              ? "border-status-warning-border bg-status-warning-bg/95 ring-2 ring-status-warning-border"
              : "border-border bg-surface/95 hover:bg-surface-hover/90"
          }`}
          title="Click to pop out teaching timer"
        >
          <div className="flex items-center gap-1.5 text-brand pointer-events-auto">
            <Timer className={`h-4 w-4 ${timer.status === "running" ? "animate-pulse" : ""}`} />
            {dockEdge === "right" && <ArrowLeftToLine className="h-3 w-3 text-content-muted" />}
            {dockEdge === "left" && <ArrowRightToLine className="h-3 w-3 text-content-muted" />}
            {dockEdge === "top" && <ArrowDownToLine className="h-3 w-3 text-content-muted" />}
            {dockEdge === "bottom" && <ArrowUpToLine className="h-3 w-3 text-content-muted" />}
          </div>
          <div className={`pointer-events-auto ${dockEdge === "top" || dockEdge === "bottom" ? "flex items-center gap-2" : "text-center"}`}>
            <span className="text-[10px] font-semibold text-content-muted block leading-none truncate max-w-[85px]">
              {timer.activeModule.shortTitle}
            </span>
            <span
              className={`font-mono text-xs font-bold leading-tight block mt-0.5 ${
                timer.isWarningPhase ? "text-status-warning-text animate-pulse" : "text-content-primary"
              }`}
            >
              {formatTimerClock(timer.secondsRemaining)}
            </span>
          </div>
        </div>
      )}

      {/* Popped Out Floating Minimized Timer Card */}
      {timer && !timerDocked && (
        <div
          style={timerDragPos ? { left: `${timerDragPos.x}px`, top: `${timerDragPos.y}px` } : undefined}
          data-prepmate-modal="true"
          className={`${
            timerDragPos ? "fixed" : "fixed bottom-24 right-8"
          } z-[110] w-80 rounded-2xl border border-border bg-surface/95 shadow-floating backdrop-blur-md p-4 animate-in fade-in zoom-in-95 duration-150 select-none pointer-events-auto`}
        >
          {/* Header Drag Bar */}
          <div className="flex items-center justify-between pb-3 border-b border-border/80">
            {/* Dedicated Drag Handle */}
            <div
              onPointerDown={handleTimerPointerDown}
              onPointerMove={handleTimerPointerMove}
              onPointerUp={handleTimerPointerUp}
              className="flex items-center gap-1.5 text-content-primary cursor-grab active:cursor-grabbing p-1 -ml-1 select-none"
              title="Drag near any screen edge to dock and tuck"
            >
              <GripVertical className="h-4 w-4 text-content-muted" />
              <Timer className="h-4 w-4 text-brand" />
              <span className="font-heading text-xs font-bold uppercase tracking-wider">
                Timer
              </span>
              <span className="text-[11px] font-medium text-content-muted truncate max-w-[100px]">
                • {timer.activeModule.shortTitle}
              </span>
            </div>

            {/* Header Action Buttons (non-draggable, fully responsive) */}
            <div className="flex items-center gap-1" onPointerDown={(e) => e.stopPropagation()}>
              {/* Dock selector trigger */}
              <div className="relative">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setShowEdgePicker((p) => !p);
                  }}
                  className="flex h-7 w-7 items-center justify-center rounded-md text-content-muted hover:text-content-primary hover:bg-surface-hover transition-colors cursor-pointer"
                  title="Choose dock edge"
                >
                  {dockEdge === "right" && <ArrowRightToLine className="h-3.5 w-3.5" />}
                  {dockEdge === "left" && <ArrowLeftToLine className="h-3.5 w-3.5" />}
                  {dockEdge === "top" && <ArrowUpToLine className="h-3.5 w-3.5" />}
                  {dockEdge === "bottom" && <ArrowDownToLine className="h-3.5 w-3.5" />}
                </button>

                {showEdgePicker && (
                  <div className="absolute right-0 bottom-full mb-1.5 flex flex-col gap-1 rounded-lg border border-border bg-surface p-1 shadow-floating z-30 min-w-[110px]">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        dockToEdge("right");
                      }}
                      className="flex items-center gap-2 px-2 py-1 text-xs rounded hover:bg-surface-hover text-left cursor-pointer"
                    >
                      <ArrowRightToLine className="h-3 w-3" /> Right Wall
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        dockToEdge("left");
                      }}
                      className="flex items-center gap-2 px-2 py-1 text-xs rounded hover:bg-surface-hover text-left cursor-pointer"
                    >
                      <ArrowLeftToLine className="h-3 w-3" /> Left Wall
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        dockToEdge("top");
                      }}
                      className="flex items-center gap-2 px-2 py-1 text-xs rounded hover:bg-surface-hover text-left cursor-pointer"
                    >
                      <ArrowUpToLine className="h-3 w-3" /> Top Wall
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        dockToEdge("bottom");
                      }}
                      className="flex items-center gap-2 px-2 py-1 text-xs rounded hover:bg-surface-hover text-left cursor-pointer"
                    >
                      <ArrowDownToLine className="h-3 w-3" /> Bottom Wall
                    </button>
                  </div>
                )}
              </div>

              {/* Dock Button */}
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setTimerDocked(true);
                }}
                className="flex h-7 w-7 items-center justify-center rounded-md text-content-muted hover:text-content-primary hover:bg-surface-hover transition-colors cursor-pointer"
                title="Dock to wall"
              >
                <Minimize2 className="h-3.5 w-3.5" />
              </button>

              {/* Full Settings */}
              {onOpenTimer && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onOpenTimer();
                  }}
                  className="flex h-7 w-7 items-center justify-center rounded-md text-content-muted hover:text-content-primary hover:bg-surface-hover transition-colors cursor-pointer"
                  title="Full timer settings"
                >
                  <Maximize2 className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </div>

          {/* Time & Adjustment Row */}
          <div className="flex items-center justify-between py-3.5 px-2">
            <button
              type="button"
              onClick={() => {
                const nextMins = Math.max(1, timer.activeModule.minutes - 1);
                timer.updateModuleMinutes(timer.activeModuleIndex, nextMins);
              }}
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-border bg-surface-hover/80 text-content-primary hover:bg-surface-hover active:scale-95 text-xs font-bold transition-all cursor-pointer"
              title="Subtract 1 minute"
            >
              <Minus className="h-3.5 w-3.5" />
            </button>

            <div className="flex flex-col items-center">
              <span
                className={`font-mono text-3xl font-extrabold tracking-tight ${
                  timer.isWarningPhase
                    ? "text-status-warning-text animate-pulse"
                    : "text-content-primary"
                }`}
              >
                {formatTimerClock(timer.secondsRemaining)}
              </span>
              <span className="text-[10px] font-semibold text-content-muted mt-0.5">
                {timer.activeModule.title} ({timer.activeModule.minutes}m total)
              </span>
            </div>

            <button
              type="button"
              onClick={() => {
                const nextMins = timer.activeModule.minutes + 1;
                timer.updateModuleMinutes(timer.activeModuleIndex, nextMins);
              }}
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-border bg-surface-hover/80 text-content-primary hover:bg-surface-hover active:scale-95 text-xs font-bold transition-all cursor-pointer"
              title="Add 1 minute"
            >
              <Plus className="h-3.5 w-3.5" />
            </button>
          </div>

          {/* Bottom Action Controls */}
          <div className="flex items-center justify-between pt-2 border-t border-border/80">
            {/* Skip Previous Module */}
            <button
              type="button"
              onClick={timer.skipPrev}
              disabled={timer.activeModuleIndex === 0}
              className="flex h-8 w-8 items-center justify-center rounded-lg text-content-secondary hover:text-content-primary hover:bg-surface-hover disabled:opacity-30 disabled:cursor-not-allowed transition-colors cursor-pointer"
              title="Previous Module"
            >
              <SkipBack className="h-4 w-4" />
            </button>

            {/* Play / Pause Primary Action */}
            <button
              type="button"
              onClick={() => {
                if (timer.status === "running") {
                  timer.pause();
                } else if (timer.status === "paused") {
                  timer.resume();
                } else {
                  timer.start();
                }
              }}
              className="flex items-center gap-1.5 px-4 h-9 rounded-xl bg-brand text-content-inverted font-semibold text-xs shadow-md hover:bg-brand-hover active:scale-95 transition-all cursor-pointer"
            >
              {timer.status === "running" ? (
                <>
                  <Pause className="h-3.5 w-3.5" />
                  <span>Pause</span>
                </>
              ) : (
                <>
                  <Play className="h-3.5 w-3.5 fill-current" />
                  <span>Start</span>
                </>
              )}
            </button>

            {/* Skip Next Module */}
            <button
              type="button"
              onClick={timer.skipNext}
              disabled={timer.activeModuleIndex === timer.modules.length - 1}
              className="flex h-8 w-8 items-center justify-center rounded-lg text-content-secondary hover:text-content-primary hover:bg-surface-hover disabled:opacity-30 disabled:cursor-not-allowed transition-colors cursor-pointer"
              title="Next Module"
            >
              <SkipForward className="h-4 w-4" />
            </button>

            {/* Reset */}
            <button
              type="button"
              onClick={timer.reset}
              className="flex h-8 w-8 items-center justify-center rounded-lg text-content-muted hover:text-content-primary hover:bg-surface-hover transition-colors cursor-pointer"
              title="Reset timer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>

            {/* Audio Mute Toggle */}
            <button
              type="button"
              onClick={timer.toggleSound}
              className="flex h-8 w-8 items-center justify-center rounded-lg text-content-muted hover:text-content-primary hover:bg-surface-hover transition-colors cursor-pointer"
              title={timer.soundEnabled ? "Mute beeps" : "Unmute beeps"}
            >
              {timer.soundEnabled ? (
                <Volume2 className="h-3.5 w-3.5" />
              ) : (
                <VolumeX className="h-3.5 w-3.5 text-status-warning-text" />
              )}
            </button>
          </div>
        </div>
      )}
    </div>
  );

  return createPortal(modalContent, document.body);
}


