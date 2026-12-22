// ZapFlow — Checa status de conexão de um número Z-API (Settings.jsx)
// Deploy: supabase functions deploy zapi-status
//
// BUG DE SEGURANÇA real corrigido em 2026-07-03: Settings.jsx antes fazia
// select('*') em client_numbers (que inclui zapi_token, credencial real da
// Z-API) e chamava a Z-API DIRETO DO NAVEGADOR com esse token — ou seja,
// qualquer cliente logado conseguia abrir o DevTools e pegar o próprio
// zapi_token pra mandar mensagem direto pela Z-API, por fora de TUDO que
// esse sistema construiu (limite diário, opt-out, spintax, message_logs).
// Esta function resolve isso: o navegador manda só o number_id, e o token
// nunca sai do servidor.
//
// Requer JWT do usuário (client ou admin) — por isso SEM --no-verify-jwt,
// diferente dos webhooks públicos (zapi-webhook, mp-webhook).

import { createClient } from "jsr:@supabase/supabase-js@2";

const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const anonKey = Deno.env.get("SUPABASE_ANON_KEY")!;
const ZAPI_BASE = "https://api.z-api.io/instances";
// Token de Segurança da Conta (Z-API Dashboard > Segurança > "Token de
// Segurança da Conta") — descoberto em 2026-07-06 quando o primeiro número
// real (Clínica Hassum) foi pago/conectado: é um token de CONTA, diferente
// do token de instância (client_numbers.zapi_token). O header Client-Token
// precisa ser este, não o token da instância — a Z-API rejeita silenciosamente
// (connected: false / erro genérico) quando esse recurso de segurança da
// conta está ativado e o header vem com o valor errado.
const ZAPI_CLIENT_TOKEN = Deno.env.get("ZAPI_CLIENT_TOKEN") ?? "";

// CORS — descoberto faltando em 2026-07-06: sem isso, o navegador bloqueia a
// chamada real já no preflight OPTIONS (toda invocação aparecia nos logs como
// "OPTIONS | 400", e a requisição POST de verdade nunca chegava a ser enviada
// pelo navegador — por isso continuava "offline" mesmo após corrigir o
// Client-Token). Mesmo padrão já usado em send-message/index.ts.
const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  try {
    // Autenticação: identifica o chamador pelo JWT, mas lê o token pela
    // service role — desde a migration 0037 o SELECT de zapi_token foi
    // revogado do role authenticated (anti-vazamento), então ler com a
    // sessão do usuário falhava sempre. A posse é checada aqui:
    // admin OU dono do número (profiles.client_id = numbers.client_id).
    const authHeader = req.headers.get("Authorization") ?? "";
    const supabaseAsUser = createClient(supabaseUrl, anonKey, {
      global: { headers: { Authorization: authHeader } },
    });
    const { data: { user } } = await supabaseAsUser.auth.getUser();
    if (!user) {
      return new Response(JSON.stringify({ ok: false, error: "não autenticado" }), { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }
    const svc = createClient(supabaseUrl, serviceRoleKey);
    const { data: profile } = await svc.from("profiles").select("role, client_id").eq("id", user.id).maybeSingle();
    if (!profile) {
      return new Response(JSON.stringify({ ok: false, error: "perfil não encontrado" }), { status: 403, headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    const { number_id } = await req.json().catch(() => ({}));
    if (!number_id) {
      return new Response(JSON.stringify({ ok: false, error: "number_id obrigatório" }), { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    const { data: number, error } = await svc
      .from("client_numbers")
      .select("zapi_instance_id, zapi_token, client_id")
      .eq("id", number_id)
      .single();

    if (error || !number || !(profile.role === "admin" || profile.client_id === number.client_id)) {
      return new Response(JSON.stringify({ ok: false, error: "número não encontrado ou sem permissão" }), { status: 404, headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }
    if (!number.zapi_instance_id || !number.zapi_token) {
      return new Response(JSON.stringify({ ok: true, connected: false, reason: "não configurado" }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    const res = await fetch(`${ZAPI_BASE}/${number.zapi_instance_id}/token/${number.zapi_token}/status`, {
      headers: { "Client-Token": ZAPI_CLIENT_TOKEN },
    });
    if (!res.ok) {
      const bodyText = await res.text().catch(() => "");
      // DEBUG temporário (2026-07-06) — diagnosticar por que segue "offline"
      // depois da correção do Client-Token. Ver logs desta function no
      // Dashboard do Supabase. Não loga o token, só status/corpo da resposta.
      console.error("zapi-status: Z-API respondeu não-ok", {
        status: res.status,
        statusText: res.statusText,
        body: bodyText,
        hasClientToken: Boolean(ZAPI_CLIENT_TOKEN),
        clientTokenLength: ZAPI_CLIENT_TOKEN.length,
      });
      await svc.from("client_numbers").update({ connection_status: "disconnected", last_status_check_at: new Date().toISOString() }).eq("id", number_id);
      return new Response(JSON.stringify({ ok: true, connected: false }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }
    const data = await res.json();
    await svc.from("client_numbers").update({ connection_status: data.connected ? "connected" : "disconnected", last_status_check_at: new Date().toISOString() }).eq("id", number_id);
    // Só devolve o que a tela precisa — nunca o token de volta pro navegador.
    return new Response(JSON.stringify({ ok: true, connected: !!data.connected, phone: data.phone }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
  } catch (e) {
    console.error("Erro em zapi-status:", e);
    return new Response(JSON.stringify({ ok: false, error: String(e) }), { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } });
  }
});
