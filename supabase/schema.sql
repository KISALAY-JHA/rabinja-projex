-- ============================================================
-- RABINJA PROJEX — Production Database Schema (PostgreSQL / Supabase)
-- Clean, hardened schema matching live migration `projex_v2_auth_teams_live_events`
-- Zero mock users, zero mock teams, zero fake winners.
-- ============================================================

-- Non-exposed schema for security helper functions
CREATE SCHEMA IF NOT EXISTS private;
REVOKE ALL ON SCHEMA private FROM PUBLIC;
GRANT USAGE ON SCHEMA private TO authenticated;

-- 1. Teams Table (Every builder belongs to a unique team — even solo)
CREATE TABLE IF NOT EXISTS public.teams (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
  name TEXT NOT NULL CHECK (char_length(trim(name)) >= 2 AND char_length(name) <= 60),
  username TEXT NOT NULL UNIQUE CHECK (username ~ '^[a-z0-9_-]{2,32}$'),
  logo_url TEXT NOT NULL CHECK (logo_url ~ '^https?://'),
  bio TEXT CHECK (bio IS NULL OR char_length(bio) <= 400),
  track TEXT,
  created_by UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE
);

-- 2. Profiles Table (strictly linked to auth.users; login email remains private in auth.users)
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
  display_name TEXT NOT NULL CHECK (char_length(trim(display_name)) >= 2 AND char_length(display_name) <= 60),
  username TEXT NOT NULL UNIQUE CHECK (username ~ '^[a-z0-9_]{3,24}$'),
  avatar_url TEXT,
  team_id UUID REFERENCES public.teams(id) ON DELETE SET NULL,
  role TEXT NOT NULL DEFAULT 'member' CHECK (role IN ('member', 'lead', 'judge', 'admin')),
  bio TEXT CHECK (bio IS NULL OR char_length(bio) <= 300),
  contact_email TEXT,
  contact_github TEXT,
  contact_linkedin TEXT,
  contact_discord TEXT,
  early_updates_opt_in BOOLEAN NOT NULL DEFAULT true,
  onboarding_completed BOOLEAN NOT NULL DEFAULT false
);

-- 3. Live Global Competitions & Hackathons Directory
CREATE TABLE IF NOT EXISTS public.competitions (
  id TEXT PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  organizer TEXT NOT NULL,
  country TEXT NOT NULL,
  country_code TEXT NOT NULL,
  flag TEXT NOT NULL,
  logo_url TEXT,
  mode TEXT NOT NULL CHECK (mode IN ('Online', 'In-Person', 'Hybrid')),
  status TEXT NOT NULL CHECK (status IN ('Registration Open', 'Upcoming', 'Ongoing', 'Closed')),
  team_size TEXT NOT NULL,
  domain TEXT NOT NULL,
  registration_deadline TEXT NOT NULL,
  dates TEXT NOT NULL,
  prize TEXT NOT NULL,
  brief TEXT NOT NULL,
  description TEXT NOT NULL,
  external_url TEXT NOT NULL CHECK (external_url ~ '^https?://'),
  is_rabinja_official BOOLEAN NOT NULL DEFAULT false,
  rounds JSONB,
  eligibility TEXT[],
  rules TEXT[],
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- 4. Round Winners (empty until real winners are announced)
CREATE TABLE IF NOT EXISTS public.round_winners (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  announced_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
  event_slug TEXT NOT NULL,
  event_name TEXT NOT NULL,
  round_number INT NOT NULL CHECK (round_number >= 1),
  round_title TEXT NOT NULL,
  rank INT NOT NULL CHECK (rank >= 1),
  award_title TEXT NOT NULL,
  team_id UUID REFERENCES public.teams(id) ON DELETE SET NULL,
  team_name TEXT NOT NULL,
  team_username TEXT,
  team_logo_url TEXT,
  summary TEXT
);

-- 5. Collections: Saved Teams
CREATE TABLE IF NOT EXISTS public.saved_teams (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  team_id UUID NOT NULL REFERENCES public.teams(id) ON DELETE CASCADE,
  UNIQUE(user_id, team_id)
);

-- 6. Collections: Saved Hackathon Player Contacts
CREATE TABLE IF NOT EXISTS public.saved_contacts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  contact_profile_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  display_name TEXT NOT NULL CHECK (char_length(trim(display_name)) >= 1 AND char_length(display_name) <= 80),
  username TEXT,
  team_name TEXT,
  contact_email TEXT,
  contact_github TEXT,
  contact_linkedin TEXT,
  contact_discord TEXT,
  notes TEXT CHECK (notes IS NULL OR char_length(notes) <= 300)
);

-- 7. Early Updates & Offers for RABINJATHON
CREATE TABLE IF NOT EXISTS public.rabinjathon_updates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
  title TEXT NOT NULL,
  summary TEXT NOT NULL,
  tag TEXT NOT NULL CHECK (tag IN ('Early Update', 'Offer', 'Round Alert', 'Announcement')),
  action_label TEXT,
  action_url TEXT,
  is_active BOOLEAN NOT NULL DEFAULT true
);

-- Indexes on foreign keys & hot filters
CREATE INDEX IF NOT EXISTS idx_teams_created_by ON public.teams(created_by);
CREATE INDEX IF NOT EXISTS idx_profiles_team_id ON public.profiles(team_id);
CREATE INDEX IF NOT EXISTS idx_round_winners_team_id ON public.round_winners(team_id);
CREATE INDEX IF NOT EXISTS idx_saved_teams_user_id ON public.saved_teams(user_id);
CREATE INDEX IF NOT EXISTS idx_saved_teams_team_id ON public.saved_teams(team_id);
CREATE INDEX IF NOT EXISTS idx_saved_contacts_user_id ON public.saved_contacts(user_id);
CREATE INDEX IF NOT EXISTS idx_saved_contacts_profile_id ON public.saved_contacts(contact_profile_id);
CREATE INDEX IF NOT EXISTS idx_competitions_official ON public.competitions(is_rabinja_official DESC, updated_at DESC);

-- Helper function in non-exposed private schema
CREATE OR REPLACE FUNCTION private.is_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = (SELECT auth.uid()) AND role = 'admin'
  );
$$;
REVOKE EXECUTE ON FUNCTION private.is_admin() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION private.is_admin() TO authenticated;

-- Prevent clients from escalating their own role (member/lead -> admin)
CREATE OR REPLACE FUNCTION private.prevent_role_escalation()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  IF (current_setting('role', true) IN ('authenticated', 'anon')) THEN
    IF TG_OP = 'INSERT' AND NEW.role NOT IN ('member', 'lead') THEN
      NEW.role := 'member';
    ELSIF TG_OP = 'UPDATE' AND NEW.role IS DISTINCT FROM OLD.role THEN
      NEW.role := OLD.role;
    END IF;
  END IF;
  RETURN NEW;
END;
$$;
REVOKE EXECUTE ON FUNCTION private.prevent_role_escalation() FROM PUBLIC;

DROP TRIGGER IF EXISTS profiles_prevent_role_escalation ON public.profiles;
CREATE TRIGGER profiles_prevent_role_escalation
  BEFORE INSERT OR UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION private.prevent_role_escalation();

-- Updated-at triggers
CREATE OR REPLACE FUNCTION private.handle_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = ''
AS $$
BEGIN
  NEW.updated_at = timezone('utc'::text, now());
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS teams_updated_at ON public.teams;
CREATE TRIGGER teams_updated_at BEFORE UPDATE ON public.teams
  FOR EACH ROW EXECUTE FUNCTION private.handle_updated_at();

DROP TRIGGER IF EXISTS profiles_updated_at ON public.profiles;
CREATE TRIGGER profiles_updated_at BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION private.handle_updated_at();

DROP TRIGGER IF EXISTS competitions_updated_at ON public.competitions;
CREATE TRIGGER competitions_updated_at BEFORE UPDATE ON public.competitions
  FOR EACH ROW EXECUTE FUNCTION private.handle_updated_at();

-- Enable RLS on all public tables
ALTER TABLE public.teams ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.competitions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.round_winners ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.saved_teams ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.saved_contacts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.rabinjathon_updates ENABLE ROW LEVEL SECURITY;

-- Grants for Data API roles
GRANT SELECT ON public.teams, public.profiles, public.competitions, public.round_winners, public.rabinjathon_updates TO anon, authenticated;
GRANT INSERT, UPDATE ON public.teams, public.profiles TO authenticated;
GRANT SELECT, INSERT, DELETE ON public.saved_teams TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.saved_contacts TO authenticated;
GRANT INSERT, UPDATE, DELETE ON public.competitions, public.round_winners, public.rabinjathon_updates TO authenticated;

-- RLS Policies
CREATE POLICY "Teams readable by all" ON public.teams
  FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Authenticated users can create teams" ON public.teams
  FOR INSERT TO authenticated WITH CHECK ((select auth.uid()) = created_by);
CREATE POLICY "Team creators can update their team" ON public.teams
  FOR UPDATE TO authenticated
  USING ((select auth.uid()) = created_by)
  WITH CHECK ((select auth.uid()) = created_by);

CREATE POLICY "Profiles readable by all" ON public.profiles
  FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Users insert own profile" ON public.profiles
  FOR INSERT TO authenticated WITH CHECK ((select auth.uid()) = id);
CREATE POLICY "Users update own profile" ON public.profiles
  FOR UPDATE TO authenticated
  USING ((select auth.uid()) = id)
  WITH CHECK ((select auth.uid()) = id);

CREATE POLICY "Competitions readable by all" ON public.competitions
  FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Admins insert competitions" ON public.competitions
  FOR INSERT TO authenticated WITH CHECK ((select private.is_admin()));
CREATE POLICY "Admins update competitions" ON public.competitions
  FOR UPDATE TO authenticated USING ((select private.is_admin())) WITH CHECK ((select private.is_admin()));
CREATE POLICY "Admins delete competitions" ON public.competitions
  FOR DELETE TO authenticated USING ((select private.is_admin()));

CREATE POLICY "Winners readable by all" ON public.round_winners
  FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Admins insert winners" ON public.round_winners
  FOR INSERT TO authenticated WITH CHECK ((select private.is_admin()));
CREATE POLICY "Admins update winners" ON public.round_winners
  FOR UPDATE TO authenticated USING ((select private.is_admin())) WITH CHECK ((select private.is_admin()));
CREATE POLICY "Admins delete winners" ON public.round_winners
  FOR DELETE TO authenticated USING ((select private.is_admin()));

CREATE POLICY "Users read own saved teams" ON public.saved_teams
  FOR SELECT TO authenticated USING ((select auth.uid()) = user_id);
CREATE POLICY "Users insert own saved teams" ON public.saved_teams
  FOR INSERT TO authenticated WITH CHECK ((select auth.uid()) = user_id);
CREATE POLICY "Users delete own saved teams" ON public.saved_teams
  FOR DELETE TO authenticated USING ((select auth.uid()) = user_id);

CREATE POLICY "Users read own saved contacts" ON public.saved_contacts
  FOR SELECT TO authenticated USING ((select auth.uid()) = user_id);
CREATE POLICY "Users insert own saved contacts" ON public.saved_contacts
  FOR INSERT TO authenticated WITH CHECK ((select auth.uid()) = user_id);
CREATE POLICY "Users update own saved contacts" ON public.saved_contacts
  FOR UPDATE TO authenticated
  USING ((select auth.uid()) = user_id)
  WITH CHECK ((select auth.uid()) = user_id);
CREATE POLICY "Users delete own saved contacts" ON public.saved_contacts
  FOR DELETE TO authenticated USING ((select auth.uid()) = user_id);

CREATE POLICY "Updates readable by all" ON public.rabinjathon_updates
  FOR SELECT TO anon, authenticated USING (is_active = true);
CREATE POLICY "Admins insert updates" ON public.rabinjathon_updates
  FOR INSERT TO authenticated WITH CHECK ((select private.is_admin()));
CREATE POLICY "Admins update updates" ON public.rabinjathon_updates
  FOR UPDATE TO authenticated USING ((select private.is_admin())) WITH CHECK ((select private.is_admin()));
CREATE POLICY "Admins delete updates" ON public.rabinjathon_updates
  FOR DELETE TO authenticated USING ((select private.is_admin()));

-- Storage bucket for mandatory team logos (PNG/JPG/WebP, max 2 MB, no SVG)
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES ('team-logos', 'team-logos', true, 2097152, ARRAY['image/png', 'image/jpeg', 'image/webp'])
ON CONFLICT (id) DO UPDATE SET
  public = true,
  file_size_limit = 2097152,
  allowed_mime_types = ARRAY['image/png', 'image/jpeg', 'image/webp'];

DROP POLICY IF EXISTS "Team logos are publicly readable" ON storage.objects;
DROP POLICY IF EXISTS "Authenticated users upload team logos" ON storage.objects;
DROP POLICY IF EXISTS "Users update own uploaded team logos" ON storage.objects;

CREATE POLICY "Team logos are publicly readable" ON storage.objects
  FOR SELECT TO anon, authenticated USING (bucket_id = 'team-logos');
CREATE POLICY "Authenticated users upload team logos" ON storage.objects
  FOR INSERT TO authenticated WITH CHECK (
    bucket_id = 'team-logos'
    AND (storage.foldername(name))[1] = (select auth.uid())::text
  );
CREATE POLICY "Users update own uploaded team logos" ON storage.objects
  FOR UPDATE TO authenticated
  USING (
    bucket_id = 'team-logos'
    AND (storage.foldername(name))[1] = (select auth.uid())::text
  )
  WITH CHECK (
    bucket_id = 'team-logos'
    AND (storage.foldername(name))[1] = (select auth.uid())::text
  );

-- Realtime publication
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_publication WHERE pubname = 'supabase_realtime') THEN
    BEGIN ALTER PUBLICATION supabase_realtime ADD TABLE public.competitions; EXCEPTION WHEN duplicate_object THEN NULL; END;
    BEGIN ALTER PUBLICATION supabase_realtime ADD TABLE public.round_winners; EXCEPTION WHEN duplicate_object THEN NULL; END;
    BEGIN ALTER PUBLICATION supabase_realtime ADD TABLE public.teams; EXCEPTION WHEN duplicate_object THEN NULL; END;
    BEGIN ALTER PUBLICATION supabase_realtime ADD TABLE public.rabinjathon_updates; EXCEPTION WHEN duplicate_object THEN NULL; END;
  END IF;
END $$;
