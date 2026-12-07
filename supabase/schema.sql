-- ============================================================================
-- RUNNER'S CLUB — Hardened Supabase PostgreSQL Schema, Triggers & RLS Policies
-- ============================================================================
-- Safely re-runnable (idempotent) in the Supabase Dashboard -> SQL Editor.
--
-- Security Model:
--   * All tables enforce strict Row Level Security (RLS).
--   * Public users only see approved activities and minimal leaderboard profile
--     fields via public.public_profiles (never private goals, bio, or roles).
--   * Runners see and edit only their own profile (without changing role or
--     server-computed PBs) and their own activities (without self-approving).
--   * Users can only join eligible active competitions within their date window.
--   * Admin actions are protected server-side via public.is_admin().
--   * First-admin setup is restricted exclusively to the Supabase SQL Editor
--     (postgres / service role) and cannot be called from the browser client.
--   * Honor-system logging only: no payment processing and no automated GPS
--     fraud detection are implemented.
-- ============================================================================

create extension if not exists "pgcrypto";

-- ----------------------------------------------------------------------------
-- 1. PROFILES TABLE (Private full profile; linked 1:1 with auth.users)
-- ----------------------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null,
  handle text unique not null,
  role text not null default 'runner' check (role in ('runner', 'admin')),
  city text not null default '',
  country text not null default '',
  division text not null default 'Open' check (division in ('Open', 'Masters 40+')),
  bio text not null default '',
  preferred_terrain text not null default 'Road' check (preferred_terrain in ('Road', 'Trail', 'Track', 'Treadmill')),
  weekly_goal_km integer not null default 30 check (weekly_goal_km between 5 and 500),
  monthly_goal_km integer not null default 120 check (monthly_goal_km between 20 and 2000),
  joined_date date not null default current_date,
  initials text not null default 'RC',
  accent_hue text not null default '#C8FF00',
  pb_five_k text not null default '--:--',
  pb_ten_k text not null default '--:--',
  pb_half_marathon text not null default '--:--',
  pb_longest_run_km numeric(6,2) not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Minimal public-safe view for leaderboards & runner attribution ONLY.
-- Intentionally excludes private/internal fields (role, bio, goals, country,
-- personal bests, joined_date, timestamps). Uses view-owner permissions to
-- expose only these 7 safe columns while public.profiles stays locked by RLS.
create or replace view public.public_profiles
  with (security_barrier = true) as
  select
    id,
    full_name,
    handle,
    city,
    division,
    initials,
    accent_hue
  from public.profiles;

revoke all on public.public_profiles from public, anon, authenticated;
grant select on public.public_profiles to anon, authenticated;

-- ----------------------------------------------------------------------------
-- 2. ROLE & SECURITY HELPER FUNCTIONS
-- ----------------------------------------------------------------------------

-- Checks admin role via SECURITY DEFINER to prevent recursive RLS evaluation.
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.profiles
    where id = auth.uid()
      and role = 'admin'
  );
$$;

-- Reads the calling user's current role safely inside RLS WITH CHECK clauses.
create or replace function public.current_user_role()
returns text
language sql
stable
security definer
set search_path = public
as $$
  select role
  from public.profiles
  where id = auth.uid();
$$;

revoke all on function public.is_admin() from public, anon, authenticated;
grant execute on function public.is_admin() to authenticated;

revoke all on function public.current_user_role() from public, anon, authenticated;
grant execute on function public.current_user_role() to authenticated;

-- Defense-in-depth trigger preventing non-admin clients from altering role,
-- joined_date, or server-computed pb_longest_run_km via direct UPDATE calls.
-- Runs cleanly for SQL Editor superuser (auth.uid() is null) and internal
-- triggers (pg_trigger_depth() > 1).
create or replace function public.guard_profile_protected_fields()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if auth.uid() is not null and pg_trigger_depth() <= 1 and not public.is_admin() then
    if new.role is distinct from old.role then
      raise exception 'Permission denied: users cannot change their own role.';
    end if;
    if new.pb_longest_run_km is distinct from old.pb_longest_run_km then
      raise exception 'Permission denied: pb_longest_run_km is managed automatically by the server.';
    end if;
    if new.joined_date is distinct from old.joined_date then
      raise exception 'Permission denied: joined_date cannot be modified.';
    end if;
    if new.created_at is distinct from old.created_at then
      raise exception 'Permission denied: created_at cannot be modified.';
    end if;
  end if;

  new.updated_at := now();
  return new;
end;
$$;

revoke all on function public.guard_profile_protected_fields() from public, anon, authenticated;

drop trigger if exists trg_guard_profile_protected_fields on public.profiles;
create trigger trg_guard_profile_protected_fields
  before update on public.profiles
  for each row execute procedure public.guard_profile_protected_fields();

-- Automatically provision a runner profile on Supabase Auth signup.
-- Always hardcodes role = 'runner' regardless of client metadata.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  raw_name text;
  base_slug text;
  final_handle text;
  computed_initials text;
  raw_city text;
  raw_division text;
  raw_terrain text;
begin
  raw_name := nullif(trim(coalesce(new.raw_user_meta_data ->> 'full_name', '')), '');
  if raw_name is null then
    raw_name := split_part(coalesce(new.email, 'runner'), '@', 1);
  end if;

  base_slug := regexp_replace(lower(raw_name), '[^a-z0-9]+', '.', 'g');
  base_slug := trim(both '.' from base_slug);
  if base_slug = '' then
    base_slug := 'runner';
  end if;
  final_handle := '@' || left(base_slug, 20) || '.' || left(replace(new.id::text, '-', ''), 4);

  computed_initials := upper(left(regexp_replace(raw_name, '[^A-Za-z]', '', 'g'), 2));
  if length(computed_initials) < 2 then
    computed_initials := 'RC';
  end if;

  raw_city := coalesce(nullif(trim(new.raw_user_meta_data ->> 'city'), ''), 'Global Club');
  raw_division := case
    when (new.raw_user_meta_data ->> 'division') in ('Open', 'Masters 40+')
      then new.raw_user_meta_data ->> 'division'
    else 'Open'
  end;
  raw_terrain := case
    when (new.raw_user_meta_data ->> 'preferred_terrain') in ('Road', 'Trail', 'Track', 'Treadmill')
      then new.raw_user_meta_data ->> 'preferred_terrain'
    else 'Road'
  end;

  insert into public.profiles (
    id,
    full_name,
    handle,
    role,
    city,
    division,
    preferred_terrain,
    initials
  )
  values (
    new.id,
    raw_name,
    final_handle,
    'runner',
    raw_city,
    raw_division,
    raw_terrain,
    computed_initials
  )
  on conflict (id) do nothing;

  return new;
end;
$$;

revoke all on function public.handle_new_user() from public, anon, authenticated;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- ----------------------------------------------------------------------------
-- 3. SECURE FIRST-ADMIN BOOTSTRAP PROCEDURE (SQL EDITOR ONLY)
-- ----------------------------------------------------------------------------
-- One-time bootstrap function to promote the very first administrator by email.
-- * Fails if any admin already exists (cannot be abused to add extra admins).
-- * EXECUTE is revoked from PUBLIC, anon, and authenticated so it can NEVER be
--   called via the browser client or PostgREST RPC API.
-- * Run strictly from Supabase Dashboard -> SQL Editor as the database owner.
create or replace function public.bootstrap_first_admin(target_email text)
returns uuid
language plpgsql
security definer
set search_path = public, auth
as $$
declare
  existing_admin_count integer;
  target_user_id uuid;
begin
  if auth.uid() is not null then
    raise exception 'Bootstrap is restricted exclusively to the Supabase SQL Editor.';
  end if;

  select count(*) into existing_admin_count
  from public.profiles
  where role = 'admin';

  if existing_admin_count > 0 then
    raise exception 'Bootstrap locked: an administrator already exists. Promote additional admins explicitly in SQL Editor.';
  end if;

  select id into target_user_id
  from auth.users
  where lower(email) = lower(trim(target_email))
  limit 1;

  if target_user_id is null then
    raise exception 'No auth.users account found with email "%". Sign up first in the app.', target_email;
  end if;

  update public.profiles
  set role = 'admin',
      updated_at = now()
  where id = target_user_id;

  if not found then
    raise exception 'Profile row missing for user %. Re-check handle_new_user trigger.', target_user_id;
  end if;

  return target_user_id;
end;
$$;

revoke all on function public.bootstrap_first_admin(text) from public, anon, authenticated;

-- ----------------------------------------------------------------------------
-- 4. COMPETITIONS TABLE
-- ----------------------------------------------------------------------------
create table if not exists public.competitions (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  title text not null,
  subtitle text not null default '',
  cadence text not null check (cadence in ('weekly', 'monthly')),
  status text not null default 'active' check (status in ('active', 'upcoming', 'completed')),
  category text not null check (category in ('distance', 'elevation', 'streak')),
  target_km numeric(7,2) not null check (target_km > 0),
  target_elevation_m integer check (target_elevation_m is null or target_elevation_m >= 0),
  start_date date not null,
  end_date date not null,
  image_url text not null default '',
  image_alt text not null default '',
  reward_summary text not null default 'Club Finisher Digital Crest',
  badge_title text not null default 'Finisher Crest',
  description text not null default '',
  rules jsonb not null default '[]'::jsonb,
  milestones jsonb not null default '[]'::jsonb,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  constraint competitions_valid_date_range check (end_date >= start_date)
);

-- ----------------------------------------------------------------------------
-- 5. COMPETITION PARTICIPANTS TABLE & PRIVACY-SAFE AGGREGATE COUNTS VIEW
-- ----------------------------------------------------------------------------
create table if not exists public.competition_participants (
  id uuid primary key default gen_random_uuid(),
  competition_id uuid not null references public.competitions(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  joined_at timestamptz not null default now(),
  unique (competition_id, user_id)
);

-- Exposes only aggregate participant counts per competition without leaking
-- individual user_id enrollment lists to other users.
create or replace view public.competition_participant_counts
  with (security_barrier = true) as
  select
    competition_id,
    count(*)::integer as participant_count
  from public.competition_participants
  group by competition_id;

revoke all on public.competition_participant_counts from public, anon, authenticated;
grant select on public.competition_participant_counts to anon, authenticated;

-- ----------------------------------------------------------------------------
-- 6. ACTIVITIES TABLE & FIXED LONGEST-RUN PB TRIGGER
-- ----------------------------------------------------------------------------
create table if not exists public.activities (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  competition_id uuid references public.competitions(id) on delete set null,
  title text not null,
  date date not null default current_date,
  distance_km numeric(6,2) not null check (distance_km >= 0.5 and distance_km <= 300),
  duration_seconds integer not null check (duration_seconds >= 60),
  elevation_gain_m integer not null default 0 check (elevation_gain_m >= 0),
  terrain text not null check (terrain in ('Road', 'Trail', 'Track', 'Treadmill')),
  notes text,
  attachment_name text,
  review_status text not null default 'pending' check (review_status in ('approved', 'pending', 'flagged')),
  created_at timestamptz not null default now()
);

-- Recalculates profiles.pb_longest_run_km from approved activities only.
-- Correctly handles INSERT, DELETE, and UPDATE — including when user_id changes
-- (recalculates both old.user_id and new.user_id).
create or replace function public.recompute_user_longest_run_pb(target_user_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  max_dist numeric(6,2);
begin
  if target_user_id is null then
    return;
  end if;

  select coalesce(max(distance_km), 0)
    into max_dist
    from public.activities
   where user_id = target_user_id
     and review_status = 'approved';

  update public.profiles
     set pb_longest_run_km = max_dist,
         updated_at = now()
   where id = target_user_id;
end;
$$;

revoke all on function public.recompute_user_longest_run_pb(uuid) from public, anon, authenticated;

create or replace function public.sync_longest_run_pb()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if tg_op = 'INSERT' then
    perform public.recompute_user_longest_run_pb(new.user_id);
    return new;
  elsif tg_op = 'DELETE' then
    perform public.recompute_user_longest_run_pb(old.user_id);
    return old;
  elsif tg_op = 'UPDATE' then
    if old.user_id is distinct from new.user_id then
      perform public.recompute_user_longest_run_pb(old.user_id);
      perform public.recompute_user_longest_run_pb(new.user_id);
    elsif old.distance_km is distinct from new.distance_km
       or old.review_status is distinct from new.review_status then
      perform public.recompute_user_longest_run_pb(new.user_id);
    end if;
    return new;
  end if;

  return null;
end;
$$;

revoke all on function public.sync_longest_run_pb() from public, anon, authenticated;

drop trigger if exists on_activity_pb_sync on public.activities;
create trigger on_activity_pb_sync
  after insert or update or delete on public.activities
  for each row execute procedure public.sync_longest_run_pb();

-- ----------------------------------------------------------------------------
-- 7. CONTACT MESSAGES TABLE
-- ----------------------------------------------------------------------------
create table if not exists public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles(id) on delete set null,
  name text not null check (length(trim(name)) >= 2),
  email text not null check (position('@' in trim(email)) > 1),
  topic text not null check (length(trim(topic)) >= 2),
  message text not null check (length(trim(message)) >= 10),
  created_at timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- 8. INDEXES
-- ----------------------------------------------------------------------------
create index if not exists idx_activities_user_id on public.activities(user_id);
create index if not exists idx_activities_competition_id on public.activities(competition_id);
create index if not exists idx_activities_date on public.activities(date desc);
create index if not exists idx_activities_review_status on public.activities(review_status);
create index if not exists idx_comp_participants_comp on public.competition_participants(competition_id);
create index if not exists idx_comp_participants_user on public.competition_participants(user_id);

-- ----------------------------------------------------------------------------
-- 9. ROW LEVEL SECURITY (RLS) POLICIES — SAFELY RE-RUNNABLE
-- ----------------------------------------------------------------------------
alter table public.profiles enable row level security;
alter table public.competitions enable row level security;
alter table public.competition_participants enable row level security;
alter table public.activities enable row level security;
alter table public.contact_messages enable row level security;

-- ---- PROFILES POLICIES ----
-- Deny all direct access to anon, block client INSERT/DELETE on profiles
-- (profiles are provisioned exclusively by handle_new_user() on auth.users).
revoke all on public.profiles from public, anon, authenticated;
grant select, update on public.profiles to authenticated;

-- Drop any legacy or existing policies before creating hardened ones
drop policy if exists "Public profiles are viewable for leaderboards" on public.profiles;
drop policy if exists "Users can view their own profile and admins can view all" on public.profiles;
drop policy if exists "Users can insert their own runner profile" on public.profiles;
drop policy if exists "Users can update their own profile without changing role" on public.profiles;
drop policy if exists "Admins can update any profile" on public.profiles;

create policy "Users can view their own profile and admins can view all"
  on public.profiles for select
  to authenticated
  using (auth.uid() = id or public.is_admin());

create policy "Users can update their own profile without changing role"
  on public.profiles for update
  to authenticated
  using (auth.uid() = id)
  with check (
    auth.uid() = id
    and role = public.current_user_role()
  );

create policy "Admins can update any profile"
  on public.profiles for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- ---- COMPETITIONS POLICIES ----
-- Public read-only access for anon; admin-gated writes for authenticated.
revoke all on public.competitions from public, anon, authenticated;
grant select on public.competitions to anon, authenticated;
grant insert, update, delete on public.competitions to authenticated;

drop policy if exists "Competitions are viewable by everyone" on public.competitions;
drop policy if exists "Only admins can create competitions" on public.competitions;
drop policy if exists "Only admins can update competitions" on public.competitions;
drop policy if exists "Only admins can delete competitions" on public.competitions;

create policy "Competitions are viewable by everyone"
  on public.competitions for select
  to anon, authenticated
  using (true);

create policy "Only admins can create competitions"
  on public.competitions for insert
  to authenticated
  with check (public.is_admin());

create policy "Only admins can update competitions"
  on public.competitions for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

create policy "Only admins can delete competitions"
  on public.competitions for delete
  to authenticated
  using (public.is_admin());

-- ---- COMPETITION PARTICIPANTS POLICIES ----
-- Deny direct access for anon, block all UPDATEs, and restrict client INSERT
-- columns so server-managed fields (id, joined_at) always use database defaults.
revoke all on public.competition_participants from public, anon, authenticated;
grant select, delete on public.competition_participants to authenticated;
grant insert (competition_id, user_id) on public.competition_participants to authenticated;

drop policy if exists "Competition enrollments are viewable for participant counts" on public.competition_participants;
drop policy if exists "Users can view their own enrollments and admins view all" on public.competition_participants;
drop policy if exists "Authenticated users can enroll themselves" on public.competition_participants;
drop policy if exists "Authenticated users can join active eligible competitions" on public.competition_participants;
drop policy if exists "Users can leave their own enrollments or admins can remove" on public.competition_participants;

create policy "Users can view their own enrollments and admins view all"
  on public.competition_participants for select
  to authenticated
  using (auth.uid() = user_id or public.is_admin());

-- Users may only join competitions that are active and currently within their date window
create policy "Authenticated users can join active eligible competitions"
  on public.competition_participants for insert
  to authenticated
  with check (
    auth.uid() = user_id
    and exists (
      select 1
      from public.competitions c
      where c.id = competition_participants.competition_id
        and c.status = 'active'
        and current_date between c.start_date and c.end_date
    )
  );

create policy "Users can leave their own enrollments or admins can remove"
  on public.competition_participants for delete
  to authenticated
  using (auth.uid() = user_id or public.is_admin());

-- ---- ACTIVITIES POLICIES ----
-- Public read-only access for anon (approved rows only via RLS).
-- Restrict authenticated INSERT/UPDATE columns so clients cannot spoof id,
-- created_at, or reassign user_id via UPDATE.
revoke all on public.activities from public, anon, authenticated;
grant select on public.activities to anon, authenticated;
grant insert (
  user_id, competition_id, title, date, distance_km, duration_seconds,
  elevation_gain_m, terrain, notes, attachment_name, review_status
) on public.activities to authenticated;
grant update (
  competition_id, title, date, distance_km, duration_seconds,
  elevation_gain_m, terrain, notes, attachment_name, review_status
) on public.activities to authenticated;
grant delete on public.activities to authenticated;

drop policy if exists "Non-flagged activities are readable for leaderboards; own and admin read all" on public.activities;
drop policy if exists "Public reads approved activities; owners and admins read all" on public.activities;
drop policy if exists "Public can read approved activities" on public.activities;
drop policy if exists "Authenticated users read approved or own activities; admins read all" on public.activities;
drop policy if exists "Users can insert their own pending activities" on public.activities;
drop policy if exists "Users can edit their own activities without self-approving" on public.activities;
drop policy if exists "Admins can moderate any activity" on public.activities;
drop policy if exists "Users can delete their own activities or admins can delete" on public.activities;
drop policy if exists "Users can delete their own non-flagged activities or admins can delete" on public.activities;

-- Anonymous public visitors ONLY see approved activities (avoids invoking
-- public.is_admin(), which is revoked from anon).
create policy "Public can read approved activities"
  on public.activities for select
  to anon
  using (review_status = 'approved');

-- Signed-in runners see approved activities plus their own pending & flagged
-- activities. Admins see all activities.
create policy "Authenticated users read approved or own activities; admins read all"
  on public.activities for select
  to authenticated
  using (
    review_status = 'approved'
    or auth.uid() = user_id
    or public.is_admin()
  );

-- Runners can only insert activities for themselves, always starting as 'pending',
-- and if tied to a competition, that competition must be active with both
-- current_date and the activity's date inside the competition window.
create policy "Users can insert their own pending activities"
  on public.activities for insert
  to authenticated
  with check (
    auth.uid() = user_id
    and review_status = 'pending'
    and activities.date <= current_date
    and (
      competition_id is null
      or exists (
        select 1
        from public.competitions c
        where c.id = activities.competition_id
          and c.status = 'active'
          and current_date between c.start_date and c.end_date
          and activities.date between c.start_date and c.end_date
      )
    )
  );

-- Runners can edit their own non-flagged activities, but any edit keeps/resets
-- status to 'pending' so users cannot self-approve or clear an admin flag,
-- and any competition-linked run must stay within an active competition window.
create policy "Users can edit their own activities without self-approving"
  on public.activities for update
  to authenticated
  using (
    auth.uid() = user_id
    and review_status <> 'flagged'
  )
  with check (
    auth.uid() = user_id
    and review_status = 'pending'
    and activities.date <= current_date
    and (
      competition_id is null
      or exists (
        select 1
        from public.competitions c
        where c.id = activities.competition_id
          and c.status = 'active'
          and current_date between c.start_date and c.end_date
          and activities.date between c.start_date and c.end_date
      )
    )
  );

create policy "Admins can moderate any activity"
  on public.activities for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- Runners can delete their own non-flagged activities; flagged activities can
-- only be removed or moderated by admins.
create policy "Users can delete their own non-flagged activities or admins can delete"
  on public.activities for delete
  to authenticated
  using (
    (auth.uid() = user_id and review_status <> 'flagged')
    or public.is_admin()
  );

-- ---- CONTACT MESSAGES POLICIES ----
-- Restrict anon to column-scoped INSERT only (cannot read, update, delete, or
-- spoof id/created_at). Authenticated users can insert with column-scoped grants;
-- SELECT, UPDATE, and DELETE are restricted by RLS to admins only.
revoke all on public.contact_messages from public, anon, authenticated;
grant insert (user_id, name, email, topic, message) on public.contact_messages to anon, authenticated;
grant select, update, delete on public.contact_messages to authenticated;

drop policy if exists "Anyone can submit a contact inquiry" on public.contact_messages;
drop policy if exists "Guests can submit validated contact inquiries" on public.contact_messages;
drop policy if exists "Authenticated users can submit validated contact inquiries" on public.contact_messages;
drop policy if exists "Only admins can read contact inquiries" on public.contact_messages;
drop policy if exists "Only admins can update contact inquiries" on public.contact_messages;
drop policy if exists "Only admins can delete contact inquiries" on public.contact_messages;

-- Anonymous visitors can submit guest inquiries only (user_id must be NULL),
-- with field length and format validation.
create policy "Guests can submit validated contact inquiries"
  on public.contact_messages for insert
  to anon
  with check (
    user_id is null
    and char_length(trim(name)) >= 2
    and char_length(name) <= 120
    and char_length(trim(email)) between 5 and 254
    and char_length(email) <= 254
    and trim(email) ~* '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$'
    and char_length(trim(topic)) >= 2
    and char_length(topic) <= 100
    and char_length(trim(message)) >= 10
    and char_length(message) <= 5000
  );

-- Authenticated users can submit inquiries only as themselves (or as a guest
-- with user_id IS NULL), preventing user_id impersonation.
create policy "Authenticated users can submit validated contact inquiries"
  on public.contact_messages for insert
  to authenticated
  with check (
    (user_id is null or user_id = auth.uid())
    and char_length(trim(name)) >= 2
    and char_length(name) <= 120
    and char_length(trim(email)) between 5 and 254
    and char_length(email) <= 254
    and trim(email) ~* '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$'
    and char_length(trim(topic)) >= 2
    and char_length(topic) <= 100
    and char_length(trim(message)) >= 10
    and char_length(message) <= 5000
  );

create policy "Only admins can read contact inquiries"
  on public.contact_messages for select
  to authenticated
  using (public.is_admin());

create policy "Only admins can update contact inquiries"
  on public.contact_messages for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

create policy "Only admins can delete contact inquiries"
  on public.contact_messages for delete
  to authenticated
  using (public.is_admin());

-- ----------------------------------------------------------------------------
-- 10. OPTIONAL STARTER COMPETITIONS SEED (Idempotent)
-- ----------------------------------------------------------------------------
insert into public.competitions (
  slug, title, subtitle, cadence, status, category, target_km, target_elevation_m,
  start_date, end_date, image_url, image_alt, reward_summary, badge_title, description,
  rules, milestones
)
values
  (
    'monthly-100k-endurance',
    'Monthly 100K Endurance',
    'Cumulative monthly distance ladder across road, track, or trail.',
    'monthly', 'active', 'distance', 100, null,
    date_trunc('month', current_date)::date,
    (date_trunc('month', current_date) + interval '1 month - 1 day')::date,
    '/src/assets/images/comp_monthly_endurance_1795615666866.jpg',
    'Endurance runner climbing a misty coastal asphalt ridge road',
    'Club Finisher Digital Crest + Top 10 Profile Spotlight',
    'Century Club 100K',
    'Build aerobic durability across the full month. Accumulate 100 kilometers across any number of logged sessions to earn the Century Club crest and compete for the overall distance podium.',
    '["All outdoor road, trail, track, and treadmill runs logged within the competition window count toward your cumulative total.","Minimum single activity distance is 0.5 km to register on the competition leaderboard.","Ties in total distance are broken by faster average pace across qualifying approved runs.","Participation is free — there are no entry fees or paid tiers."]'::jsonb,
    '[{"label":"Quarter Mark","targetKm":25,"perk":"Unlocked on Profile Feed"},{"label":"Halfway Split","targetKm":50,"perk":"50K Checkpoint Marker"},{"label":"Century Finisher","targetKm":100,"perk":"Century Club 100K Crest"}]'::jsonb
  ),
  (
    'weekly-30k-volume-sprint',
    'Weekly 30K Volume Sprint',
    'Seven days to stack 30 kilometers and sharpen race-week rhythm.',
    'weekly', 'active', 'distance', 30, null,
    date_trunc('week', current_date)::date,
    (date_trunc('week', current_date) + interval '6 days')::date,
    '/src/assets/images/comp_weekly_sprint_1795615665692.jpg',
    'Dark synthetic running track lanes in early morning mist',
    'Weekly Sprint Finisher Badge + Club Honor Roll Listing',
    '30K Week Burner',
    'A high-accountability 7-day volume challenge built to anchor your weekly training block. Split it into three 10Ks or six easy 5Ks — every kilometer moves you up the standings.',
    '["Runs must be dated within the active Monday-to-Sunday competition window.","Both outdoor and treadmill sessions are eligible.","Ties in total distance are broken by faster average pace across qualifying approved runs."]'::jsonb,
    '[{"label":"Kickoff","targetKm":10,"perk":"Active Contender Standing"},{"label":"Threshold","targetKm":20,"perk":"20K Mid-Week Split"},{"label":"Sprint Complete","targetKm":30,"perk":"30K Week Burner Badge"}]'::jsonb
  ),
  (
    'twilight-tempo-streak',
    'Twilight Tempo Streak',
    'Weekly consistency challenge: log 25K across road, park, or track.',
    'weekly', 'active', 'streak', 25, null,
    date_trunc('week', current_date)::date,
    (date_trunc('week', current_date) + interval '6 days')::date,
    '/src/assets/images/comp_urban_tempo_1795615667084.jpg',
    'Two runners pacing across a concrete urban bridge at twilight',
    'Streak Specialist Achievement + Weekly Consistency Rank',
    'Five-Day Tempo',
    'Consistency outperforms occasional hero workouts. Show up across the week to log 25 kilometers and cement your aerobic base.',
    '["Target at least 25 km total across the active week.","Urban road, park loop, and track tempo runs all qualify."]'::jsonb,
    '[{"label":"Momentum","targetKm":10,"perk":"Early Rhythm Split"},{"label":"Lock-In","targetKm":20,"perk":"Closing Push"},{"label":"Streak Finisher","targetKm":25,"perk":"Five-Day Tempo Emblem"}]'::jsonb
  ),
  (
    'ridge-vertical-1500m',
    'Ridge Vertical 1,500M',
    'Monthly hill and trail elevation ascent challenge for climbers.',
    'monthly', 'active', 'elevation', 60, 1500,
    date_trunc('month', current_date)::date,
    (date_trunc('month', current_date) + interval '1 month - 1 day')::date,
    '/src/assets/images/comp_trail_vertical_1795615668394.jpg',
    'Trail runner ascending a misty pine mountain ridge at dusk',
    'Vertical Specialist Crest + Trail Division Leaderboard',
    'Ridge Climber',
    'Seek gradients over flat tarmac. Log 60 km and 1,500 meters of total elevation gain across mountain trails, hill repeats, or rolling coastal climbs.',
    '["Include elevation gain in meters when submitting each run.","Trail and hilly road sessions both count toward the vertical goal."]'::jsonb,
    '[{"label":"Base Camp","targetKm":20,"perk":"500m Ascent Pace"},{"label":"Treeline","targetKm":40,"perk":"1,000m Ascent Pace"},{"label":"Summit Finisher","targetKm":60,"perk":"Ridge Climber Crest"}]'::jsonb
  ),
  (
    'next-month-150k-base',
    '150K Endurance Base Block',
    'Upcoming monthly flagship challenge for high-volume distance athletes.',
    'monthly', 'upcoming', 'distance', 150, null,
    (date_trunc('month', current_date) + interval '1 month')::date,
    (date_trunc('month', current_date) + interval '2 months - 1 day')::date,
    '/src/assets/images/hero_night_runner_1795615663301.jpg',
    'Night road runner sprinting along wet city asphalt',
    'Endurance Base Finisher Crest + Club Honors',
    'Base Builder 150',
    'Build disciplined high-volume endurance across the upcoming month. Enrollment opens once the competition switches to active status.',
    '["Enrollment opens automatically when the competition status is set to active within its date window.","Free club competition — no entry fee required."]'::jsonb,
    '[{"label":"First Block","targetKm":50,"perk":"Early Momentum Tag"},{"label":"Century Pass","targetKm":100,"perk":"100K Split Marker"},{"label":"Base Finisher","targetKm":150,"perk":"Base Builder 150 Crest"}]'::jsonb
  )
on conflict (slug) do nothing;

-- ============================================================================
-- SECURE FIRST-ADMIN SETUP INSTRUCTIONS (RUN IN SUPABASE SQL EDITOR ONLY)
-- ============================================================================
-- Step 1: Register your own account in the app via /register (it starts as 'runner').
-- Step 2: Confirm your email if email confirmation is enabled in Supabase Auth.
-- Step 3: In Supabase Dashboard -> SQL Editor, run:
--
--   select public.bootstrap_first_admin('your-admin-email@example.com');
--
-- This function ONLY works once when zero admins exist, and cannot be called
-- from the browser client (EXECUTE is revoked from anon and authenticated).
--
-- To promote additional admins later, run in SQL Editor (or as an admin):
--   update public.profiles set role = 'admin' where id = '<AUTH_USER_UUID>';
-- ============================================================================
