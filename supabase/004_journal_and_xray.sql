-- ============================================================================
-- v23.0.0 — THE DR FINANCIAL TIMES (journal_entries) & X-Ray Overrides (projects)
-- Strict Row Level Security: public reads published only, admin full CRUD
-- ============================================================================

alter table public.projects
  add column if not exists xray_overrides jsonb not null default '{}'::jsonb;

create table if not exists public.journal_entries (
  id text primary key,
  date date not null,
  category text not null check (category in ('distinction', 'certification', 'project', 'academic')),
  title_fr text not null,
  title_en text not null,
  summary_fr text not null,
  summary_en text not null,
  source_fr text not null,
  source_en text not null,
  status text not null default 'draft' check (status in ('published', 'draft', 'archived')),
  updated_at timestamptz not null default now()
);

alter table public.journal_entries enable row level security;

drop policy if exists "Public can read published journal entries" on public.journal_entries;
create policy "Public can read published journal entries"
  on public.journal_entries
  for select
  to anon, authenticated
  using (status = 'published');

drop policy if exists "Admin full access on journal entries" on public.journal_entries;
create policy "Admin full access on journal entries"
  on public.journal_entries
  for all
  to authenticated
  using (public.is_portfolio_admin())
  with check (public.is_portfolio_admin());
