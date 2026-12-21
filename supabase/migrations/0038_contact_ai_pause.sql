-- ZapArte — Pausa da IA por contato (2026-12-21)
-- Padrão ZapGPT: atendente humano assume uma conversa e a IA para
-- naquele contato por 24h (ou até reativar). O zapi-webhook confere
-- esta coluna antes de chamar o ai-agent; AI continua nos demais.
-- Rode no SQL Editor do Supabase. Idempotente.

alter table contacts add column if not exists ai_paused_until timestamptz;

comment on column contacts.ai_paused_until is
  'IA pausada para este contato até este instante (intervenção humana). Null = IA ativa.';
