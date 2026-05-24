-- ============================================================
-- ASEAN Travel Hub — Supabase Database Migration
-- Run this in the Supabase SQL Editor to set up the schema.
-- ============================================================

-- ── destinations ──────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS destinations (
  id          UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  name        TEXT        NOT NULL,
  description TEXT        NOT NULL,
  image_url   TEXT        NOT NULL,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ── reviews ───────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS reviews (
  id             UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  destination_id UUID        NOT NULL REFERENCES destinations(id) ON DELETE CASCADE,
  comment        TEXT        NOT NULL,
  summary        TEXT,
  sentiment      TEXT        CHECK (sentiment IN ('Positive', 'Neutral', 'Negative')),
  created_at     TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Index for fast lookup of reviews by destination
CREATE INDEX IF NOT EXISTS idx_reviews_destination_id ON reviews(destination_id);

-- ── Row Level Security (RLS) ──────────────────────────────────────────────
-- Enable RLS on both tables
ALTER TABLE destinations ENABLE ROW LEVEL SECURITY;
ALTER TABLE reviews       ENABLE ROW LEVEL SECURITY;

-- Public read access (tourists can browse without auth)
CREATE POLICY "Public read destinations" ON destinations
  FOR SELECT USING (true);

CREATE POLICY "Public read reviews" ON reviews
  FOR SELECT USING (true);

-- Allow all writes for now (scope: demo/course project)
-- In production, restrict INSERT/UPDATE/DELETE to authenticated admin users.
CREATE POLICY "Public insert destinations" ON destinations
  FOR INSERT WITH CHECK (true);

CREATE POLICY "Public update destinations" ON destinations
  FOR UPDATE USING (true);

CREATE POLICY "Public delete destinations" ON destinations
  FOR DELETE USING (true);

CREATE POLICY "Public insert reviews" ON reviews
  FOR INSERT WITH CHECK (true);

CREATE POLICY "Public update reviews" ON reviews
  FOR UPDATE USING (true);

-- ── Storage bucket ────────────────────────────────────────────────────────
-- Run this separately or via Supabase dashboard:
-- 1. Create a bucket named "destinations"
-- 2. Set it to Public
-- 3. Add the following storage policy for public read access.
--
-- INSERT INTO storage.buckets (id, name, public)
-- VALUES ('destinations', 'destinations', true)
-- ON CONFLICT (id) DO NOTHING;
