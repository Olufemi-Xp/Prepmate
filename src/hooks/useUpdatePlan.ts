"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/lib/supabase";
import type { LessonPlanRow } from "@/types";

export interface UpdatePlanVariables {
  planId: string;
  updates: Partial<
    Pick<
      LessonPlanRow,
      "title" | "lesson_note" | "summary" | "class_exercise" | "assignment"
    >
  >;
}

export function useUpdatePlan() {
  const queryClient = useQueryClient();

  return useMutation<void, Error, UpdatePlanVariables>({
    mutationFn: async ({ planId, updates }) => {
      // Check if Supabase client is configured
      const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
      if (
        !supabaseUrl ||
        supabaseUrl.includes("placeholder") ||
        supabaseUrl.includes("your-project")
      ) {
        // In local unconfigured mode, updates succeed in client state
        return;
      }

      const { error } = await supabase
        .from("lesson_plans")
        .update({
          ...updates,
          updated_at: new Date().toISOString(),
        })
        .eq("id", planId);

      if (error) {
        throw new Error(error.message);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["lesson_plans"] });
    },
  });
}

