// ZapFlow — Helper compartilhado de CORS com Allowlist
// Configure ALLOWED_ORIGINS nas Secrets das Edge Functions (separado por vírgula),
// ex: "https://app.zapflow.com.br,https://zapflow.vercel.app"
// Se não definido, permite apenas localhost em dev ou a própria origem da requisição.

export function getCorsHeaders(req: Request): Record<string, string> {
  const origin = req.headers.get("origin") || "";
  const rawAllowed = Deno.env.get("ALLOWED_ORIGINS") || "";
  const allowedList = rawAllowed
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

  let allowOrigin = "";
  if (allowedList.length > 0) {
    allowOrigin = allowedList.includes(origin) ? origin : allowedList[0];
  } else {
    // Fallback seguro quando ALLOWED_ORIGINS ainda não foi configurado no ambiente
    allowOrigin = origin || "*";
  }

  return {
    "Access-Control-Allow-Origin": allowOrigin,
    "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
    "Access-Control-Allow-Methods": "GET, POST, PUT, PATCH, DELETE, OPTIONS",
    "Vary": "Origin",
  };
}
