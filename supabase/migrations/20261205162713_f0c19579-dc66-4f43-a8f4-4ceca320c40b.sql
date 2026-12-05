-- Subject + level match against the caller's profile (same mapping as task_matches_profile, without a grades list).
CREATE OR REPLACE FUNCTION public.content_matches_profile(p_user uuid, p_level text, p_subject text)
RETURNS boolean
LANGUAGE sql
STABLE
SET search_path = public
AS $$
  SELECT p_level IS NOT NULL AND EXISTS (
    SELECT 1 FROM public.profiles p
    WHERE p.id = p_user AND EXISTS (
      SELECT 1 FROM jsonb_array_elements(p.exams) e
      WHERE e->>'subject' = p_subject
        AND p_level = CASE WHEN p.grade = '9. klase' THEN '9. klase' WHEN p.grade = '10. klase' THEN 'Vispārīgais' ELSE e->>'level' END));
$$;
REVOKE EXECUTE ON FUNCTION public.content_matches_profile(uuid, text, text) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.content_matches_profile(uuid, text, text) TO authenticated, service_role;

-- ===== Flashcards =====
CREATE TABLE public.flashcards (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  subject text NOT NULL,
  level text NOT NULL CHECK (level IN ('9. klase', 'Vispārīgais', 'Optimālais', 'Augstākais')),
  topic text NOT NULL DEFAULT '',
  front text NOT NULL,
  back text NOT NULL,
  status text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'approved')),
  source text NOT NULL DEFAULT 'manual',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX flashcards_subject_level_idx ON public.flashcards (subject, level, status);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.flashcards TO authenticated;
GRANT ALL ON public.flashcards TO service_role;
ALTER TABLE public.flashcards ENABLE ROW LEVEL SECURITY;
CREATE POLICY flashcards_read ON public.flashcards FOR SELECT TO authenticated
  USING ((SELECT public.has_role((SELECT auth.uid()), 'admin')) OR (status = 'approved' AND public.content_matches_profile((SELECT auth.uid()), level, subject)));
CREATE POLICY flashcards_admin_insert ON public.flashcards FOR INSERT TO authenticated
  WITH CHECK ((SELECT public.has_role((SELECT auth.uid()), 'admin')));
CREATE POLICY flashcards_admin_update ON public.flashcards FOR UPDATE TO authenticated
  USING ((SELECT public.has_role((SELECT auth.uid()), 'admin'))) WITH CHECK ((SELECT public.has_role((SELECT auth.uid()), 'admin')));
CREATE POLICY flashcards_admin_delete ON public.flashcards FOR DELETE TO authenticated
  USING ((SELECT public.has_role((SELECT auth.uid()), 'admin')) AND status = 'draft');
CREATE TRIGGER update_flashcards_updated_at BEFORE UPDATE ON public.flashcards FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TABLE public.flashcard_reviews (
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  card_id uuid NOT NULL REFERENCES public.flashcards(id) ON DELETE CASCADE,
  ease numeric(4,2) NOT NULL DEFAULT 2.5,
  interval_days integer NOT NULL DEFAULT 0,
  due_at timestamptz NOT NULL DEFAULT now(),
  reps integer NOT NULL DEFAULT 0,
  last_reviewed_at timestamptz NOT NULL DEFAULT now(),
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, card_id)
);
CREATE INDEX flashcard_reviews_card_id_idx ON public.flashcard_reviews (card_id);
CREATE INDEX flashcard_reviews_user_due_idx ON public.flashcard_reviews (user_id, due_at);
GRANT SELECT ON public.flashcard_reviews TO authenticated;
GRANT ALL ON public.flashcard_reviews TO service_role;
ALTER TABLE public.flashcard_reviews ENABLE ROW LEVEL SECURITY;
CREATE POLICY flashcard_reviews_read_own ON public.flashcard_reviews FOR SELECT TO authenticated
  USING ((SELECT auth.uid()) = user_id);

CREATE TABLE public.flashcard_days (
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  day date NOT NULL,
  reviews integer NOT NULL DEFAULT 0,
  xp integer NOT NULL DEFAULT 0,
  PRIMARY KEY (user_id, day)
);
GRANT SELECT ON public.flashcard_days TO authenticated;
GRANT ALL ON public.flashcard_days TO service_role;
ALTER TABLE public.flashcard_days ENABLE ROW LEVEL SECURITY;
CREATE POLICY flashcard_days_read_own ON public.flashcard_days FOR SELECT TO authenticated
  USING ((SELECT auth.uid()) = user_id);

-- Every XP write goes through compute_xp: solved tasks, duel wins and flashcard reviews.
CREATE OR REPLACE FUNCTION public.compute_xp(p_user uuid)
RETURNS integer
LANGUAGE sql
STABLE
SET search_path = public
AS $$
  SELECT (SELECT count(*)::int * 10 FROM public.attempts WHERE user_id = p_user AND correct)
       + (SELECT coalesce(sum(xp_awarded), 0)::int FROM public.duels WHERE user_id = p_user AND status = 'finished')
       + (SELECT coalesce(sum(xp), 0)::int FROM public.flashcard_days WHERE user_id = p_user);
$$;

-- Stores one server-scheduled flashcard review; enforces card access, the due date, the daily new-card limit and the daily XP cap.
CREATE OR REPLACE FUNCTION public.record_flashcard_review(p_user_id uuid, p_card_id uuid, p_ease numeric, p_interval_days integer, p_reps integer, p_new_limit integer, p_xp integer, p_xp_cap integer)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE c public.flashcards; r public.flashcard_reviews; d date := (now() AT TIME ZONE 'Europe/Riga')::date; new_today int; before_xp int; day_xp int;
BEGIN
  IF p_user_id IS NULL THEN RAISE EXCEPTION 'Unauthorized'; END IF;
  IF p_ease IS NULL OR p_ease < 1.3 OR p_ease > 5 OR p_interval_days IS NULL OR p_interval_days < 0 OR p_interval_days > 3650 OR p_reps IS NULL OR p_reps < 0
     OR p_xp IS NULL OR p_xp < 0 OR p_xp_cap IS NULL OR p_xp_cap < 0 THEN RAISE EXCEPTION 'Invalid review'; END IF;
  PERFORM 1 FROM public.profiles WHERE id = p_user_id FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Profile missing'; END IF;
  SELECT * INTO c FROM public.flashcards WHERE id = p_card_id;
  IF NOT FOUND OR c.status <> 'approved' OR NOT public.content_matches_profile(p_user_id, c.level, c.subject) THEN RAISE EXCEPTION 'Card not available'; END IF;
  SELECT * INTO r FROM public.flashcard_reviews WHERE user_id = p_user_id AND card_id = p_card_id;
  IF FOUND THEN
    IF r.due_at > now() THEN RAISE EXCEPTION 'Card not due'; END IF;
    UPDATE public.flashcard_reviews SET ease = p_ease, interval_days = p_interval_days, reps = p_reps,
      due_at = now() + make_interval(days => p_interval_days), last_reviewed_at = now()
    WHERE user_id = p_user_id AND card_id = p_card_id;
  ELSE
    SELECT count(*) INTO new_today FROM public.flashcard_reviews WHERE user_id = p_user_id AND (created_at AT TIME ZONE 'Europe/Riga')::date = d;
    IF new_today >= p_new_limit THEN RAISE EXCEPTION 'New card limit'; END IF;
    INSERT INTO public.flashcard_reviews (user_id, card_id, ease, interval_days, reps, due_at)
    VALUES (p_user_id, p_card_id, p_ease, p_interval_days, p_reps, now() + make_interval(days => p_interval_days));
  END IF;
  SELECT coalesce((SELECT xp FROM public.flashcard_days WHERE user_id = p_user_id AND day = d), 0) INTO before_xp;
  INSERT INTO public.flashcard_days AS f (user_id, day, reviews, xp) VALUES (p_user_id, d, 1, LEAST(p_xp, p_xp_cap))
  ON CONFLICT (user_id, day) DO UPDATE SET reviews = f.reviews + 1, xp = GREATEST(f.xp, LEAST(p_xp_cap, f.xp + p_xp))
  RETURNING f.xp INTO day_xp;
  UPDATE public.profiles SET xp = public.compute_xp(p_user_id) WHERE id = p_user_id;
  RETURN jsonb_build_object('xpEarned', day_xp - before_xp, 'xpToday', day_xp);
END;
$$;
REVOKE EXECUTE ON FUNCTION public.record_flashcard_review(uuid, uuid, numeric, integer, integer, integer, integer, integer) FROM public, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.record_flashcard_review(uuid, uuid, numeric, integer, integer, integer, integer, integer) TO service_role;

-- ===== Essays =====
CREATE TABLE public.essay_prompts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  subject text NOT NULL,
  level text NOT NULL CHECK (level IN ('9. klase', 'Vispārīgais', 'Optimālais', 'Augstākais')),
  title text NOT NULL,
  prompt text NOT NULL,
  min_words integer NOT NULL DEFAULT 0 CHECK (min_words >= 0),
  max_words integer NOT NULL DEFAULT 400 CHECK (max_words > 0),
  rubric jsonb NOT NULL DEFAULT '[]'::jsonb,
  status text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'approved')),
  source text NOT NULL DEFAULT 'manual',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CHECK (max_words >= min_words)
);
CREATE INDEX essay_prompts_subject_level_idx ON public.essay_prompts (subject, level, status);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.essay_prompts TO authenticated;
GRANT ALL ON public.essay_prompts TO service_role;
ALTER TABLE public.essay_prompts ENABLE ROW LEVEL SECURITY;
CREATE POLICY essay_prompts_read ON public.essay_prompts FOR SELECT TO authenticated
  USING ((SELECT public.has_role((SELECT auth.uid()), 'admin')) OR (status = 'approved' AND public.content_matches_profile((SELECT auth.uid()), level, subject)));
CREATE POLICY essay_prompts_admin_insert ON public.essay_prompts FOR INSERT TO authenticated
  WITH CHECK ((SELECT public.has_role((SELECT auth.uid()), 'admin')));
CREATE POLICY essay_prompts_admin_update ON public.essay_prompts FOR UPDATE TO authenticated
  USING ((SELECT public.has_role((SELECT auth.uid()), 'admin'))) WITH CHECK ((SELECT public.has_role((SELECT auth.uid()), 'admin')));
CREATE POLICY essay_prompts_admin_delete ON public.essay_prompts FOR DELETE TO authenticated
  USING ((SELECT public.has_role((SELECT auth.uid()), 'admin')) AND status = 'draft');
CREATE TRIGGER update_essay_prompts_updated_at BEFORE UPDATE ON public.essay_prompts FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TABLE public.essay_submissions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  prompt_id uuid NOT NULL REFERENCES public.essay_prompts(id) ON DELETE CASCADE,
  text text NOT NULL,
  word_count integer NOT NULL DEFAULT 0,
  result jsonb,
  total integer,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX essay_submissions_user_created_idx ON public.essay_submissions (user_id, created_at DESC);
CREATE INDEX essay_submissions_prompt_id_idx ON public.essay_submissions (prompt_id);
GRANT SELECT ON public.essay_submissions TO authenticated;
GRANT ALL ON public.essay_submissions TO service_role;
ALTER TABLE public.essay_submissions ENABLE ROW LEVEL SECURITY;
CREATE POLICY essay_submissions_read_own ON public.essay_submissions FOR SELECT TO authenticated
  USING ((SELECT auth.uid()) = user_id);

-- Reserves one of today's AI gradings (Riga time) by saving the essay first; returns NULL when the daily limit is reached.
CREATE OR REPLACE FUNCTION public.start_essay_submission(p_user_id uuid, p_prompt_id uuid, p_text text, p_word_count integer, p_limit integer)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE d date := (now() AT TIME ZONE 'Europe/Riga')::date; used int; new_id uuid; pr public.essay_prompts;
BEGIN
  IF p_user_id IS NULL THEN RAISE EXCEPTION 'Unauthorized'; END IF;
  PERFORM 1 FROM public.profiles WHERE id = p_user_id FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Profile missing'; END IF;
  SELECT * INTO pr FROM public.essay_prompts WHERE id = p_prompt_id;
  IF NOT FOUND OR pr.status <> 'approved' OR NOT public.content_matches_profile(p_user_id, pr.level, pr.subject) THEN RAISE EXCEPTION 'Prompt not available'; END IF;
  SELECT count(*) INTO used FROM public.essay_submissions WHERE user_id = p_user_id AND (created_at AT TIME ZONE 'Europe/Riga')::date = d;
  IF used >= p_limit THEN RETURN NULL; END IF;
  INSERT INTO public.essay_submissions (user_id, prompt_id, text, word_count) VALUES (p_user_id, p_prompt_id, p_text, GREATEST(0, coalesce(p_word_count, 0)))
  RETURNING id INTO new_id;
  RETURN new_id;
END;
$$;
REVOKE EXECUTE ON FUNCTION public.start_essay_submission(uuid, uuid, text, integer, integer) FROM public, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.start_essay_submission(uuid, uuid, text, integer, integer) TO service_role;

INSERT INTO public.essay_prompts (subject, level, title, prompt, min_words, max_words, rubric, status, source) VALUES
('Latviešu valoda', 'Optimālais', 'Vai tehnoloģijas tuvina vai attālina cilvēkus?',
 $t$Uzraksti argumentētu pārspriedumu par tematu „Vai tehnoloģijas tuvina vai attālina cilvēkus?”. Ievadā formulē savu viedokli, iztirzājumā pamato to ar vismaz diviem argumentiem un piemēriem (no literatūras, kultūras, vēstures vai personiskās pieredzes), nobeigumā izdari secinājumu.$t$,
 250, 350,
 $j$[
  {"criterion": "Saturs un argumentācija", "max_points": 10, "description": "Temats atklāts, viedoklis skaidri formulēts un pamatots ar vismaz diviem argumentiem un atbilstošiem piemēriem."},
  {"criterion": "Teksta uzbūve", "max_points": 5, "description": "Ir ievads, iztirzājums un nobeigums; rindkopas ir loģiski saistītas, doma attīstās secīgi."},
  {"criterion": "Valodas bagātība un stils", "max_points": 5, "description": "Daudzveidīgs un precīzs vārdu krājums, stils atbilst pārspriedumam, nav lieku atkārtojumu."},
  {"criterion": "Pareizrakstība un interpunkcija", "max_points": 5, "description": "Ievērotas ortogrāfijas, interpunkcijas un gramatikas normas."}
 ]$j$::jsonb, 'approved', 'example'),
('Angļu valoda', 'Optimālais', 'Email to a language school',
 $t$You have seen an advertisement for a two-week English summer course in Dublin. Write an email to the course organiser, Ms Collins. In your email: explain why you are interested in the course, ask two questions about accommodation and free-time activities, and say when you could arrive. Use a suitable semi-formal style.$t$,
 120, 180,
 $j$[
  {"criterion": "Task achievement", "max_points": 5, "description": "All three content points are covered and developed; the purpose of the email is clear to the reader."},
  {"criterion": "Organisation and register", "max_points": 5, "description": "Suitable greeting and closing, clear paragraphs, linking words, consistent semi-formal style."},
  {"criterion": "Vocabulary", "max_points": 5, "description": "Range and accuracy of vocabulary appropriate to the topic."},
  {"criterion": "Grammar and spelling", "max_points": 5, "description": "Range and accuracy of grammatical structures, spelling and punctuation."}
 ]$j$::jsonb, 'approved', 'example');