-- ZapArte — Chaves de API pública (2026-12-22)
-- Cada cliente pode criar chaves (hash SHA-256) pra chamar a edge
-- function public-api com o sistema dele (enviar texto, listar
-- conversas). A chave em texto claro aparece UMA vez na criação;
-- no banco fica só o hash. Rode no SQL Editor do Supabase.

create table if not exists api_keys (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references clients(id) on delete cascade,
  name text not null,
  key_prefix text not null, -- início da chave, só pra identificar na lista
  key_hash text not null unique, -- SHA-256 hex da chave completa
  created_at timestamptz not null default now(),
  last_used_at timestamptz,
  revoked_at timestamptz
);

create index if not exists api_keys_client_id_idx on api_keys(client_id);
create index if not exists api_keys_hash_idx on api_keys(key_hash);

alter table api_keys enable row level security;

drop policy if exists "Api keys own" on api_keys;
create policy "Api keys own" on api_keys for select using (client_id = my_client_id());
drop policy if exists "Api keys own insert" on api_keys;
create policy "Api keys own insert" on api_keys for insert with check (client_id = my_client_id());
drop policy if exists "Api keys own update" on api_keys;
create policy "Api keys own update" on api_keys for update using (client_id = my_client_id()) with check (client_id = my_client_id());
drop policy if exists "Admin all api_keys" on api_keys;
create policy "Admin all api_keys" on api_keys for all using (is_admin()) with check (is_admin());
