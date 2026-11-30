CREATE OR REPLACE FUNCTION public.validate_profile_diagnostic() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE needs_check boolean := false;
BEGIN
 IF TG_OP='INSERT' THEN needs_check:=NEW.onboarded OR NEW.starting_difficulty IS NOT NULL;
 ELSE needs_check:=(NEW.onboarded AND NOT OLD.onboarded) OR (NEW.starting_difficulty IS NOT NULL AND NEW.starting_difficulty IS DISTINCT FROM OLD.starting_difficulty); END IF;
 IF needs_check AND NOT EXISTS (SELECT 1 FROM public.diagnostic_runs r WHERE r.user_id=NEW.id AND r.completed_at IS NOT NULL AND r.grade=NEW.grade AND NEW.starting_difficulty=CASE WHEN r.score<40 THEN 1 WHEN r.score<80 THEN 2 ELSE 3 END AND EXISTS (SELECT 1 FROM jsonb_array_elements(NEW.exams) e WHERE e->>'subject'=r.subject AND r.level=CASE WHEN NEW.grade='9. klase' THEN '9. klase' WHEN NEW.grade='10. klase' THEN 'Vispārīgais' ELSE e->>'level' END)) THEN RAISE EXCEPTION 'Completed diagnostic required'; END IF;
 RETURN NEW;
END; $$;
REVOKE ALL ON FUNCTION public.validate_profile_diagnostic() FROM PUBLIC,anon,authenticated;
CREATE TRIGGER profiles_require_diagnostic BEFORE INSERT OR UPDATE ON public.profiles FOR EACH ROW EXECUTE FUNCTION public.validate_profile_diagnostic();