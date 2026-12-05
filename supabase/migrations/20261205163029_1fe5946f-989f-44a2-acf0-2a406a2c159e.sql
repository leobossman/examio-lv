CREATE OR REPLACE FUNCTION public.record_flashcard_review(p_user_id uuid, p_card_id uuid, p_ease numeric, p_interval_days integer, p_reps integer, p_new_limit integer, p_xp integer, p_xp_cap integer)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE c public.flashcards; r public.flashcard_reviews; d date := (now() AT TIME ZONE 'Europe/Riga')::date; new_today int; before_xp int; day_xp int;
  -- cards fall due at Riga midnight of their day, so a whole day's cards are due from the morning
  next_due timestamptz := ((d + p_interval_days)::timestamp AT TIME ZONE 'Europe/Riga');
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
    UPDATE public.flashcard_reviews SET ease = p_ease, interval_days = p_interval_days, reps = p_reps, due_at = next_due, last_reviewed_at = now()
    WHERE user_id = p_user_id AND card_id = p_card_id;
  ELSE
    SELECT count(*) INTO new_today FROM public.flashcard_reviews WHERE user_id = p_user_id AND (created_at AT TIME ZONE 'Europe/Riga')::date = d;
    IF new_today >= p_new_limit THEN RAISE EXCEPTION 'New card limit'; END IF;
    INSERT INTO public.flashcard_reviews (user_id, card_id, ease, interval_days, reps, due_at)
    VALUES (p_user_id, p_card_id, p_ease, p_interval_days, p_reps, next_due);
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