/*
  # Create Video Analysis Schema

  1. New Tables
    - `video_analyses`
      - `id` (uuid, primary key) - Unique identifier for each analysis
      - `video_url` (text) - URL of the video being analyzed
      - `video_filename` (text, nullable) - Original filename if uploaded
      - `analysis_status` (text) - Status: pending, processing, completed, failed
      - `is_ai_generated` (boolean, nullable) - Result: true if AI-generated, false if real
      - `confidence_score` (numeric, nullable) - Confidence level (0-100)
      - `analysis_details` (jsonb, nullable) - Detailed analysis results
      - `error_message` (text, nullable) - Error details if analysis failed
      - `created_at` (timestamptz) - When analysis was requested
      - `completed_at` (timestamptz, nullable) - When analysis was completed

  2. Security
    - Enable RLS on `video_analyses` table
    - Add policy for public to insert new analyses
    - Add policy for public to read analyses (this is a demo app)
*/

CREATE TABLE IF NOT EXISTS video_analyses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  video_url text NOT NULL,
  video_filename text,
  analysis_status text NOT NULL DEFAULT 'pending',
  is_ai_generated boolean,
  confidence_score numeric(5,2),
  analysis_details jsonb,
  error_message text,
  created_at timestamptz DEFAULT now(),
  completed_at timestamptz
);

ALTER TABLE video_analyses ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can insert video analyses"
  ON video_analyses
  FOR INSERT
  TO anon
  WITH CHECK (true);

CREATE POLICY "Anyone can read video analyses"
  ON video_analyses
  FOR SELECT
  TO anon
  USING (true);

CREATE INDEX IF NOT EXISTS idx_video_analyses_created_at ON video_analyses(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_video_analyses_status ON video_analyses(analysis_status);