import { useEffect, useState } from 'react'
import { ThumbsUp, Lightbulb, Plus, X } from 'lucide-react'

// Roadmap e ideias (remodel da página do ZapGPT): colunas por
// andamento com voto. MVP honesto: votos e sugestões ficam salvos
// neste navegador (localStorage) até existir backend de votação.

const SEED = [
  {
    column: 'sugestoes',
    items: [
      { id: 's-integra-google', title: 'Integrações com Google (Calendar, Sheets, Gmail)', desc: 'IA marcando na agenda do Google e consultando planilha durante a conversa.', votes: 18 },
      { id: 's-equipe-agentes', title: 'Equipe de agentes por número', desc: 'Vários agentes num número só, com roteamento por assunto (ex: cobrança separado de agendamento).', votes: 9 },
      { id: 's-mcp', title: 'Conectar Claude/ChatGPT ao painel (MCP)', desc: 'Ajustar o agente e ler conversas conversando com sua IA externa.', votes: 14 },
    ],
  },
  {
    column: 'proximos',
    items: [
      { id: 'p-meta-guiada', title: 'Conexão pela API oficial guiada no painel', desc: 'Passo a passo dentro do ZapArte pra ligar o número na Meta (tokens e templates).', votes: 12 },
      { id: 'p-prints', title: 'Prints reais nos artigos dos Guias', desc: 'Capturas das telas do painel dentro de cada guia explicado.', votes: 7 },
    ],
  },
  {
    column: 'fazendo',
    items: [
      { id: 'f-arte-ia', title: 'Agente Criativo com imagem automática', desc: 'Além do texto com variações, gerar a arte da campanha a partir da oferta.', votes: 24 },
    ],
  },
  {
    column: 'pronto',
    items: [
      { id: 'd-api', title: 'API pública v1 (chaves zpk_)', desc: 'Enviar mensagem e ler conversas pelo seu sistema, com limite anti-bloqueio.', votes: 31 },
      { id: 'd-pausa', title: 'Pausar IA por conversa (24h)', desc: 'Você assume, a IA para naquela conversa e volta sozinha.', votes: 27 },
      { id: 'd-parados', title: 'Leads parados com aprovação', desc: 'Quem sumiu só recebe lembrete com o seu OK, um a um.', votes: 22 },
      { id: 'd-cadastro', title: 'Cadastro público com 7 dias de teste', desc: 'Conta real de e-mail/senha sem falar com ninguém pra começar.', votes: 19 },
    ],
  },
]

const COLUMNS = [
  { key: 'sugestoes', title: 'Sugestões' },
  { key: 'proximos', title: 'Próximos Passos' },
  { key: 'fazendo', title: 'Estamos Desenvolvendo' },
  { key: 'pronto', title: 'Tudo Pronto!' },
]

function loadJson(key, fallback) {
  try { return JSON.parse(localStorage.getItem(key) || 'null') ?? fallback } catch { return fallback }
}

export default function Roadmap() {
  const [votes, setVotes] = useState(() => loadJson('zaparte_roadmap_votes', []))
  const [mine, setMine] = useState(() => loadJson('zaparte_roadmap_mine', []))
  const [showForm, setShowForm] = useState(false)
  const [ideaTitle, setIdeaTitle] = useState('')
  const [ideaDesc, setIdeaDesc] = useState('')

  useEffect(() => { try { localStorage.setItem('zaparte_roadmap_votes', JSON.stringify(votes)) } catch { /* memória */ } }, [votes])
  useEffect(() => { try { localStorage.setItem('zaparte_roadmap_mine', JSON.stringify(mine)) } catch { /* memória */ } }, [mine])

  function toggleVote(id) {
    setVotes((v) => (v.includes(id) ? v.filter((x) => x !== id) : [...v, id]))
  }

  function submitIdea() {
    if (!ideaTitle.trim()) return
    setMine((m) => [{ id: `mine-${Date.now()}`, title: ideaTitle.trim(), desc: ideaDesc.trim(), votes: 0 }, ...m])
    setIdeaTitle('')
    setIdeaDesc('')
    setShowForm(false)
  }

  const itemsByColumn = (key) => {
    const seedItems = SEED.find((s) => s.column === key)?.items || []
    const mineItems = key === 'sugestoes' ? mine : []
    return [...mineItems, ...seedItems]
  }

  return (
    <div className="max-w-7xl mx-auto space-y-6 animate-fadein">
      <div className="flex items-start justify-between flex-wrap gap-3">
        <div>
          <h1 className="font-display font-bold text-3xl text-ink">Roadmap e ideias</h1>
          <p className="text-sm text-muted font-body mt-1">
            O que está planejado, em desenvolvimento e pronto. Vote nas sugestões e envie as suas — votos salvos neste navegador por enquanto.
          </p>
        </div>
        <button onClick={() => setShowForm((v) => !v)} className="btn-press inline-flex items-center gap-1.5 bg-accent hover:bg-accent-dim text-on-accent text-sm font-display font-bold px-4 py-2.5 rounded-xl transition-colors">
          {showForm ? <><X size={14} /> Fechar</> : <><Lightbulb size={14} /> Sugerir ideia</>}
        </button>
      </div>

      {showForm && (
        <div className="bg-card border border-border rounded-2xl p-5 space-y-3 animate-fadein">
          <input value={ideaTitle} onChange={e => setIdeaTitle(e.target.value)} placeholder="Título da ideia (ex: responder também no Instagram)"
            className="w-full bg-surface border border-border rounded-lg px-3.5 py-2.5 text-sm text-ink font-body placeholder-muted/50 focus:outline-none focus:border-accent" />
          <textarea value={ideaDesc} onChange={e => setIdeaDesc(e.target.value)} rows={2} placeholder="Descreva em 1-2 frases como você usaria…"
            className="w-full bg-surface border border-border rounded-lg px-3.5 py-2.5 text-sm text-ink font-body placeholder-muted/50 focus:outline-none focus:border-accent resize-none" />
          <button onClick={submitIdea} disabled={!ideaTitle.trim()} className="btn-press inline-flex items-center gap-1.5 bg-success text-white disabled:opacity-40 font-display font-bold px-4 py-2.5 rounded-xl text-sm transition-all">
            <Plus size={14} /> Enviar sugestão
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
        {COLUMNS.map((col) => (
          <div key={col.key} className="space-y-3">
            <div className="flex items-center gap-2 px-1">
              <h2 className="font-display font-bold text-sm text-ink uppercase tracking-wide">{col.title}</h2>
              <span className="text-[11px] font-bold bg-surface text-muted px-2 py-0.5 rounded-full tabular-nums">{itemsByColumn(col.key).length}</span>
            </div>
            {itemsByColumn(col.key).map((item) => {
              const voted = votes.includes(item.id)
              return (
                <div key={item.id} className="bg-card border border-border rounded-2xl p-4">
                  <p className="font-display font-semibold text-sm text-ink leading-snug">{item.title}</p>
                  {item.desc && <p className="text-xs text-muted font-body leading-relaxed mt-1.5">{item.desc}</p>}
                  <button
                    onClick={() => toggleVote(item.id)}
                    className={`btn-press mt-3 inline-flex items-center gap-1.5 text-xs font-display font-bold px-2.5 py-1.5 rounded-lg border transition-colors ${voted ? 'bg-accent text-on-accent border-accent' : 'bg-surface border-border text-muted hover:text-ink'}`}
                  >
                    <ThumbsUp size={12} /> {item.votes + (voted ? 1 : 0)}
                  </button>
                </div>
              )
            })}
            {itemsByColumn(col.key).length === 0 && (
              <p className="text-xs font-body text-muted px-1">Nenhum item nesta etapa por enquanto.</p>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}
