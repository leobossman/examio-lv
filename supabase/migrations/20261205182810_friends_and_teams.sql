-- Draugi un komandas (applied directly in Supabase with the owner's consent while Lovable credits were out).
-- All writes go through server functions with the service role; signed-in users can only read rows that involve them.
CREATE TABLE public.friendships (
  requester uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  addressee uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','accepted')),
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (requester, addressee),
  CHECK (requester <> addressee)
);
CREATE INDEX friendships_addressee_idx ON public.friendships(addressee);
ALTER TABLE public.friendships ENABLE ROW LEVEL SECURITY;
GRANT SELECT ON public.friendships TO authenticated;
GRANT ALL ON public.friendships TO service_role;
CREATE POLICY friendships_read_own ON public.friendships FOR SELECT TO authenticated
  USING ((SELECT auth.uid()) IN (requester, addressee));

CREATE TABLE public.teams (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL CHECK (char_length(name) BETWEEN 2 AND 40),
  code text NOT NULL UNIQUE CHECK (code ~ '^[A-Z0-9]{6}$'),
  owner uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  weekly_goal_xp integer NOT NULL DEFAULT 1000 CHECK (weekly_goal_xp BETWEEN 100 AND 100000),
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE public.team_members (
  team_id uuid NOT NULL REFERENCES public.teams(id) ON DELETE CASCADE,
  user_id uuid NOT NULL UNIQUE REFERENCES public.profiles(id) ON DELETE CASCADE,
  joined_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (team_id, user_id)
);
ALTER TABLE public.teams ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.team_members ENABLE ROW LEVEL SECURITY;
GRANT SELECT ON public.teams, public.team_members TO authenticated;
GRANT ALL ON public.teams, public.team_members TO service_role;

-- membership check without recursive RLS
CREATE FUNCTION public.my_team_id() RETURNS uuid LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT team_id FROM public.team_members WHERE user_id = (SELECT auth.uid())
$$;
REVOKE ALL ON FUNCTION public.my_team_id() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.my_team_id() TO authenticated, service_role;

CREATE POLICY teams_read_member ON public.teams FOR SELECT TO authenticated USING (id = public.my_team_id());
CREATE POLICY team_members_read_same_team ON public.team_members FOR SELECT TO authenticated USING (team_id = public.my_team_id());
