CREATE TABLE public.simulator_sessions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  subject text NOT NULL,
  level text NOT NULL,
  score integer NOT NULL CHECK (score BETWEEN 0 AND 100),
  part_scores jsonb NOT NULL DEFAULT '[]'::jsonb,
  part_seconds jsonb NOT NULL DEFAULT '[]'::jsonb,
  mistakes jsonb NOT NULL DEFAULT '[]'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX simulator_sessions_user_idx ON public.simulator_sessions (user_id, created_at DESC);
GRANT SELECT ON public.simulator_sessions TO authenticated;
GRANT ALL ON public.simulator_sessions TO service_role;
ALTER TABLE public.simulator_sessions ENABLE ROW LEVEL SECURITY;
CREATE POLICY simulator_read_own ON public.simulator_sessions FOR SELECT TO authenticated USING ((select auth.uid()) = user_id);