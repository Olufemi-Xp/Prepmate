export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type UserTier = 'free' | 'pro' | 'enterprise';
export type GradeLevel =
  | 'primary_1_3'
  | 'primary_4_6'
  | 'secondary_1_3'
  | 'secondary_4_6';
export type InputType = 'image' | 'pdf' | 'text';
export type ActionType = 'generate_plan' | 'export_docx' | 'export_pdf';

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          email: string;
          full_name: string | null;
          tier: UserTier;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          email: string;
          full_name?: string | null;
          tier?: UserTier;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          email?: string;
          full_name?: string | null;
          tier?: UserTier;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'profiles_id_fkey';
            columns: ['id'];
            referencedRelation: 'users';
            referencedSchema: 'auth';
            referencedColumns: ['id'];
          }
        ];
      };
      lesson_plans: {
        Row: {
          id: string;
          user_id: string;
          title: string;
          grade_level: GradeLevel;
          input_type: InputType;
          input_metadata: Json;
          lesson_note: string;
          summary: string;
          class_exercise: string;
          assignment: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          title?: string;
          grade_level: GradeLevel;
          input_type: InputType;
          input_metadata?: Json;
          lesson_note?: string;
          summary?: string;
          class_exercise?: string;
          assignment?: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          title?: string;
          grade_level?: GradeLevel;
          input_type?: InputType;
          input_metadata?: Json;
          lesson_note?: string;
          summary?: string;
          class_exercise?: string;
          assignment?: string;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'lesson_plans_user_id_fkey';
            columns: ['user_id'];
            referencedRelation: 'profiles';
            referencedSchema: 'public';
            referencedColumns: ['id'];
          }
        ];
      };
      usage_logs: {
        Row: {
          id: string;
          user_id: string;
          action_type: ActionType;
          metadata: Json;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          action_type: ActionType;
          metadata?: Json;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          action_type?: ActionType;
          metadata?: Json;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'usage_logs_user_id_fkey';
            columns: ['user_id'];
            referencedRelation: 'profiles';
            referencedSchema: 'public';
            referencedColumns: ['id'];
          }
        ];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      [_ in never]: never;
    };
    Enums: {
      user_tier_enum: UserTier;
      grade_level_enum: GradeLevel;
      input_type_enum: InputType;
      action_type_enum: ActionType;
    };
  };
}

// Convenient helper row types
export type ProfileRow = Database['public']['Tables']['profiles']['Row'];
export type LessonPlanRow = Database['public']['Tables']['lesson_plans']['Row'];
export type UsageLogRow = Database['public']['Tables']['usage_logs']['Row'];

