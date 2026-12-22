// ZapFlow — Webhook de mensagens recebidas (Z-API "on-message-received")
// Deploy: supabase functions deploy zapi-webhook --no-verify-jwt
// (público de propósito — quem chama é o servidor da Z-API, não o navegador
// de ninguém; validado formato oficial em developer.z-api.io/webhooks/on-message-received)
//
// Configurar no painel da Z-API, por instância:
//   PUT https://api.z-api.io/instances/{instanceId}/token/{token}/update-webhook-received
//   body: { "value": "https://bhiggyigsrqfabqhutne.functions.supabase.co/zapi-webhook" }
// (ou pelo próprio painel visual da Z-API, campo "Webhook ao receber")
//
// O que faz:
//  1. Loga TODA mensagem recebida em inbound_messages (isso é o que
//     permite follow-up saber "esse contato já respondeu" e destrava
//     a condição has_replied nas automações).
//  2. Roda o mini-fluxo "EU QUERO" -> pergunta turno -> confirma ->
//     notifica o número interno (reply_flows.notify_phone), usando
//     conversation_states como máquina de estado (já existe e já tem
//     RLS correta desde supabase_security_fixes.sql). Esse fluxo é ÚNICO
//     por cliente (reply_flows, 1 linha por client_id) — nasceu pensado
//     pra Clínica Hassum (agendamento de consulta, pergunta manhã/tarde).
//  3. Todo envio feito por este webhook passa pelo mesmo limite diário
//     por número (client_numbers.daily_send_cap ?? DAILY_CAP) que o resto
//     do sistema, e respeita "Número ativo" (number.active === false).
//  4. Detecta clique em botão de resposta rápida (campaigns.quick_replies,
//     2026-07-03) e executa a ação configurada pro botão. Ações disponíveis:
//     send_message (2026-07-16, mensagem livre definida na própria
//     campanha — pra clientes como a Sodie que não usam o fluxo de
//     agendamento da Hassum), trigger_flow (o fluxo manhã/tarde acima),
//     stop_followup, opt_out, ou ask_choice (2ª pergunta com novos botões).
//     O FORMATO DO PAYLOAD de clique de botão da Z-API NÃO foi validado ao
//     vivo nesta sessão (nenhum número real ligado ainda) — o código abaixo
//     tenta os formatos documentados publicamente (buttonsResponseMessage /
//     listResponseMessage) e cai de volta pro fluxo de texto normal se não
//     reconhecer o payload. Vale conferir o payload real (console.log já
//     deixado abaixo) assim que o primeiro clique de botão acontecer de
//     verdade, e ajustar extractButtonReply() se o formato divergir.

import { createClient } from "jsr:@supabase/supabase-js@2";

const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const supabase = createClient(supabaseUrl, serviceRoleKey);

const ZAPI_BASE = "https://api.z-api.io/instances";
const DAILY_CAP = 100;
// Token de Segurança da Conta (Z-API Dashboard > Segurança) — ver nota
// detalhada em zapi-status/index.ts. Header Client-Token != token de instância.
const ZAPI_CLIENT_TOKEN = Deno.env.get("ZAPI_CLIENT_TOKEN") ?? "";

// Verificação leve de autenticidade do webhook (2026-07-03) — OPCIONAL, só
// entra em vigor se a env var ZAPI_WEBHOOK_SECRET estiver configurada. Sem
// ela, o comportamento é IDÊNTICO a antes (qualquer chamada é aceita, como
// sempre foi) — não quebra nada que já está funcionando.
//
// Por quê: sem isso, QUALQUER UM que descubra esta URL pode chamar o
// webhook fingindo ser a Z-API — isso poderia gastar o orçamento diário de
// envio do número (100/dia) com respostas automáticas falsas, ou forçar
// opt-out de contatos reais. Z-API (nos planos usados aqui) não assina os
// webhooks que manda, então um segredo na própria URL é a defesa prática
// disponível — pra ativar, defina ZAPI_WEBHOOK_SECRET nas envs da function
// (Supabase Dashboard > Edge Functions > zapi-webhook > Secrets) E atualize
// a URL cadastrada no painel da Z-API ("Webhook ao receber") pra incluir
// "?token=SEU_SEGREDO" no final — sem isso, a Z-API vai levar 401 e as
// mensagens param de ser processadas.
// Verificação OBRIGATÓRIA de autenticidade do webhook (fail-closed).
// Defina ZAPI_WEBHOOK_SECRET nas Secrets da function e inclua ?token=SEU_SEGREDO
// na URL configurada no painel da Z-API ("Webhook ao receber").
const WEBHOOK_SECRET = Deno.env.get("ZAPI_WEBHOOK_SECRET");
function isAuthorizedWebhookCall(req: Request): boolean {
  if (!WEBHOOK_SECRET) {
    console.error("zapi-webhook: ZAPI_WEBHOOK_SECRET não configurado — bloqueando chamada (fail-closed).");
    return false;
  }
  const provided = new URL(req.url).searchParams.get("token") || req.headers.get("x-webhook-secret") || "";
  return provided.length > 0 && provided === WEBHOOK_SECRET;
}

// Ver nota completa em send-message/index.ts (mesmo bug, corrigido 2026-07-06):
// número BR sem código do país (10 ou 11 dígitos) precisa do "55" na frente,
// não só quando começa com "0".
function formatPhone(phone: string): string {
  let digits = phone.replace(/\D/g, "");
  if (digits.startsWith("0")) digits = digits.replace(/^0+/, "");
  if (digits.length === 10 || digits.length === 11) digits = "55" + digits;
  return digits;
}

function normalize(text: string): string {
  return (text || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "") // remove acentos (combining marks pós-NFD)
    .replace(/[^a-z0-9\s]/g, "")
    .trim();
}

// Casa pelos últimos 8 dígitos — cobre variações de DDI (55) e do 9º dígito
function last8(phone: string): string {
  const digits = (phone || "").replace(/\D/g, "");
  return digits.slice(-8);
}

// Mesma ressalva de run-automations/index.ts (sendButtonMessage): formato
// NÃO validado ao vivo, segue a documentação pública da Z-API. Duplicado
// aqui (em vez de importado) porque cada Supabase Edge Function neste
// projeto é publicada isoladamente, sem pasta `_shared` — mesmo padrão já
// usado no resto do arquivo (formatPhone, normalize, etc. também são
// próprios de cada function).
// Recebe o `number` inteiro (não só id/instanceId/token) desde
// 2026-07-15 — precisa de `number.daily_send_cap` pra respeitar o teto
// REAL por número (ver nota grande em run-automations/index.ts sobre o
// bug do "50/dia" da Hassum: o antigo DAILY_CAP fixo era compartilhado
// por TODOS os números, então nenhum cliente conseguia configurar um
// teto mais baixo de verdade pro próprio número).
async function sendButtonMessage(
  number: any,
  phone: string,
  message: string,
  buttons: Array<{ id: string; label: string }>,
) {
  // Bug real encontrado junto (2026-07-15): desativar "Número ativo" no
  // admin nunca era checado em lugar nenhum — resposta automática
  // continuava saindo de um número que o admin tinha marcado inativo.
  if (number.active === false) {
    console.warn(`Número ${number.id} está inativo — mensagem com botões não enviada.`);
    return false;
  }
  // Mesmo orçamento diário do número que todo o resto do sistema usa
  // (try_consume_daily_send_budget) — uma resposta automática com botões
  // não pode furar o limite anti-bloqueio.
  const dailyCap = number.daily_send_cap ?? DAILY_CAP;
  const { data: allowed } = await supabase.rpc("try_consume_daily_send_budget", { p_number_id: number.id, p_daily_cap: dailyCap });
  if (!allowed) {
    console.warn(`Limite diário (${dailyCap}) atingido para número ${number.id}, mensagem com botões não enviada agora.`);
    return false;
  }
  const res = await fetch(`${ZAPI_BASE}/${number.zapi_instance_id}/token/${number.zapi_token}/send-button-list`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "Client-Token": ZAPI_CLIENT_TOKEN },
    body: JSON.stringify({
      phone: formatPhone(phone),
      message,
      buttonList: { buttons: buttons.map((b) => ({ id: b.id, label: b.label })) },
    }),
  });
  if (!res.ok) console.error("Erro ao enviar mensagem com botões:", await res.text().catch(() => ""));
  return res.ok;
}

async function sendViaBudget(number: any, phone: string, message: string) {
  if (number.active === false) {
    console.warn(`Número ${number.id} está inativo — resposta automática não enviada.`);
    return false;
  }
  const dailyCap = number.daily_send_cap ?? DAILY_CAP;
  const { data: allowed } = await supabase.rpc("try_consume_daily_send_budget", { p_number_id: number.id, p_daily_cap: dailyCap });
  if (!allowed) {
    console.warn(`Limite diário (${dailyCap}) atingido para número ${number.id}, resposta automática não enviada agora.`);
    return false;
  }
  const res = await fetch(`${ZAPI_BASE}/${number.zapi_instance_id}/token/${number.zapi_token}/send-text`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "Client-Token": ZAPI_CLIENT_TOKEN },
    body: JSON.stringify({ phone: formatPhone(phone), message }),
  });
  if (!res.ok) console.error("Erro ao enviar resposta automática:", await res.text().catch(() => ""));
  return res.ok;
}

// Descadastro completo — reusado tanto pela palavra-chave (PARAR/SAIR/...)
// quanto por um botão configurado com action='opt_out'.
// Fase 2, Phase 5 (CRM-02): atualiza o lifecycle do contato numa interação
// real recebida. Novo/Dormindo -> Ativo é INSTANTÂNEO aqui (o decaimento
// Ativo->Dormindo, por N dias sem interação, é um pg_cron job standalone
// separado, não vive aqui). VIP nunca é tocado automaticamente - só manual.
// Nunca mexe em `contacts.status` (gate de envio da V1), coluna separada.
async function touchLifecycle(contact: any) {
  const now = new Date().toISOString();
  const stage = contact.lifecycle_stage ?? "Novo";
  if (stage === "VIP" || stage === "Ativo") {
    await supabase.from("contacts").update({ lifecycle_last_interaction_at: now }).eq("id", contact.id);
    return;
  }
  const reason = stage === "Dormindo" ? "reativado por nova interação" : "primeira interação real";
  await supabase.from("contacts").update({ lifecycle_stage: "Ativo", lifecycle_last_interaction_at: now }).eq("id", contact.id);
  await supabase.from("contact_lifecycle_log").insert({
    contact_id: contact.id, client_id: contact.client_id, from_stage: stage, to_stage: "Ativo", reason,
  });
}

async function optOutContact(contact: any, number: any) {
  const tags = new Set(contact.tags ?? []);
  tags.add("Descadastrado");
  await supabase.from("contacts").update({ status: "Inativo", tags: Array.from(tags) }).eq("id", contact.id);
  await sendViaBudget(
    number, contact.phone,
    "Combinado! Você não vai mais receber nossas mensagens. Se mudar de ideia, é só chamar por aqui de novo a qualquer momento.",
  );
}

// Tenta reconhecer um clique em botão de resposta rápida (send-button-list)
// nos formatos documentados publicamente da Z-API. NÃO VALIDADO AO VIVO —
// ver comentário no topo do arquivo. Retorna null se o payload não bater
// com nenhum dos formatos conhecidos (nesse caso, o fluxo de texto normal
// segue tratando o payload, sem quebrar nada do que já funcionava).
function extractButtonReply(payload: any): { buttonId: string | null; text: string | null } | null {
  const buttonsResp = payload?.buttonsResponseMessage;
  if (buttonsResp) {
    return { buttonId: buttonsResp.buttonId ?? null, text: buttonsResp.message ?? null };
  }
  const listResp = payload?.listResponseMessage;
  if (listResp) {
    return { buttonId: listResp.selectedRowId ?? listResp.buttonId ?? null, text: listResp.title ?? listResp.message ?? null };
  }
  return null;
}

Deno.serve(async (req: Request) => {
  try {
    if (!isAuthorizedWebhookCall(req)) {
      return new Response(JSON.stringify({ ok: false, error: "unauthorized" }), { status: 401, headers: { "Content-Type": "application/json" } });
    }

    const payload = await req.json().catch(() => ({}));

    // Ignora eventos que não são mensagem de texto recebida de verdade
    if (payload.type !== "ReceivedCallback" || payload.fromMe || payload.isGroup) {
      return new Response(JSON.stringify({ ok: true, ignored: true }), { headers: { "Content-Type": "application/json" } });
    }
    // Clique em botão de resposta rápida (se for esse o tipo de payload) —
    // ver extractButtonReply() e o aviso de "não validado ao vivo" no topo
    // do arquivo. Se não for um clique de botão reconhecido, buttonReply
    // fica null e tudo segue exatamente como antes (texto normal).
    const buttonReply = extractButtonReply(payload);
    const inboundText = buttonReply?.text || payload.text?.message;
    const inboundPhone = payload.phone;
    const instanceId = payload.instanceId;
    if (!inboundText || !inboundPhone || !instanceId) {
      return new Response(JSON.stringify({ ok: true, ignored: true, reason: "payload sem texto/phone/instanceId" }), { headers: { "Content-Type": "application/json" } });
    }

    const { data: number } = await supabase.from("client_numbers").select("*").eq("zapi_instance_id", instanceId).single();
    if (!number) {
      return new Response(JSON.stringify({ ok: true, ignored: true, reason: "instanceId não corresponde a nenhum número cadastrado" }), { headers: { "Content-Type": "application/json" } });
    }

    // Match do contato pelos últimos 8 dígitos (tolera 55/9º dígito)
    const { data: candidates } = await supabase.from("contacts").select("*").eq("client_id", number.client_id);
    const contact = (candidates ?? []).find((c: any) => last8(c.phone) === last8(inboundPhone));

    // Campanha mais recente enviada a este contato (pra associar o estado da
    // conversa, resolver a ação configurada do botão clicado, E — desde
    // 2026-07-13 — gravar de qual campanha essa resposta veio. Movido pra
    // ANTES do insert de inbound_messages (antes só era calculado depois,
    // só pro fluxo) porque a tela Conversas precisa filtrar "só resposta de
    // campanha de verdade" sem recalcular isso a cada carregamento — pedido
    // do Leonardo depois de ver gente que mandou mensagem avulsa (nunca
    // recebeu nenhuma campanha) aparecendo misturada com quem respondeu a
    // Semana 1 de verdade.
    let campaignId: string | null = null;
    if (contact) {
      const { data: lastLog } = await supabase
        .from("message_logs")
        .select("campaign_id, sent_at")
        .eq("contact_id", contact.id)
        .eq("status", "sent")
        .order("sent_at", { ascending: false })
        .limit(1)
        .maybeSingle();
      campaignId = lastLog?.campaign_id ?? null;
    }

    // 1. Loga sempre — mesmo sem contato reconhecido, mesmo sem match de
    // fluxo, mesmo sem campanha de origem (campaign_id fica null nesses
    // casos — mensagem avulsa, não é resposta a nada que mandamos). Isso
    // vale IGUAL pra clique de botão: é o que garante que o follow-up
    // automático nunca dispara pra quem já interagiu (ver
    // processFollowUpCampaigns em run-automations, que checa inbound_messages
    // desde o envio da campanha-base) — independente da ação configurada
    // pro botão, tocar em qualquer um deles já conta como resposta.
    await supabase.from("inbound_messages").insert({
      client_id: number.client_id,
      contact_id: contact?.id ?? null,
      campaign_id: campaignId,
      number_id: number.id,
      phone: inboundPhone,
      message: inboundText,
    });

    if (!contact) {
      return new Response(JSON.stringify({ ok: true, logged: true, contact_matched: false }), { headers: { "Content-Type": "application/json" } });
    }

    await touchLifecycle(contact);

    const normalizedText = normalize(inboundText);

    // 2a. Resposta a uma sub-pergunta de "ask_choice" (2026-07-03) — se o
    // contato já estava esperando escolher entre as sub-opções (ver
    // conversation_states.state === "awaiting_choice" abaixo), este clique é
    // a resposta a ISSO, não um clique novo nos botões principais da
    // campanha. Checado ANTES do matching normal de quick_replies pra não
    // confundir os dois níveis.
    if (buttonReply && campaignId) {
      const { data: choiceState } = await supabase
        .from("conversation_states")
        .select("*")
        .eq("contact_id", contact.id)
        .eq("campaign_id", campaignId)
        .eq("state", "awaiting_choice")
        .maybeSingle();

      if (choiceState) {
        const { data: sourceCampaign } = await supabase.from("campaigns").select("quick_replies").eq("id", campaignId).maybeSingle();
        const topOptions: Array<{ id: string; label: string; action: string; question?: string; options?: Array<{ id: string; label: string }> }> =
          Array.isArray(sourceCampaign?.quick_replies) ? sourceCampaign.quick_replies : [];
        const askChoiceOption = topOptions.find((o) => o.action === "ask_choice" && Array.isArray(o.options));
        const subMatch = askChoiceOption?.options?.find(
          (o) => (buttonReply.buttonId && o.id === buttonReply.buttonId) || (buttonReply.text && o.label === buttonReply.text),
        );

        if (subMatch) {
          // Bug real corrigido em 2026-07-14: conversation_states nunca teve
          // constraint UNIQUE(contact_id, campaign_id) até agora — os
          // upserts/updates falhavam 100% das vezes, em silêncio (supabase-js
          // não lança exceção, só devolve {error}), porque nada aqui checava
          // o retorno. A pergunta era enviada normalmente, mas o estado
          // nunca salvava, e a resposta seguinte da pessoa nunca era
          // processada. Agora todo write nesta tabela loga erro se acontecer
          // de novo — não bloqueia o fluxo (mensagem continua sendo
          // mandada), mas fica visível nos logs da function em vez de sumir.
          const { error: stateErr } = await supabase.from("conversation_states").update({ state: "confirmed", preference: subMatch.label, updated_at: new Date().toISOString() })
            .eq("contact_id", contact.id).eq("campaign_id", campaignId);
          if (stateErr) console.error("Erro ao atualizar conversation_states (ask_choice confirmed):", stateErr);

          await sendViaBudget(
            number, contact.phone,
            "Combinado! Já anotamos e alguém vai te chamar por aqui pra continuar.",
          );

          const { data: flowForNotify } = await supabase.from("reply_flows").select("notify_phone").eq("client_id", number.client_id).maybeSingle();
          if (flowForNotify?.notify_phone) {
            const notifyMsg = `🔔 Escolha via botão:\n${contact.name}\n${contact.phone}\nEscolheu: ${subMatch.label}`;
            await sendViaBudget(number, flowForNotify.notify_phone, notifyMsg);
          } else {
            console.warn(`reply_flows.notify_phone não configurado para client_id=${number.client_id} — notificação de escolha não enviada.`);
          }
          return new Response(JSON.stringify({ ok: true, logged: true, contact_matched: true, button_action: "ask_choice_answered", choice: subMatch.label }), { headers: { "Content-Type": "application/json" } });
        }
        // Clique não bateu com nenhuma sub-opção conhecida (ex: pessoa
        // digitou texto livre em vez de tocar num botão) — cai pro fluxo
        // normal abaixo, sem travar a conversa.
      }
    }

    // 2b. Ação configurada do botão clicado (campaigns.quick_replies) — tem
    // prioridade sobre o resto do fluxo, porque é uma escolha explícita e
    // sem ambiguidade da pessoa (diferente de tentar adivinhar por palavra-chave).
    let forceTriggerFlow = false;
    if (buttonReply && campaignId) {
      const { data: sourceCampaign } = await supabase.from("campaigns").select("quick_replies").eq("id", campaignId).maybeSingle();
      const options: Array<{ id: string; label: string; action: string; message?: string; notify?: boolean; question?: string; options?: Array<{ id: string; label: string }> }> =
        Array.isArray(sourceCampaign?.quick_replies) ? sourceCampaign.quick_replies : [];
      const matched = options.find((o) => (buttonReply.buttonId && o.id === buttonReply.buttonId) || (buttonReply.text && o.label === buttonReply.text));

      if (matched?.action === "opt_out" && contact.status === "Ativo") {
        await optOutContact(contact, number);
        return new Response(JSON.stringify({ ok: true, logged: true, contact_matched: true, button_action: "opt_out" }), { headers: { "Content-Type": "application/json" } });
      }
      if (matched?.action === "stop_followup") {
        // O follow-up já para sozinho por causa do insert em inbound_messages
        // acima (ver comentário lá) — aqui só confirma pro contato.
        await sendViaBudget(
          number, contact.phone,
          "Combinado! Você não vai mais receber esse tipo de mensagem.",
        );
        return new Response(JSON.stringify({ ok: true, logged: true, contact_matched: true, button_action: "stop_followup" }), { headers: { "Content-Type": "application/json" } });
      }
      // send_message (2026-07-16) — mensagem livre definida na própria
      // campanha, sem depender do fluxo de agendamento manhã/tarde de
      // reply_flows (esse é único por cliente e nasceu pra Clínica Hassum;
      // clientes como a Sodie não têm esse fluxo configurado e precisam
      // de uma resposta própria por campanha/botão). Opcionalmente também
      // notifica o WhatsApp interno, reusando reply_flows.notify_phone —
      // mesmo número já usado pelas notificações de trigger_flow/ask_choice.
      if (matched?.action === "send_message" && matched.message) {
        await sendViaBudget(number, contact.phone, matched.message);
        if (matched.notify) {
          const { data: flowForNotify } = await supabase.from("reply_flows").select("notify_phone").eq("client_id", number.client_id).maybeSingle();
          if (flowForNotify?.notify_phone) {
            const notifyMsg = `🔔 Resposta via botão:\n${contact.name}\n${contact.phone}\nTocou: "${matched.label}"`;
            await sendViaBudget(number, flowForNotify.notify_phone, notifyMsg);
          } else {
            console.warn(`reply_flows.notify_phone não configurado para client_id=${number.client_id} — notificação de botão não enviada.`);
          }
        }
        return new Response(JSON.stringify({ ok: true, logged: true, contact_matched: true, button_action: "send_message" }), { headers: { "Content-Type": "application/json" } });
      }
      if (matched?.action === "ask_choice" && matched.question && Array.isArray(matched.options) && matched.options.length > 0) {
        // Manda a 2ª pergunta com as sub-opções como botões, e marca que
        // este contato está esperando escolher uma delas (ver 2a acima).
        const { error: awaitingChoiceErr } = await supabase.from("conversation_states").upsert(
          { client_id: number.client_id, contact_id: contact.id, campaign_id: campaignId, state: "awaiting_choice", updated_at: new Date().toISOString() },
          { onConflict: "contact_id,campaign_id" },
        );
        if (awaitingChoiceErr) console.error("Erro ao salvar conversation_states (awaiting_choice):", awaitingChoiceErr);
        await sendButtonMessage(number, contact.phone, matched.question, matched.options);
        return new Response(JSON.stringify({ ok: true, logged: true, contact_matched: true, button_action: "ask_choice_asked" }), { headers: { "Content-Type": "application/json" } });
      }
      if (matched?.action === "trigger_flow") forceTriggerFlow = true;
    }

    // 3. Opt-out — pedido pra sair da lista, por texto digitado (prioridade
    // sobre o resto do fluxo de texto, adicionado em 2026-07-03): antes
    // disso, quem respondia "PARAR"/"SAIR" só ficava logado em
    // inbound_messages e continuava recebendo as próximas campanhas
    // normalmente — provável maior gatilho real de denúncia/bloqueio de
    // número no WhatsApp (mais do que volume puro).
    // Lista ampliada em 2026-07-15 (caso real: Débora Lorenzo, cliente da
    // Hassum, escreveu "Não quero receber promoções da clinica!" — frase
    // natural que NENHUMA das keywords antigas cobria; só não gerou
    // problema porque alguém viu a mensagem na tela Conversas e
    // descadastrou na mão). Continua sendo lista de substring (não regex
    // solto) de propósito — falso positivo aqui (desinscrever quem não
    // pediu) é pior que falso negativo (alguém aparecer na tela Conversas
    // pra ação manual, que já é o fallback existente).
    const OPT_OUT_KEYWORDS = [
      "parar", "sair", "descadastrar", "cancelar", "remover", "stop", "unsubscribe",
      "nao quero mais", "nao quero receber", "nao quero essas mensagens", "nao quero essa mensagem",
      "nao quero mensagem", "nao quero promocao", "nao quero promocoes",
      "pare de mandar", "pare de enviar", "para de mandar", "para de enviar",
      "nao mandem mais", "nao me mandem mais", "nao enviem mais",
      "tira meu numero", "tira meu contato", "retira meu numero", "retire meu contato",
      "remove meu numero", "remova meu contato",
    ];
    const isOptOut = !buttonReply && OPT_OUT_KEYWORDS.some((k) => normalizedText === k || normalizedText.includes(k));
    if (isOptOut && contact.status === "Ativo") {
      await optOutContact(contact, number);
      return new Response(JSON.stringify({ ok: true, logged: true, contact_matched: true, opted_out: true }), { headers: { "Content-Type": "application/json" } });
    }

    // 3.5. Agente de IA (módulo opcional, reforma ERP+IA 2026-11-07) —
    // SUBSTITUI inteiro o fluxo de regra abaixo quando o cliente tem
    // modules.ia_agent=true. Clientes sem o módulo (Hassum/Sodie hoje,
    // modules={} default) seguem exatamente como sempre seguiram.
    const { data: clientRow } = await supabase.from("clients").select("modules").eq("id", number.client_id).single();
    if (clientRow?.modules?.ia_agent === true) {
      // Pausa da IA neste contato (intervenção humana pelo Conversas):
      // não chama o modelo; a conversa fica pro atendimento manual.
      if (contact.ai_paused_until && new Date(contact.ai_paused_until) > new Date()) {
        return new Response(JSON.stringify({ ok: true, logged: true, contact_matched: true, handled_by: "ia_paused" }), { headers: { "Content-Type": "application/json" } });
      }
      const aiRes = await fetch(`${supabaseUrl}/functions/v1/ai-agent`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${serviceRoleKey}` },
        body: JSON.stringify({ client_id: number.client_id, number, contact, message: inboundText }),
      });
      if (!aiRes.ok) console.error("zapi-webhook: ai-agent falhou:", await aiRes.text().catch(() => ""));
      return new Response(JSON.stringify({ ok: true, logged: true, contact_matched: true, handled_by: "ia_agent" }), { headers: { "Content-Type": "application/json" } });
    }

    // 4. Fluxo "EU QUERO" (se habilitado para este cliente)
    const { data: flowRow } = await supabase.from("reply_flows").select("*").eq("client_id", number.client_id).maybeSingle();
    const flow = flowRow || {};
    // Sem early-return por flow.enabled: a config POR CAMPANHA (2026-12-22)
    // pode existir mesmo sem fluxo global. O reply_flows global fica de
    // fallback pras campanhas antigas já enviadas.

    // Config efetiva: a campanha do botão tocado (ou a mais recente enviada
    // a este contato em 14 dias) manda quando tem palavra-chave própria.
    let effectiveFlow = flow;
    {
      let flowCampaignId = campaignId;
      if (!flowCampaignId) {
        const since14d = new Date(Date.now() - 14 * 86400000).toISOString();
        const { data: lastLog } = await supabase.from("message_logs").select("campaign_id").eq("client_id", number.client_id).eq("contact_id", contact.id).eq("status", "sent").gte("created_at", since14d).order("created_at", { ascending: false }).limit(1).maybeSingle();
        flowCampaignId = lastLog?.campaign_id || null;
      }
      if (flowCampaignId) {
        const { data: fc } = await supabase.from("campaigns").select("trigger_keyword, trigger_ask_message, trigger_confirm_message, trigger_notify_phone").eq("id", flowCampaignId).maybeSingle();
        if (fc?.trigger_keyword) {
          effectiveFlow = {
            ...flow,
            trigger_keyword: fc.trigger_keyword,
            ask_period_message: fc.trigger_ask_message || flow.ask_period_message,
            confirm_message: fc.trigger_confirm_message || flow.confirm_message,
            notify_phone: fc.trigger_notify_phone || flow.notify_phone,
          };
        }
      }
    }

    // trigger_keyword pode conter várias variações separadas por vírgula
    // (ex: "eu quero, quero, eu qro, qro, bora, quero sim, pode ser") —
    // qualquer uma delas dispara o fluxo. Pedido do usuário: reconhecer
    // "EU QUERO" ou alguma variação, não só o texto exato. Um botão com
    // action='trigger_flow' também dispara, mesmo que o texto do botão não
    // bata com nenhuma keyword configurada (forceTriggerFlow).
    const keywordVariants = (effectiveFlow.trigger_keyword || "eu quero")
      .split(",")
      .map((k: string) => normalize(k))
      .filter((k: string) => k.length > 0);
    // Bug real corrigido em 2026-07-06: variantes genéricas e curtas ("ok",
    // "isso", "com certeza") batiam via .includes() em QUALQUER mensagem que
    // mencionasse essas palavras de passagem — um cliente escreveu uma frase
    // longa explicando que estava em outro estado ("...estou em MtS."), que
    // só por conter "ok" no meio disparou o fluxo de agendamento por engano.
    // Agora só dispara se a mensagem inteira for curta (resposta direta tipo
    // "Sim", "Bora", "Ok", "Quero sim" — até 5 palavras), não um parágrafo
    // que por acaso contém uma dessas palavras.
    const wordCount = normalizedText.split(/\s+/).filter(Boolean).length;
    // Trava anti-"eu quero" acidental (2026-12-22): a palavra-gatilho só
    // dispara se este contato recebeu campanha nos últimos 14 dias (ou a
    // mensagem veio de uma campanha/botão). Fora desse contexto a conversa
    // segue normal — "eu quero" solto não vira agendamento nem briga com a IA.
    let recentCampaignSent = !!campaignId;
    if (!recentCampaignSent) {
      const since14d = new Date(Date.now() - 14 * 86400000).toISOString();
      const { data: recentLog } = await supabase.from("message_logs").select("id").eq("client_id", number.client_id).eq("contact_id", contact.id).eq("status", "sent").gte("created_at", since14d).limit(1);
      recentCampaignSent = !!recentLog?.length;
    }
    const matchesKeyword = (forceTriggerFlow || !!effectiveFlow.trigger_keyword) && (forceTriggerFlow || (recentCampaignSent && wordCount <= 5 && keywordVariants.some((k: string) => normalizedText.includes(k))));

    const { data: state } = await supabase
      .from("conversation_states")
      .select("*")
      .eq("contact_id", contact.id)
      .eq("campaign_id", campaignId)
      .maybeSingle();

    if (matchesKeyword && (!state || state.state === "initial")) {
      const { error: askedScheduleErr } = await supabase.from("conversation_states").upsert(
        { client_id: number.client_id, contact_id: contact.id, campaign_id: campaignId, state: "asked_schedule", updated_at: new Date().toISOString() },
        { onConflict: "contact_id,campaign_id" },
      );
      if (askedScheduleErr) console.error("Erro ao salvar conversation_states (asked_schedule):", askedScheduleErr);
      const msg = (effectiveFlow.ask_period_message || "").replace("{{nome}}", contact.name || "");
      await sendViaBudget(number, contact.phone, msg);
      return new Response(JSON.stringify({ ok: true, step: "asked_schedule" }), { headers: { "Content-Type": "application/json" } });
    }

    if (state?.state === "asked_schedule") {
      let preference: string | null = null;
      if (normalizedText.includes("manh")) preference = "manha";
      else if (normalizedText.includes("tard")) preference = "tarde";

      if (preference) {
        const { error: confirmedErr } = await supabase.from("conversation_states").update({ state: "confirmed", preference, updated_at: new Date().toISOString() })
          .eq("contact_id", contact.id).eq("campaign_id", campaignId);
        if (confirmedErr) console.error("Erro ao atualizar conversation_states (confirmed):", confirmedErr);

        await sendViaBudget(number, contact.phone, effectiveFlow.confirm_message || "");

        if (effectiveFlow.notify_phone) {
          const turnoLabel = preference === "manha" ? "manhã" : "tarde";
          const notifyMsg = `🔔 Novo agendamento pelo WhatsApp:\n${contact.name}\n${contact.phone}\nTurno: ${turnoLabel}`;
          await sendViaBudget(number, effectiveFlow.notify_phone, notifyMsg);
        } else {
          console.warn(`reply_flows.notify_phone não configurado para client_id=${number.client_id} — notificação interna não enviada.`);
        }
        return new Response(JSON.stringify({ ok: true, step: "confirmed", preference }), { headers: { "Content-Type": "application/json" } });
      }
    }

    // Chegou até aqui = nada reconheceu a mensagem (não é botão, não é
    // "eu quero"/variação, não é opt-out, não é resposta de manhã/tarde
    // esperada). Fica só logada (já com campaign_id resolvido acima) pra
    // conferir na tela Conversas — pedido do Leonardo (2026-07-13) pra NÃO
    // mandar WhatsApp de verdade pro número interno a cada mensagem não
    // reconhecida (isso existiu por um dia; virou ruído no WhatsApp da
    // própria Dra. assim que a tela Conversas ficou pronta pra esse fim).
    return new Response(JSON.stringify({ ok: true, logged: true, contact_matched: true, no_flow_action: true }), { headers: { "Content-Type": "application/json" } });
  } catch (e) {
    console.error("Erro no webhook:", e);
    return new Response(JSON.stringify({ ok: false, error: String(e) }), { status: 500, headers: { "Content-Type": "application/json" } });
  }
});
