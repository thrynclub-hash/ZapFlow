// ZapFlow — Troca access_key por credencial de sessão real (com rate-limit por IP e CORS controlado)
// Deploy: supabase functions deploy client-login --no-verify-jwt

import { createClient } from "jsr:@supabase/supabase-js@2";
import { getCorsHeaders } from "../_shared/cors.ts";

const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const adminClient = createClient(supabaseUrl, serviceRoleKey);

// Rate-limit simples em memória por IP (10 tentativas a cada 5 minutos)
const RATE_WINDOW_MS = 5 * 60 * 1000;
const RATE_MAX_ATTEMPTS = 10;
const attemptsByIp = new Map<string, { count: number; resetAt: number }>();

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const entry = attemptsByIp.get(ip);
  if (!entry || now > entry.resetAt) {
    attemptsByIp.set(ip, { count: 1, resetAt: now + RATE_WINDOW_MS });
    return false;
  }
  entry.count += 1;
  return entry.count > RATE_MAX_ATTEMPTS;
}

Deno.serve(async (req: Request) => {
  const corsHeaders = getCorsHeaders(req);

  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  const clientIp =
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    req.headers.get("cf-connecting-ip") ||
    "unknown";

  if (isRateLimited(clientIp)) {
    return new Response(
      JSON.stringify({ error: "Muitas tentativas de login. Aguarde alguns minutos e tente novamente." }),
      { status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  }

  try {
    const { access_key } = await req.json();
    if (!access_key || typeof access_key !== "string" || access_key.trim().length < 4) {
      return new Response(
        JSON.stringify({ error: "access_key é obrigatório" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
    }

    const { data: client, error } = await adminClient
      .from("clients")
      .select("id, name, status")
      .eq("access_key", access_key.trim().toLowerCase())
      .eq("status", "active")
      .single();

    if (error || !client) {
      return new Response(
        JSON.stringify({ error: "Chave de acesso inválida ou expirada." }),
        { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
    }

    const { data: secret } = await adminClient
      .from("client_auth_secrets")
      .select("synthetic_email, synthetic_password")
      .eq("client_id", client.id)
      .single();

    if (!secret?.synthetic_email) {
      return new Response(
        JSON.stringify({
          error: "Este cliente ainda não tem login configurado. Peça para o administrador provisionar o acesso.",
        }),
        { status: 412, headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
    }

    return new Response(
      JSON.stringify({ email: secret.synthetic_email, password: secret.synthetic_password }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  } catch (e) {
    return new Response(
      JSON.stringify({ error: String(e) }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  }
});
