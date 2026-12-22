-- ZapArte — Palavra-chave de resposta por CAMPANHA (2026-12-22)
-- Antes a palavra-gatilho e as respostas eram GLOBAIS por cliente
-- (reply_flows, tela em Configurações): qualquer "eu quero" de
-- qualquer conversa disparava o fluxo. Agora cada campanha pode ter
-- a SUA palavra-chave + pergunta + confirmação + WhatsApp de aviso,
-- configurados na criação do disparo (aba Follow-up e botões).
-- O webhook usa a config da campanha que enviou pro contato
-- (recente, 14 dias) ou da campanha do botão tocado; reply_flows
-- continua como fallback pras campanhas antigas já enviadas.
-- Rode no SQL Editor do Supabase (já aplicado via CLI em 2026-12-22).

alter table campaigns add column if not exists trigger_keyword text;
alter table campaigns add column if not exists trigger_ask_message text;
alter table campaigns add column if not exists trigger_confirm_message text;
alter table campaigns add column if not exists trigger_notify_phone text;

comment on column campaigns.trigger_keyword is
  'Palavra(s)-gatilho DESTA campanha (separadas por vírgula). Null = só botões/resposta manual, sem fluxo de palavra-chave.';
