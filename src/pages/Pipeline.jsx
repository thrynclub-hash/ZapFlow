import { useEffect, useMemo, useState } from 'react'
import { Phone, Plus, X, Trash2, DollarSign, Archive, Copy, Settings2, Sprout, Check } from 'lucide-react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../contexts/AuthContext'
import Modal from '../components/Modal'
import { getTerminology } from '../lib/verticals'

// ZapArte — Pipeline unificado (fase 1, 2026-12-21). Antes havia DUAS
// telas de funil: Pipeline (contacts.lifecycle_stage, relacionamento) e
// Opportunities (opportunities + itens/valor, vendas). Fundidas aqui num
// só board com alternância de visão — o usuário nunca mais precisa
// adivinhar em qual funil clicar.
//
// Visão "Relacionamento": lifecycle do contato (Novo/Ativo/Dormindo/VIP),
// fonte automática é o cron/webhook; aqui é ajuste manual (CRM-03, VIP
// sempre manual).
//
// Visão "Vendas": funil de oportunidades com valor (Novo/Orçamento/
// Negociação/Ganho/Perdido). Itens são descrição livre + qtd + preço —
// sem catálogo/produto vinculado, porque o ERP saiu do produto na fase 1.
const LIFECYCLE_STAGES = [
  { key: 'Novo', label: 'Novo', desc: 'chegou agora', tint: 'bg-blue-600/10 text-blue-700 border-blue-600/25' },
  { key: 'Ativo', label: 'Ativo', desc: 'conversando ou já comprou', tint: 'bg-success/10 text-success border-success/25' },
  { key: 'Dormindo', label: 'Dormindo', desc: 'sumiu há tempos — alvo de reativação', tint: 'bg-muted/10 text-muted border-border' },
  { key: 'VIP', label: 'VIP', desc: 'especial — só você marca', tint: 'bg-amber-500/10 text-amber-700 border-amber-500/25' },
]

const DEAL_STAGES = [
  { key: 'Novo', label: 'Novo', desc: 'primeiro contato', tint: 'bg-blue-600/10 text-blue-700 border-blue-600/25' },
  { key: 'Orçamento', label: 'Orçamento', desc: 'proposta enviada', tint: 'bg-violet/10 text-violet border-violet/25' },
  { key: 'Negociação', label: 'Negociação', desc: 'ajustando preço/condição', tint: 'bg-amber-500/10 text-amber-700 border-amber-500/25' },
  { key: 'Ganho', label: 'Ganho', desc: 'fechou', tint: 'bg-success/10 text-success border-success/25' },
  { key: 'Perdido', label: 'Perdido', desc: 'não fechou', tint: 'bg-red-500/10 text-red-600 border-red-500/25' },
]

// Modelos de funil em 1 clique (padrão ZapGPT): trocam as colunas do board
// de Vendas. Etapas ficam salvas POR CLIENTE no navegador (sem coluna nova
// no banco); cartões de etapas antigas caem na coluna "Sem etapa definida"
// em vez de sumirem. "closed_at" é preenchido nas etapas finais abaixo.
const STAGE_TINTS = [
  'bg-blue-400/10 text-blue-500 border-blue-400/20',
  'bg-violet/10 text-violet border-violet/20',
  'bg-amber-400/10 text-amber-600 border-amber-400/20',
  'bg-green-400/10 text-green-600 border-green-400/20',
  'bg-red-400/10 text-red-500 border-red-400/20',
]
const CLOSED_STAGES = new Set(['Ganho', 'Perdido', 'Resolvido', 'Compareceu'])
const FUNNEL_PRESETS = [
  {
    key: 'vendas', label: 'Vendas', desc: 'Do primeiro contato até a compra',
    stages: ['Lead Frio', 'Lead Morno', 'Lead Quente', 'Comprou'],
  },
  {
    key: 'agendamento', label: 'Agendamento', desc: 'Para quem marca horário: clínica, salão, oficina',
    stages: ['Interessado', 'Escolhendo horário', 'Agendado', 'Presença confirmada', 'Compareceu'],
  },
  {
    key: 'suporte', label: 'Suporte', desc: 'Do problema relatado até a solução',
    stages: ['Novo ticket', 'Em análise', 'Em atendimento', 'Aguardando cliente', 'Resolvido'],
  },
]
function stagesFromKeys(keys) {
  return keys.map((k, i) => ({ key: k, label: k, tint: STAGE_TINTS[i % STAGE_TINTS.length] }))
}

function money(n) {
  return `R$ ${Number(n || 0).toFixed(2).replace('.', ',')}`
}

export default function Pipeline() {
  const { profile, client } = useAuth()
  const clientId = profile?.client_id
  const term = getTerminology(client || profile?.client)
  const [view, setView] = useState('relacionamento') // 'relacionamento' | 'vendas'

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between flex-wrap gap-3">
        <div>
          <h1 className="font-display font-bold text-3xl text-white">Pipeline</h1>
          <p className="text-muted text-sm font-body mt-1">
            {view === 'relacionamento'
              ? 'Arrasta o contato pra mudar de estágio. Novo = chegou agora · Ativo = conversando/comprou · Dormindo = sumiu (bom pra reativar) · VIP = especial, só você marca. Hoje a etapa organiza sua visão — campanhas segmentam por tag, não por etapa.'
              : 'Funil de vendas — arrasta o negócio entre as etapas.'}
          </p>
        </div>
        <div className="flex bg-surface border border-border rounded-xl p-1 gap-1">
          {[
            { key: 'relacionamento', label: 'Relacionamento' },
            { key: 'vendas', label: 'Vendas' },
          ].map((v) => (
            <button
              key={v.key}
              onClick={() => setView(v.key)}
              className={`px-3 py-1.5 rounded-lg text-xs font-display font-bold transition-colors ${
                view === v.key ? 'bg-accent text-on-accent' : 'text-muted hover:text-ink'
              }`}
            >
              {v.label}
            </button>
          ))}
        </div>
      </div>

      {view === 'relacionamento'
        ? <LifecycleBoard clientId={clientId} />
        : <DealsBoard clientId={clientId} term={term} />}
    </div>
  )
}

function LifecycleBoard({ clientId }) {
  const [contacts, setContacts] = useState([])
  const [loading, setLoading] = useState(true)
  const [dragOverStage, setDragOverStage] = useState(null)

  useEffect(() => { if (clientId) fetchContacts() }, [clientId])

  async function fetchContacts() {
    const { data } = await supabase
      .from('contacts')
      .select('id, name, phone, lifecycle_stage, lifecycle_last_interaction_at')
      .eq('client_id', clientId)
      .order('lifecycle_last_interaction_at', { ascending: false, nullsFirst: false })
    setContacts(data || [])
    setLoading(false)
  }

  async function moveTo(contact, nextStage) {
    const current = contact.lifecycle_stage || 'Novo'
    if (current === nextStage) return
    setContacts(cs => cs.map(c => c.id === contact.id ? { ...c, lifecycle_stage: nextStage } : c))
    await supabase.from('contacts').update({ lifecycle_stage: nextStage }).eq('id', contact.id)
    await supabase.from('contact_lifecycle_log').insert({
      contact_id: contact.id, client_id: clientId, from_stage: current, to_stage: nextStage, reason: 'movido no pipeline',
    })
  }

  if (loading) return <BoardSpinner />

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
      {LIFECYCLE_STAGES.map((stage) => {
        const items = contacts.filter((c) => (c.lifecycle_stage || 'Novo') === stage.key)
        return (
          <div
            key={stage.key}
            onDragOver={(e) => { e.preventDefault(); setDragOverStage(stage.key) }}
            onDragLeave={() => setDragOverStage(null)}
            onDrop={(e) => {
              e.preventDefault()
              setDragOverStage(null)
              const id = e.dataTransfer.getData('text/plain')
              const contact = contacts.find((c) => c.id === id)
              if (contact) moveTo(contact, stage.key)
            }}
            className={`rounded-[14px] border p-3 min-h-[200px] transition-colors ${
              dragOverStage === stage.key ? 'border-accent bg-accent/5' : 'border-border bg-card'
            }`}
          >
            <div className="px-1 pb-3">
              <div className="flex items-center justify-between">
                <span className={`px-2 py-0.5 rounded-full text-[11px] font-mono uppercase tracking-wide border ${stage.tint}`}>
                  {stage.label}
                </span>
                <span className="text-muted text-xs font-mono">{items.length}</span>
              </div>
              {stage.desc && <p className="text-[10px] font-body text-muted mt-1.5">{stage.desc}</p>}
            </div>
            <div className="space-y-2">
              {items.map((c) => (
                <div
                  key={c.id}
                  draggable
                  onDragStart={(e) => e.dataTransfer.setData('text/plain', c.id)}
                  className="bg-bg border border-border rounded-[10px] p-3 cursor-grab active:cursor-grabbing hover:border-accent/40 transition-colors"
                >
                  <p className="text-sm text-white font-body font-medium truncate">{c.name}</p>
                  <p className="text-muted text-xs font-body mt-1 flex items-center gap-1.5">
                    <Phone size={11} />
                    {c.phone}
                  </p>
                </div>
              ))}
              {items.length === 0 && (
                <p className="text-muted text-xs font-body text-center py-6">Nenhum contato</p>
              )}
            </div>
          </div>
        )
      })}
    </div>
  )
}

function DealsBoard({ clientId, term }) {
  const [opps, setOpps] = useState([])
  const [loading, setLoading] = useState(true)
  const [dragOverStage, setDragOverStage] = useState(null)
  const [editing, setEditing] = useState(null) // null fechado, {} nova, {id,...} editar
  const [boardTab, setBoardTab] = useState('quadro') // 'quadro' | 'arquivados'
  const [showStages, setShowStages] = useState(false)
  const [showNutrition, setShowNutrition] = useState(false)

  // Etapas do funil (preset aplicado ou personalizado) — persistência local
  // por cliente; padrão = funil de vendas que já existia.
  const storageKey = `zaparte_funnel_${clientId || 'inicial'}`
  const [stages, setStages] = useState(DEAL_STAGES)
  const [activePreset, setActivePreset] = useState('padrao')
  const [newStageName, setNewStageName] = useState('')

  useEffect(() => {
    if (!clientId) return
    try {
      const saved = JSON.parse(localStorage.getItem(`zaparte_funnel_${clientId}`) || 'null')
      if (saved && Array.isArray(saved.keys) && saved.keys.length) {
        setStages(stagesFromKeys(saved.keys))
        setActivePreset(saved.preset || 'custom')
      }
    } catch { /* localStorage inválido — segue o padrão */ }
  }, [clientId])

  function persistStages(keys, presetKey) {
    setStages(stagesFromKeys(keys))
    setActivePreset(presetKey)
    try { localStorage.setItem(storageKey, JSON.stringify({ keys, preset: presetKey })) } catch { /* sem persistência, segue em memória */ }
  }

  function applyPreset(preset) {
    persistStages(preset.stages, preset.key)
  }

  function addStage() {
    const name = newStageName.trim()
    if (!name || stages.some((s) => s.key === name)) return
    persistStages([...stages.map((s) => s.key), name], 'custom')
    setNewStageName('')
  }

  function removeStage(key) {
    if (stages.length <= 1) return
    persistStages(stages.map((s) => s.key).filter((k) => k !== key), 'custom')
  }

  const orphanOpps = opps.filter((o) => !stages.some((s) => s.key === o.stage))
  const columns = orphanOpps.length
    ? [...stages, { key: '__sem_etapa', label: 'Sem etapa definida', tint: 'bg-muted/10 text-muted border-border' }]
    : stages

  useEffect(() => { if (clientId) fetchOpps() }, [clientId])

  async function fetchOpps() {
    setLoading(true)
    const { data } = await supabase
      .from('opportunities')
      .select('id, title, stage, contact_id, notes, created_at, contacts(name), opportunity_items(id, qty, unit_price, description)')
      .eq('client_id', clientId)
      .order('created_at', { ascending: false })
    setOpps(data || [])
    setLoading(false)
  }

  function total(o) {
    return (o.opportunity_items || []).reduce((s, i) => s + Number(i.qty) * Number(i.unit_price), 0)
  }

  async function moveTo(opp, nextStage) {
    if (opp.stage === nextStage) return
    setOpps(os => os.map(o => o.id === opp.id ? { ...o, stage: nextStage } : o))
    const closed = CLOSED_STAGES.has(nextStage)
    await supabase.from('opportunities').update({ stage: nextStage, closed_at: closed ? new Date().toISOString() : null }).eq('id', opp.id)
  }

  async function applyStages(newKeys, renames) {
    for (const r of renames) {
      await supabase.from('opportunities').update({ stage: r.to }).eq('client_id', clientId).eq('stage', r.from)
    }
    if (renames.length) {
      setOpps(os => os.map(o => {
        const hit = renames.find((x) => x.from === o.stage)
        return hit ? { ...o, stage: hit.to } : o
      }))
    }
    persistStages(newKeys, 'custom')
    setShowStages(false)
  }

  const archivedOpps = opps.filter((o) => o.closed_at || CLOSED_STAGES.has(o.stage))

  const totalPipeline = useMemo(() => opps.filter(o => o.stage !== 'Perdido').reduce((s, o) => s + total(o), 0), [opps])

  if (loading) return <BoardSpinner />

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-muted text-sm font-body">{money(totalPipeline)} em aberto.</p>
        <button onClick={() => setEditing({})} className="flex items-center gap-2 bg-accent hover:bg-accent-dim text-bg font-display font-bold px-4 py-2 rounded-lg transition-colors text-sm">
          <Plus size={15} /> Novo negócio
        </button>
      </div>

      {/* Modelos de funil (preset em 1 clique) + etapa personalizada */}
      <div className="bg-card border border-border rounded-xl p-3.5 flex flex-col gap-2.5">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-xs font-mono uppercase tracking-wide text-muted font-semibold mr-1">Modelo de funil</span>
          {FUNNEL_PRESETS.map((preset) => (
            <button
              key={preset.key}
              onClick={() => applyPreset(preset)}
              title={preset.desc}
              className={`btn-press px-3 py-1.5 rounded-lg text-xs font-body border transition-colors ${activePreset === preset.key ? 'bg-accent text-on-accent border-accent font-bold' : 'border-border text-muted hover:text-ink hover:border-muted'}`}
            >
              {preset.label}
            </button>
          ))}
          {activePreset === 'custom' && (
            <span className="px-3 py-1.5 rounded-lg text-xs font-body bg-accent/10 text-accent border border-accent/30 font-bold">Personalizado</span>
          )}
          <div className="flex items-center gap-1.5 ml-auto">
            <input
              value={newStageName}
              onChange={(e) => setNewStageName(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addStage() } }}
              placeholder="Nova etapa…"
              className="bg-surface border border-border rounded-lg px-3 py-1.5 text-xs font-body text-ink placeholder-muted/60 focus:outline-none focus:border-accent w-36"
            />
            <button
              onClick={addStage}
              className="btn-press px-3 py-1.5 rounded-lg text-xs font-display font-semibold bg-surface border border-border text-ink hover:border-accent transition-colors"
            >
              + Etapa
            </button>
          </div>
        </div>
        <p className="text-[11px] font-body text-muted">
          {FUNNEL_PRESETS.find((p) => p.key === activePreset)?.desc || 'Etapas atuais do seu funil — troque de modelo ou adicione etapas quando quiser.'}
          {' '}Trocar de modelo não apaga negócios — os que estavam em etapas antigas ficam na coluna “Sem etapa definida” até você arrastar pro lugar certo.
        </p>
      </div>

      {/* Abas do funil + ferramentas (estrutura do ZapGPT: Quadro/Arquivados, Nutrição, Gerenciar etapas) */}
      <div className="flex items-center gap-2 flex-wrap">
        <div className="flex bg-surface border border-border rounded-xl p-1 gap-1">
          <button onClick={() => setBoardTab('quadro')} className={`px-3.5 py-1.5 rounded-lg text-xs font-display font-bold transition-colors ${boardTab === 'quadro' ? 'bg-accent text-on-accent' : 'text-muted hover:text-ink'}`}>
            Quadro
          </button>
          <button onClick={() => setBoardTab('arquivados')} className={`px-3.5 py-1.5 rounded-lg text-xs font-display font-bold transition-colors ${boardTab === 'arquivados' ? 'bg-accent text-on-accent' : 'text-muted hover:text-ink'}`}>
            Arquivados ({archivedOpps.length})
          </button>
        </div>
        <div className="flex items-center gap-2 ml-auto">
          <button onClick={() => setShowNutrition(true)} className="btn-press inline-flex items-center gap-1.5 text-xs font-display font-semibold bg-card border border-border text-muted hover:text-ink px-3 py-2 rounded-lg transition-colors">
            <Sprout size={13} /> Nutrição
          </button>
          <button onClick={() => setShowStages(true)} className="btn-press inline-flex items-center gap-1.5 text-xs font-display font-semibold bg-card border border-border text-muted hover:text-ink px-3 py-2 rounded-lg transition-colors">
            <Settings2 size={13} /> Gerenciar etapas
          </button>
        </div>
      </div>

      {boardTab === 'quadro' ? (
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-4">
        {columns.map((stage) => {
          const items = stage.key === '__sem_etapa' ? orphanOpps : opps.filter((o) => o.stage === stage.key)
          const stageTotal = items.reduce((s, o) => s + total(o), 0)
          return (
            <div
              key={stage.key}
              onDragOver={(e) => { e.preventDefault(); setDragOverStage(stage.key) }}
              onDragLeave={() => setDragOverStage(null)}
              onDrop={(e) => {
                e.preventDefault()
                setDragOverStage(null)
                if (stage.key === '__sem_etapa') return
                const id = e.dataTransfer.getData('text/plain')
                const opp = opps.find((o) => o.id === id)
                if (opp) moveTo(opp, stage.key)
              }}
              className={`rounded-[14px] border p-3 min-h-[200px] transition-colors ${
                dragOverStage === stage.key ? 'border-accent bg-accent/5' : 'border-border bg-card'
              }`}
            >
              <div className="px-1 pb-1">
                <div className="flex items-center justify-between">
                  <span className={`px-2 py-0.5 rounded-full text-[11px] font-mono uppercase tracking-wide border ${stage.tint}`}>
                    {stage.label}
                  </span>
                  <span className="flex items-center gap-1">
                  <span className="text-muted text-xs font-mono">{items.length}</span>
                  {activePreset === 'custom' && stage.key !== '__sem_etapa' && (
                    <button
                      onClick={() => removeStage(stage.key)}
                      title="Remover esta etapa do funil"
                      className="text-muted hover:text-red-500 p-0.5"
                    >
                      <Trash2 size={11} />
                    </button>
                  )}
                </span>
                </div>
                {stage.desc && <p className="text-[10px] font-body text-muted mt-1">{stage.desc}</p>}
              </div>
              <p className="text-muted text-[11px] font-mono px-1 pb-2">{money(stageTotal)}</p>
              <div className="space-y-2">
                {items.map((o) => (
                  <div
                    key={o.id}
                    draggable
                    onDragStart={(e) => e.dataTransfer.setData('text/plain', o.id)}
                    onClick={() => setEditing(o)}
                    className="bg-bg border border-border rounded-[10px] p-3 cursor-grab active:cursor-grabbing hover:border-accent/40 transition-colors"
                  >
                    <p className="text-sm text-white font-body font-medium truncate">{o.title}</p>
                    {o.contacts?.name && <p className="text-muted text-xs font-body mt-0.5 truncate">{o.contacts.name}</p>}
                    <p className="text-accent text-xs font-mono mt-1.5 flex items-center gap-1"><DollarSign size={10} /> {money(total(o))}</p>
                  </div>
                ))}
                {items.length === 0 && (
                  <p className="text-muted text-xs font-body text-center py-6">Nenhum negócio</p>
                )}
              </div>
            </div>
          )
        })}
      </div>
      ) : (
        <div className="bg-card border border-border rounded-2xl overflow-hidden">
          <div className="px-5 py-3.5 border-b border-border flex items-center gap-2">
            <Archive size={15} className="text-muted" />
            <p className="text-sm font-display font-semibold text-ink">Negócios arquivados</p>
            <span className="text-[11px] font-bold bg-surface text-muted px-2 py-0.5 rounded-full tabular-nums">{archivedOpps.length}</span>
          </div>
          {archivedOpps.length === 0 ? (
            <p className="text-sm font-body text-muted px-5 py-10 text-center">Nada arquivado ainda — negócios ganhos, perdidos ou resolvidos aparecem aqui.</p>
          ) : (
            <div className="divide-y divide-border/70">
              {archivedOpps.map((o) => (
                <div key={o.id} className="px-5 py-3 flex items-center gap-3 flex-wrap">
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-display font-semibold text-ink truncate">{o.title}</p>
                    <p className="text-xs font-body text-muted truncate">
                      {o.contacts?.name || '—'} · fechado em {new Date(o.closed_at || o.created_at).toLocaleDateString('pt-BR')}
                    </p>
                  </div>
                  <span className="text-[10px] font-mono uppercase tracking-wide bg-surface border border-border text-muted px-2 py-0.5 rounded-full">{o.stage}</span>
                  <span className="text-sm font-mono text-ink tabular-nums">{money(total(o))}</span>
                  <button onClick={() => moveTo(o, stages[0]?.key || 'Novo')} className="btn-press text-xs font-display font-semibold text-accent hover:underline">
                    Reabrir
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {editing !== null && <OpportunityModal opportunity={editing} clientId={clientId} term={term} initialStage={stages[0]?.key || 'Novo'} onClose={() => setEditing(null)} onSaved={() => { setEditing(null); fetchOpps() }} />}
      {showStages && (
        <StagesModal
          stages={stages}
          counts={stages.reduce((acc, s) => ({ ...acc, [s.key]: opps.filter((o) => o.stage === s.key).length }), {})}
          onClose={() => setShowStages(false)}
          onApply={applyStages}
        />
      )}
      {showNutrition && (
        <NutritionModal
          stages={stages}
          opps={opps}
          clientId={clientId}
          onClose={() => setShowNutrition(false)}
        />
      )}
    </div>
  )
}

function BoardSpinner() {
  return (
    <div className="flex items-center justify-center h-64">
      <div className="w-6 h-6 border-2 border-accent border-t-transparent rounded-full animate-spin" />
    </div>
  )
}

function StagesModal({ stages, counts = {}, onClose, onApply }) {
  const [items, setItems] = useState(stages.map((s) => ({ orig: s.key, name: s.label })))
  const [newName, setNewName] = useState('')
  const [saving, setSaving] = useState(false)

  const names = items.map((i) => i.name.trim())
  const valid = items.length > 0 && names.every(Boolean) && new Set(names.map((n) => n.toLowerCase())).size === names.length

  async function save() {
    if (!valid) return
    setSaving(true)
    const renames = items
      .filter((i) => i.orig && i.name.trim() !== i.orig)
      .map((i) => ({ from: i.orig, to: i.name.trim() }))
    await onApply(names, renames)
    setSaving(false)
  }

  return (
    <Modal>
      <div className="bg-card border border-border rounded-2xl p-6 w-full max-w-lg max-h-[90vh] overflow-y-auto animate-fadein">
        <div className="flex items-center justify-between mb-1">
          <h3 className="font-display font-bold text-xl text-ink">Gerenciar etapas</h3>
          <button onClick={onClose} className="text-muted hover:text-ink"><X size={20} /></button>
        </div>
        <p className="text-xs font-body text-muted mb-4">
          Renomeie, adicione ou remova etapas. Renomear move os negócios da etapa antiga pra nova automaticamente.
        </p>

        <div className="space-y-2">
          {items.map((item, i) => (
            <div key={i} className="flex items-center gap-2">
              <input
                value={item.name}
                onChange={(e) => setItems((arr) => arr.map((it, idx) => idx === i ? { ...it, name: e.target.value } : it))}
                className="flex-1 bg-surface border border-border rounded-lg px-3 py-2 text-sm text-ink font-body focus:outline-none focus:border-accent"
              />
              <span className="text-[11px] font-mono text-muted w-14 text-right tabular-nums">{item.orig ? (counts[item.orig] || 0) : 0} neg.</span>
              <button
                onClick={() => items.length > 1 && setItems((arr) => arr.filter((_, idx) => idx !== i))}
                disabled={items.length <= 1}
                title="Remover etapa (negócios vão pra Sem etapa definida)"
                className="text-muted hover:text-red-500 disabled:opacity-30 p-1.5"
              >
                <Trash2 size={15} />
              </button>
            </div>
          ))}
        </div>

        <div className="flex gap-2 mt-3">
          <input
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter' && newName.trim()) { setItems((arr) => [...arr, { orig: null, name: newName.trim() }]); setNewName('') } }}
            placeholder="Nova etapa…"
            className="flex-1 bg-surface border border-border rounded-lg px-3 py-2 text-sm text-ink font-body placeholder-muted/50 focus:outline-none focus:border-accent"
          />
          <button
            onClick={() => { if (newName.trim()) { setItems((arr) => [...arr, { orig: null, name: newName.trim() }]); setNewName('') } }}
            className="btn-press px-3 py-2 rounded-lg text-xs font-display font-bold bg-surface border border-border text-ink hover:border-accent transition-colors"
          >
            + Etapa
          </button>
        </div>

        <div className="flex gap-3 mt-6">
          <button type="button" onClick={onClose} className="flex-1 border border-border text-muted py-2.5 rounded-lg text-sm font-body hover:text-ink transition-colors">Cancelar</button>
          <button type="button" onClick={save} disabled={!valid || saving} className="flex-1 bg-accent hover:bg-accent-dim disabled:opacity-40 text-on-accent py-2.5 rounded-lg text-sm font-display font-bold transition-colors">
            {saving ? 'Salvando…' : 'Salvar etapas'}
          </button>
        </div>
      </div>
    </Modal>
  )
}

function NutritionModal({ stages, opps, clientId, onClose }) {
  const storageKey = `zaparte_nutrition_${clientId}`
  const [templates, setTemplates] = useState(() => {
    try { return JSON.parse(localStorage.getItem(storageKey) || '{}') } catch { return {} }
  })
  const [saved, setSaved] = useState(false)
  const [copiedStage, setCopiedStage] = useState(null)
  const weekAgo = Date.now() - 7 * 86400000

  function save() {
    try { localStorage.setItem(storageKey, JSON.stringify(templates)) } catch { /* segue em memória */ }
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  async function copyTemplate(stageKey) {
    try {
      await navigator.clipboard.writeText(templates[stageKey] || '')
      setCopiedStage(stageKey)
      setTimeout(() => setCopiedStage(null), 1500)
    } catch { /* texto continua selecionável */ }
  }

  return (
    <Modal>
      <div className="bg-card border border-border rounded-2xl p-6 w-full max-w-lg max-h-[90vh] overflow-y-auto animate-fadein">
        <div className="flex items-center justify-between mb-1">
          <h3 className="font-display font-bold text-xl text-ink flex items-center gap-2"><Sprout size={18} className="text-success" /> Nutrição por etapa</h3>
          <button onClick={onClose} className="text-muted hover:text-ink"><X size={20} /></button>
        </div>
        <p className="text-xs font-body text-muted mb-4">
          Mensagem sugerida pra cada etapa — pra você copiar e usar no envio manual ou no lembrete.
          Nada sai sozinho daqui. Os selos mostram negócios parados há 7+ dias na etapa.
        </p>

        <div className="space-y-3">
          {stages.map((s) => {
            const stale = opps.filter((o) => o.stage === s.key && !CLOSED_STAGES.has(o.stage) && new Date(o.created_at).getTime() < weekAgo).length
            return (
              <div key={s.key} className="border border-border rounded-xl p-3 space-y-2 bg-surface/40">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className={`px-2 py-0.5 rounded-full text-[11px] font-mono uppercase tracking-wide border ${s.tint}`}>{s.label}</span>
                  {stale > 0 && <span className="text-[10px] font-bold bg-gold/15 text-gold px-2 py-0.5 rounded-full">{stale} parado(s) há 7d+</span>}
                  <button onClick={() => copyTemplate(s.key)} disabled={!templates[s.key]?.trim()} className="btn-press ml-auto inline-flex items-center gap-1 text-[11px] font-display font-semibold text-accent disabled:opacity-40 hover:underline">
                    {copiedStage === s.key ? <><Check size={11} /> Copiado</> : <><Copy size={11} /> Copiar</>}
                  </button>
                </div>
                <textarea
                  value={templates[s.key] || ''}
                  onChange={(e) => setTemplates((t) => ({ ...t, [s.key]: e.target.value }))}
                  rows={2}
                  placeholder={`Mensagem pra quem está em “${s.label}”… (ex.: Oi, {{nome}}! Passando pra saber se ainda faz sentido seguirmos.)`}
                  className="w-full bg-card border border-border rounded-lg px-3 py-2 text-sm text-ink font-body placeholder-muted/50 focus:outline-none focus:border-accent resize-none"
                />
              </div>
            )
          })}
        </div>

        <div className="flex gap-3 mt-6 items-center">
          <button type="button" onClick={onClose} className="flex-1 border border-border text-muted py-2.5 rounded-lg text-sm font-body hover:text-ink transition-colors">Fechar</button>
          <button type="button" onClick={save} className="flex-1 bg-accent hover:bg-accent-dim text-on-accent py-2.5 rounded-lg text-sm font-display font-bold transition-colors">
            {saved ? 'Salvo ✓' : 'Salvar mensagens'}
          </button>
        </div>
      </div>
    </Modal>
  )
}

function OpportunityModal({ opportunity, clientId, term, initialStage = 'Novo', onClose, onSaved }) {
  const t = term || { item: 'Produto', items: 'Produtos', unit: 'Loja' }
  const isNew = !opportunity.id
  const [title, setTitle] = useState(opportunity.title || '')
  const [contactId, setContactId] = useState(opportunity.contact_id || '')
  const [notes, setNotes] = useState(opportunity.notes || '')
  const [contacts, setContacts] = useState([])
  const [items, setItems] = useState([{ description: '', qty: 1, unit_price: '' }])
  const [saving, setSaving] = useState(false)
  const [err, setErr] = useState(null)

  useEffect(() => {
    supabase.from('contacts').select('id, name').eq('client_id', clientId).order('name').then(({ data }) => setContacts(data || []))
    if (!isNew) {
      supabase.from('opportunity_items').select('id, description, qty, unit_price').eq('opportunity_id', opportunity.id).then(({ data }) => {
        if (data?.length) setItems(data)
      })
    }
  }, [])

  // Sem seletor de produto/catálogo: o ERP saiu do produto na fase 1.
  // Item é descrição livre + qtd + preço — funciona pra qualquer nicho.
  function updateItem(i, field, value) {
    setItems(its => its.map((it, idx) => idx === i ? { ...it, [field]: value } : it))
  }
  function addItem() { setItems(its => [...its, { description: '', qty: 1, unit_price: '' }]) }
  function removeItem(i) { setItems(its => its.filter((_, idx) => idx !== i)) }

  const total = items.reduce((s, i) => s + (Number(i.qty) || 0) * (Number(i.unit_price) || 0), 0)

  async function save(e) {
    e.preventDefault()
    setSaving(true)
    setErr(null)
    const validItems = items.filter(i => i.description.trim())

    let oppId = opportunity.id
    if (isNew) {
      const { data, error } = await supabase.from('opportunities').insert({ client_id: clientId, title, contact_id: contactId || null, notes, stage: initialStage }).select().single()
      if (error) { setSaving(false); setErr(error.message); return }
      oppId = data.id
    } else {
      const { error } = await supabase.from('opportunities').update({ title, contact_id: contactId || null, notes }).eq('id', oppId)
      if (error) { setSaving(false); setErr(error.message); return }
      await supabase.from('opportunity_items').delete().eq('opportunity_id', oppId)
    }

    if (validItems.length > 0) {
      await supabase.from('opportunity_items').insert(validItems.map(i => ({
        opportunity_id: oppId, product_id: null, description: i.description, qty: Number(i.qty) || 1, unit_price: Number(i.unit_price) || 0,
      })))
    }
    setSaving(false)
    onSaved()
  }

  async function handleDelete() {
    if (!confirm(`Excluir o negócio "${opportunity.title}"?`)) return
    await supabase.from('opportunities').delete().eq('id', opportunity.id)
    onSaved()
  }

  return (
    <Modal>
      <div className="bg-card border border-border rounded-2xl p-6 w-full max-w-lg max-h-[90vh] overflow-y-auto animate-fadein">
        <div className="flex items-center justify-between mb-6">
          <h3 className="font-display font-bold text-xl text-white">{isNew ? 'Novo negócio' : 'Editar negócio'}</h3>
          <button onClick={onClose} className="text-muted hover:text-white"><X size={20} /></button>
        </div>
        <form onSubmit={save} className="space-y-4">
          <div>
            <label className="block text-xs text-muted font-body mb-1.5">Título *</label>
            <input value={title} onChange={e => setTitle(e.target.value)} required placeholder={t.item === 'Procedimento' ? 'Ex: Clareamento - Ana Souza' : t.item === 'Serviço' ? 'Ex: Revisão - Cliente X' : 'Ex: Pedido - Cliente'}
              className="w-full bg-surface border border-border rounded-lg px-4 py-3 text-sm text-white font-body placeholder-muted/50 focus:outline-none focus:border-accent" />
          </div>
          <div>
            <label className="block text-xs text-muted font-body mb-1.5">Contato</label>
            <select value={contactId} onChange={e => setContactId(e.target.value)}
              className="w-full bg-surface border border-border rounded-lg px-4 py-3 text-sm text-white font-body focus:outline-none focus:border-accent">
              <option value="">Sem contato vinculado</option>
              {contacts.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>

          <div className="space-y-2.5 border border-border rounded-lg p-3">
            <p className="text-xs text-muted font-body uppercase tracking-wide">{t.items.toUpperCase()}</p>
            {items.map((it, i) => (
              <div key={i} className="grid grid-cols-[1fr_55px_75px_auto] gap-2 items-center">
                <input placeholder={t.item} value={it.description} onChange={e => updateItem(i, 'description', e.target.value)}
                  className="bg-surface border border-border rounded-lg px-2.5 py-2 text-xs text-white font-body focus:outline-none focus:border-accent" />
                <input type="number" min="0" step="1" placeholder="Qtd" value={it.qty} onChange={e => updateItem(i, 'qty', e.target.value)}
                  className="bg-surface border border-border rounded-lg px-2 py-2 text-xs text-white font-body focus:outline-none focus:border-accent" />
                <input type="number" min="0" step="0.01" placeholder="R$" value={it.unit_price} onChange={e => updateItem(i, 'unit_price', e.target.value)}
                  className="bg-surface border border-border rounded-lg px-2 py-2 text-xs text-white font-body focus:outline-none focus:border-accent" />
                <button type="button" onClick={() => removeItem(i)} className="text-muted hover:text-red-400 p-1"><X size={14} /></button>
              </div>
            ))}
            <button type="button" onClick={addItem} className="text-accent text-xs font-display font-bold hover:underline">+ Adicionar item</button>
            <div className="flex justify-between pt-2 border-t border-border text-sm font-body">
              <span className="text-muted">Total</span>
              <span className="text-white font-semibold">{money(total)}</span>
            </div>
          </div>

          <div>
            <label className="block text-xs text-muted font-body mb-1.5">Observações</label>
            <textarea value={notes} onChange={e => setNotes(e.target.value)} rows={2}
              className="w-full bg-surface border border-border rounded-lg px-4 py-3 text-sm text-white font-body focus:outline-none focus:border-accent resize-none" />
          </div>

          {err && <p className="text-red-400 text-xs font-body">{err}</p>}
          <div className="flex gap-3 pt-2">
            {!isNew && (
              <button type="button" onClick={handleDelete} className="border border-red-400/30 text-red-400 px-4 py-3 rounded-lg text-sm font-body hover:bg-red-400/10 transition-colors"><Trash2 size={15} /></button>
            )}
            <button type="button" onClick={onClose} className="flex-1 border border-border text-muted py-3 rounded-lg text-sm font-body hover:text-white transition-colors">Cancelar</button>
            <button type="submit" disabled={saving} className="flex-1 bg-accent hover:bg-accent-dim disabled:opacity-50 text-bg py-3 rounded-lg text-sm font-display font-bold transition-colors">
              {saving ? 'Salvando...' : isNew ? 'Criar' : 'Salvar'}
            </button>
          </div>
        </form>
      </div>
    </Modal>
  )
}
