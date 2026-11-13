"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/lib/supabase";
import { useAuth } from "./useAuth";
import type { LessonPlanRow, GradeLevel } from "@/types";

export interface LessonPlansFilters {
  search?: string;
  gradeLevel?: string;
}

export function useLessonPlans(filters: LessonPlansFilters = {}) {
  const { user } = useAuth();
  const { search = "", gradeLevel = "all" } = filters;

  return useQuery<LessonPlanRow[], Error>({
    queryKey: ["lesson_plans", user?.id, search, gradeLevel],
    queryFn: async () => {
      if (!user) return [];

      try {
        const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
        if (
          !supabaseUrl ||
          supabaseUrl.includes("placeholder") ||
          supabaseUrl.includes("your-project")
        ) {
          return [];
        }

        let query = supabase
          .from("lesson_plans")
          .select("*")
          .order("created_at", { ascending: false });

        if (gradeLevel && gradeLevel !== "all") {
          query = query.eq("grade_level", gradeLevel as GradeLevel);
        }

        if (search && search.trim() !== "") {
          query = query.ilike("title", `%${search.trim()}%`);
        }

        const { data, error } = await query;

        if (error) {
          throw new Error(error.message || "Failed to fetch lesson plans");
        }

        return Array.isArray(data) ? (data as LessonPlanRow[]) : [];
      } catch (err) {
        throw err instanceof Error
          ? err
          : new Error("Failed to load saved lesson plans.");
      }
    },
    enabled: !!user,
    staleTime: 1000 * 60 * 2, // 2 minutes
  });
}

export function useDeletePlan() {
  const queryClient = useQueryClient();

  return useMutation<string, Error, string>({
    mutationFn: async (planId: string) => {
      try {
        const { error } = await supabase
          .from("lesson_plans")
          .delete()
          .eq("id", planId);

        if (error) {
          throw new Error(error.message || "Failed to delete lesson plan");
        }

        return planId;
      } catch (err) {
        throw err instanceof Error
          ? err
          : new Error("Unexpected error deleting lesson plan.");
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["lesson_plans"] });
    },
  });
}

