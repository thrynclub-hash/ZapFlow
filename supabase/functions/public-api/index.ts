// ZapArte — API pública v1 (chave por cliente, prefixo zpk_).
//
// Deploy: supabase functions deploy public-api --no-verify-jwt
// (a autenticação é a própria chave, comparada por hash SHA-256 com
// api_keys — nunca o texto claro no banco.)
//
// Rotas (POST/GET em /functions/v1/public-api/<ação>):
//   POST send       { phone, message, number_id? } -> envia texto
//   GET  chats      -> última mensagem por contato
//   GET  messages?contact_id=... (ou ?phone=...) -> histórico recebido
// Limite anti-bloqueio: 60 envios/hora e 300/dia por cliente (conta
// junto os envios de campanha em message_logs) -> 429 send_limit_reached.

import { createClient } from "jsr:@supabase/supabase-js@2";

const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const supabase = createClient(supabaseUrl, serviceRoleKey);

const ZAPI_BASE = "https://api.z-api.io/instances";
const ZAPI_CLIENT_TOKEN = Deno.env.get("ZAPI_CLIENT_TOKEN") ?? "";
const SEND_LIMIT_HOUR = 60;
const SEND_LIMIT_DAY = 300;

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-api-key",
  "Access-Control-Allow-Methods": "POST, GET, OPTIONS",
};

function ok(data: unknown) {
  return new Response(JSON.stringify({ success: true, data }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
}
function fail(status: number, code: string, error: string) {
  return new Response(JSON.stringify({ success: false, code, error }), { status, headers: { ...corsHeaders, "Content-Type": "application/json" } });
}

async function sha256Hex(text: string): Promise<string> {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

function formatPhone(phone: string): string {
  const digits = String(phone || "").replace(/\D/g, "");
  if (digits.startsWith("55")) return digits;
  return digits.length <= 11 ? `55${digits}` : digits;
}

function resolveSpintax(message: string): string {
  let out = message;
  for (let guard = 0; guard < 10; guard++) {
    const next = out.replace(/\{([^{}]+)\}/g, (_m, group: string) => {
      const options = group.split("|");
      return options[Math.floor(Math.random() * options.length)];
    });
    if (next === out) break;
    out = next;
  }
  return out;
}

async function authenticate(req: Request) {
  const raw = req.headers.get("x-api-key") || (req.headers.get("Authorization") || "").replace(/^Bearer\s+/i, "");
  if (!raw) return null;
  const hash = await sha256Hex(raw.trim());
  const { data } = await supabase
    .from("api_keys")
    .select("id, client_id")
    .eq("key_hash", hash)
    .is("revoked_at", null)
    .maybeSingle();
  if (!data) return null;
  await supabase.from("api_keys").update({ last_used_at: new Date().toISOString() }).eq("id", data.id);
  return data;
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  try {
    const url = new URL(req.url);
    const segments = url.pathname.split("/").filter(Boolean);
    const action = segments[segments.length - 1] === "public-api" ? "" : segments[segments.length - 1];

    if (!action) {
      return ok({
        service: "ZapArte API v1",
        auth: "header x-api-key: <chave zpk_...> (criada em Desenvolvedores no painel)",
        endpoints: [
          "POST /send { phone, message, number_id? }",
          "GET /chats",
          "GET /messages?contact_id=<uuid> ou ?phone=<numero>",
        ],
        limits: `${SEND_LIMIT_HOUR} envios/hora e ${SEND_LIMIT_DAY}/dia por cliente`,
      });
    }

    const key = await authenticate(req);
    if (!key) return fail(401, "api_key_invalid", "Chave ausente, inválida ou revogada. Crie outra em Desenvolvedores no painel.");
    const clientId = key.client_id;

    if (action === "send" && req.method === "POST") {
      const body = await req.json().catch(() => ({}));
      const phone = formatPhone(body?.phone || "");
      const message = resolveSpintax(String(body?.message || ""));
      if (!phone || !message) return fail(400, "missing_fields", "phone e message são obrigatórios.");

      const hourAgo = new Date(Date.now() - 3600000).toISOString();
      const dayAgo = new Date(Date.now() - 86400000).toISOString();
      const [{ count: hourCount }, { count: dayCount }] = await Promise.all([
        supabase.from("message_logs").select("id", { count: "exact", head: true }).eq("client_id", clientId).eq("status", "sent").gte("created_at", hourAgo),
        supabase.from("message_logs").select("id", { count: "exact", head: true }).eq("client_id", clientId).eq("status", "sent").gte("created_at", dayAgo),
      ]);
      if ((hourCount || 0) >= SEND_LIMIT_HOUR || (dayCount || 0) >= SEND_LIMIT_DAY) {
        return fail(429, "send_limit_reached", `Limite de envios atingido (${SEND_LIMIT_HOUR}/hora, ${SEND_LIMIT_DAY}/dia por cliente) para proteger o número.`);
      }

      let numberQuery = supabase.from("client_numbers").select("*").eq("client_id", clientId).eq("active", true);
      if (body?.number_id) numberQuery = numberQuery.eq("id", body.number_id);
      const { data: number } = await numberQuery.limit(1).maybeSingle();
      if (!number?.zapi_instance_id || !number?.zapi_token) {
        return fail(503, "connection_not_ready", "Nenhum número conectado para este cliente.");
      }

      const { data: contact } = await supabase.from("contacts").select("id").eq("client_id", clientId).or(`phone.eq.${phone},phone.eq.${phone.replace(/^55/, "")}`).maybeSingle();

      const res = await fetch(`${ZAPI_BASE}/${number.zapi_instance_id}/token/${number.zapi_token}/send-text`, {
        method: "POST",
        headers: { "Content-Type": "application/json", "Client-Token": ZAPI_CLIENT_TOKEN },
        body: JSON.stringify({ phone, message }),
      });
      const sentOk = res.ok;
      await supabase.from("message_logs").insert({
        client_id: clientId,
        contact_id: contact?.id || null,
        status: sentOk ? "sent" : "error",
        sent_at: sentOk ? new Date().toISOString() : null,
        error_detail: sentOk ? null : `public-api send: HTTP ${res.status}`,
      });
      if (!sentOk) return fail(502, "send_failed", `O provedor de WhatsApp recusou o envio (HTTP ${res.status}).`);
      return ok({ message_sent: true, phone });
    }

    if (action === "chats" && req.method === "GET") {
      const { data } = await supabase
        .from("inbound_messages")
        .select("contact_id, phone, message, received_at")
        .eq("client_id", clientId)
        .order("received_at", { ascending: false })
        .limit(300);
      const seen = new Set<string>();
      const chats = [];
      for (const m of data || []) {
        const k = m.contact_id || m.phone;
        if (!k || seen.has(k)) continue;
        seen.add(k);
        chats.push({ contact_id: m.contact_id, phone: m.phone, last_message: m.message, last_at: m.received_at });
      }
      return ok({ chats });
    }

    if (action === "messages" && req.method === "GET") {
      const contactId = url.searchParams.get("contact_id");
      const phone = url.searchParams.get("phone");
      if (!contactId && !phone) return fail(400, "missing_fields", "Informe contact_id ou phone.");
      let q = supabase.from("inbound_messages").select("contact_id, phone, message, received_at").eq("client_id", clientId).order("received_at", { ascending: false }).limit(100);
      q = contactId ? q.eq("contact_id", contactId) : q.eq("phone", formatPhone(phone));
      const { data } = await q;
      return ok({ messages: [...(data || [])].reverse() });
    }

    return fail(404, "not_found", "Rota não encontrada. Use /send, /chats ou /messages.");
  } catch (e) {
    console.error("public-api erro:", e);
    return fail(500, "internal_error", String(e));
  }
});
