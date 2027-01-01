-- v24.0.0 — Digital Guestbook (moderated-pending) & Live Audience Mode (optional defense sessions)
create table if not exists public.guestbook_entries (
  id uuid primary key default gen_random_uuid(),
  author_name text not null check (char_length(trim(author_name)) between 2 and 60),
  author_role text check (author_role is null or char_length(trim(author_role)) <= 80),
  message text not null check (char_length(trim(message)) between 6 and 400),
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  created_at timestamptz not null default now()
);

alter table public.guestbook_entries enable row level security;

drop policy if exists "guestbook_public_read_approved" on public.guestbook_entries;
create policy "guestbook_public_read_approved"
  on public.guestbook_entries for select using (status = 'approved');

drop policy if exists "guestbook_public_submit_pending" on public.guestbook_entries;
create policy "guestbook_public_submit_pending"
  on public.guestbook_entries for insert with check (status = 'pending');

drop policy if exists "guestbook_admin_all" on public.guestbook_entries;
create policy "guestbook_admin_all"
  on public.guestbook_entries for all
  using (public.is_portfolio_admin()) with check (public.is_portfolio_admin());

create table if not exists public.live_sessions (
  id text primary key,
  title text not null check (char_length(trim(title)) between 3 and 120),
  question text not null check (char_length(trim(question)) between 5 and 240),
  options jsonb not null default '["crisis","inflation","growth","volatility"]'::jsonb,
  is_active boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.live_votes (
  id uuid primary key default gen_random_uuid(),
  session_id text not null references public.live_sessions(id) on delete cascade,
  option_key text not null check (char_length(trim(option_key)) between 1 and 40),
  voter_hash text not null check (char_length(trim(voter_hash)) between 8 and 64),
  created_at timestamptz not null default now(),
  unique (session_id, voter_hash)
);

alter table public.live_sessions enable row level security;
alter table public.live_votes enable row level security;

drop policy if exists "live_sessions_public_read_active" on public.live_sessions;
create policy "live_sessions_public_read_active"
  on public.live_sessions for select using (is_active = true);

drop policy if exists "live_sessions_admin_all" on public.live_sessions;
create policy "live_sessions_admin_all"
  on public.live_sessions for all
  using (public.is_portfolio_admin()) with check (public.is_portfolio_admin());

drop policy if exists "live_votes_public_read_active" on public.live_votes;
create policy "live_votes_public_read_active"
  on public.live_votes for select
  using (exists (select 1 from public.live_sessions s where s.id = session_id and s.is_active = true));

drop policy if exists "live_votes_public_insert_active" on public.live_votes;
create policy "live_votes_public_insert_active"
  on public.live_votes for insert
  with check (exists (select 1 from public.live_sessions s where s.id = session_id and s.is_active = true));

drop policy if exists "live_votes_admin_delete" on public.live_votes;
create policy "live_votes_admin_delete"
  on public.live_votes for delete using (public.is_portfolio_admin());
