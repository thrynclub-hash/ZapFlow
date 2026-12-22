// ZapArte — Cadastro público (self-service): cria a conta do visitante
// (usuário real de e-mail/senha + cliente em modo teste de 7 dias).
//
// Deploy: supabase functions deploy self-signup --no-verify-jwt
// (público de propósito — é a porta de entrada; proteções: honeypot,
// validação de formato, senha mínima e cliente nasce SEM número
// conectado e SEM cobrança: número só entra pelo admin, então abuso
// não gasta Z-API/IA. Limpeza de cadastros lixo = Admin > Clientes.)
//
// O cliente nasce: plan Starter, status 'trial' (7 dias), módulos
// crm + ia_agent ligados. A cobrança Pix recorrente (Wiven) é ativada
// pelo admin depois — mesmo fluxo dos clientes atuais.

import { createClient } from "jsr:@supabase/supabase-js@2";

const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const adminClient = createClient(supabaseUrl, serviceRoleKey);

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, "Content-Type": "application/json" } });
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  try {
    const body = await req.json().catch(() => ({}));
    const { full_name, business_name, email, password, whatsapp, website } = body || {};

    // Honeypot: campo que só robô preenche
    if (website) return json({ ok: true }); // finge sucesso, não cria nada

    const cleanEmail = String(email || "").trim().toLowerCase();
    const cleanName = String(full_name || "").trim();
    const cleanBusiness = String(business_name || "").trim();
    if (!cleanName || !cleanBusiness) return json({ ok: false, error: "Preencha seu nome e o nome do negócio." }, 400);
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) return json({ ok: false, error: "Digite um e-mail válido." }, 400);
    if (String(password || "").length < 8) return json({ ok: false, error: "A senha precisa de pelo menos 8 caracteres." }, 400);

    const { data: authUser, error: createErr } = await adminClient.auth.admin.createUser({
      email: cleanEmail,
      password: String(password),
      email_confirm: true,
      user_metadata: { full_name: cleanName, whatsapp: String(whatsapp || "") },
    });
    if (createErr || !authUser?.user) {
      const msg = String(createErr?.message || "erro ao criar usuário");
      if (msg.toLowerCase().includes("already") || msg.toLowerCase().includes("registered")) {
        return json({ ok: false, error: "Este e-mail já tem conta — use Entrar com e-mail e senha." }, 409);
      }
      return json({ ok: false, error: msg }, 500);
    }

    const trialEnd = new Date(Date.now() + 7 * 86400000).toISOString();
    const { data: client, error: clientErr } = await adminClient
      .from("clients")
      .insert({
        name: cleanBusiness,
        email: cleanEmail,
        plan: "Starter",
        segment: "",
        vertical: "crm",
        status: "trial",
        modules: { crm: true, ia_agent: true },
        plan_next_charge_at: trialEnd,
        plan_billing_cycle_days: 30,
      })
      .select("id")
      .single();

    if (clientErr || !client) {
      // Não deixa usuário órfão sem cliente/perfil
      await adminClient.auth.admin.deleteUser(authUser.user.id).catch(() => {});
      return json({ ok: false, error: clientErr?.message || "erro ao criar a conta" }, 500);
    }

    const { error: profileErr } = await adminClient.from("profiles").upsert({
      id: authUser.user.id,
      client_id: client.id,
      role: "client",
      full_name: cleanName,
      email: cleanEmail,
    });
    if (profileErr) {
      await adminClient.auth.admin.deleteUser(authUser.user.id).catch(() => {});
      return json({ ok: false, error: profileErr.message }, 500);
    }

    return json({ ok: true });
  } catch (e) {
    console.error("self-signup erro:", e);
    return json({ ok: false, error: String(e) }, 500);
  }
});
