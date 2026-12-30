-- PitchCraft AI Initial Database Schema
-- Run this migration in your Supabase SQL Editor or via Supabase CLI.

-- Enable pgcrypto for gen_random_uuid() if not already enabled
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ============================================================
-- 1. TABLES
-- ============================================================

-- User Profiles (auto-created via trigger on auth.users)
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL DEFAULT '',
  default_currency TEXT NOT NULL DEFAULT 'INR'
    CHECK (default_currency IN ('INR', 'USD', 'EUR', 'GBP')),
  theme_preference TEXT NOT NULL DEFAULT 'dark'
    CHECK (theme_preference IN ('dark', 'light', 'system')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Startup Business Plans
CREATE TABLE IF NOT EXISTS public.startup_plans (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  idea_description TEXT NOT NULL,
  problem_statement TEXT NOT NULL,
  industry TEXT NOT NULL,
  target_location TEXT NOT NULL DEFAULT 'India',
  currency TEXT NOT NULL DEFAULT 'INR'
    CHECK (currency IN ('INR', 'USD', 'EUR', 'GBP')),
  target_user_type TEXT NOT NULL DEFAULT '',
  estimated_initial_budget NUMERIC(15, 2) NOT NULL DEFAULT 0,
  additional_context TEXT NOT NULL DEFAULT '',
  generation_mode TEXT NOT NULL DEFAULT 'full'
    CHECK (generation_mode IN ('full', 'quick')),
  feasibility_score INTEGER
    CHECK (feasibility_score IS NULL OR (feasibility_score >= 0 AND feasibility_score <= 100)),
  status TEXT NOT NULL DEFAULT 'draft'
    CHECK (status IN ('draft', 'generating', 'completed', 'failed')),
  analysis_json JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_startup_plans_user_id ON public.startup_plans(user_id);
CREATE INDEX IF NOT EXISTS idx_startup_plans_industry ON public.startup_plans(industry);
CREATE INDEX IF NOT EXISTS idx_startup_plans_created_at ON public.startup_plans(created_at DESC);

-- 12-Slide AI Pitch Decks (1:1 with startup_plans)
CREATE TABLE IF NOT EXISTS public.pitch_decks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  plan_id UUID NOT NULL UNIQUE REFERENCES public.startup_plans(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  deck_title TEXT NOT NULL,
  slides_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_pitch_decks_user_id ON public.pitch_decks(user_id);
CREATE INDEX IF NOT EXISTS idx_pitch_decks_plan_id ON public.pitch_decks(plan_id);

-- AI Generation Logs (Observability & Debugging)
CREATE TABLE IF NOT EXISTS public.generation_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  plan_id UUID REFERENCES public.startup_plans(id) ON DELETE SET NULL,
  model_used TEXT NOT NULL,
  status TEXT NOT NULL
    CHECK (status IN ('success', 'failed', 'retry_success', 'demo_fallback')),
  error_message TEXT,
  latency_ms INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_generation_logs_user_id ON public.generation_logs(user_id);
CREATE INDEX IF NOT EXISTS idx_generation_logs_plan_id ON public.generation_logs(plan_id);
CREATE INDEX IF NOT EXISTS idx_generation_logs_created_at ON public.generation_logs(created_at DESC);

-- ============================================================
-- 2. UPDATED_AT TRIGGERS
-- ============================================================

CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS set_profiles_updated_at ON public.profiles;
CREATE TRIGGER set_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_updated_at();

DROP TRIGGER IF EXISTS set_startup_plans_updated_at ON public.startup_plans;
CREATE TRIGGER set_startup_plans_updated_at
  BEFORE UPDATE ON public.startup_plans
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_updated_at();

DROP TRIGGER IF EXISTS set_pitch_decks_updated_at ON public.pitch_decks;
CREATE TRIGGER set_pitch_decks_updated_at
  BEFORE UPDATE ON public.pitch_decks
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_updated_at();

-- ============================================================
-- 3. AUTO-CREATE PROFILE ON SIGNUP
-- ============================================================

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name, default_currency, theme_preference)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data ->> 'full_name', ''),
    COALESCE(
      CASE
        WHEN (NEW.raw_user_meta_data ->> 'default_currency') IN ('INR', 'USD', 'EUR', 'GBP')
          THEN NEW.raw_user_meta_data ->> 'default_currency'
        ELSE 'INR'
      END,
      'INR'
    ),
    'dark'
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();

-- ============================================================
-- 4. ROW LEVEL SECURITY (RLS)
-- ============================================================

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.startup_plans ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pitch_decks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.generation_logs ENABLE ROW LEVEL SECURITY;

-- Profiles policies
DROP POLICY IF EXISTS "profiles_select_own" ON public.profiles;
CREATE POLICY "profiles_select_own"
  ON public.profiles FOR SELECT
  USING (auth.uid() = id);

DROP POLICY IF EXISTS "profiles_insert_own" ON public.profiles;
CREATE POLICY "profiles_insert_own"
  ON public.profiles FOR INSERT
  WITH CHECK (auth.uid() = id);

DROP POLICY IF EXISTS "profiles_update_own" ON public.profiles;
CREATE POLICY "profiles_update_own"
  ON public.profiles FOR UPDATE
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

DROP POLICY IF EXISTS "profiles_delete_own" ON public.profiles;
CREATE POLICY "profiles_delete_own"
  ON public.profiles FOR DELETE
  USING (auth.uid() = id);

-- Startup plans policies
DROP POLICY IF EXISTS "startup_plans_select_own" ON public.startup_plans;
CREATE POLICY "startup_plans_select_own"
  ON public.startup_plans FOR SELECT
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "startup_plans_insert_own" ON public.startup_plans;
CREATE POLICY "startup_plans_insert_own"
  ON public.startup_plans FOR INSERT
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "startup_plans_update_own" ON public.startup_plans;
CREATE POLICY "startup_plans_update_own"
  ON public.startup_plans FOR UPDATE
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "startup_plans_delete_own" ON public.startup_plans;
CREATE POLICY "startup_plans_delete_own"
  ON public.startup_plans FOR DELETE
  USING (auth.uid() = user_id);

-- Pitch decks policies
DROP POLICY IF EXISTS "pitch_decks_select_own" ON public.pitch_decks;
CREATE POLICY "pitch_decks_select_own"
  ON public.pitch_decks FOR SELECT
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "pitch_decks_insert_own" ON public.pitch_decks;
CREATE POLICY "pitch_decks_insert_own"
  ON public.pitch_decks FOR INSERT
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "pitch_decks_update_own" ON public.pitch_decks;
CREATE POLICY "pitch_decks_update_own"
  ON public.pitch_decks FOR UPDATE
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "pitch_decks_delete_own" ON public.pitch_decks;
CREATE POLICY "pitch_decks_delete_own"
  ON public.pitch_decks FOR DELETE
  USING (auth.uid() = user_id);

-- Generation logs policies
DROP POLICY IF EXISTS "generation_logs_select_own" ON public.generation_logs;
CREATE POLICY "generation_logs_select_own"
  ON public.generation_logs FOR SELECT
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "generation_logs_insert_own" ON public.generation_logs;
CREATE POLICY "generation_logs_insert_own"
  ON public.generation_logs FOR INSERT
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "generation_logs_update_own" ON public.generation_logs;
CREATE POLICY "generation_logs_update_own"
  ON public.generation_logs FOR UPDATE
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "generation_logs_delete_own" ON public.generation_logs;
CREATE POLICY "generation_logs_delete_own"
  ON public.generation_logs FOR DELETE
  USING (auth.uid() = user_id);
