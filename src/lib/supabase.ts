import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export type VideoAnalysis = {
  id: string;
  video_url: string;
  video_filename: string | null;
  analysis_status: 'pending' | 'processing' | 'completed' | 'failed';
  is_ai_generated: boolean | null;
  confidence_score: number | null;
  analysis_details: Record<string, unknown> | null;
  error_message: string | null;
  created_at: string;
  completed_at: string | null;
};
