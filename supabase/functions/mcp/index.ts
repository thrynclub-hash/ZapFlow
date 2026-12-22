// ZapArte — Servidor MCP (Model Context Protocol) mínimo e honesto.
//
// Deploy: supabase functions deploy mcp --no-verify-jwt
// Auth: mesma chave da API pública (header x-api-key: zpk_..., hash
// SHA-256 em api_keys). Transporte: HTTP POST com JSON-RPC 2.0 —
// métodos initialize/ping/tools/list/tools/call, como os clientes
// MCP (Claude, Cursor etc.) esperam. Ferramentas: send_message,
// list_chats, get_messages — as mesmas da public-api (mesmo limite
// anti-bloqueio de 60/h e 300/dia por cliente).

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
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-api-key, mcp-session-id",
  "Access-Control-Allow-Methods": "POST, GET, DELETE, OPTIONS",
};

function rpcResult(id: unknown, result: unknown) {
  return new Response(JSON.stringify({ jsonrpc: "2.0", id: id ?? null, result }), {
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}
function rpcError(id: unknown, code: number, message: string) {
  return new Response(JSON.stringify({ jsonrpc: "2.0", id: id ?? null, error: { code, message } }), {
    status: 200, // MCP: erro vai no corpo; HTTP 200 mantém o canal aberto
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}
function toolText(data: unknown, isError = false) {
  return { content: [{ type: "text", text: typeof data === "string" ? data : JSON.stringify(data) }], ...(isError ? { isError: true } : {}) };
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

async function authenticate(req: Request) {
  const raw = req.headers.get("x-api-key") || (req.headers.get("Authorization") || "").replace(/^Bearer\s+/i, "");
  if (!raw) return null;
  const hash = await sha256Hex(raw.trim());
  const { data } = await supabase.from("api_keys").select("id, client_id").eq("key_hash", hash).is("revoked_at", null).maybeSingle();
  if (!data) return null;
  await supabase.from("api_keys").update({ last_used_at: new Date().toISOString() }).eq("id", data.id);
  return data;
}

const TOOLS = [
  {
    name: "send_message",
    description: "Envia uma mensagem de texto de WhatsApp pelo número conectado do cliente ZapArte (respeita o limite anti-bloqueio de 60/hora e 300/dia).",
    inputSchema: {
      type: "object",
      properties: {
        phone: { type: "string", description: "Número com código do país, ex: 5511999999999" },
        message: { type: "string", description: "Texto da mensagem" },
        number_id: { type: "string", description: "Opcional: id de um número específico do cliente" },
      },
      required: ["phone", "message"],
    },
  },
  {
    name: "list_chats",
    description: "Lista conversas recentes (última mensagem recebida por contato) do número conectado.",
    inputSchema: { type: "object", properties: {} },
  },
  {
    name: "get_messages",
    description: "Lê as mensagens recebidas de um contato (por contact_id ou phone), da mais antiga pra mais recente.",
    inputSchema: {
      type: "object",
      properties: {
        contact_id: { type: "string", description: "id do contato (de list_chats)" },
        phone: { type: "string", description: "número com código do país" },
      },
    },
  },
];

async function callTool(name: string, args: any, clientId: string) {
  if (name === "list_chats") {
    const { data } = await supabase.from("inbound_messages").select("contact_id, phone, message, received_at").eq("client_id", clientId).order("received_at", { ascending: false }).limit(300);
    const seen = new Set<string>();
    const chats = [];
    for (const m of data || []) {
      const k = m.contact_id || m.phone;
      if (!k || seen.has(k)) continue;
      seen.add(k);
      chats.push(m);
    }
    return toolText({ chats });
  }

  if (name === "get_messages") {
    if (!args?.contact_id && !args?.phone) return toolText({ error: "contact_id ou phone obrigatório" }, true);
    let q = supabase.from("inbound_messages").select("contact_id, phone, message, received_at").eq("client_id", clientId).order("received_at", { ascending: false }).limit(100);
    q = args.contact_id ? q.eq("contact_id", args.contact_id) : q.eq("phone", formatPhone(args.phone));
    const { data } = await q;
    return toolText({ messages: [...(data || [])].reverse() });
  }

  if (name === "send_message") {
    const phone = formatPhone(args?.phone || "");
    const message = String(args?.message || "");
    if (!phone || !message) return toolText({ error: "phone e message obrigatórios" }, true);

    const hourAgo = new Date(Date.now() - 3600000).toISOString();
    const dayAgo = new Date(Date.now() - 86400000).toISOString();
    const [{ count: hourCount }, { count: dayCount }] = await Promise.all([
      supabase.from("message_logs").select("id", { count: "exact", head: true }).eq("client_id", clientId).eq("status", "sent").gte("created_at", hourAgo),
      supabase.from("message_logs").select("id", { count: "exact", head: true }).eq("client_id", clientId).eq("status", "sent").gte("created_at", dayAgo),
    ]);
    if ((hourCount || 0) >= SEND_LIMIT_HOUR || (dayCount || 0) >= SEND_LIMIT_DAY) {
      return toolText({ error: `Limite de envios atingido (${SEND_LIMIT_HOUR}/hora, ${SEND_LIMIT_DAY}/dia).` }, true);
    }

    let numberQuery = supabase.from("client_numbers").select("*").eq("client_id", clientId).eq("active", true);
    if (args?.number_id) numberQuery = numberQuery.eq("id", args.number_id);
    const { data: number } = await numberQuery.limit(1).maybeSingle();
    if (!number?.zapi_instance_id || !number?.zapi_token) return toolText({ error: "Nenhum número conectado para este cliente." }, true);

    const { data: contact } = await supabase.from("contacts").select("id").eq("client_id", clientId).or(`phone.eq.${phone},phone.eq.${phone.replace(/^55/, "")}`).maybeSingle();
    const res = await fetch(`${ZAPI_BASE}/${number.zapi_instance_id}/token/${number.zapi_token}/send-text`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "Client-Token": ZAPI_CLIENT_TOKEN },
      body: JSON.stringify({ phone, message }),
    });
    await supabase.from("message_logs").insert({
      client_id: clientId,
      contact_id: contact?.id || null,
      status: res.ok ? "sent" : "error",
      sent_at: res.ok ? new Date().toISOString() : null,
      error_detail: res.ok ? null : `mcp send_message: HTTP ${res.status}`,
    });
    if (!res.ok) return toolText({ error: `O provedor recusou o envio (HTTP ${res.status}).` }, true);
    return toolText({ message_sent: true, phone });
  }

  return toolText({ error: `Ferramenta desconhecida: ${name}` }, true);
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method === "GET") {
    return new Response(JSON.stringify({ service: "ZapArte MCP", version: "1.0.0", transport: "HTTP POST JSON-RPC 2.0", auth: "header x-api-key: zpk_..." }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
  try {
    const body = await req.json().catch(() => ({}));
    const id = body?.id ?? null;
    const method = String(body?.method || "");
    const params = body?.params || {};

    if (method.startsWith("notifications/")) {
      return new Response(null, { status: 200, headers: corsHeaders });
    }
    if (method === "initialize") {
      return rpcResult(id, {
        protocolVersion: params.protocolVersion || "2024-11-05",
        capabilities: { tools: {} },
        serverInfo: { name: "zaparte", version: "1.0.0" },
      });
    }
    if (method === "ping") return rpcResult(id, {});

    const key = await authenticate(req);
    if (!key) return rpcError(id, -32001, "Chave de API ausente, inválida ou revogada (header x-api-key).");

    if (method === "tools/list") return rpcResult(id, { tools: TOOLS });
    if (method === "tools/call") {
      const result = await callTool(String(params?.name || ""), params?.arguments || {}, key.client_id);
      return rpcResult(id, result);
    }
    return rpcError(id, -32601, `Método não suportado: ${method}`);
  } catch (e) {
    console.error("mcp erro:", e);
    return rpcError(null, -32603, String(e));
  }
});
