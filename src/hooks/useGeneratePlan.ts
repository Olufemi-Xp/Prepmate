"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "./useAuth";
import { supabase } from "@/lib/supabase";
import type { LessonPlanRow, GradeLevel, InputType } from "@/types";

export interface GeneratePlanVariables {
  gradeLevel: GradeLevel;
  inputType: InputType;
  subject?: string;
  customContext?: string;
  file?: File | null;
}

export function useGeneratePlan() {
  const queryClient = useQueryClient();
  const { user, session } = useAuth();

  return useMutation<LessonPlanRow, Error, GeneratePlanVariables>({
    mutationFn: async ({ gradeLevel, inputType, subject, customContext, file }) => {
      const configuredBackendUrl = (
        process.env.NEXT_PUBLIC_BACKEND_API_URL || ""
      ).trim();

      const isLocalBrowser =
        typeof window !== "undefined" &&
        (window.location.hostname === "localhost" ||
          window.location.hostname === "127.0.0.1");

      // Only attempt localhost:8000 if running locally OR if a remote production backend URL is configured
      const shouldTryExternalBackend =
        Boolean(configuredBackendUrl) &&
        (isLocalBrowser ||
          (!configuredBackendUrl.includes("localhost") &&
            !configuredBackendUrl.includes("127.0.0.1")));

      const buildFormData = () => {
        const fd = new FormData();
        fd.append("grade_level", gradeLevel);
        fd.append("input_type", inputType);
        if (subject) {
          fd.append("subject", subject);
        }
        if (customContext) {
          fd.append("custom_context", customContext);
        }
        if (file) {
          fd.append("file", file);
        }
        return fd;
      };

      const headers: Record<string, string> = {};
      if (session?.access_token) {
        headers["Authorization"] = `Bearer ${session.access_token}`;
      }

      let response: Response | null = null;
      let usedFallbackApi = false;

      if (shouldTryExternalBackend) {
        try {
          response = await fetch(`${configuredBackendUrl}/api/v1/generate`, {
            method: "POST",
            headers,
            body: buildFormData(),
          });
        } catch (err) {
          console.warn(
            "[useGeneratePlan] External backend unreachable, falling back to built-in Next.js API route:",
            err
          );
          response = null;
        }
      }

      // Automatic fallback to built-in Next.js /api/v1/generate route
      if (!response) {
        usedFallbackApi = true;
        response = await fetch("/api/v1/generate", {
          method: "POST",
          headers,
          body: buildFormData(),
        });
      }

      const json = await response.json().catch(() => null);

      if (!response.ok) {
        const errorMessage =
          json?.error ||
          json?.detail ||
          `Generation failed with server status ${response.status}`;
        throw new Error(errorMessage);
      }

      if (json?.status === "error" || !json?.data) {
        throw new Error(
          json?.error || "Generation returned an unexpected response."
        );
      }

      const plan = json.data as LessonPlanRow;

      // Ensure user_id is associated with the authenticated user
      if (user?.id) {
        plan.user_id = user.id;

        // If generated via built-in Next.js fallback route, persist directly to Supabase under the user's RLS session
        if (usedFallbackApi) {
          try {
            const { data: inserted } = await supabase
              .from("lesson_plans")
              .upsert({
                id: plan.id,
                user_id: user.id,
                title: plan.title,
                grade_level: plan.grade_level,
                input_type: plan.input_type,
                input_metadata: plan.input_metadata || {},
                lesson_note: plan.lesson_note,
                summary: plan.summary,
                class_exercise: plan.class_exercise,
                assignment: plan.assignment,
              })
              .select("*")
              .single();

            if (inserted) {
              return inserted as LessonPlanRow;
            }
          } catch (dbErr) {
            console.warn(
              "[useGeneratePlan] Direct Supabase save notice:",
              dbErr
            );
          }
        }
      }

      return plan;
    },
    onSuccess: () => {
      // Invalidate saved plans cache so history list automatically refetches
      queryClient.invalidateQueries({ queryKey: ["lesson_plans"] });
    },
  });
}
