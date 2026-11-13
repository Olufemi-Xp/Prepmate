"use client";

import React, { useState, useEffect } from "react";
import type { LessonPlanRow } from "@/types";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { ModuleTabs } from "@/components/generator/ModuleTabs";

interface PlanDetailModalProps {
  plan: LessonPlanRow | null;
  open: boolean;
  onClose: () => void;
  onPlanUpdated?: (updated: LessonPlanRow) => void;
}

export function PlanDetailModal({
  plan,
  open,
  onClose,
  onPlanUpdated,
}: PlanDetailModalProps) {
  const [currentPlan, setCurrentPlan] = useState<LessonPlanRow | null>(plan);

  useEffect(() => {
    setCurrentPlan(plan);
  }, [plan]);

  if (!currentPlan) return null;

  return (
    <Dialog open={open} onOpenChange={(val) => !val && onClose()}>
      <DialogContent className="max-w-5xl max-h-[90vh] overflow-y-auto p-4 sm:p-6 md:p-8">
        <DialogHeader className="sr-only">
          <DialogTitle>{currentPlan.title}</DialogTitle>
        </DialogHeader>

        <div className="pt-2">
          <ModuleTabs
            plan={currentPlan}
            onPlanChange={(updated) => {
              setCurrentPlan(updated);
              if (onPlanUpdated) {
                onPlanUpdated(updated);
              }
            }}
          />
        </div>
      </DialogContent>
    </Dialog>
  );
}

