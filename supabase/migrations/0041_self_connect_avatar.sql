-- ZapArte — Auto-conexão de número pelo cliente + foto do agente (2026-12-22)
-- Cliente pode cadastrar o PRÓPRIO número Z-API em Configurações
-- (hoje só admin via Admin > Números). RLS garante client_id próprio;
-- a coluna zapi_token continua FORA do SELECT do browser (0037):
-- gravar é permitido, ler continua bloqueado (status vai pela edge
-- function zapi-status, service role + checagem de dono).
-- Rode no SQL Editor do Supabase (já aplicado via CLI em 2026-12-22).

grant insert, update on public.client_numbers to authenticated;

drop policy if exists "Client insert own numbers" on public.client_numbers;
create policy "Client insert own numbers" on public.client_numbers
  for insert to authenticated
  with check (client_id = my_client_id());

drop policy if exists "Client update own numbers" on public.client_numbers;
create policy "Client update own numbers" on public.client_numbers
  for update to authenticated
  using (client_id = my_client_id())
  with check (client_id = my_client_id());

-- Foto/avatar da atendente no Estúdio (URL pública do Storage)
alter table ai_agent_settings add column if not exists avatar_url text;
