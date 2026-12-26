"use client";

import React, { useState } from "react";
import type { LessonPlanRow } from "@/types";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ModuleCard } from "./ModuleCard";
import { LivePresentationModal } from "./LivePresentationModal";
import { ExportMenu } from "./ExportMenu";
import { useUpdatePlan } from "@/hooks/useUpdatePlan";
import {
  BookOpen,
  FileText,
  Activity,
  Home,
  Grid,
  Tv,
  CheckCircle2,
  Calendar,
  Timer,
} from "lucide-react";
import { useTeachingTimer } from "@/hooks/useTeachingTimer";
import { TeachingTimerModal } from "./TeachingTimerModal";

interface ModuleTabsProps {
  plan: LessonPlanRow;
  onPlanChange?: (updated: LessonPlanRow) => void;
}

const GRADE_LABELS: Record<string, string> = {
  primary_1_3: "Primary 1–3",
  primary_4_6: "Primary 4–6",
  secondary_1_3: "Junior Secondary 1–3 (JSS 1–3)",
  secondary_4_6: "Senior Secondary 1–3 (SSS 1–3)",
};

const TAB_ORDER = ["all", "note", "summary", "exercise", "assignment"];

export function ModuleTabs({ plan, onPlanChange }: ModuleTabsProps) {
  const [activeTab, setActiveTab] = useState("all");
  const [tabDirection, setTabDirection] = useState<"forward" | "reverse">("forward");
  const [isLiveOpen, setIsLiveOpen] = useState(false);
  const [isTimerOpen, setIsTimerOpen] = useState(false);
  const [currentPlan, setCurrentPlan] = useState<LessonPlanRow>(plan);
  const { mutateAsync: updatePlan } = useUpdatePlan();

  const handleTabChange = (nextTab: string) => {
    const currentIdx = TAB_ORDER.indexOf(activeTab);
    const nextIdx = TAB_ORDER.indexOf(nextTab);
    if (nextIdx >= currentIdx) {
      setTabDirection("forward");
    } else {
      setTabDirection("reverse");
    }
    setActiveTab(nextTab);
  };

  const timer = useTeachingTimer({
    planId: currentPlan.id,
  });

  const formatTimerDisplay = (totalSec: number) => {
    const mins = Math.floor(totalSec / 60);
    const secs = totalSec % 60;
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  // Sync internal state when outer plan changes
  React.useEffect(() => {
    setCurrentPlan(plan);
  }, [plan]);

  const handleUpdateModule = async (
    field: "lesson_note" | "summary" | "class_exercise" | "assignment",
    newContent: string
  ) => {
    const previousPlan = currentPlan;
    const updated = {
      ...currentPlan,
      [field]: newContent,
      updated_at: new Date().toISOString(),
    };
    setCurrentPlan(updated);
    if (onPlanChange) {
      onPlanChange(updated);
    }

    try {
      // Persist to Supabase database
      await updatePlan({
        planId: currentPlan.id,
        updates: { [field]: newContent },
      });
    } catch (err) {
      setCurrentPlan(previousPlan);
      if (onPlanChange) {
        onPlanChange(previousPlan);
      }
      throw err;
    }
  };

  const formattedDate = new Date(currentPlan.created_at).toLocaleDateString(
    undefined,
    { month: "short", day: "numeric", year: "numeric" }
  );

  const meta = (currentPlan.input_metadata || {}) as Record<string, unknown>;
  const capturedImageUrl =
    typeof meta.captured_image_url === "string" ? meta.captured_image_url : null;
  const originalImageUrl =
    typeof meta.original_image_url === "string" ? meta.original_image_url : null;
  const imageCleanupApplied = meta.image_cleanup_applied !== false;
  const subjectLabel =
    typeof meta.subject === "string" && meta.subject.trim() ? meta.subject.trim() : null;
  const sourceFilename =
    typeof meta.filename === "string" && meta.filename.trim() ? meta.filename.trim() : null;
  const capturedImageCaption = subjectLabel
    ? `${subjectLabel}${sourceFilename ? ` — ${sourceFilename}` : " (Captured Visual)"}`
    : sourceFilename || "Captured Source Visual";

  return (
    <div className="space-y-6">
      {/* Live Presentation Mode Fullscreen Modal */}
      <LivePresentationModal
        plan={currentPlan}
        open={isLiveOpen}
        onClose={() => setIsLiveOpen(false)}
        timer={timer}
        onOpenTimer={() => setIsTimerOpen(true)}
      />

      {/* Teaching Session Countdown Timer Modal / Dock */}
      <TeachingTimerModal
        timer={timer}
        open={isTimerOpen}
        onClose={() => setIsTimerOpen(false)}
        planTitle={currentPlan.title}
      />

      {/* Editor Header Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 rounded-xl border border-border bg-surface p-6 shadow-floating">
        <div className="space-y-1.5 min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="success" className="gap-1 text-[10px]">
              <CheckCircle2 className="h-3 w-3" />
              Saved
            </Badge>
            <Badge variant="brand" className="text-[10px]">
              {GRADE_LABELS[currentPlan.grade_level] || currentPlan.grade_level.replace(/_/g, " ")}
            </Badge>
            {subjectLabel && (
              <Badge variant="neutral" className="text-[10px]">
                {subjectLabel}
              </Badge>
            )}
            <span className="flex items-center gap-1 text-xs text-content-muted">
              <Calendar className="h-3 w-3" />
              {formattedDate}
            </span>
          </div>

          <h2 className="text-xl sm:text-2xl font-heading font-bold text-content-primary break-words">
            {currentPlan.title}
          </h2>
        </div>

        {/* Live Teaching Mode, Timer & Export Actions */}
        <div className="flex flex-wrap items-center gap-2 sm:gap-3 shrink-0">
          <ExportMenu plan={currentPlan} />

          {/* Teaching Session Timer Button */}
          <Button
            variant={timer.status === "running" ? "primary" : "outline"}
            size="md"
            onClick={() => setIsTimerOpen(true)}
            className={`gap-2 shadow-sm font-semibold transition-all ${
              timer.isWarningPhase
                ? "bg-status-warning-bg text-status-warning-text border-status-warning-border animate-pulse shadow-sm"
                : timer.status === "running"
                ? "bg-brand text-content-inverted border-brand animate-pulse"
                : timer.status === "paused"
                ? "border-status-warning-border bg-status-warning-bg text-status-warning-text"
                : ""
            }`}
            title="Configure and manage per-module teaching session timers"
          >
            <Timer className={`h-4 w-4 ${timer.status === "running" ? "animate-pulse" : ""}`} />
            {timer.status === "running" ? (
              <span className="font-mono">
                {timer.activeModule.shortTitle}: {formatTimerDisplay(timer.secondsRemaining)}
              </span>
            ) : timer.status === "paused" ? (
              <span className="font-mono">
                Paused ({formatTimerDisplay(timer.secondsRemaining)})
              </span>
            ) : (
              <span>Session timer</span>
            )}
          </Button>

          <Button
            variant="primary"
            size="md"
            onClick={() => setIsLiveOpen(true)}
            className="gap-2 shadow-sm font-semibold"
          >
            <Tv className="h-4 w-4" />
            <span>Presentation mode</span>
          </Button>
        </div>
      </div>

      {/* Module Tabs Navigation */}
      <Tabs value={activeTab} onValueChange={handleTabChange}>
        <div className="flex items-center justify-between overflow-x-auto pb-1">
          <TabsList className="h-11">
            <TabsTrigger value="all" className="gap-1.5 text-xs sm:text-sm">
              <Grid className="h-3.5 w-3.5" />
              <span>All modules</span>
            </TabsTrigger>
            <TabsTrigger value="note" className="gap-1.5 text-xs sm:text-sm">
              <BookOpen className="h-3.5 w-3.5" />
              <span>1. Lesson note</span>
            </TabsTrigger>
            <TabsTrigger value="summary" className="gap-1.5 text-xs sm:text-sm">
              <FileText className="h-3.5 w-3.5" />
              <span>2. Summary</span>
            </TabsTrigger>
            <TabsTrigger value="exercise" className="gap-1.5 text-xs sm:text-sm">
              <Activity className="h-3.5 w-3.5" />
              <span>3. Class exercise</span>
            </TabsTrigger>
            <TabsTrigger value="assignment" className="gap-1.5 text-xs sm:text-sm">
              <Home className="h-3.5 w-3.5" />
              <span>4. Assignment</span>
            </TabsTrigger>
          </TabsList>
        </div>

        {/* Tab 1: All 4 Modules (2x2 Grid View) */}
        <TabsContent
          value="all"
          className={`mt-4 overflow-hidden ${
            tabDirection === "forward" ? "animate-slide-in-right" : "animate-slide-in-left"
          }`}
        >
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <ModuleCard
              title="1. Lesson Note"
              badge="Instructional Prose"
              icon={BookOpen}
              badgeVariant="brand"
              content={currentPlan.lesson_note}
              capturedImageUrl={capturedImageUrl}
              originalImageUrl={originalImageUrl}
              imageCleanupApplied={imageCleanupApplied}
              capturedImageCaption={capturedImageCaption}
              onSaveContent={(txt) => handleUpdateModule("lesson_note", txt)}
            />
            <ModuleCard
              title="2. Quick Summary"
              badge="Key Takeaways"
              icon={FileText}
              badgeVariant="neutral"
              content={currentPlan.summary}
              capturedImageUrl={capturedImageUrl}
              originalImageUrl={originalImageUrl}
              imageCleanupApplied={imageCleanupApplied}
              capturedImageCaption={capturedImageCaption}
              onSaveContent={(txt) => handleUpdateModule("summary", txt)}
            />
            <ModuleCard
              title="3. Class Exercise"
              badge="Interactive Practice"
              icon={Activity}
              badgeVariant="success"
              content={currentPlan.class_exercise}
              capturedImageUrl={capturedImageUrl}
              originalImageUrl={originalImageUrl}
              imageCleanupApplied={imageCleanupApplied}
              capturedImageCaption={capturedImageCaption}
              onSaveContent={(txt) => handleUpdateModule("class_exercise", txt)}
            />
            <ModuleCard
              title="4. Homework Assignment"
              badge="Take-Home Problem Sets"
              icon={Home}
              badgeVariant="warning"
              content={currentPlan.assignment}
              capturedImageUrl={capturedImageUrl}
              originalImageUrl={originalImageUrl}
              imageCleanupApplied={imageCleanupApplied}
              capturedImageCaption={capturedImageCaption}
              onSaveContent={(txt) => handleUpdateModule("assignment", txt)}
            />
          </div>
        </TabsContent>

        {/* Tab 2: Lesson Note Only */}
        <TabsContent
          value="note"
          className={`mt-4 overflow-hidden ${
            tabDirection === "forward" ? "animate-slide-in-right" : "animate-slide-in-left"
          }`}
        >
          <ModuleCard
            title="1. Lesson Note"
            badge="Instructional Prose"
            icon={BookOpen}
            badgeVariant="brand"
            content={currentPlan.lesson_note}
            capturedImageUrl={capturedImageUrl}
            originalImageUrl={originalImageUrl}
            imageCleanupApplied={imageCleanupApplied}
            capturedImageCaption={capturedImageCaption}
            onSaveContent={(txt) => handleUpdateModule("lesson_note", txt)}
          />
        </TabsContent>

        {/* Tab 3: Summary Only */}
        <TabsContent
          value="summary"
          className={`mt-4 overflow-hidden ${
            tabDirection === "forward" ? "animate-slide-in-right" : "animate-slide-in-left"
          }`}
        >
          <ModuleCard
            title="2. Quick Summary"
            badge="Key Takeaways"
            icon={FileText}
            badgeVariant="neutral"
            content={currentPlan.summary}
            capturedImageUrl={capturedImageUrl}
            originalImageUrl={originalImageUrl}
            imageCleanupApplied={imageCleanupApplied}
            capturedImageCaption={capturedImageCaption}
            onSaveContent={(txt) => handleUpdateModule("summary", txt)}
          />
        </TabsContent>

        {/* Tab 4: Class Exercise Only */}
        <TabsContent
          value="exercise"
          className={`mt-4 overflow-hidden ${
            tabDirection === "forward" ? "animate-slide-in-right" : "animate-slide-in-left"
          }`}
        >
          <ModuleCard
            title="3. Class Exercise"
            badge="Interactive Practice"
            icon={Activity}
            badgeVariant="success"
            content={currentPlan.class_exercise}
            capturedImageUrl={capturedImageUrl}
            originalImageUrl={originalImageUrl}
            imageCleanupApplied={imageCleanupApplied}
            capturedImageCaption={capturedImageCaption}
            onSaveContent={(txt) => handleUpdateModule("class_exercise", txt)}
          />
        </TabsContent>

        {/* Tab 5: Assignment Only */}
        <TabsContent
          value="assignment"
          className={`mt-4 overflow-hidden ${
            tabDirection === "forward" ? "animate-slide-in-right" : "animate-slide-in-left"
          }`}
        >
          <ModuleCard
            title="4. Homework Assignment"
            badge="Take-Home Problem Sets"
            icon={Home}
            badgeVariant="warning"
            content={currentPlan.assignment}
            capturedImageUrl={capturedImageUrl}
            originalImageUrl={originalImageUrl}
            imageCleanupApplied={imageCleanupApplied}
            capturedImageCaption={capturedImageCaption}
            onSaveContent={(txt) => handleUpdateModule("assignment", txt)}
          />
        </TabsContent>
      </Tabs>
    </div>
  );
}

