"use client";

import React, { useState, useEffect, useCallback } from "react";
import type { LessonPlanRow } from "@/types";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  X,
  ChevronLeft,
  ChevronRight,
  BookOpen,
  FileText,
  Activity,
  Home,
  Tv,
} from "lucide-react";

interface LivePresentationModalProps {
  plan: LessonPlanRow;
  open: boolean;
  onClose: () => void;
}

export function LivePresentationModal({
  plan,
  open,
  onClose,
}: LivePresentationModalProps) {
  const [currentStep, setCurrentStep] = useState<number>(0);

  const steps = [
    {
      title: "1. Lesson note",
      badge: "Lesson note",
      icon: BookOpen,
      content: plan.lesson_note,
    },
    {
      title: "2. Summary",
      badge: "Summary",
      icon: FileText,
      content: plan.summary,
    },
    {
      title: "3. Class exercise",
      badge: "Class exercise",
      icon: Activity,
      content: plan.class_exercise,
    },
    {
      title: "4. Assignment",
      badge: "Assignment",
      icon: Home,
      content: plan.assignment,
    },
  ];

  const handleNext = useCallback(() => {
    setCurrentStep((prev) => (prev < steps.length - 1 ? prev + 1 : prev));
  }, [steps.length]);

  const handlePrev = useCallback(() => {
    setCurrentStep((prev) => (prev > 0 ? prev - 1 : prev));
  }, []);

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

  if (!open) return null;

  const activeStep = steps[currentStep];
  const StepIcon = activeStep.icon;

  const renderPresentationText = (raw: string) => {
    const lines = raw.split("\n");
    return lines.map((line, idx) => {
      const trimmed = line.trim();

      if (!trimmed) {
        return <div key={idx} className="h-4" />;
      }

      if (trimmed.startsWith("### ")) {
        return (
          <h3
            key={idx}
            className="text-xl sm:text-2xl font-heading font-bold text-content-primary mt-6 mb-3"
          >
            {trimmed.replace(/^###\s+/, "")}
          </h3>
        );
      }

      if (trimmed.startsWith("## ")) {
        return (
          <h2
            key={idx}
            className="text-2xl sm:text-3xl font-heading font-bold text-content-primary mt-8 mb-4 border-b border-border/80 pb-2"
          >
            {trimmed.replace(/^##\s+/, "")}
          </h2>
        );
      }

      if (trimmed.startsWith("- ") || trimmed.startsWith("* ") || trimmed.startsWith("• ")) {
        const text = trimmed.replace(/^[-*•]\s+/, "");
        return (
          <li key={idx} className="flex items-start gap-3 ml-4 my-2.5 text-lg sm:text-xl text-content-secondary leading-relaxed">
            <span className="text-brand font-bold text-xl select-none">•</span>
            <span>{text}</span>
          </li>
        );
      }

      if (/^\d+\.\s+/.test(trimmed)) {
        const match = trimmed.match(/^(\d+\.)\s+(.*)$/);
        if (match) {
          return (
            <div key={idx} className="flex items-start gap-3 ml-4 my-2.5 text-lg sm:text-xl text-content-secondary leading-relaxed">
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
          key={idx}
          className="text-lg sm:text-xl text-content-secondary leading-relaxed my-3"
        >
          {line}
        </p>
      );
    });
  };

  return (
    <div className="fixed inset-0 z-50 bg-canvas text-content-primary flex flex-col overflow-hidden animate-in fade-in duration-200">
      {/* Top Presentation Bar */}
      <div className="flex h-18 items-center justify-between border-b border-border bg-surface px-6 sm:px-12 shrink-0">
        <div className="flex items-center gap-3">
          <Badge variant="brand" className="gap-1.5 py-1 px-2.5">
            <Tv className="h-3.5 w-3.5" />
            Presentation mode
          </Badge>
          <span className="text-sm font-semibold text-content-muted hidden sm:inline">
            • {plan.title}
          </span>
        </div>

        {/* Step Tabs Pill Group */}
        <div className="hidden md:flex items-center gap-1.5 bg-canvas p-1 rounded-lg border border-border">
          {steps.map((step, idx) => (
            <button
              key={idx}
              onClick={() => setCurrentStep(idx)}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-all ${currentStep === idx
                ? "bg-brand text-content-inverted shadow-sm"
                : "text-content-secondary hover:text-content-primary hover:bg-surface"
                }`}
            >
              {idx + 1}. {step.title.split(". ")[1]}
            </button>
          ))}
        </div>

        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          className="flex h-10 w-10 items-center justify-center rounded-md border border-border bg-surface text-content-secondary hover:text-content-primary hover:bg-surface-hover transition-colors"
          title="Exit Fullscreen (Esc)"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Main Slide Reading Canvas */}
      <div className="flex-1 overflow-y-auto px-6 sm:px-16 lg:px-24 py-8 sm:py-12">
        <div className="max-w-4xl mx-auto space-y-6">
          {/* Step Header */}
          <div className="flex items-center justify-between border-b border-border pb-4">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-lg bg-brand/10 text-brand flex items-center justify-center shrink-0">
                <StepIcon className="h-5 w-5" />
              </div>
              <div>
                <h1 className="text-2xl sm:text-3xl font-heading font-extrabold text-content-primary">
                  {activeStep.title}
                </h1>
                <Badge variant="neutral" className="text-xs mt-1">
                  {activeStep.badge}
                </Badge>
              </div>
            </div>

            <div className="text-sm font-mono text-content-muted">
              Slide {currentStep + 1} of {steps.length}
            </div>
          </div>

          {/* Large High-Contrast Content */}
          <div className="prose-readable py-4">
            {renderPresentationText(activeStep.content)}
          </div>
        </div>
      </div>

      {/* Bottom Control Bar */}
      <div className="flex h-20 items-center justify-between border-t border-border bg-surface px-6 sm:px-12 shrink-0">
        <Button
          variant="secondary"
          size="md"
          onClick={handlePrev}
          disabled={currentStep === 0}
          className="gap-1.5"
        >
          <ChevronLeft className="h-4 w-4" />
          <span>Previous Module</span>
        </Button>

        <span className="text-xs font-medium text-content-muted hidden sm:inline">
          Use [←] and [→] arrow keys to navigate slides • [Esc] to exit
        </span>

        <Button
          variant={currentStep === steps.length - 1 ? "secondary" : "primary"}
          size="md"
          onClick={handleNext}
          disabled={currentStep === steps.length - 1}
          className="gap-1.5"
        >
          <span>Next Module</span>
          <ChevronRight className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}

