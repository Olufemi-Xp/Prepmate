"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "./useAuth";
import type { LessonPlanRow, GradeLevel, InputType } from "@/types";

export interface GeneratePlanVariables {
  gradeLevel: GradeLevel;
  inputType: InputType;
  customContext?: string;
  file?: File | null;
}

export function useGeneratePlan() {
  const queryClient = useQueryClient();
  const { session } = useAuth();

  return useMutation<LessonPlanRow, Error, GeneratePlanVariables>({
    mutationFn: async ({ gradeLevel, inputType, customContext, file }) => {
      try {
        const backendUrl =
          process.env.NEXT_PUBLIC_BACKEND_API_URL || "http://localhost:8000";

        const formData = new FormData();
        formData.append("grade_level", gradeLevel);
        formData.append("input_type", inputType);
        if (customContext) {
          formData.append("custom_context", customContext);
        }
        if (file) {
          formData.append("file", file);
        }

        const headers: Record<string, string> = {};
        if (session?.access_token) {
          headers["Authorization"] = `Bearer ${session.access_token}`;
        }

        const response = await fetch(`${backendUrl}/api/v1/generate`, {
          method: "POST",
          headers,
          body: formData,
        });

        const json = await response.json().catch(() => null);

        if (!response.ok) {
          const errorMessage =
            json?.error ||
            json?.detail ||
            `Generation failed with server status ${response.status}`;
          throw new Error(errorMessage);
        }

        if (json?.status === "error" || !json?.data) {
          throw new Error(json?.error || "Generation returned an error status.");
        }

        return json.data as LessonPlanRow;
      } catch (err) {
        if (err instanceof TypeError && err.message.toLowerCase().includes("fetch")) {
          throw new Error(
            "Cannot reach the PrepMate backend API. Make sure the FastAPI server is running on port 8000."
          );
        }
        throw err instanceof Error
          ? err
          : new Error("Unexpected error during lesson plan generation.");
      }
    },
    onSuccess: () => {
      // Invalidate saved plans cache so history list automatically refetches
      queryClient.invalidateQueries({ queryKey: ["lesson_plans"] });
    },
  });
}

