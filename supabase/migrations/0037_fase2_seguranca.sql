-- ============================================================
-- ZapArte — Fase 2, Migração 1: correções de segurança
-- Data: 2026-12-21. Executar NO SUPABASE DEPOIS de todas as
-- migrações pendentes (fecha os achados do audit).
-- ============================================================

-- ------------------------------------------------------------
-- 1. PROFILES: política "Profile own" era FOR ALL sem WITH CHECK.
--    No Postgres, FOR ALL sem WITH CHECK usa o USING como WITH
--    CHECK — e o USING era só (id = auth.uid()). Resultado: um
--    cliente logado podia UPDATE no PRÓPRIO perfil mudando
--    role = 'admin' (elevação de privilégio) ou client_id pra
--    QUALQUER outro cliente (leitura cross-tenant de tudo).
--    Agora: SELECT separado, UPDATE com WITH CHECK travado e
--    sem INSERT pro cliente (provisionamento usa service role).
-- ------------------------------------------------------------
drop policy if exists "Profile own" on profiles;
drop policy if exists "Admin all profiles" on profiles;

create policy "Profile select own" on profiles
  for select to authenticated
  using (id = auth.uid());

-- my_client_id() é SECURITY DEFINER e lê a snapshot da statement
-- (a linha nova ainda não é visível), então client_id =
-- my_client_id() equivale a "client_id não pode mudar".
create policy "Profile update own" on profiles
  for update to authenticated
  using (id = auth.uid())
  with check (
    id = auth.uid()
    and role = 'client'
    and client_id = my_client_id()
  );

create policy "Admin all profiles" on profiles
  for all to authenticated
  using (is_admin())
  with check (is_admin());

-- ------------------------------------------------------------
-- 2. CLIENT_NUMBERS: zapi_token é CREDENCIAL (a Z-API aceita
--    qualquer request com ele — dá pra mandar mensagem fora do
--    sistema e fora da cobrança). Coluna não pode ser lida pelo
--    browser. Revoke de SELECT no role authenticated e devolve
--    só as colunas seguras. O admin edita o token pela edge
--    function admin-number-secret (ver AdminNumbers.jsx).
--    service_role (edge functions) não é afetado.
-- ------------------------------------------------------------
revoke select on public.client_numbers from authenticated, anon;

grant select (
  id, client_id, label, phone, active, created_at,
  zapi_instance_id, daily_send_cap, warmup_enabled,
  connection_status, last_status_check_at
) on public.client_numbers to authenticated;

-- Observação: UPDATE/INSERT continuam governados só pelas policies
-- RLS ("Admin all numbers") — o cliente nunca escreveu aqui; a
-- revogação acima é só de leitura de coluna.
