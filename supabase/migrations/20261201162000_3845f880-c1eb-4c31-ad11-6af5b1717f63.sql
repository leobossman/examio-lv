DO $$
BEGIN
 ASSERT public.normalize_answer('1 0 0 0 250') = '1000250', 'All spaces between digits must be removed';
 ASSERT public.normalize_answer('1' || chr(160) || '000' || chr(8239) || '250') = '1000250', 'Unicode numeric spaces must be removed';
 ASSERT public.normalize_answer('−2,5') = '-2.5', 'Unicode minus must normalize to ASCII minus';
 ASSERT public.normalize_answer('a   b') = 'a b', 'Text whitespace behavior must remain unchanged';
 ASSERT public.normalize_answer('2.5') <> public.normalize_answer('−2,5'), 'Positive and negative numbers must remain distinct';
 ASSERT position('public.normalize_answer(p_answer)' in pg_get_functiondef('public.record_attempt_internal(text,text,integer,integer)'::regprocedure)) > 0, 'Attempt grading must normalize the submitted answer';
 ASSERT position('public.normalize_answer(t.answer)' in pg_get_functiondef('public.record_attempt_internal(text,text,integer,integer)'::regprocedure)) > 0, 'Attempt grading must normalize the expected answer';
 ASSERT position('public.normalize_answer(ans)' in pg_get_functiondef('public.finish_duel(uuid,uuid,jsonb)'::regprocedure)) > 0, 'Duel grading must normalize the submitted answer';
 ASSERT position('public.normalize_answer(t.answer)' in pg_get_functiondef('public.finish_duel(uuid,uuid,jsonb)'::regprocedure)) > 0, 'Duel grading must normalize the expected answer';
END $$;