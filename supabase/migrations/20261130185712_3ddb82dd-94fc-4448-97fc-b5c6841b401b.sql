CREATE TABLE public.duels (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  subject text NOT NULL,
  task_ids text[] NOT NULL,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','finished')),
  score integer,
  seconds integer,
  opponent_kind text NOT NULL CHECK (opponent_kind IN ('shadow','bot')),
  opponent_name text NOT NULL,
  opponent_score integer NOT NULL,
  opponent_seconds integer NOT NULL,
  outcome text CHECK (outcome IN ('win','loss','draw')),
  xp_awarded integer NOT NULL DEFAULT 0,
  mistakes jsonb NOT NULL DEFAULT '[]'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  finished_at timestamptz
);
CREATE INDEX duels_user_idx ON public.duels (user_id, created_at DESC);
CREATE INDEX duels_subject_idx ON public.duels (subject, finished_at DESC) WHERE status = 'finished';
GRANT SELECT ON public.duels TO authenticated;
GRANT ALL ON public.duels TO service_role;
ALTER TABLE public.duels ENABLE ROW LEVEL SECURITY;
CREATE POLICY duels_read_own ON public.duels FOR SELECT TO authenticated USING ((select auth.uid()) = user_id);

CREATE OR REPLACE FUNCTION public.compute_xp(p_user uuid) RETURNS integer LANGUAGE sql STABLE SET search_path = public AS $$
  SELECT (SELECT count(*)::int*10 FROM public.attempts WHERE user_id=p_user AND correct)
       + (SELECT coalesce(sum(xp_awarded),0)::int FROM public.duels WHERE user_id=p_user AND status='finished');
$$;
REVOKE ALL ON FUNCTION public.compute_xp(uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.compute_xp(uuid) TO service_role;

CREATE OR REPLACE FUNCTION public.record_attempt_internal(p_task_id text, p_answer text, p_time_spent_sec integer, p_self_points integer DEFAULT NULL::integer)
 RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $function$
DECLARE uid uuid := auth.uid(); t public.tasks; earned int; is_correct boolean; previous_success boolean; a public.attempts; active_streak int;
BEGIN
 IF uid IS NULL THEN RAISE EXCEPTION 'Unauthorized'; END IF;
 IF p_time_spent_sec IS NULL OR p_time_spent_sec < 0 OR p_time_spent_sec > 10800 OR p_answer IS NULL OR length(trim(p_answer)) = 0 OR length(p_answer)>20000 THEN RAISE EXCEPTION 'Invalid attempt'; END IF;
 PERFORM 1 FROM public.profiles WHERE id=uid FOR UPDATE;
 IF NOT FOUND THEN RAISE EXCEPTION 'Profile missing'; END IF;
 SELECT * INTO t FROM public.tasks WHERE id=p_task_id; IF NOT FOUND THEN RAISE EXCEPTION 'Task missing'; END IF;
 SELECT EXISTS(SELECT 1 FROM public.attempts WHERE user_id=uid AND task_id=t.id AND correct) INTO previous_success;
 IF previous_success THEN RAISE EXCEPTION 'Task already solved'; END IF;
 IF t.type='open' THEN
  IF p_self_points IS NULL OR p_self_points < 0 OR p_self_points > t.points THEN RAISE EXCEPTION 'Invalid self assessment'; END IF;
  earned := p_self_points; is_correct := earned=t.points;
 ELSE
  is_correct := lower(regexp_replace(replace(trim(p_answer),',','.'),'\s+',' ','g')) = lower(regexp_replace(replace(trim(t.answer),',','.'),'\s+',' ','g'));
  earned := CASE WHEN is_correct THEN t.points ELSE 0 END;
 END IF;
 INSERT INTO public.attempts(user_id,task_id,correct,points_earned,time_spent_sec) VALUES(uid,t.id,is_correct,earned,p_time_spent_sec) RETURNING * INTO a;
 WITH days AS (SELECT DISTINCT (created_at AT TIME ZONE 'Europe/Riga')::date d FROM public.attempts WHERE user_id=uid), numbered AS (SELECT d, row_number() OVER(ORDER BY d DESC)::int rn FROM days), last_day AS (SELECT max(d) d FROM days)
 SELECT count(*)::int INTO active_streak FROM numbered,last_day WHERE last_day.d >= (now() AT TIME ZONE 'Europe/Riga')::date - 1 AND numbered.d = last_day.d - numbered.rn + 1;
 UPDATE public.profiles SET xp=public.compute_xp(uid),streak=active_streak WHERE id=uid;
 RETURN jsonb_build_object('id',a.id,'correct',is_correct,'pointsEarned',earned,'xpEarned',CASE WHEN is_correct THEN 10 ELSE 0 END);
END $function$;

CREATE OR REPLACE FUNCTION public.finish_duel(p_user_id uuid, p_duel_id uuid, p_answers jsonb)
 RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $function$
DECLARE d public.duels; t public.tasks; tid text; ans text; sc int := 0; secs int; res text; xp int := 0; miss jsonb := '[]'::jsonb;
BEGIN
 SELECT * INTO d FROM public.duels WHERE id=p_duel_id AND user_id=p_user_id FOR UPDATE;
 IF NOT FOUND OR d.status <> 'pending' THEN RAISE EXCEPTION 'Duel not available'; END IF;
 secs := LEAST(600, GREATEST(1, extract(epoch FROM now()-d.created_at)::int));
 IF secs >= 600 THEN sc := 0; END IF;
 FOREACH tid IN ARRAY d.task_ids LOOP
  SELECT * INTO t FROM public.tasks WHERE id=tid;
  ans := coalesce(p_answers->>tid,'');
  IF secs < 600 AND length(trim(ans))>0 AND lower(regexp_replace(trim(ans),'\s+',' ','g')) = lower(regexp_replace(trim(t.answer),'\s+',' ','g')) THEN sc := sc+1;
  ELSE miss := miss || jsonb_build_object('taskId',t.id,'question',t.question,'answer',ans,'correct',t.answer); END IF;
 END LOOP;
 res := CASE WHEN sc > d.opponent_score OR (sc = d.opponent_score AND sc > 0 AND secs < d.opponent_seconds) THEN 'win'
             WHEN sc = d.opponent_score AND secs = d.opponent_seconds THEN 'draw' ELSE 'loss' END;
 IF res='win' THEN xp := 20; END IF;
 PERFORM 1 FROM public.profiles WHERE id=p_user_id FOR UPDATE;
 UPDATE public.duels SET status='finished', score=sc, seconds=secs, outcome=res, xp_awarded=xp, mistakes=miss, finished_at=now() WHERE id=d.id;
 UPDATE public.profiles SET xp=public.compute_xp(p_user_id) WHERE id=p_user_id;
 RETURN jsonb_build_object('score',sc,'seconds',secs,'outcome',res,'xpEarned',xp,'mistakes',miss,'opponentName',d.opponent_name,'opponentKind',d.opponent_kind,'opponentScore',d.opponent_score,'opponentSeconds',d.opponent_seconds);
END $function$;
REVOKE ALL ON FUNCTION public.finish_duel(uuid,uuid,jsonb) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.finish_duel(uuid,uuid,jsonb) TO service_role;