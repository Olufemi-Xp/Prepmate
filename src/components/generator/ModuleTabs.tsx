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
} from "lucide-react";

interface ModuleTabsProps {
  plan: LessonPlanRow;
  onPlanChange?: (updated: LessonPlanRow) => void;
}

export function ModuleTabs({ plan, onPlanChange }: ModuleTabsProps) {
  const [activeTab, setActiveTab] = useState("all");
  const [isLiveOpen, setIsLiveOpen] = useState(false);
  const [currentPlan, setCurrentPlan] = useState<LessonPlanRow>(plan);
  const { mutateAsync: updatePlan } = useUpdatePlan();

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

  return (
    <div className="space-y-6">
      {/* Live Presentation Mode Fullscreen Modal */}
      <LivePresentationModal
        plan={currentPlan}
        open={isLiveOpen}
        onClose={() => setIsLiveOpen(false)}
      />

      {/* Editor Header Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 rounded-xl border border-border bg-surface p-6 shadow-floating">
        <div className="space-y-1.5 min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="success" className="gap-1 text-[10px]">
              <CheckCircle2 className="h-3 w-3" />
              Saved
            </Badge>
            <Badge variant="brand" className="uppercase text-[10px]">
              {currentPlan.grade_level.replace(/_/g, " ")}
            </Badge>
            <span className="flex items-center gap-1 text-xs text-content-muted">
              <Calendar className="h-3 w-3" />
              {formattedDate}
            </span>
          </div>

          <h2 className="text-xl sm:text-2xl font-heading font-bold text-content-primary truncate">
            {currentPlan.title}
          </h2>
        </div>

        {/* Live Teaching Mode & Export Actions */}
        <div className="flex items-center gap-3 shrink-0">
          <ExportMenu plan={currentPlan} />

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
      <Tabs value={activeTab} onValueChange={setActiveTab}>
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
        <TabsContent value="all" className="mt-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <ModuleCard
              title="1. Lesson Note"
              badge="Instructional Prose"
              icon={BookOpen}
              badgeVariant="brand"
              content={currentPlan.lesson_note}
              onSaveContent={(txt) => handleUpdateModule("lesson_note", txt)}
            />
            <ModuleCard
              title="2. Quick Summary"
              badge="Key Takeaways"
              icon={FileText}
              badgeVariant="neutral"
              content={currentPlan.summary}
              onSaveContent={(txt) => handleUpdateModule("summary", txt)}
            />
            <ModuleCard
              title="3. Class Exercise"
              badge="Interactive Practice"
              icon={Activity}
              badgeVariant="success"
              content={currentPlan.class_exercise}
              onSaveContent={(txt) => handleUpdateModule("class_exercise", txt)}
            />
            <ModuleCard
              title="4. Homework Assignment"
              badge="Take-Home Problem Sets"
              icon={Home}
              badgeVariant="warning"
              content={currentPlan.assignment}
              onSaveContent={(txt) => handleUpdateModule("assignment", txt)}
            />
          </div>
        </TabsContent>

        {/* Tab 2: Lesson Note Only */}
        <TabsContent value="note" className="mt-4">
          <ModuleCard
            title="1. Lesson Note"
            badge="Instructional Prose"
            icon={BookOpen}
            badgeVariant="brand"
            content={currentPlan.lesson_note}
            onSaveContent={(txt) => handleUpdateModule("lesson_note", txt)}
          />
        </TabsContent>

        {/* Tab 3: Summary Only */}
        <TabsContent value="summary" className="mt-4">
          <ModuleCard
            title="2. Quick Summary"
            badge="Key Takeaways"
            icon={FileText}
            badgeVariant="neutral"
            content={currentPlan.summary}
            onSaveContent={(txt) => handleUpdateModule("summary", txt)}
          />
        </TabsContent>

        {/* Tab 4: Class Exercise Only */}
        <TabsContent value="exercise" className="mt-4">
          <ModuleCard
            title="3. Class Exercise"
            badge="Interactive Practice"
            icon={Activity}
            badgeVariant="success"
            content={currentPlan.class_exercise}
            onSaveContent={(txt) => handleUpdateModule("class_exercise", txt)}
          />
        </TabsContent>

        {/* Tab 5: Assignment Only */}
        <TabsContent value="assignment" className="mt-4">
          <ModuleCard
            title="4. Homework Assignment"
            badge="Take-Home Problem Sets"
            icon={Home}
            badgeVariant="warning"
            content={currentPlan.assignment}
            onSaveContent={(txt) => handleUpdateModule("assignment", txt)}
          />
        </TabsContent>
      </Tabs>
    </div>
  );
}

