// ZapArte — Agente Criativo: gera mensagem de campanha (caption com
// spintax + follow-up + botões) a partir da oferta do cliente.
// Diferencial vs. ZapGPT (que não faz disparo): aqui a IA monta a
// campanha pronta pro motor de envio que já existe.
//
// Deploy: supabase functions deploy creative-agent
// (verify_jwt=true — só usuário logado do próprio cliente chama)
// Requer secret: ANTHROPIC_API_KEY (já configurada p/ ai-agent).

import { createClient } from "jsr:@supabase/supabase-js@2";

const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const anonKey = Deno.env.get("SUPABASE_ANON_KEY")!;
const ANTHROPIC_API_KEY = Deno.env.get("ANTHROPIC_API_KEY") ?? "";
const ANTHROPIC_MODEL = "claude-sonnet-5-5";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, "Content-Type": "application/json" } });
}

const SYSTEM = `Você é o copywriter de WhatsApp do ZapArte, especialista em negócios locais brasileiros.
Escreva mensagens de campanha curtas, humanas e com CTA claro — nada de texto de robô nem promessa milagrosa.

Responda SOMENTE com um objeto JSON válido (sem markdown, sem cercas de código) neste formato exato:
{
  "title": "nome curto e interno da campanha (até 40 caracteres)",
  "caption": "mensagem principal",
  "followup": "mensagem curta de retomada pra quem não responder",
  "quick_replies": [
    { "label": "texto do botão (até 24 caracteres)", "message": "o que a IA/loja responde quando tocam" },
    { "label": "texto do botão (até 24 caracteres)", "message": "o que a IA/loja responde quando tocam" }
  ]
}

Regras da mensagem principal:
- Use {{nome}} uma vez, no começo.
- Use 2 a 4 grupos de variação no formato {opção1|opção2|opção3} — cada pessoa recebe um sorteio.
- Máximo ~450 caracteres. Uma oferta, um CTA. Sem JURISDIÇÃO de preço inventado: use só o que o cliente informou.
- O follow-up é uma retomada gentil de 1-2 frases, sem repetir a oferta inteira.
- Botões: o primeiro é o "sim" (quero saber mais), o segundo é a saída educada.`;

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  try {
    if (!ANTHROPIC_API_KEY) return json({ ok: false, error: "ANTHROPIC_API_KEY não configurada." }, 503);

    const authHeader = req.headers.get("Authorization") ?? "";
    const asUser = createClient(supabaseUrl, anonKey, { global: { headers: { Authorization: authHeader } } });
    const { data: { user } } = await asUser.auth.getUser();
    if (!user) return json({ ok: false, error: "não autenticado" }, 401);
    const { data: profile } = await asUser.from("profiles").select("role, client_id").eq("id", user.id).single();
    if (!profile) return json({ ok: false, error: "perfil não encontrado" }, 403);

    const { offer, audience, tone, goal, client_id } = await req.json().catch(() => ({}));
    if (!String(offer || "").trim()) return json({ ok: false, error: "Descreva a oferta (o que está vendendo)." }, 400);

    // Admin pode gerar pra um cliente específico; cliente, só pra si.
    const targetClientId = profile.role === "admin" && client_id ? client_id : profile.client_id;
    if (!targetClientId) return json({ ok: false, error: "cliente não identificado" }, 400);

    const userPrompt = [
      `Oferta: ${offer}`,
      audience ? `Público: ${audience}` : null,
      tone ? `Tom de voz: ${tone}` : "Tom de voz: próximo e simpático",
      goal ? `Objetivo: ${goal}` : "Objetivo: vender/agendar",
    ].filter(Boolean).join("\n");

    const res = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": ANTHROPIC_API_KEY,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model: ANTHROPIC_MODEL,
        max_tokens: 800,
        system: SYSTEM,
        messages: [{ role: "user", content: userPrompt }],
      }),
    });
    if (!res.ok) return json({ ok: false, error: `IA retornou ${res.status}` }, 502);

    const payload = await res.json().catch(() => ({}));
    const text: string = (payload?.content || [])
      .filter((b: any) => b?.type === "text")
      .map((b: any) => b.text || "")
      .join("");

    const start = text.indexOf("{");
    const end = text.lastIndexOf("}");
    if (start < 0 || end <= start) return json({ ok: false, error: "A IA não retornou no formato esperado — tente de novo." }, 502);

    const parsed = JSON.parse(text.slice(start, end + 1));
    const suggestion = {
      title: String(parsed.title || "").slice(0, 60),
      caption: String(parsed.caption || "").slice(0, 900),
      followup: String(parsed.followup || "").slice(0, 400),
      quick_replies: Array.isArray(parsed.quick_replies)
        ? parsed.quick_replies.slice(0, 2).map((q: any) => ({
            label: String(q?.label || "").slice(0, 24),
            message: String(q?.message || "").slice(0, 300),
          })).filter((q: any) => q.label)
        : [],
    };
    if (!suggestion.caption) return json({ ok: false, error: "A IA devolveu a mensagem vazia — tente de novo." }, 502);

    return json({ ok: true, suggestion });
  } catch (e) {
    console.error("creative-agent erro:", e);
    return json({ ok: false, error: String(e) }, 500);
  }
});
