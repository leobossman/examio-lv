ALTER TABLE public.tasks DROP CONSTRAINT tasks_type_check;
ALTER TABLE public.tasks ADD CONSTRAINT tasks_type_check CHECK (type = ANY (ARRAY['mc'::text,'short'::text,'open'::text,'multi'::text,'tf'::text,'match'::text,'order'::text,'cloze'::text,'numeric'::text,'categorize'::text,'error'::text]));

-- Attempt graded by the app's shared checker (src/lib/answer-check.ts); service-only.
CREATE FUNCTION public.record_graded_attempt(p_user_id uuid, p_task_id text, p_time_spent_sec integer, p_correct boolean, p_points_earned integer)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE uid uuid := p_user_id; t public.tasks; previous_success boolean; a public.attempts; active_streak int;
BEGIN
 IF uid IS NULL THEN RAISE EXCEPTION 'Unauthorized'; END IF;
 IF p_time_spent_sec IS NULL OR p_time_spent_sec < 0 OR p_time_spent_sec > 10800 OR p_correct IS NULL OR p_points_earned IS NULL THEN RAISE EXCEPTION 'Invalid attempt'; END IF;
 PERFORM 1 FROM public.profiles WHERE id=uid FOR UPDATE;
 IF NOT FOUND THEN RAISE EXCEPTION 'Profile missing'; END IF;
 SELECT * INTO t FROM public.tasks WHERE id=p_task_id; IF NOT FOUND THEN RAISE EXCEPTION 'Task missing'; END IF;
 IF p_points_earned < 0 OR p_points_earned > t.points OR (p_correct AND p_points_earned <> t.points) THEN RAISE EXCEPTION 'Invalid points'; END IF;
 SELECT EXISTS(SELECT 1 FROM public.attempts WHERE user_id=uid AND task_id=t.id AND correct) INTO previous_success;
 IF previous_success THEN RAISE EXCEPTION 'Task already solved'; END IF;
 INSERT INTO public.attempts(user_id,task_id,correct,points_earned,time_spent_sec) VALUES(uid,t.id,p_correct,p_points_earned,p_time_spent_sec) RETURNING * INTO a;
 WITH days AS (SELECT DISTINCT (created_at AT TIME ZONE 'Europe/Riga')::date d FROM public.attempts WHERE user_id=uid), numbered AS (SELECT d, row_number() OVER(ORDER BY d DESC)::int rn FROM days), last_day AS (SELECT max(d) d FROM days)
 SELECT count(*)::int INTO active_streak FROM numbered,last_day WHERE last_day.d >= (now() AT TIME ZONE 'Europe/Riga')::date - 1 AND numbered.d = last_day.d - numbered.rn + 1;
 UPDATE public.profiles SET xp=public.compute_xp(uid),streak=active_streak WHERE id=uid;
 RETURN jsonb_build_object('id',a.id,'correct',p_correct,'pointsEarned',p_points_earned,'xpEarned',CASE WHEN p_correct THEN 10 ELSE 0 END);
END $function$;
REVOKE ALL ON FUNCTION public.record_graded_attempt(uuid, text, integer, boolean, integer) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.record_graded_attempt(uuid, text, integer, boolean, integer) TO service_role;

-- Duel graded by the app's shared checker; p_graded = { taskId: { correct, answer, solution, partsCorrect, partsTotal } }; service-only.
CREATE FUNCTION public.finish_graded_duel(p_user_id uuid, p_duel_id uuid, p_graded jsonb)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE d public.duels; t public.tasks; tid text; g jsonb; sc int := 0; secs int; res text; xp int := 0; miss jsonb := '[]'::jsonb;
BEGIN
 SELECT * INTO d FROM public.duels WHERE id=p_duel_id AND user_id=p_user_id FOR UPDATE;
 IF NOT FOUND OR d.status<>'pending' THEN RAISE EXCEPTION 'Duel not available'; END IF;
 secs:=LEAST(600,GREATEST(1,extract(epoch FROM now()-d.created_at)::int));
 FOREACH tid IN ARRAY d.task_ids LOOP
  SELECT * INTO t FROM public.tasks WHERE id=tid;
  IF NOT FOUND OR t.status<>'approved' OR t.type='open' OR NOT public.task_matches_profile(p_user_id,t.grades,t.level,t.subject) THEN RAISE EXCEPTION 'Task not available for profile'; END IF;
  g:=coalesce(p_graded->tid,'{}'::jsonb);
  IF secs<600 AND coalesce((g->>'correct')::boolean,false) THEN sc:=sc+1;
  ELSE miss:=miss||jsonb_build_object('taskId',t.id,'question',t.question,'answer',coalesce(g->>'answer',''),'correct',coalesce(g->>'solution',t.answer),'partsCorrect',coalesce((g->>'partsCorrect')::int,0),'partsTotal',coalesce((g->>'partsTotal')::int,1)); END IF;
 END LOOP;
 res:=CASE WHEN sc>d.opponent_score OR (sc=d.opponent_score AND sc>0 AND secs<d.opponent_seconds) THEN 'win' WHEN sc=d.opponent_score AND secs=d.opponent_seconds THEN 'draw' ELSE 'loss' END;
 IF res='win' THEN xp:=20; END IF;
 PERFORM 1 FROM public.profiles WHERE id=p_user_id FOR UPDATE;
 UPDATE public.duels SET status='finished',score=sc,seconds=secs,outcome=res,xp_awarded=xp,mistakes=miss,finished_at=now() WHERE id=d.id;
 UPDATE public.profiles SET xp=public.compute_xp(p_user_id) WHERE id=p_user_id;
 RETURN jsonb_build_object('score',sc,'seconds',secs,'outcome',res,'xpEarned',xp,'mistakes',miss,'opponentName',d.opponent_name,'opponentKind',d.opponent_kind,'opponentScore',d.opponent_score,'opponentSeconds',d.opponent_seconds);
END; $function$;
REVOKE ALL ON FUNCTION public.finish_graded_duel(uuid, uuid, jsonb) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.finish_graded_duel(uuid, uuid, jsonb) TO service_role;

CREATE OR REPLACE FUNCTION public.validate_profile_diagnostic()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE needs_check boolean := false;
BEGIN
 IF TG_OP='INSERT' THEN needs_check:=NEW.onboarded OR NEW.starting_difficulty IS NOT NULL;
 ELSE needs_check:=(NEW.onboarded AND NOT OLD.onboarded) OR (NEW.starting_difficulty IS NOT NULL AND NEW.starting_difficulty IS DISTINCT FROM OLD.starting_difficulty); END IF;
 IF NOT needs_check THEN RETURN NEW; END IF;
 IF EXISTS (SELECT 1 FROM public.diagnostic_runs r WHERE r.user_id=NEW.id AND r.completed_at IS NOT NULL AND r.grade=NEW.grade AND NEW.starting_difficulty=CASE WHEN r.score<40 THEN 1 WHEN r.score<80 THEN 2 ELSE 3 END AND EXISTS (SELECT 1 FROM jsonb_array_elements(NEW.exams) e WHERE e->>'subject'=r.subject AND r.level=CASE WHEN NEW.grade='9. klase' THEN '9. klase' WHEN NEW.grade='10. klase' THEN 'Vispārīgais' ELSE e->>'level' END)) THEN RETURN NEW; END IF;
 -- No diagnostic can be taken yet: onboarding may finish without a starting difficulty
 -- only when none of the chosen exams has 10 approved auto-graded tasks for this grade and level.
 IF NEW.starting_difficulty IS NULL AND NEW.grade IS NOT NULL AND jsonb_typeof(NEW.exams)='array' THEN
  IF jsonb_array_length(NEW.exams)>0 AND NOT EXISTS (
   SELECT 1 FROM jsonb_array_elements(NEW.exams) e
   WHERE (SELECT count(*) FROM public.tasks t WHERE t.status='approved' AND t.type <> 'open' AND t.subject=e->>'subject' AND NEW.grade=ANY(t.grades)
     AND t.level=CASE WHEN NEW.grade='9. klase' THEN '9. klase' WHEN NEW.grade='10. klase' THEN 'Vispārīgais' ELSE e->>'level' END) >= 10
  ) THEN RETURN NEW; END IF;
 END IF;
 RAISE EXCEPTION 'Completed diagnostic required';
END; $function$;