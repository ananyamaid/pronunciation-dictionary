-- Pronunciation Dictionary Database Setup
-- Run this in your Supabase SQL Editor

-- Create the names table
CREATE TABLE IF NOT EXISTS names (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  phonetic_spelling TEXT,
  audio_url TEXT NOT NULL,
  submitted_by TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create an index for faster name searches
CREATE INDEX IF NOT EXISTS names_name_idx ON names USING gin (to_tsvector('english', name));

-- Create a simple index for alphabetical sorting
CREATE INDEX IF NOT EXISTS names_name_alpha_idx ON names (LOWER(name));

-- Enable Row Level Security (RLS)
ALTER TABLE names ENABLE ROW LEVEL SECURITY;

-- Create a policy that allows anyone to read names
CREATE POLICY "Anyone can read names" ON names
  FOR SELECT
  USING (true);

-- Create a policy that allows anyone to insert names (for submissions)
CREATE POLICY "Anyone can insert names" ON names
  FOR INSERT
  WITH CHECK (true);

-- Storage bucket setup (run this in the Supabase Dashboard -> Storage)
-- 1. Create a new bucket called "audio-recordings"
-- 2. Make it public (so audio can be played without auth)
-- 3. Set the following policies:

-- For the storage bucket, you'll need to:
-- 1. Go to Storage in your Supabase dashboard
-- 2. Create a bucket named "audio-recordings"
-- 3. Make it public
-- 4. Add these policies via the dashboard:
--    - Allow public read access (SELECT) for all files
--    - Allow public upload (INSERT) for all files
