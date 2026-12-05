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
 -- only when none of the chosen exams has 10 approved quick tasks for this grade and level.
 IF NEW.starting_difficulty IS NULL AND NEW.grade IS NOT NULL AND jsonb_typeof(NEW.exams)='array' THEN
  IF jsonb_array_length(NEW.exams)>0 AND NOT EXISTS (
   SELECT 1 FROM jsonb_array_elements(NEW.exams) e
   WHERE (SELECT count(*) FROM public.tasks t WHERE t.status='approved' AND t.type IN ('mc','short') AND t.subject=e->>'subject' AND NEW.grade=ANY(t.grades)
     AND t.level=CASE WHEN NEW.grade='9. klase' THEN '9. klase' WHEN NEW.grade='10. klase' THEN 'Vispārīgais' ELSE e->>'level' END) >= 10
  ) THEN RETURN NEW; END IF;
 END IF;
 RAISE EXCEPTION 'Completed diagnostic required';
END; $function$;