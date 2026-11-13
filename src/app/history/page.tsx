"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/hooks/useAuth";
import { useLessonPlans } from "@/hooks/useLessonPlans";
import { useToast } from "@/hooks/useToast";
import type { LessonPlanRow } from "@/types";
import { PlanCard } from "@/components/history/PlanCard";
import { HistoryFilters } from "@/components/history/HistoryFilters";
import { DeletePlanDialog } from "@/components/history/DeletePlanDialog";
import { PlanDetailModal } from "@/components/history/PlanDetailModal";
import { LivePresentationModal } from "@/components/generator/LivePresentationModal";
import { Button } from "@/components/ui/button";
import {
  BookOpen,
  Plus,
  Loader2,
  FolderOpen,
  SearchX,
  AlertCircle,
} from "lucide-react";

export default function HistoryPage() {
  const router = useRouter();
  const { user, session, isLoading: authLoading } = useAuth();
  const toast = useToast();

  const [search, setSearch] = useState("");
  const [gradeLevel, setGradeLevel] = useState("all");

  const {
    data: rawPlans,
    isLoading: plansLoading,
    isError,
    error,
    refetch,
  } = useLessonPlans({ search, gradeLevel });

  const plans = Array.isArray(rawPlans) ? rawPlans : [];

  // Modal states
  const [selectedPlanForDetail, setSelectedPlanForDetail] =
    useState<LessonPlanRow | null>(null);
  const [selectedPlanForLive, setSelectedPlanForLive] =
    useState<LessonPlanRow | null>(null);
  const [selectedPlanForDelete, setSelectedPlanForDelete] =
    useState<LessonPlanRow | null>(null);

  // Authentication guard
  useEffect(() => {
    if (!authLoading && !user) {
      router.push("/login");
    }
  }, [user, authLoading, router]);

  if (authLoading || !user) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-3 text-center">
        <Loader2 className="h-8 w-8 animate-spin text-brand" />
        <p className="text-sm font-medium text-content-secondary">
          Loading saved plans...
        </p>
      </div>
    );
  }

  const handleExportDirect = async (
    plan: LessonPlanRow,
    format: "docx" | "pdf"
  ) => {
    try {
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
        throw new Error(`Failed to export document (HTTP ${response.status})`);
      }

      const blob = await response.blob();
      const downloadUrl = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = downloadUrl;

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
      toast.success("Download ready", `Downloaded ${filename}`);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Export failed.";
      console.error("Export error:", err);
      toast.error("Export failed", msg);
    }
  };

  const handleClearFilters = () => {
    setSearch("");
    setGradeLevel("all");
  };

  const hasFilterActive = Boolean(search.trim() !== "" || gradeLevel !== "all");

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border pb-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <FolderOpen className="h-5 w-5 text-brand" />
            <h1 className="text-2xl font-heading font-bold text-content-primary">
              Saved plans
            </h1>
          </div>
          <p className="text-sm text-content-secondary">
            Search, edit, present, or export your lesson plans.
          </p>
        </div>

        <Link href="/dashboard">
          <Button variant="primary" size="md" className="gap-2 shrink-0">
            <Plus className="h-4 w-4" />
            <span>New plan</span>
          </Button>
        </Link>
      </div>

      {/* Search & Filter Toolbar */}
      <HistoryFilters
        search={search}
        onSearchChange={setSearch}
        gradeLevel={gradeLevel}
        onGradeChange={setGradeLevel}
        totalCount={plans.length}
        onClearFilters={handleClearFilters}
      />

      {/* Loading Skeleton Grid */}
      {plansLoading && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {Array.from({ length: 6 }).map((_, idx) => (
            <div
              key={idx}
              className="h-52 rounded-xl border border-border bg-surface p-5 animate-pulse space-y-4"
            >
              <div className="flex justify-between items-center">
                <div className="h-5 w-24 rounded bg-surface-hover" />
                <div className="h-5 w-5 rounded-full bg-surface-hover" />
              </div>
              <div className="space-y-2">
                <div className="h-5 w-3/4 rounded bg-surface-hover" />
                <div className="h-4 w-full rounded bg-surface-hover" />
                <div className="h-4 w-2/3 rounded bg-surface-hover" />
              </div>
              <div className="pt-4 border-t border-border flex justify-between">
                <div className="h-4 w-20 rounded bg-surface-hover" />
                <div className="h-7 w-20 rounded bg-surface-hover" />
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Query Error State */}
      {!plansLoading && isError && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-8 text-center space-y-3 dark:border-red-900/50 dark:bg-red-950/30">
          <AlertCircle className="mx-auto h-8 w-8 text-red-500" />
          <h3 className="text-base font-heading font-semibold text-red-800 dark:text-red-300">
            Failed to Load Library
          </h3>
          <p className="text-xs text-red-600 dark:text-red-400 max-w-md mx-auto">
            {error?.message || "An unexpected error occurred while loading your saved lesson plans."}
          </p>
          <Button variant="secondary" size="sm" onClick={() => refetch()}>
            Try Again
          </Button>
        </div>
      )}

      {/* Empty State: No results with search / filter active */}
      {!plansLoading && !isError && plans.length === 0 && hasFilterActive && (
        <div className="rounded-xl border border-border bg-surface p-12 text-center space-y-3 shadow-floating">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-surface-hover text-content-muted">
            <SearchX className="h-6 w-6" />
          </div>
          <h2 className="text-base font-heading font-semibold text-content-primary">
            No matching plans
          </h2>
          <p className="text-xs text-content-secondary max-w-sm mx-auto">
            No lesson plans match your current search or grade filter.
          </p>
          <Button variant="outline" size="sm" onClick={handleClearFilters}>
            Clear filters
          </Button>
        </div>
      )}

      {/* Empty State: 0 total plans created yet */}
      {!plansLoading && !isError && plans.length === 0 && !hasFilterActive && (
        <div className="rounded-xl border border-border bg-surface p-12 text-center space-y-4 shadow-floating">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-brand-subtle text-brand">
            <BookOpen className="h-7 w-7" />
          </div>
          <div className="space-y-1">
            <h2 className="text-lg font-heading font-bold text-content-primary">
              No saved plans yet
            </h2>
            <p className="text-xs sm:text-sm text-content-secondary max-w-md mx-auto">
              Generate a lesson plan from textbook photos, PDFs, or topic notes to save it here.
            </p>
          </div>
          <Link href="/dashboard">
            <Button variant="primary" size="md" className="gap-2 shadow-sm font-semibold">
              <Plus className="h-4 w-4" />
              <span>Generate a plan</span>
            </Button>
          </Link>
        </div>
      )}

      {/* Saved Plans Grid */}
      {!plansLoading && !isError && plans.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {plans.map((plan) => (
            <PlanCard
              key={plan.id}
              plan={plan}
              onOpen={(p) => setSelectedPlanForDetail(p)}
              onLiveTeach={(p) => setSelectedPlanForLive(p)}
              onExportDocx={(p) => handleExportDirect(p, "docx")}
              onExportPdf={(p) => handleExportDirect(p, "pdf")}
              onDelete={(p) => setSelectedPlanForDelete(p)}
            />
          ))}
        </div>
      )}

      {/* Plan Detail & Modular Editor Modal */}
      <PlanDetailModal
        plan={selectedPlanForDetail}
        open={Boolean(selectedPlanForDetail)}
        onClose={() => setSelectedPlanForDetail(null)}
        onPlanUpdated={() => refetch()}
      />

      {/* Live Teaching Presentation Modal */}
      {selectedPlanForLive && (
        <LivePresentationModal
          plan={selectedPlanForLive}
          open={Boolean(selectedPlanForLive)}
          onClose={() => setSelectedPlanForLive(null)}
        />
      )}

      {/* Delete Confirmation Dialog */}
      <DeletePlanDialog
        plan={selectedPlanForDelete}
        open={Boolean(selectedPlanForDelete)}
        onClose={() => setSelectedPlanForDelete(null)}
        onDeleted={() => {
          setSelectedPlanForDelete(null);
          refetch();
        }}
      />
    </div>
  );
}
