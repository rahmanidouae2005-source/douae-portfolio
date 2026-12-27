-- ============================================================================
-- DOUAE DIGITAL TWIN — PostgreSQL Schema (Supabase)
-- Single Source of Truth for Portfolio, 3D Virtual Office, Dynamic CV,
-- Synchronized Ask Douae, A Day With Douae, and DR Admin Studio.
-- ============================================================================

create extension if not exists "pgcrypto";

-- 1. Admin Users (server-side RBAC for RLS)
create table if not exists public.admin_users (
  user_id uuid primary key references auth.users(id) on delete cascade,
  email text unique not null,
  role text not null default 'admin' check (role in ('admin', 'owner')),
  created_at timestamptz not null default now()
);

-- 2. Profiles (public identity & availability)
create table if not exists public.profiles (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null default 'douae-rahmani',
  full_name text not null,
  role_fr text not null,
  role_en text not null,
  tagline_fr text not null,
  tagline_en text not null,
  summary_fr text not null,
  summary_en text not null,
  availability_fr text not null,
  availability_en text not null,
  availability_short_fr text not null,
  availability_short_en text not null,
  school_fr text not null,
  school_en text not null,
  location_fr text not null,
  location_en text not null,
  email text not null,
  linkedin_url text,
  github_url text,
  photo_url text default 'portrait-douae.webp',
  cv_static_url text default 'CV_Douae_RAHMANI.pdf',
  rotating_expertise jsonb not null default '{"fr":[],"en":[]}'::jsonb,
  tools_ordered jsonb not null default '[]'::jsonb,
  languages jsonb not null default '[]'::jsonb,
  soft_skills jsonb not null default '{"fr":[],"en":[]}'::jsonb,
  distinction jsonb not null default '{}'::jsonb,
  status text not null default 'published' check (status in ('draft', 'published', 'archived')),
  updated_at timestamptz not null default now()
);

-- 3. Skills
create table if not exists public.skills (
  id text primary key,
  domain_id text not null,
  name_fr text not null,
  name_en text not null,
  description_fr text not null,
  description_en text not null,
  proof_fr text not null default '',
  proof_en text not null default '',
  tools text[] not null default '{}',
  certification_ids text[] not null default '{}',
  status text not null default 'published' check (status in ('draft', 'published', 'archived')),
  display_order int not null default 0,
  updated_at timestamptz not null default now()
);

-- 4. Projects (Case studies, academic & analytical projects)
create table if not exists public.projects (
  id text primary key,
  kind text not null default 'project' check (kind in ('internship', 'project')),
  featured boolean not null default false,
  title_fr text not null,
  title_en text not null,
  organization_fr text not null,
  organization_en text not null,
  period_fr text not null,
  period_en text not null,
  year int not null,
  location_fr text,
  location_en text,
  domains text[] not null default '{}',
  tools text[] not null default '{}',
  tagline_fr text not null,
  tagline_en text not null,
  context_fr text not null,
  context_en text not null,
  objectives jsonb not null default '{"fr":[],"en":[]}'::jsonb,
  methodology jsonb not null default '{"fr":[],"en":[]}'::jsonb,
  data_used_fr text not null default '',
  data_used_en text not null default '',
  models_and_analyses jsonb not null default '{"fr":[],"en":[]}'::jsonb,
  results_fr text not null default '',
  results_en text not null default '',
  results_note_fr text not null default '',
  results_note_en text not null default '',
  viz_type text not null default 'tmsa-pipeline',
  skills_demonstrated jsonb not null default '{"fr":[],"en":[]}'::jsonb,
  limits_fr text not null default '',
  limits_en text not null default '',
  github_url text,
  demo_url text,
  media_url text,
  video_url text,
  document_url text,
  status text not null default 'published' check (status in ('draft', 'published', 'archived')),
  display_order int not null default 0,
  updated_at timestamptz not null default now()
);

-- 5. Project <-> Skills join table
create table if not exists public.project_skills (
  project_id text not null references public.projects(id) on delete cascade,
  skill_id text not null references public.skills(id) on delete cascade,
  primary key (project_id, skill_id)
);

-- 6. Experiences (internships & professional missions)
create table if not exists public.experiences (
  id text primary key,
  period_fr text not null,
  period_en text not null,
  year int not null,
  title_fr text not null,
  title_en text not null,
  organization_fr text not null,
  organization_en text not null,
  location_fr text,
  location_en text,
  description_fr text not null,
  description_en text not null,
  linked_project_id text references public.projects(id) on delete set null,
  highlight boolean not null default false,
  status text not null default 'published' check (status in ('draft', 'published', 'archived')),
  display_order int not null default 0,
  updated_at timestamptz not null default now()
);

-- 7. Education
create table if not exists public.education (
  id text primary key,
  period_fr text not null,
  period_en text not null,
  year int not null,
  title_fr text not null,
  title_en text not null,
  institution_fr text not null,
  institution_en text not null,
  location_fr text,
  location_en text,
  description_fr text not null,
  description_en text not null,
  highlight boolean not null default false,
  status text not null default 'published' check (status in ('draft', 'published', 'archived')),
  display_order int not null default 0,
  updated_at timestamptz not null default now()
);

-- 8. Certifications
create table if not exists public.certifications (
  id text primary key,
  title_fr text not null,
  title_en text not null,
  issuer text not null,
  platform text,
  date_label text,
  year int,
  credential_url text,
  domains text[] not null default '{}',
  summary_fr text not null default '',
  summary_en text not null default '',
  status text not null default 'published' check (status in ('draft', 'published', 'archived')),
  display_order int not null default 0,
  updated_at timestamptz not null default now()
);

-- 9. Achievements & Distinctions / News
create table if not exists public.achievements (
  id text primary key,
  category text not null default 'distinction' check (category in ('distinction', 'engagement', 'news')),
  title_fr text not null,
  title_en text not null,
  organization_fr text not null default '',
  organization_en text not null default '',
  date_label text not null default '',
  year int not null default 2026,
  summary_fr text not null default '',
  summary_en text not null default '',
  highlight boolean not null default false,
  status text not null default 'published' check (status in ('draft', 'published', 'archived')),
  display_order int not null default 0,
  updated_at timestamptz not null default now()
);

-- 10. Publications
create table if not exists public.publications (
  id text primary key,
  title_fr text not null,
  title_en text not null,
  venue text not null default '',
  date_label text not null default '',
  url text,
  summary_fr text not null default '',
  summary_en text not null default '',
  status text not null default 'published' check (status in ('draft', 'published', 'archived')),
  display_order int not null default 0,
  updated_at timestamptz not null default now()
);

-- 11. Contact Links
create table if not exists public.contact_links (
  id text primary key,
  label text not null,
  kind text not null check (kind in ('email', 'linkedin', 'github', 'website', 'cv')),
  url text not null,
  status text not null default 'published' check (status in ('draft', 'published', 'archived')),
  display_order int not null default 0,
  updated_at timestamptz not null default now()
);

-- 12. Media Assets
create table if not exists public.media_assets (
  id uuid primary key default gen_random_uuid(),
  file_name text not null,
  storage_path text not null,
  public_url text not null,
  mime_type text not null,
  size_bytes bigint not null default 0,
  category text not null default 'general',
  uploaded_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now()
);

-- 13. Site Settings & Virtual Office Config
create table if not exists public.site_settings (
  id text primary key default 'global',
  default_lang text not null default 'fr' check (default_lang in ('fr', 'en')),
  show_virtual_office boolean not null default true,
  show_game boolean not null default true,
  contact_enabled boolean not null default true,
  office_greeting_fr text not null default 'Bienvenue dans mon bureau professionnel virtuel.',
  office_greeting_en text not null default 'Welcome to my virtual professional office.',
  updated_at timestamptz not null default now()
);

-- 14. Game Missions (A Day With Douae)
create table if not exists public.game_missions (
  id text primary key,
  order_index int not null,
  title_fr text not null,
  title_en text not null,
  summary_fr text not null,
  summary_en text not null,
  status text not null default 'published' check (status in ('draft', 'published', 'archived')),
  updated_at timestamptz not null default now()
);

-- 15. Mission <-> Projects Links
create table if not exists public.mission_projects (
  mission_id text not null references public.game_missions(id) on delete cascade,
  project_id text not null references public.projects(id) on delete cascade,
  primary key (mission_id, project_id)
);

-- 16. Content Versions (Audit Trail / Modification History)
create table if not exists public.content_versions (
  id uuid primary key default gen_random_uuid(),
  entity_type text not null,
  entity_id text not null,
  action text not null check (action in ('create', 'update', 'delete', 'publish', 'archive', 'restore')),
  summary text not null,
  snapshot jsonb,
  author_email text,
  created_at timestamptz not null default now()
);

-- 17. Privacy-Respecting Analytics Events
create table if not exists public.analytics_events (
  id uuid primary key default gen_random_uuid(),
  event_type text not null check (event_type in ('visit', 'project_view', 'office_interaction', 'game_launch', 'mission_complete', 'cv_download', 'message_sent', 'reaction')),
  target_id text,
  meta jsonb default '{}'::jsonb,
  created_at timestamptz not null default now()
);

-- 18. Visitor Feedback & Reactions
create table if not exists public.visitor_feedback (
  id uuid primary key default gen_random_uuid(),
  reaction text,
  message text,
  visitor_role text,
  created_at timestamptz not null default now()
);

-- Automatic updated_at trigger
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

do $$
declare
  tbl text;
begin
  foreach tbl in array array[
    'profiles', 'skills', 'projects', 'experiences', 'education',
    'certifications', 'achievements', 'publications', 'contact_links',
    'site_settings', 'game_missions'
  ] loop
    execute format('drop trigger if exists trg_%I_updated_at on public.%I;', tbl, tbl);
    execute format('create trigger trg_%I_updated_at before update on public.%I for each row execute function public.set_updated_at();', tbl, tbl);
  end loop;
end $$;

-- Enable Supabase Realtime publication for live propagation
alter publication supabase_realtime add table
  public.profiles,
  public.skills,
  public.projects,
  public.experiences,
  public.education,
  public.certifications,
  public.achievements,
  public.publications,
  public.site_settings,
  public.mission_projects;
