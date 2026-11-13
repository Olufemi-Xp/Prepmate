"use client";

import React, { useState } from "react";
import type { LessonPlanRow } from "@/types";
import { useDeletePlan } from "@/hooks/useLessonPlans";
import { useToast } from "@/hooks/useToast";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { AlertTriangle, Loader2 } from "lucide-react";

interface DeletePlanDialogProps {
  plan: LessonPlanRow | null;
  open: boolean;
  onClose: () => void;
  onDeleted?: (planId: string) => void;
}

export function DeletePlanDialog({
  plan,
  open,
  onClose,
  onDeleted,
}: DeletePlanDialogProps) {
  const { mutateAsync: deletePlan } = useDeletePlan();
  const toast = useToast();
  const [isDeleting, setIsDeleting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  if (!plan) return null;

  const handleDelete = async () => {
    try {
      setIsDeleting(true);
      setErrorMessage(null);
      await deletePlan(plan.id);
      toast.success(
        "Plan deleted",
        `"${plan.title}" was removed.`
      );
      if (onDeleted) {
        onDeleted(plan.id);
      }
      onClose();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to delete plan";
      setErrorMessage(msg);
      toast.error("Delete failed", msg);
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={(val) => !val && onClose()}>
      <DialogContent className="max-w-md">
        <DialogHeader className="space-y-3">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-red-100 text-red-600 dark:bg-red-950/50 dark:text-red-400 sm:mx-0">
            <AlertTriangle className="h-6 w-6" />
          </div>
          <DialogTitle className="text-lg">Delete lesson plan</DialogTitle>
          <DialogDescription>
            Permanently delete{" "}
            <span className="font-semibold text-content-primary">
              &quot;{plan.title}&quot;
            </span>
            ? This action cannot be undone.
          </DialogDescription>
        </DialogHeader>

        {errorMessage && (
          <div className="rounded-md bg-red-50 p-3 text-xs text-red-700 dark:bg-red-950/40 dark:text-red-300">
            {errorMessage}
          </div>
        )}

        <DialogFooter className="mt-4 gap-2 sm:gap-0">
          <Button
            variant="secondary"
            size="md"
            onClick={onClose}
            disabled={isDeleting}
          >
            Cancel
          </Button>
          <Button
            variant="danger"
            size="md"
            onClick={handleDelete}
            disabled={isDeleting}
            className="gap-2"
          >
            {isDeleting && <Loader2 className="h-4 w-4 animate-spin" />}
            <span>{isDeleting ? "Deleting..." : "Delete plan"}</span>
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

