create table public.academy_members (
  email text primary key check (email = lower(btrim(email))),
  role text not null check (role in ('learner', 'mentor', 'candidate')),
  expires_at timestamptz,
  is_active boolean not null default true,
  check ((role = 'candidate') = (expires_at is not null))
);

alter table public.academy_members enable row level security;
revoke all on public.academy_members from public, anon, authenticated;
grant select, insert, update on public.academy_members to service_role;
