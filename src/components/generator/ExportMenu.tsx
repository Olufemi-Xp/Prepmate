"use client";

import React, { useState } from "react";
import type { LessonPlanRow } from "@/types";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/useToast";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import { Download, FileText, FileDown, Loader2, AlertCircle } from "lucide-react";

interface ExportMenuProps {
  plan: LessonPlanRow;
  className?: string;
}

export function ExportMenu({ plan, className }: ExportMenuProps) {
  const { session } = useAuth();
  const toast = useToast();
  const [exportingFormat, setExportingFormat] = useState<"docx" | "pdf" | null>(null);
  const [exportError, setExportError] = useState<string | null>(null);

  const handleExport = async (format: "docx" | "pdf") => {
    try {
      setExportingFormat(format);
      setExportError(null);

      const backendUrl =
        process.env.NEXT_PUBLIC_BACKEND_API_URL || "http://localhost:8000";

      const payload = {
        plan_id: plan.id,
        title: plan.title,
        grade_level: plan.grade_level,
        lesson_note: plan.lesson_note,
        summary: plan.summary,
        class_exercise: plan.class_exercise,
        assignment: plan.assignment,
      };

      const headers: Record<string, string> = {
        "Content-Type": "application/json",
      };

      if (session?.access_token) {
        headers["Authorization"] = `Bearer ${session.access_token}`;
      }

      const response = await fetch(`${backendUrl}/api/v1/export/${format}`, {
        method: "POST",
        headers,
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const errorJson = await response.json().catch(() => null);
        const errorMsg =
          errorJson?.detail ||
          errorJson?.error ||
          `Failed to export ${format.toUpperCase()} (HTTP ${response.status})`;
        throw new Error(errorMsg);
      }

      const blob = await response.blob();
      const downloadUrl = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = downloadUrl;

      // Extract filename from Content-Disposition header if available
      const disposition = response.headers.get("Content-Disposition");
      let filename = `${plan.title.replace(/[^\w\s-]/g, "").trim().replace(/[-\s]+/g, "_") || "PrepMate_Plan"}.${format}`;
      if (disposition) {
        const match = disposition.match(/filename="?([^"]+)"?/);
        if (match && match[1]) {
          filename = match[1];
        }
      }

      link.download = filename;
      document.body.appendChild(link);
      link.click();
      window.URL.revokeObjectURL(downloadUrl);
      document.body.removeChild(link);

      toast.success(
        "Download ready",
        `Downloaded ${filename}`
      );
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Export failed. Please try again.";
      setExportError(message);
      toast.error("Export failed", message);
    } finally {
      setExportingFormat(null);
    }
  };

  return (
    <div className="relative inline-block">
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            variant="secondary"
            size="md"
            disabled={exportingFormat !== null}
            className={`gap-2 font-medium ${className || ""}`}
          >
            {exportingFormat ? (
              <Loader2 className="h-4 w-4 animate-spin text-brand" />
            ) : (
              <Download className="h-4 w-4 text-content-secondary" />
            )}
            <span>
              {exportingFormat ? `Exporting ${exportingFormat.toUpperCase()}...` : "Export"}
            </span>
          </Button>
        </DropdownMenuTrigger>

        <DropdownMenuContent align="end" className="w-56">
          <DropdownMenuLabel className="text-xs font-semibold text-content-muted">
            Export plan
          </DropdownMenuLabel>
          <DropdownMenuSeparator />

          <DropdownMenuItem
            onClick={() => handleExport("docx")}
            disabled={exportingFormat !== null}
            className="cursor-pointer gap-2.5 py-2"
          >
            <FileText className="h-4 w-4 text-blue-500" />
            <div className="flex flex-col">
              <span className="font-medium text-sm text-content-primary">Microsoft Word</span>
              <span className="text-[11px] text-content-muted">Editable document (.docx)</span>
            </div>
          </DropdownMenuItem>

          <DropdownMenuItem
            onClick={() => handleExport("pdf")}
            disabled={exportingFormat !== null}
            className="cursor-pointer gap-2.5 py-2"
          >
            <FileDown className="h-4 w-4 text-rose-500" />
            <div className="flex flex-col">
              <span className="font-medium text-sm text-content-primary">PDF document</span>
              <span className="text-[11px] text-content-muted">Print-ready document (.pdf)</span>
            </div>
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      {exportError && (
        <div className="absolute right-0 top-full mt-2 flex w-64 items-center gap-2 rounded-lg border border-red-200 bg-red-50 p-2 text-xs text-red-700 shadow-floating dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-300 z-50">
          <AlertCircle className="h-4 w-4 shrink-0 text-red-500" />
          <span className="truncate">{exportError}</span>
        </div>
      )}
    </div>
  );
}

