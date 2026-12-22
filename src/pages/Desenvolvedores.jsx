import { useEffect, useState } from 'react'
import { KeyRound, Copy, Check, Ban, Plus, Trash2, Code2 } from 'lucide-react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../contexts/AuthContext'

// Desenvolvedores: chaves da API pública (public-api) do próprio
// cliente. A chave em texto claro aparece UMA vez na criação; no
// banco fica só o SHA-256 (api_keys.key_hash) + prefixo visível.

const API_BASE = 'https://bhiggyigsrqfabqhutne.supabase.co/functions/v1/public-api'

async function sha256Hex(text) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text))
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('')
}

function generateKey() {
  const bytes = new Uint8Array(24)
  crypto.getRandomValues(bytes)
  const hex = [...bytes].map((b) => b.toString(16).padStart(2, '0')).join('')
  return `zpk_${hex}`
}

export default function Desenvolvedores() {
  const { profile } = useAuth()
  const clientId = profile?.client_id
  const [keys, setKeys] = useState([])
  const [loading, setLoading] = useState(true)
  const [name, setName] = useState('')
  const [creating, setCreating] = useState(false)
  const [plainKey, setPlainKey] = useState('')
  const [copied, setCopied] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => { if (clientId) fetchKeys() }, [clientId])

  async function fetchKeys() {
    setLoading(true)
    const { data, error: err } = await supabase
      .from('api_keys')
      .select('id, name, key_prefix, created_at, last_used_at, revoked_at')
      .eq('client_id', clientId)
      .order('created_at', { ascending: false })
    if (err) setError(err.message + ' (a tabela api_keys existe? rode o SQL 0039 no Supabase.)')
    setKeys(data || [])
    setLoading(false)
  }

  async function createKey() {
    if (!name.trim()) return
    setCreating(true)
    setError('')
    setPlainKey('')
    try {
      const key = generateKey()
      const hash = await sha256Hex(key)
      const { error: err } = await supabase.from('api_keys').insert({
        client_id: clientId,
        name: name.trim(),
        key_prefix: key.slice(0, 12),
        key_hash: hash,
      })
      if (err) throw err
      setPlainKey(key)
      setName('')
      fetchKeys()
    } catch (e) {
      setError(e.message || String(e))
    } finally {
      setCreating(false)
    }
  }

  async function revokeKey(k) {
    if (!confirm(`Revogar a chave "${k.name}"? Seu sistema para de funcionar com ela na hora.`)) return
    await supabase.from('api_keys').update({ revoked_at: new Date().toISOString() }).eq('id', k.id)
    fetchKeys()
  }

  async function deleteKey(k) {
    if (!confirm(`Apagar a chave "${k.name}" do histórico?`)) return
    await supabase.from('api_keys').delete().eq('id', k.id)
    fetchKeys()
  }

  async function copyKey() {
    try {
      await navigator.clipboard.writeText(plainKey)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch { /* mantém visível pra copiar manual */ }
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-fadein">
      <div>
        <h1 className="font-display font-bold text-3xl text-ink flex items-center gap-2.5">
          <Code2 size={26} className="text-accent" /> Desenvolvedores
        </h1>
        <p className="text-sm text-muted font-body mt-1">
          API REST do seu número: envie mensagens e leia conversas pelo seu próprio sistema, com chave sua.
        </p>
      </div>

      {plainKey && (
        <div className="bg-gold/10 border border-gold/40 rounded-2xl p-5">
          <p className="font-display font-bold text-ink flex items-center gap-2"><KeyRound size={16} className="text-gold" /> Sua nova chave — copie agora</p>
          <p className="text-xs font-body text-muted mt-1">Ela aparece só esta vez (no banco fica só o hash). Se perder, revogue e crie outra.</p>
          <div className="flex items-center gap-2 mt-3 flex-wrap">
            <code className="bg-card border border-border rounded-lg px-3.5 py-2.5 font-mono text-sm text-ink break-all">{plainKey}</code>
            <button onClick={copyKey} className="btn-press inline-flex items-center gap-1.5 bg-accent text-on-accent text-xs font-display font-bold px-3.5 py-2.5 rounded-lg">
              {copied ? <><Check size={13} /> Copiado!</> : <><Copy size={13} /> Copiar</>}
            </button>
          </div>
        </div>
      )}

      <div className="bg-card border border-border rounded-2xl p-5 space-y-4">
        <h2 className="font-display font-semibold text-ink">Chaves para o seu sistema</h2>
        <div className="flex gap-2 flex-wrap">
          <input value={name} onChange={e => setName(e.target.value)} placeholder="Nome da chave (ex: meu sistema de agendamento)"
            className="flex-1 min-w-[220px] bg-surface border border-border rounded-lg px-3.5 py-2.5 text-sm text-ink font-body placeholder-muted/50 focus:outline-none focus:border-accent" />
          <button onClick={createKey} disabled={creating || !name.trim()}
            className="btn-press inline-flex items-center gap-1.5 bg-accent hover:bg-accent-dim disabled:opacity-50 text-on-accent font-display font-bold px-4 py-2.5 rounded-lg text-sm transition-colors">
            <Plus size={15} /> {creating ? 'Criando…' : 'Criar chave'}
          </button>
        </div>
        {error && <p className="text-xs text-red-500 font-body">{error}</p>}

        {loading ? (
          <div className="h-20 animate-pulse bg-surface rounded-xl" />
        ) : keys.length === 0 ? (
          <p className="text-sm font-body text-muted">Nenhuma chave ainda. Crie a primeira pra ligar seu sistema.</p>
        ) : (
          <div className="divide-y divide-border/70">
            {keys.map((k) => (
              <div key={k.id} className="py-3 flex items-center gap-3 flex-wrap">
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-display font-semibold text-ink flex items-center gap-2 flex-wrap">
                    {k.name}
                    {k.revoked_at
                      ? <span className="text-[10px] font-bold uppercase bg-red-500/10 text-red-500 px-2 py-0.5 rounded-full">Revogada</span>
                      : <span className="text-[10px] font-bold uppercase bg-success/10 text-success px-2 py-0.5 rounded-full">Ativa</span>}
                  </p>
                  <p className="text-xs font-body text-muted mt-0.5">
                    <code className="font-mono">{k.key_prefix}…</code> · criada em {new Date(k.created_at).toLocaleDateString('pt-BR')}
                    {k.last_used_at ? ` · último uso ${new Date(k.last_used_at).toLocaleString('pt-BR')}` : ' · nunca usada'}
                  </p>
                </div>
                {!k.revoked_at && (
                  <button onClick={() => revokeKey(k)} className="btn-press inline-flex items-center gap-1.5 text-xs font-body font-semibold border border-border text-muted hover:text-red-500 hover:border-red-300 px-3 py-1.5 rounded-lg transition-colors">
                    <Ban size={12} /> Revogar
                  </button>
                )}
                <button onClick={() => deleteKey(k)} title="Apagar do histórico" className="text-muted hover:text-red-500 p-1.5">
                  <Trash2 size={14} />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="bg-card border border-border rounded-2xl p-5 space-y-3">
        <h2 className="font-display font-semibold text-ink">Conectar Claude, ChatGPT e outras IAs (MCP)</h2>
        <p className="text-sm font-body text-muted leading-relaxed">
          O mesmo endpoint expõe as ferramentas via <strong className="text-ink">MCP</strong> (enviar mensagem, listar conversas, ler mensagens)
          pra sua IA externa trabalhar sobre a conta. URL do servidor:
        </p>
        <pre className="bg-surface border border-border rounded-xl p-4 text-[12px] font-mono text-ink overflow-x-auto whitespace-pre">{`https://bhiggyigsrqfabqhutne.supabase.co/functions/v1/mcp

// Exemplo de configuração (cliente MCP genérico):
{
  "mcpServers": {
    "zaparte": {
      "url": "https://bhiggyigsrqfabqhutne.supabase.co/functions/v1/mcp",
      "headers": { "x-api-key": "zpk_SUA_CHAVE" }
    }
  }
}`}</pre>
        <p className="text-xs font-body text-muted">Use uma chave só sua (criada acima) — revogue quando não usar mais. Ferramentas: <code className="font-mono">send_message</code>, <code className="font-mono">list_chats</code>, <code className="font-mono">get_messages</code>, com o mesmo limite anti-bloqueio da API.</p>
      </div>

      <div className="bg-card border border-border rounded-2xl p-5 space-y-4">
        <h2 className="font-display font-semibold text-ink">Como chamar a API</h2>
        <div className="space-y-3 text-sm font-body text-muted leading-relaxed">
          <p>Base: <code className="font-mono text-ink">{API_BASE}</code> · autenticação: header <code className="font-mono text-ink">x-api-key: SUA_CHAVE</code></p>
          <div>
            <p className="text-xs font-mono uppercase tracking-wide text-muted font-bold mb-1.5">Enviar mensagem</p>
            <pre className="bg-surface border border-border rounded-xl p-4 text-[12px] font-mono text-ink overflow-x-auto whitespace-pre">{`curl -X POST "${API_BASE}/send" \\
  -H "x-api-key: ${plainKey ? 'SUA_CHAVE' : 'zpk_...'}" \\
  -H "Content-Type: application/json" \\
  -d '{"phone": "5511999999999", "message": "Oi, Maria! Seu horário está confirmado."}'`}</pre>
          </div>
          <div>
            <p className="text-xs font-mono uppercase tracking-wide text-muted font-bold mb-1.5">Ler conversas</p>
            <pre className="bg-surface border border-border rounded-xl p-4 text-[12px] font-mono text-ink overflow-x-auto whitespace-pre">{`GET  ${API_BASE}/chats
GET  ${API_BASE}/messages?phone=5511999999999`}</pre>
          </div>
          <p className="text-xs">
            Limites anti-bloqueio: <strong className="text-ink">60 envios/hora e 300/dia</strong> por cliente (somando campanhas).
            Acima disso, a API responde <code className="font-mono">429 send_limit_reached</code>. Respostas no formato{' '}
            <code className="font-mono">{`{ success, data }`}</code> / <code className="font-mono">{`{ success: false, code, error }`}</code>.
          </p>
        </div>
      </div>
    </div>
  )
}
