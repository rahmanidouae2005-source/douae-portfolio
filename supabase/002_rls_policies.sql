-- ============================================================================
-- DOUAE DIGITAL TWIN — Row Level Security (RLS) & Storage Policies
-- Public visitors: SELECT strictly on status = 'published'
-- Authenticated Admin (in public.admin_users): full CRUD
-- NEVER expose service_role key on the client.
-- ============================================================================

create or replace function public.is_portfolio_admin()
returns boolean
language sql
security definer
stable
set search_path = public, auth
as $
  select exists (
    select 1 from public.admin_users
    where user_id = auth.uid()
  );
$$;

-- Enable RLS on all tables
alter table public.admin_users enable row level security;
alter table public.profiles enable row level security;
alter table public.skills enable row level security;
alter table public.projects enable row level security;
alter table public.project_skills enable row level security;
alter table public.experiences enable row level security;
alter table public.education enable row level security;
alter table public.certifications enable row level security;
alter table public.achievements enable row level security;
alter table public.publications enable row level security;
alter table public.contact_links enable row level security;
alter table public.media_assets enable row level security;
alter table public.site_settings enable row level security;
alter table public.game_missions enable row level security;
alter table public.mission_projects enable row level security;
alter table public.content_versions enable row level security;
alter table public.analytics_events enable row level security;
alter table public.visitor_feedback enable row level security;

-- admin_users: only an admin can read their own row
drop policy if exists "admin_users_self_select" on public.admin_users;
create policy "admin_users_self_select" on public.admin_users
  for select using (auth.uid() = user_id);

-- Content tables with status column: public reads published only, admin full CRUD
do $$
declare
  tbl text;
begin
  foreach tbl in array array[
    'profiles', 'skills', 'projects', 'experiences', 'education',
    'certifications', 'achievements', 'publications', 'contact_links', 'game_missions'
  ] loop
    execute format('drop policy if exists "%I_public_read" on public.%I;', tbl, tbl);
    execute format('create policy "%I_public_read" on public.%I for select using (status = ''published'' or public.is_portfolio_admin());', tbl, tbl);

    execute format('drop policy if exists "%I_admin_write" on public.%I;', tbl, tbl);
    execute format('create policy "%I_admin_write" on public.%I for all using (public.is_portfolio_admin()) with check (public.is_portfolio_admin());', tbl, tbl);
  end loop;
end $$;

-- Join tables & site_settings: public read, admin write
drop policy if exists "project_skills_public_read" on public.project_skills;
create policy "project_skills_public_read" on public.project_skills for select using (true);
drop policy if exists "project_skills_admin_write" on public.project_skills;
create policy "project_skills_admin_write" on public.project_skills for all using (public.is_portfolio_admin()) with check (public.is_portfolio_admin());

drop policy if exists "mission_projects_public_read" on public.mission_projects;
create policy "mission_projects_public_read" on public.mission_projects for select using (true);
drop policy if exists "mission_projects_admin_write" on public.mission_projects;
create policy "mission_projects_admin_write" on public.mission_projects for all using (public.is_portfolio_admin()) with check (public.is_portfolio_admin());

drop policy if exists "site_settings_public_read" on public.site_settings;
create policy "site_settings_public_read" on public.site_settings for select using (true);
drop policy if exists "site_settings_admin_write" on public.site_settings;
create policy "site_settings_admin_write" on public.site_settings for all using (public.is_portfolio_admin()) with check (public.is_portfolio_admin());

-- Media assets: public read, admin write
drop policy if exists "media_assets_public_read" on public.media_assets;
create policy "media_assets_public_read" on public.media_assets for select using (true);
drop policy if exists "media_assets_admin_write" on public.media_assets;
create policy "media_assets_admin_write" on public.media_assets for all using (public.is_portfolio_admin()) with check (public.is_portfolio_admin());

-- Content versions (audit log): admin only
drop policy if exists "content_versions_admin_all" on public.content_versions;
create policy "content_versions_admin_all" on public.content_versions
  for all using (public.is_portfolio_admin()) with check (public.is_portfolio_admin());

-- Analytics events & visitor feedback: public can INSERT anonymous events/feedback, only admin can SELECT/DELETE
drop policy if exists "analytics_public_insert" on public.analytics_events;
create policy "analytics_public_insert" on public.analytics_events for insert with check (true);
drop policy if exists "analytics_admin_read" on public.analytics_events;
create policy "analytics_admin_read" on public.analytics_events for select using (public.is_portfolio_admin());
drop policy if exists "analytics_admin_delete" on public.analytics_events;
create policy "analytics_admin_delete" on public.analytics_events for delete using (public.is_portfolio_admin());

drop policy if exists "feedback_public_insert" on public.visitor_feedback;
create policy "feedback_public_insert" on public.visitor_feedback for insert with check (true);
drop policy if exists "feedback_admin_read" on public.visitor_feedback;
create policy "feedback_admin_read" on public.visitor_feedback for select using (public.is_portfolio_admin());
drop policy if exists "feedback_admin_delete" on public.visitor_feedback;
create policy "feedback_admin_delete" on public.visitor_feedback for delete using (public.is_portfolio_admin());

-- Storage bucket for portfolio media (images, CV PDFs, project attachments)
insert into storage.buckets (id, name, public)
values ('portfolio-media', 'portfolio-media', true)
on conflict (id) do nothing;

drop policy if exists "portfolio_media_public_read" on storage.objects;
create policy "portfolio_media_public_read" on storage.objects
  for select using (bucket_id = 'portfolio-media');

drop policy if exists "portfolio_media_admin_insert" on storage.objects;
create policy "portfolio_media_admin_insert" on storage.objects
  for insert with check (bucket_id = 'portfolio-media' and public.is_portfolio_admin());

drop policy if exists "portfolio_media_admin_update" on storage.objects;
create policy "portfolio_media_admin_update" on storage.objects
  for update using (bucket_id = 'portfolio-media' and public.is_portfolio_admin());

drop policy if exists "portfolio_media_admin_delete" on storage.objects;
create policy "portfolio_media_admin_delete" on storage.objects
  for delete using (bucket_id = 'portfolio-media' and public.is_portfolio_admin());

-- v17.0.0 Hardening note:
-- Ensure anon role has NO direct write privileges (default deny via RLS + explicit revoke).
revoke insert, update, delete, truncate on all tables in schema public from anon;
