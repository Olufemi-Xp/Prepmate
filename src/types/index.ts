import type { Database, ProfileRow, LessonPlanRow, UsageLogRow, UserTier, GradeLevel, InputType, ActionType } from './database.types';

export type { Database, ProfileRow, LessonPlanRow, UsageLogRow, UserTier, GradeLevel, InputType, ActionType };

export interface TLessonPlanModules {
  title: string;
  lesson_note: string;
  summary: string;
  class_exercise: string;
  assignment: string;
}

export interface TGeneratePlanRequest {
  grade_level: GradeLevel;
  input_type: InputType;
  custom_context?: string;
  file?: File;
}

export interface TAPIResponse<T> {
  status: 'success' | 'error';
  data: T | null;
  error: {
    code: string;
    message: string;
    details?: unknown;
  } | null;
}

