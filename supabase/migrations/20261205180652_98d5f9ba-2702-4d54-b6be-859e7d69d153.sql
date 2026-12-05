CREATE TABLE public.user_achievements (
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  code text NOT NULL CHECK (char_length(code) BETWEEN 1 AND 60),
  earned_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, code)
);
GRANT SELECT ON public.user_achievements TO authenticated;
GRANT ALL ON public.user_achievements TO service_role;
ALTER TABLE public.user_achievements ENABLE ROW LEVEL SECURITY;
CREATE POLICY "user_achievements_read_own" ON public.user_achievements FOR SELECT TO authenticated USING ((SELECT auth.uid()) = user_id);

CREATE TABLE public.persona_summaries (
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  week date NOT NULL,
  summary text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, week)
);
GRANT SELECT ON public.persona_summaries TO authenticated;
GRANT ALL ON public.persona_summaries TO service_role;
ALTER TABLE public.persona_summaries ENABLE ROW LEVEL SECURITY;
CREATE POLICY "persona_summaries_read_own" ON public.persona_summaries FOR SELECT TO authenticated USING ((SELECT auth.uid()) = user_id);