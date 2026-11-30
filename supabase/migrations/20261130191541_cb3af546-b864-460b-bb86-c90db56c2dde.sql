ALTER TABLE public.tasks ADD COLUMN level text CHECK (level IN ('9. klase','Vispārīgais','Optimālais','Augstākais')), ADD COLUMN exam_part integer CHECK (exam_part BETWEEN 1 AND 3);
ALTER TABLE public.profiles ADD COLUMN starting_difficulty integer CHECK (starting_difficulty BETWEEN 1 AND 3);
CREATE TABLE public.diagnostic_runs (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE, subject text NOT NULL, grade text NOT NULL, level text NOT NULL, task_ids text[] NOT NULL CHECK (cardinality(task_ids)=10), score integer CHECK (score BETWEEN 0 AND 100), completed_at timestamptz, created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now());
GRANT SELECT ON public.diagnostic_runs TO authenticated;
GRANT ALL ON public.diagnostic_runs TO service_role;
ALTER TABLE public.diagnostic_runs ENABLE ROW LEVEL SECURITY;
CREATE POLICY diagnostic_read_own ON public.diagnostic_runs FOR SELECT TO authenticated USING ((select auth.uid())=user_id);
CREATE INDEX diagnostic_runs_user_idx ON public.diagnostic_runs(user_id);
CREATE TRIGGER diagnostic_updated BEFORE UPDATE ON public.diagnostic_runs FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE OR REPLACE FUNCTION public.task_matches_profile(p_user uuid, p_grades text[], p_level text, p_subject text) RETURNS boolean LANGUAGE sql STABLE SECURITY INVOKER SET search_path=public AS $$
 SELECT p_level IS NOT NULL AND EXISTS (SELECT 1 FROM public.profiles p WHERE p.id=p_user AND p.grade=ANY(p_grades) AND EXISTS (SELECT 1 FROM jsonb_array_elements(p.exams) e WHERE e->>'subject'=p_subject AND p_level=CASE WHEN p.grade='9. klase' THEN '9. klase' WHEN p.grade='10. klase' THEN 'Vispārīgais' ELSE e->>'level' END));
$$;
REVOKE ALL ON FUNCTION public.task_matches_profile(uuid,text[],text,text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.task_matches_profile(uuid,text[],text,text) TO authenticated,service_role;
DROP POLICY tasks_read ON public.tasks;
CREATE POLICY tasks_read ON public.tasks FOR SELECT TO authenticated USING (public.has_role((select auth.uid()),'admin') OR (status='approved' AND public.task_matches_profile((select auth.uid()),grades,level,subject)));
CREATE OR REPLACE FUNCTION public.enforce_attempt_task_access() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$ BEGIN
 IF NOT EXISTS (SELECT 1 FROM public.tasks t WHERE t.id=NEW.task_id AND t.status='approved' AND public.task_matches_profile(NEW.user_id,t.grades,t.level,t.subject)) THEN RAISE EXCEPTION 'Task not available for profile'; END IF; RETURN NEW; END; $$;
REVOKE ALL ON FUNCTION public.enforce_attempt_task_access() FROM PUBLIC,anon,authenticated;
CREATE TRIGGER attempt_task_access BEFORE INSERT ON public.attempts FOR EACH ROW EXECUTE FUNCTION public.enforce_attempt_task_access();
CREATE OR REPLACE FUNCTION public.finish_duel(p_user_id uuid, p_duel_id uuid, p_answers jsonb) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE d public.duels; t public.tasks; tid text; ans text; sc int := 0; secs int; res text; xp int := 0; miss jsonb := '[]'::jsonb;
BEGIN
 SELECT * INTO d FROM public.duels WHERE id=p_duel_id AND user_id=p_user_id FOR UPDATE;
 IF NOT FOUND OR d.status<>'pending' THEN RAISE EXCEPTION 'Duel not available'; END IF;
 secs:=LEAST(600,GREATEST(1,extract(epoch FROM now()-d.created_at)::int));
 FOREACH tid IN ARRAY d.task_ids LOOP
 SELECT * INTO t FROM public.tasks WHERE id=tid;
 IF NOT FOUND OR t.status<>'approved' OR t.type NOT IN ('mc','short') OR NOT public.task_matches_profile(p_user_id,t.grades,t.level,t.subject) THEN RAISE EXCEPTION 'Task not available for profile'; END IF;
 ans:=coalesce(p_answers->>tid,'');
 IF secs<600 AND length(trim(ans))>0 AND lower(regexp_replace(replace(trim(ans),',','.'),'\s+',' ','g'))=lower(regexp_replace(replace(trim(t.answer),',','.'),'\s+',' ','g')) THEN sc:=sc+1;
 ELSE miss:=miss||jsonb_build_object('taskId',t.id,'question',t.question,'answer',ans,'correct',t.answer); END IF;
 END LOOP;
 res:=CASE WHEN sc>d.opponent_score OR (sc=d.opponent_score AND sc>0 AND secs<d.opponent_seconds) THEN 'win' WHEN sc=d.opponent_score AND secs=d.opponent_seconds THEN 'draw' ELSE 'loss' END;
 IF res='win' THEN xp:=20; END IF;
 PERFORM 1 FROM public.profiles WHERE id=p_user_id FOR UPDATE;
 UPDATE public.duels SET status='finished',score=sc,seconds=secs,outcome=res,xp_awarded=xp,mistakes=miss,finished_at=now() WHERE id=d.id;
 UPDATE public.profiles SET xp=public.compute_xp(p_user_id) WHERE id=p_user_id;
 RETURN jsonb_build_object('score',sc,'seconds',secs,'outcome',res,'xpEarned',xp,'mistakes',miss,'opponentName',d.opponent_name,'opponentKind',d.opponent_kind,'opponentScore',d.opponent_score,'opponentSeconds',d.opponent_seconds);
END; $$;
REVOKE ALL ON FUNCTION public.finish_duel(uuid,uuid,jsonb) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.finish_duel(uuid,uuid,jsonb) TO service_role;