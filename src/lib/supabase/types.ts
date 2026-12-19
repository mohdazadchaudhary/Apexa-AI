/** Hand-written DB types for now; regenerate from Supabase once the schema stabilises. */

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type AnalysisRow = {
  id: string;
  user_id: string;
  resume_path: string | null;
  resume_hash: string | null;
  target_role_id: string;
  preferences: Json | null;
  parsed_resume: Json | null;
  platform_data: Json | null;
  scores: Json | null;
  top_roles: Json | null;
  suggestions: Json | null;
  status: string;
  error_message: string | null;
  created_at: string;
};

export type AnalysisInsert = {
  id?: string;
  user_id: string;
  resume_path?: string | null;
  resume_hash?: string | null;
  target_role_id: string;
  preferences?: Json | null;
  parsed_resume?: Json | null;
  platform_data?: Json | null;
  scores?: Json | null;
  top_roles?: Json | null;
  suggestions?: Json | null;
  status?: string;
  error_message?: string | null;
  created_at?: string;
};

export type AnalysisUpdate = Partial<AnalysisInsert>;

export type Database = {
  public: {
    Tables: {
      analyses: {
        Row: AnalysisRow;
        Insert: AnalysisInsert;
        Update: AnalysisUpdate;
        Relationships: [];
      };
    };
    Views: { [_ in never]: never };
    Functions: { [_ in never]: never };
    Enums: { [_ in never]: never };
    CompositeTypes: { [_ in never]: never };
  };
};
