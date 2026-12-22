// ZapFlow — recebe eventos da Wiven (pagamento de assinatura confirmado,
// etc) e calcula a comissão do parceiro (split), mas NÃO transfere
// dinheiro sozinho — só registra um repasse pendente em wiven_transfers
// pro admin conferir e enviar pela própria Wiven. Motivo: o endpoint de
// transferência da Wiven e o nome exato dos eventos de webhook não foram
// confirmados (ver notas do Leonardo, 2026-11-09) — isso é dinheiro real,
// não arrisco mover automático em cima de um payload adivinhado.
//
// Deploy: supabase functions deploy wiven-webhook --no-verify-jwt
// (público — quem chama é a Wiven, sem Authorization nosso; a validação
// real é o campo `token` que a Wiven manda no corpo, comparado com
// WIVEN_WEBHOOK_TOKEN).
//
// NÃO TESTADO AO VIVO — nomes de evento (TRANSACTION_*/SUBSCRIPTION_*) e
// o campo exato do valor pago são inferidos da descrição do Leonardo, não
// de um payload real. Primeira chamada de verdade: logar o body inteiro
// (já faz isso abaixo) e ajustar os caminhos de campo se precisar.

import { createClient } from "jsr:@supabase/supabase-js@2";

const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const supabase = createClient(supabaseUrl, serviceRoleKey);

const WIVEN_WEBHOOK_TOKEN = Deno.env.get("WIVEN_WEBHOOK_TOKEN") ?? "";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  try {
    const body = await req.json().catch(() => ({}));
    console.log("wiven-webhook body:", JSON.stringify(body));

    if (!WIVEN_WEBHOOK_TOKEN) {
      // Fail-closed (fase 2): sem secret configurado NINGUÉM passa —
      // antes qualquer chamada era aceita quando o env faltava.
      console.error("wiven-webhook: WIVEN_WEBHOOK_TOKEN não configurada — recusando chamada");
      return new Response(JSON.stringify({ ok: false, error: "webhook não configurado" }), { status: 503, headers: corsHeaders });
    }
    // Aceita o segredo no corpo (padrão atual), na URL (?token=) ou no
    // header x-webhook-secret — assim funciona tanto se o painel da Wiven
    // tiver campo de segredo quanto se só aceitar colar a URL completa.
    const providedToken = body?.token || new URL(req.url).searchParams.get("token") || req.headers.get("x-webhook-secret") || "";
    if (providedToken !== WIVEN_WEBHOOK_TOKEN) {
      return new Response(JSON.stringify({ ok: false, error: "token inválido" }), { status: 401, headers: corsHeaders });
    }

    const event = body?.event || body?.type || "";
    // Nomes conferidos no painel da Wiven (2026-12-21) vêm em português
    // ("Transação paga", "Assinatura renovada"); códigos em inglês
    // (TRANSACTION_PAID etc) também são aceitos. Normaliza acentos/caixa
    // antes de comparar. Só PAGAMENTO CONFIRMADO passa: iniciada/pendente/
    // criada/grátis ficam de fora de propósito (não houve dinheiro ainda).
    const ev = String(event).normalize("NFD").replace(/[̀-ͯ]/g, "").toUpperCase();
    const isPtPayment = ev.includes("TRANSACAO PAGA") || ev.includes("ASSINATURA RENOVADA");
    const isEnPayment = ev.includes("SUBSCRIPTION") || ev.includes("TRANSACTION");
    const isNegative = ["REFUND", "CANCEL", "CHARGED_BACK", "ESTORN", "CONTESTAD", "CHARGEBACK", "EXPIRAD", "REEMBOLS"].some((s) => ev.includes(s));
    const isPaymentConfirmed = typeof event === "string" && (isPtPayment || isEnPayment) && !isNegative;
    if (!isPaymentConfirmed) {
      return new Response(JSON.stringify({ ok: true, ignored: true }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    const identifier: string = body?.identifier || body?.data?.identifier || "";
    const amount: number = Number(body?.value || body?.amount || body?.data?.value || 0);
    const reference: string = body?.id || body?.transaction_id || body?.subscription_id || "";

    // identifier no formato zapflow:<client_id>:plan:<plano>
    const match = identifier.match(/^zapflow:([^:]+):/);
    const clientId = match?.[1];
    if (!clientId || !amount) {
      return new Response(JSON.stringify({ ok: true, ignored: true, reason: "identifier ou valor não reconhecido" }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    const { data: client } = await supabase.from("clients").select("id, reseller_id, plan_billing_cycle_days, status").eq("id", clientId).maybeSingle();

    // Pagamento confirmado → cliente em dia: avança a próxima cobrança
    // pelo ciclo dele (fase 3, 2026-12-21 — antes o webhook só registrava
    // o split e o plan_next_charge_at nunca saía do lugar, marcando o
    // cliente como "atrasado" pra sempre). Roda ANTES do check de
    // parceiro: cliente direto (sem reseller_id) também pagou e também
    // precisa do avanço.
    const cycleDays = Number(client?.plan_billing_cycle_days) || 30;
    const nextCharge = new Date();
    nextCharge.setDate(nextCharge.getDate() + cycleDays);
    await supabase.from("clients").update({
      plan_next_charge_at: nextCharge.toISOString(),
      // Pagamento confirmado de cliente em teste vira cliente ativo.
      ...(client?.status === "trial" ? { status: "active" } : {}),
    }).eq("id", clientId);

    if (!client?.reseller_id) {
      return new Response(JSON.stringify({ ok: true, no_split: true }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    const { data: reseller } = await supabase.from("clients").select("id, commission_pct, wiven_pix_key").eq("id", client.reseller_id).single();
    const commissionPct = Number(reseller?.commission_pct ?? 70);
    const commissionAmount = Math.round(amount * (commissionPct / 100) * 100) / 100;

    // Dedupe: "Transação paga" e "Assinatura renovada" podem disparar pro
    // mesmo pagamento — não registra o repasse do parceiro em dobro.
    if (reference) {
      const { data: dup } = await supabase.from("wiven_transfers").select("id").eq("wiven_reference", reference).maybeSingle();
      if (dup) {
        return new Response(JSON.stringify({ ok: true, duplicate: true }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
      }
    }

    await supabase.from("wiven_transfers").insert({
      reseller_client_id: client.reseller_id,
      source_client_id: clientId,
      wiven_reference: reference || null,
      amount: commissionAmount,
      status: "pending",
      notes: reseller?.wiven_pix_key ? null : "Parceiro sem chave Pix cadastrada — preencher antes de enviar.",
    });

    return new Response(JSON.stringify({ ok: true, commission_amount: commissionAmount }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
  } catch (e) {
    console.error("wiven-webhook erro:", e);
    return new Response(JSON.stringify({ ok: false, error: String(e) }), { status: 500, headers: corsHeaders });
  }
});
