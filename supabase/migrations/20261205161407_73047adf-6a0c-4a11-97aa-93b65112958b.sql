CREATE TABLE public.ai_tutor_usage (
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  day date NOT NULL,
  count integer NOT NULL DEFAULT 0 CHECK (count >= 0),
  updated_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, day)
);

GRANT SELECT ON public.ai_tutor_usage TO authenticated;
GRANT ALL ON public.ai_tutor_usage TO service_role;

ALTER TABLE public.ai_tutor_usage ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Students read their own tutor usage"
ON public.ai_tutor_usage FOR SELECT TO authenticated
USING ((SELECT auth.uid()) = user_id);

-- Atomically counts one tutor message for today (Riga time). Returns the new count, or NULL when the daily limit is reached.
CREATE OR REPLACE FUNCTION public.use_tutor_message(p_user_id uuid, p_limit integer)
RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_count integer;
  v_day date := (now() AT TIME ZONE 'Europe/Riga')::date;
BEGIN
  INSERT INTO public.ai_tutor_usage AS u (user_id, day, count)
  VALUES (p_user_id, v_day, 1)
  ON CONFLICT (user_id, day) DO UPDATE SET count = u.count + 1, updated_at = now()
  WHERE u.count < p_limit
  RETURNING u.count INTO v_count;
  RETURN v_count;
END;
$$;

-- Gives a message back when the AI service refused the request before answering.
CREATE OR REPLACE FUNCTION public.refund_tutor_message(p_user_id uuid)
RETURNS void
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
AS $$
  UPDATE public.ai_tutor_usage SET count = count - 1, updated_at = now()
  WHERE user_id = p_user_id AND day = (now() AT TIME ZONE 'Europe/Riga')::date AND count > 0;
$$;

REVOKE EXECUTE ON FUNCTION public.use_tutor_message(uuid, integer) FROM public, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.refund_tutor_message(uuid) FROM public, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.use_tutor_message(uuid, integer) TO service_role;
GRANT EXECUTE ON FUNCTION public.refund_tutor_message(uuid) TO service_role;