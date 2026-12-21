// ZapArte — devolve o zapi_token de um número pro form de ADMIN.
//
// Por que existe (fase 2, 2026-12-21): o SELECT de client_numbers pro
// role authenticated perdeu a coluna zapi_token (é credencial — dá pra
// mandar mensagem fora do sistema/cobrança). Admin e cliente são o MESMO
// role Postgres, então a única forma de esconder do cliente sem quebrar
// o form do admin é servir o token por aqui, com checagem de role no
// servidor (service role lê a coluna normalmente).
//
// Deploy: supabase functions deploy admin-number-secret
// (mantém verify_jwt=true — exige sessão real)
// Requer: Authorization header com o access_token do Supabase Auth.

import { createClient } from "jsr:@supabase/supabase-js@2";

const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const supabase = createClient(supabaseUrl, serviceRoleKey);

function corsHeaders() {
  return {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
  };
}
function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json", ...corsHeaders() } });
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders() });
  try {
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) return json({ error: "não autenticado" }, 401);

    const userClient = createClient(supabaseUrl, Deno.env.get("SUPABASE_ANON_KEY")!, {
      global: { headers: { Authorization: authHeader } },
    });
    const { data: userData, error: userErr } = await userClient.auth.getUser();
    if (userErr || !userData?.user) return json({ error: "sessão inválida" }, 401);

    // Só admin — mesma checagem das policies RLS, aqui no servidor.
    const { data: profile } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", userData.user.id)
      .single();
    if (profile?.role !== "admin") return json({ error: "sem permissão" }, 403);

    const { number_id } = await req.json();
    if (!number_id) return json({ error: "number_id obrigatório" }, 400);

    const { data: number } = await supabase
      .from("client_numbers")
      .select("zapi_token")
      .eq("id", number_id)
      .maybeSingle();
    if (!number) return json({ error: "número não encontrado" }, 404);

    return json({ ok: true, zapi_token: number.zapi_token || "" });
  } catch (e) {
    console.error("admin-number-secret erro:", e);
    return json({ error: String(e) }, 500);
  }
});
