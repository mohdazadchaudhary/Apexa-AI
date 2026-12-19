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

export type ProfileRow = {
  user_id: string;
  full_name: string | null;
  role: string;
  created_at: string;
  updated_at: string;
  avatar_url: string | null;
  phone: string | null;
  location: string | null;
  headline: string | null;
  linkedin_url: string | null;
  github_url: string | null;
  stackoverflow_url: string | null;
  instagram_url: string | null;
  x_url: string | null;
  website_url: string | null;
};

export type ResumeTemplateRow = {
  id: string;
  name: string;
  description: string;
  category: string;
  preview_image: string | null;
  template_data: Json;
  is_published: boolean;
  version: number;
  created_by: string | null;
  created_at: string;
  updated_at: string;
};

export type ResumeTemplateInsert = {
  id?: string;
  name: string;
  description?: string;
  category?: string;
  preview_image?: string | null;
  template_data?: Json;
  is_published?: boolean;
  version?: number;
  created_by?: string | null;
  created_at?: string;
  updated_at?: string;
};

export type TemplateUpdate = Partial<ResumeTemplateInsert>;

export type AiUsageRow = {
  id: string;
  user_id: string;
  analysis_id: string | null;
  feature: string;
  model_used: string;
  tokens_used: number;
  cost_usd: number;
  created_at: string;
};

export type AiUsageInsert = {
  id?: string;
  user_id: string;
  analysis_id?: string | null;
  feature?: string;
  model_used: string;
  tokens_used?: number;
  cost_usd?: number;
  created_at?: string;
};

export type ImprovementRow = {
  id: string;
  user_id: string;
  analysis_id: string | null;
  original_text: string;
  improved_text: string;
  improvement_type: string;
  created_at: string;
};

export type ImprovementInsert = {
  id?: string;
  user_id: string;
  analysis_id?: string | null;
  original_text?: string;
  improved_text?: string;
  improvement_type?: string;
  created_at?: string;
};

export type ActivityRow = {
  id: string;
  user_id: string | null;
  action: string;
  metadata: Json;
  created_at: string;
};

export type ActivityInsert = {
  id?: string;
  user_id?: string | null;
  action: string;
  metadata?: Json;
  created_at?: string;
};

export type SettingRow = {
  key: string;
  value: Json;
  updated_at: string;
};

export type SettingInsert = {
  key: string;
  value?: Json;
  updated_at?: string;
};

export type LlmCacheRow = {
  id: number;
  user_id: string;
  key: string;
  value: Json;
  created_at: string;
  expires_at: string;
};

export type LlmCacheInsert = {
  id?: number;
  user_id: string;
  key: string;
  value: Json;
  created_at?: string;
  expires_at: string;
};

export type Database = {
  public: {
    Tables: {
      analyses: {
        Row: AnalysisRow;
        Insert: AnalysisInsert;
        Update: AnalysisUpdate;
        Relationships: [];
      };
      profiles: {
        Row: ProfileRow;
        Insert: Partial<ProfileRow> & { user_id: string };
        Update: Partial<ProfileRow>;
        Relationships: [];
      };
      resume_templates: {
        Row: ResumeTemplateRow;
        Insert: ResumeTemplateInsert;
        Update: TemplateUpdate;
        Relationships: [];
      };
      cover_page_templates: {
        Row: ResumeTemplateRow;
        Insert: ResumeTemplateInsert;
        Update: TemplateUpdate;
        Relationships: [];
      };
      ai_usage_stats: {
        Row: AiUsageRow;
        Insert: AiUsageInsert;
        Update: Partial<AiUsageInsert>;
        Relationships: [];
      };
      resume_improvement_history: {
        Row: ImprovementRow;
        Insert: ImprovementInsert;
        Update: Partial<ImprovementInsert>;
        Relationships: [];
      };
      application_activity: {
        Row: ActivityRow;
        Insert: ActivityInsert;
        Update: Partial<ActivityInsert>;
        Relationships: [];
      };
      app_settings: {
        Row: SettingRow;
        Insert: SettingInsert;
        Update: Partial<SettingInsert>;
        Relationships: [];
      };
      llm_cache: {
        Row: LlmCacheRow;
        Insert: LlmCacheInsert;
        Update: Partial<LlmCacheInsert>;
        Relationships: [];
      };
    };
    Views: { [_ in never]: never };
    Functions: { [_ in never]: never };
    Enums: { [_ in never]: never };
    CompositeTypes: { [_ in never]: never };
  };
};
