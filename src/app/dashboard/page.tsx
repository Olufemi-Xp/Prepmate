"use client";

import React, { useState } from "react";
import { useGeneratePlan } from "@/hooks/useGeneratePlan";
import type { LessonPlanRow, InputType } from "@/types";
import { AlertCircle, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { GeneratorForm, GeneratorFormPayload } from "@/components/generator/GeneratorForm";
import { GenerationLoadingState } from "@/components/generator/GenerationLoadingState";
import { ModuleTabs } from "@/components/generator/ModuleTabs";

export default function DashboardPage() {
  const { mutateAsync: generatePlan, isPending: isGenerating } = useGeneratePlan();

  const [generatedPlan, setGeneratedPlan] = useState<LessonPlanRow | null>(null);
  const [generationError, setGenerationError] = useState<string | null>(null);
  const [activeInputType, setActiveInputType] = useState<InputType>("text");
  const [activeHasNotes, setActiveHasNotes] = useState<boolean>(false);

  const handleGenerate = async (payload: GeneratorFormPayload) => {
    setGenerationError(null);
    setActiveInputType(payload.inputType);
    setActiveHasNotes(Boolean(payload.customContext?.trim()));
    try {
      const plan = await generatePlan({
        gradeLevel: payload.gradeLevel,
        inputType: payload.inputType,
        subject: payload.subject,
        customContext: payload.customContext,
        file: payload.file,
      });
      setGeneratedPlan(plan);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Failed to generate lesson plan.";
      setGenerationError(msg);
    }
  };

  const handleCreateNew = () => {
    setGeneratedPlan(null);
    setGenerationError(null);
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Workspace Header Greeting */}
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 border-b border-border pb-5">
        <div className="space-y-1">
          <h1 className="text-2xl sm:text-3xl font-heading font-bold text-content-primary tracking-tight">
            Lesson planner
          </h1>
          <p className="text-sm text-content-secondary">
            {generatedPlan
              ? "Review, edit, and export your generated lesson modules below."
              : "Upload a textbook photo, syllabus PDF, or enter topic notes to generate your plan."}
          </p>
        </div>

        {generatedPlan && (
          <Button
            variant="outline"
            size="sm"
            onClick={handleCreateNew}
            className="gap-2 self-start sm:self-auto font-semibold"
            title="Return to Lesson Generator to scan, upload, or enter new material"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back to Lesson Generator</span>
          </Button>
        )}
      </div>

      {/* Error Alert if Generation Fails */}
      {generationError && (
        <div className="rounded-md bg-status-danger-bg border border-status-danger-border p-4 flex items-start gap-3 text-sm text-status-danger-text animate-in fade-in duration-150">
          <AlertCircle className="h-5 w-5 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <p className="font-semibold">Generation notice</p>
            <p className="text-xs leading-relaxed">{generationError}</p>
          </div>
        </div>
      )}

      {/* Dynamic View States: Loading vs Interactive Modular Editor vs Input Form */}
      {isGenerating ? (
        <GenerationLoadingState
          inputType={activeInputType}
          hasNotes={activeHasNotes}
        />
      ) : generatedPlan ? (
        <ModuleTabs
          plan={generatedPlan}
          onPlanChange={(updated) => setGeneratedPlan(updated)}
        />
      ) : (
        <div className="rounded-xl border border-border bg-surface p-6 sm:p-8 shadow-floating">
          <GeneratorForm onSubmit={handleGenerate} isLoading={isGenerating} />
        </div>
      )}
    </div>
  );
}
