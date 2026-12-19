-- Crystal People - Lite
-- Supabase PostgreSQL Schema
-- Run this in the Supabase SQL Editor before running seed.sql

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ============================================================================
-- TABLE 1: employees
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.employees (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  employee_code VARCHAR(20) NOT NULL UNIQUE,
  full_name VARCHAR(120) NOT NULL,
  email VARCHAR(255) NOT NULL UNIQUE,
  department VARCHAR(80) NOT NULL,
  designation VARCHAR(100) NOT NULL,
  joining_date DATE NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_employees_department ON public.employees (department);
CREATE INDEX IF NOT EXISTS idx_employees_code ON public.employees (employee_code);

-- ============================================================================
-- TABLE 2: reviews
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.reviews (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  employee_id UUID NOT NULL REFERENCES public.employees(id) ON DELETE CASCADE,
  review_month DATE NOT NULL,
  output_quality INTEGER NOT NULL CHECK (output_quality BETWEEN 1 AND 5),
  attendance INTEGER NOT NULL CHECK (attendance BETWEEN 1 AND 5),
  teamwork INTEGER NOT NULL CHECK (teamwork BETWEEN 1 AND 5),
  average_score NUMERIC(3,2) NOT NULL DEFAULT 0.00 CHECK (average_score BETWEEN 1.00 AND 5.00),
  manager_comment TEXT NOT NULL CHECK (char_length(trim(manager_comment)) > 0),
  ai_summary TEXT NULL,
  ai_strengths JSONB NULL,
  ai_improvements JSONB NULL,
  ai_recommendations JSONB NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT uq_reviews_employee_month UNIQUE (employee_id, review_month),
  CONSTRAINT chk_review_month_first_day CHECK (EXTRACT(DAY FROM review_month) = 1)
);

CREATE INDEX IF NOT EXISTS idx_reviews_employee_id ON public.reviews (employee_id);
CREATE INDEX IF NOT EXISTS idx_reviews_review_month ON public.reviews (review_month DESC);

-- ============================================================================
-- TRIGGER: Consistently calculate average_score on insert/update
-- ============================================================================
CREATE OR REPLACE FUNCTION public.compute_review_average_score()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.review_month := date_trunc('month', NEW.review_month)::date;
  NEW.average_score := ROUND(((NEW.output_quality + NEW.attendance + NEW.teamwork)::NUMERIC / 3.0), 2);
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_compute_review_average_score ON public.reviews;
CREATE TRIGGER trg_compute_review_average_score
  BEFORE INSERT OR UPDATE ON public.reviews
  FOR EACH ROW
  EXECUTE FUNCTION public.compute_review_average_score();

-- ============================================================================
-- PROTOTYPE SECURITY NOTE & PRODUCTION RLS PLAN
-- ============================================================================
-- For this prototype, all data access runs through Next.js Server Components
-- and Route Handlers using the server-only SUPABASE_SECRET_KEY (service_role)
-- after validating the HTTP-only HMAC-signed session cookie.
--
-- Enabling RLS with no anon/authenticated policies blocks direct public
-- access while allowing the server-only service_role admin client to operate.
ALTER TABLE public.employees ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reviews ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE public.employees, public.reviews FROM anon, authenticated;
GRANT USAGE ON SCHEMA public TO service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.employees TO service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.reviews TO service_role;

-- Production Migration Plan (when switching from demo login to Supabase Auth):
-- 1. Link employees.auth_user_id UUID REFERENCES auth.users(id) and store role
--    in custom JWT claims or a profiles table.
-- 2. Add policies such as:
--    CREATE POLICY "Managers can read all employees" ON public.employees
--      FOR SELECT USING ((auth.jwt() ->> 'role') = 'manager');
--    CREATE POLICY "Employees can read own record" ON public.employees
--      FOR SELECT USING (auth.uid() = auth_user_id);
--    CREATE POLICY "Managers can manage reviews" ON public.reviews
--      FOR ALL USING ((auth.jwt() ->> 'role') = 'manager');
--    CREATE POLICY "Employees can read own reviews" ON public.reviews
--      FOR SELECT USING (
--        employee_id IN (SELECT id FROM public.employees WHERE auth_user_id = auth.uid())
--      );
