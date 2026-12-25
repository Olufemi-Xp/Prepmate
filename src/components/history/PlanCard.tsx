"use client";

import React from "react";
import type { LessonPlanRow } from "@/types";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import {
  Calendar,
  MoreVertical,
  Trash2,
  ExternalLink,
  BookOpen,
  Camera,
  FileText,
  FileDown,
  Tv,
} from "lucide-react";

const GRADE_LABELS: Record<string, string> = {
  primary_1_3: "Primary 1–3",
  primary_4_6: "Primary 4–6",
  secondary_1_3: "Junior Secondary 1–3 (JSS 1–3)",
  secondary_4_6: "Senior Secondary 1–3 (SSS 1–3)",
};

interface PlanCardProps {
  plan: LessonPlanRow;
  onOpen: (plan: LessonPlanRow) => void;
  onLiveTeach?: (plan: LessonPlanRow) => void;
  onExportDocx?: (plan: LessonPlanRow) => void;
  onExportPdf?: (plan: LessonPlanRow) => void;
  onDelete: (plan: LessonPlanRow) => void;
}

export function PlanCard({
  plan,
  onOpen,
  onLiveTeach,
  onExportDocx,
  onExportPdf,
  onDelete,
}: PlanCardProps) {
  const formattedDate = new Date(plan.created_at).toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  });

  const gradeName = GRADE_LABELS[plan.grade_level] || plan.grade_level.replace(/_/g, " ");

  // Create an excerpt from summary or lesson_note
  const excerpt =
    plan.summary?.split("\n").filter(Boolean)[0]?.replace(/^#+\s*/, "") ||
    plan.lesson_note?.split("\n").filter(Boolean)[0]?.replace(/^#+\s*/, "") ||
    "Four-module lesson plan ready for class.";

  const renderInputIcon = () => {
    switch (plan.input_type) {
      case "image":
        return <Camera className="h-3 w-3" />;
      case "pdf":
        return <FileText className="h-3 w-3" />;
      default:
        return <BookOpen className="h-3 w-3" />;
    }
  };

  return (
    <div className="group relative flex flex-col justify-between rounded-xl border border-border bg-surface p-5 shadow-floating hover:border-brand/40 hover:shadow-lg transition-all duration-200">
      <div className="space-y-3">
        {/* Header Row: Badges & Menu */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <Badge variant="brand" className="text-[11px] font-semibold uppercase">
              {gradeName}
            </Badge>
            <Badge variant="neutral" className="gap-1 text-[11px] text-content-secondary">
              {renderInputIcon()}
              <span className="capitalize">{plan.input_type.replace(/_/g, " ")}</span>
            </Badge>
          </div>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                size="sm"
                className="h-8 w-8 p-0 text-content-muted hover:text-content-primary"
              >
                <MoreVertical className="h-4 w-4" />
                <span className="sr-only">Plan options</span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-48">
              <DropdownMenuItem
                onClick={() => onOpen(plan)}
                className="cursor-pointer gap-2"
              >
                <ExternalLink className="h-4 w-4 text-brand" />
                <span>Open editor</span>
              </DropdownMenuItem>

              {onLiveTeach && (
                <DropdownMenuItem
                  onClick={() => onLiveTeach(plan)}
                  className="cursor-pointer gap-2"
                >
                  <Tv className="h-4 w-4 text-emerald-500" />
                  <span>Presentation mode</span>
                </DropdownMenuItem>
              )}

              <DropdownMenuSeparator />

              {onExportDocx && (
                <DropdownMenuItem
                  onClick={() => onExportDocx(plan)}
                  className="cursor-pointer gap-2"
                >
                  <FileText className="h-4 w-4 text-blue-500" />
                  <span>Export Word (.docx)</span>
                </DropdownMenuItem>
              )}

              {onExportPdf && (
                <DropdownMenuItem
                  onClick={() => onExportPdf(plan)}
                  className="cursor-pointer gap-2"
                >
                  <FileDown className="h-4 w-4 text-rose-500" />
                  <span>Export PDF (.pdf)</span>
                </DropdownMenuItem>
              )}

              <DropdownMenuSeparator />

              <DropdownMenuItem
                onClick={() => onDelete(plan)}
                className="cursor-pointer gap-2 text-red-600 focus:text-red-700 dark:text-red-400"
              >
                <Trash2 className="h-4 w-4" />
                <span>Delete plan</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        {/* Title */}
        <h3
          onClick={() => onOpen(plan)}
          className="text-base font-heading font-bold text-content-primary line-clamp-2 cursor-pointer hover:text-brand transition-colors"
        >
          {plan.title}
        </h3>

        {/* Excerpt */}
        <p className="text-xs text-content-secondary line-clamp-3 leading-relaxed">
          {excerpt}
        </p>
      </div>

      {/* Footer / Meta & Actions */}
      <div className="mt-4 pt-3 border-t border-border flex items-center justify-between gap-2">
        <span className="flex items-center gap-1 text-[11px] text-content-muted">
          <Calendar className="h-3 w-3" />
          {formattedDate}
        </span>

        <Button
          variant="secondary"
          size="sm"
          onClick={() => onOpen(plan)}
          className="text-xs font-semibold gap-1.5 h-8"
        >
          <span>View plan</span>
          <ExternalLink className="h-3 w-3" />
        </Button>
      </div>
    </div>
  );
}

