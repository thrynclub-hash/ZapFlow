-- ZapFlow — Evolução Multi-Vertical, Onboarding & Multiusuário (RBAC)
-- 100% aditivo e seguro para rodar em produção sem quebrar clientes atuais.

-- 1. Terminologia personalizada e status de onboarding em `clients`
alter table public.clients
  add column if not exists terminology jsonb not null default '{}'::jsonb,
  add column if not exists onboarding_completed boolean not null default false;

-- 2. Base para Multiusuário e Permissões por Empresa (RBAC)
create table if not exists public.client_members (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references public.clients(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null default 'attendant' check (role in ('owner', 'manager', 'attendant', 'finance', 'reception')),
  name text,
  email text,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  unique (client_id, user_id)
);

alter table public.client_members enable row level security;

drop policy if exists "client_members_select_own_tenant" on public.client_members;
create policy "client_members_select_own_tenant"
  on public.client_members
  for select
  using (
    client_id = public.my_client_id()
    or exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin')
  );

drop policy if exists "client_members_manage_owner_or_admin" on public.client_members;
create policy "client_members_manage_owner_or_admin"
  on public.client_members
  for all
  using (
    exists (
      select 1 from public.client_members cm
      where cm.client_id = client_members.client_id
        and cm.user_id = auth.uid()
        and cm.role in ('owner', 'manager')
        and cm.active = true
    )
    or exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin')
  );
