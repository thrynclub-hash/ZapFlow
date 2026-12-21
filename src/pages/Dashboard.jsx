import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Users, MessageCircle, Megaphone, ArrowRight, Plus, TrendingUp, Bot, Cake,
  RefreshCw, AlertTriangle, CheckCircle2, Send, Clock
} from 'lucide-react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../contexts/AuthContext'
import { getTerminology } from '../lib/verticals'

// Dashboard no padrão do painel de referência (ZapGPT): título + filtro de
// período (Hoje / 7 dias / 30 dias), KPIs com sparkline e delta vs. período
// anterior, gráfico de mensagens por dia (recebidas x enviadas) e painel
// "Precisa de você" (mensagens ainda sem tratamento). Tudo com dado REAL:
// inbound_messages (recebidas, status novo/resolvido/ignorado),
// message_logs (enviadas de campanha) e contacts. Sem número inventado —
// nada de "% resolvido pela IA" enquanto não houver essa medição no banco.

const PERIODS = [
  { days: 1, label: 'Hoje' },
  { days: 7, label: '7 dias' },
  { days: 30, label: '30 dias' },
]

function startOfDay(d) {
  const x = new Date(d)
  x.setHours(0, 0, 0, 0)
  return x
}

function timeAgo(iso) {
  const diff = Date.now() - new Date(iso).getTime()
  const min = Math.floor(diff / 60000)
  if (min < 1) return 'agora há pouco'
  if (min < 60) return `há ${min} min`
  const h = Math.floor(min / 60)
  if (h < 24) return `há ${h}h`
  const d = Math.floor(h / 24)
  return d === 1 ? 'há 1 dia' : `há ${d} dias`
}

function pctDelta(curr, prev) {
  if (!prev || prev === 0) return null
  return Math.round(((curr - prev) / prev) * 100)
}

// Busca paginada (PostgREST corta em 1000 por chamada) — mesmo padrão de Reports.jsx.
async function fetchAll(buildQuery) {
  const PAGE = 1000
  let from = 0
  const all = []
  for (;;) {
    const { data, error } = await buildQuery().range(from, from + PAGE - 1)
    if (error) throw error
    all.push(...(data || []))
    if (!data || data.length < PAGE) break
    from += PAGE
    if (from > 20000) break
  }
  return all
}

function Sparkline({ values, color = '#177245' }) {
  const w = 110
  const h = 30
  const max = Math.max(...values, 1)
  const stepX = values.length > 1 ? w / (values.length - 1) : w
  const points = values
    .map((v, i) => `${(i * stepX).toFixed(1)},${(h - 3 - (v / max) * (h - 8)).toFixed(1)}`)
    .join(' ')
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="w-full h-[30px]" preserveAspectRatio="none" aria-hidden="true">
      <polyline points={points} fill="none" stroke={color} strokeWidth="1.8" strokeLinejoin="round" strokeLinecap="round" />
    </svg>
  )
}

export default function Dashboard() {
  const { profile, client } = useAuth()
  const activeClient = client || profile?.client
  const clientId = profile?.client_id || activeClient?.id
  const modules = activeClient?.modules || {}
  const term = getTerminology(activeClient)

  const hasCrm = modules.crm === true
  const hasIa = modules.ia_agent === true

  const [periodDays, setPeriodDays] = useState(7)
  const [loading, setLoading] = useState(true)
  const [reloadKey, setReloadKey] = useState(0)
  const [updatedAt, setUpdatedAt] = useState('')
  const [inbound, setInbound] = useState([])      // recebidas no período
  const [sent, setSent] = useState([])            // enviadas no período
  const [prevInbound, setPrevInbound] = useState(0)
  const [prevSent, setPrevSent] = useState(0)
  const [pendingTotal, setPendingTotal] = useState(0)
  const [pendingOld, setPendingOld] = useState(0)
  const [pendingList, setPendingList] = useState([])
  const [contactsTotal, setContactsTotal] = useState(0)
  const [campaignsPeriod, setCampaignsPeriod] = useState(0)
  const [aiSettings, setAiSettings] = useState(null)

  useEffect(() => {
    if (!clientId) return
    let active = true

    async function load() {
      setLoading(true)
      try {
        const todayStart = startOfDay(new Date())
        const start = new Date(todayStart)
        start.setDate(start.getDate() - (periodDays - 1))
        const prevEnd = start
        const prevStart = new Date(start)
        prevStart.setDate(prevStart.getDate() - periodDays)
        const dayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000)

        const [
          inboundRows, sentRows, prevInb, prevSnt,
          pendTotal, pendOld, pendList, contactsCount, campaignsCount, aiRes,
        ] = await Promise.all([
          fetchAll(() => supabase.from('inbound_messages').select('received_at, status').eq('client_id', clientId).gte('received_at', start.toISOString())),
          fetchAll(() => supabase.from('message_logs').select('created_at').eq('client_id', clientId).eq('status', 'sent').gte('created_at', start.toISOString())),
          supabase.from('inbound_messages').select('id', { count: 'exact', head: true }).eq('client_id', clientId).gte('received_at', prevStart.toISOString()).lt('received_at', prevEnd.toISOString()),
          supabase.from('message_logs').select('id', { count: 'exact', head: true }).eq('client_id', clientId).eq('status', 'sent').gte('created_at', prevStart.toISOString()).lt('created_at', prevEnd.toISOString()),
          supabase.from('inbound_messages').select('id', { count: 'exact', head: true }).eq('client_id', clientId).eq('status', 'novo'),
          supabase.from('inbound_messages').select('id', { count: 'exact', head: true }).eq('client_id', clientId).eq('status', 'novo').lt('received_at', dayAgo.toISOString()),
          supabase.from('inbound_messages').select('received_at, message, phone, contact:contacts(name)').eq('client_id', clientId).eq('status', 'novo').order('received_at', { ascending: false }).limit(5),
          supabase.from('contacts').select('id', { count: 'exact', head: true }).eq('client_id', clientId),
          supabase.from('campaigns').select('id', { count: 'exact', head: true }).eq('client_id', clientId).gte('created_at', start.toISOString()),
          hasIa
            ? supabase.from('ai_agent_settings').select('persona_name, active').eq('client_id', clientId).maybeSingle()
            : Promise.resolve({ data: null }),
        ])

        if (!active) return
        setInbound(inboundRows)
        setSent(sentRows)
        setPrevInbound(prevInb.count || 0)
        setPrevSent(prevSnt.count || 0)
        setPendingTotal(pendTotal.count || 0)
        setPendingOld(pendOld.count || 0)
        setPendingList(pendList.data || [])
        setContactsTotal(contactsCount.count || 0)
        setCampaignsPeriod(campaignsCount.count || 0)
        setAiSettings(aiRes?.data || null)
        setUpdatedAt(new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }))
      } catch (e) {
        console.error('Erro ao carregar dashboard:', e)
      } finally {
        if (active) setLoading(false)
      }
    }

    load()
    return () => { active = false }
  }, [clientId, periodDays, reloadKey, hasIa])

  // Série temporal: por hora (Hoje) ou por dia (7/30 dias)
  const series = useMemo(() => {
    const buckets = []
    if (periodDays === 1) {
      for (let h = 0; h < 24; h++) buckets.push({ label: `${String(h).padStart(2, '0')}h`, inbound: 0, sent: 0, novo: 0 })
      for (const m of inbound) {
        const d = new Date(m.received_at)
        if (buckets[d.getHours()]) {
          buckets[d.getHours()].inbound++
          if (m.status === 'novo') buckets[d.getHours()].novo++
        }
      }
      for (const m of sent) {
        const d = new Date(m.created_at)
        if (buckets[d.getHours()]) buckets[d.getHours()].sent++
      }
    } else {
      const todayStart = startOfDay(new Date())
      const start = new Date(todayStart)
      start.setDate(start.getDate() - (periodDays - 1))
      for (let i = 0; i < periodDays; i++) {
        const d = new Date(start)
        d.setDate(d.getDate() + i)
        buckets.push({
          label: d.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' }),
          inbound: 0, sent: 0, novo: 0,
        })
      }
      const idx = (iso) => Math.floor((startOfDay(new Date(iso)) - start) / 86400000)
      for (const m of inbound) {
        const i = idx(m.received_at)
        if (buckets[i]) {
          buckets[i].inbound++
          if (m.status === 'novo') buckets[i].novo++
        }
      }
      for (const m of sent) {
        const i = idx(m.created_at)
        if (buckets[i]) buckets[i].sent++
      }
    }
    return buckets
  }, [inbound, sent, periodDays])

  const maxBar = Math.max(...series.map((b) => b.inbound + b.sent), 1)

  const deltaInbound = pctDelta(inbound.length, prevInbound)
  const deltaSent = pctDelta(sent.length, prevSent)

  const kpis = [
    {
      label: 'RECEBIDAS',
      value: inbound.length.toLocaleString('pt-BR'),
      delta: deltaInbound,
      sub: periodDays === 1 ? 'mensagens recebidas hoje' : ` nos últimos ${periodDays} dias`,
      series: series.map((b) => b.inbound),
      color: '#177245',
      to: '/conversations',
    },
    {
      label: 'ENVIADAS',
      value: sent.length.toLocaleString('pt-BR'),
      delta: deltaSent,
      sub: 'mensagens de campanha enviadas',
      series: series.map((b) => b.sent),
      color: '#0029E9',
      to: '/campaigns',
    },
    {
      label: 'AGUARDANDO RESPOSTA',
      value: pendingTotal.toLocaleString('pt-BR'),
      delta: null,
      sub: pendingOld > 0 ? `${pendingOld} esperando há mais de 24h` : 'nada esperando há mais de 24h',
      series: series.map((b) => b.novo),
      color: '#B45309',
      to: '/conversations',
    },
    {
      label: term.customers.toUpperCase(),
      value: contactsTotal.toLocaleString('pt-BR'),
      delta: null,
      sub: campaignsPeriod > 0 ? `${campaignsPeriod} campanha(s) no período` : 'na sua base',
      series: series.map((b) => b.inbound),
      color: '#7A736A',
      to: '/contacts',
    },
  ]

  const quickActions = [
    { label: 'Nova Campanha', desc: 'Enviar mensagem no WhatsApp', to: '/campaigns/new', icon: Megaphone, primary: true },
    { label: `Novo ${term.customer}`, desc: 'Adicionar na sua base', to: '/contacts', icon: Plus },
    { label: 'Abrir Conversas', desc: 'Responder clientes agora', to: '/conversations', icon: MessageCircle },
    ...(hasCrm ? [{ label: term.deals, desc: 'Ver funil de vendas', to: '/pipeline', icon: TrendingUp }] : []),
    { label: 'Aniversários', desc: 'Disparar mensagem de aniversário', to: '/birthdays', icon: Cake },
    ...(hasIa ? [{ label: 'Agente de IA', desc: 'Configurar atendimento 24h', to: '/ai-agent', icon: Bot }] : []),
  ]

  const firstName = (activeClient?.name || '').split(' ')[0] || 'bem-vindo'

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      {/* Cabeçalho: título + filtro de período (padrão ZapGPT) */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display font-bold text-3xl text-ink">Dashboard</h1>
          <p className="text-sm text-muted mt-1 font-body">
            Olá, {firstName}. Veja como seu WhatsApp está indo.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {updatedAt && <span className="text-xs text-muted font-body">Atualizado às {updatedAt}</span>}
          <div className="flex items-center bg-card border border-border rounded-full p-1">
            {PERIODS.map((p) => (
              <button
                key={p.days}
                onClick={() => setPeriodDays(p.days)}
                className={`btn-press px-3.5 py-1.5 rounded-full text-xs font-display font-semibold transition-colors ${
                  periodDays === p.days ? 'bg-accent text-on-accent shadow-xs' : 'text-muted hover:text-ink'
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>
          <button
            onClick={() => setReloadKey((k) => k + 1)}
            title="Atualizar"
            className="btn-press w-8 h-8 rounded-full bg-card border border-border flex items-center justify-center text-muted hover:text-ink"
          >
            <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
          </button>
        </div>
      </div>

      {/* Card do Agente de IA (só quando o módulo está contratado) */}
      {hasIa && (
        <div className="bg-accent/5 border border-accent/20 rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center gap-4 justify-between">
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="w-11 h-11 rounded-xl bg-accent text-on-accent flex items-center justify-center shrink-0">
              <Bot size={20} />
            </div>
            <div className="min-w-0">
              <p className="font-display font-bold text-ink flex items-center gap-2">
                Agente de IA
                <span className={`text-[9px] font-display font-bold uppercase tracking-wide px-2 py-0.5 rounded-full ${aiSettings?.active ? 'bg-success/15 text-success' : 'bg-surface text-muted'}`}>
                  {aiSettings?.active ? 'Ativo' : 'Rascunho'}
                </span>
              </p>
              <p className="text-sm text-muted font-body truncate mt-0.5">
                {aiSettings?.persona_name
                  ? `"${aiSettings.persona_name}" atende seu WhatsApp 24h — texto, áudio e imagem.`
                  : 'Configure a atendente virtual do seu número.'}
              </p>
            </div>
          </div>
          <Link to="/ai-agent" className="inline-flex items-center gap-1.5 text-sm font-display font-semibold text-accent hover:gap-2.5 transition-all shrink-0">
            Abrir estúdio <ArrowRight size={15} />
          </Link>
        </div>
      )}

      {/* KPIs com sparkline + delta */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {loading
          ? Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="h-32 animate-pulse bg-card border border-border rounded-2xl" />
            ))
          : kpis.map((kpi) => (
              <Link
                key={kpi.label}
                to={kpi.to}
                className="group bg-card border border-border hover:border-accent/40 rounded-2xl p-5 transition-all"
              >
                <span className="text-[11px] font-mono tracking-wider text-muted font-semibold">{kpi.label}</span>
                <div className="flex items-baseline gap-2 mt-2">
                  <span className="font-display font-bold text-3xl text-ink tabular-nums">{kpi.value}</span>
                  {kpi.delta !== null && (
                    <span className={`text-xs font-body font-semibold ${kpi.delta >= 0 ? 'text-success' : 'text-red-500'}`}>
                      {kpi.delta >= 0 ? '+' : ''}{kpi.delta}%
                    </span>
                  )}
                </div>
                <p className="text-xs text-muted font-body mt-0.5 truncate">{kpi.sub}</p>
                <div className="mt-3">
                  <Sparkline values={kpi.series} color={kpi.color} />
                </div>
              </Link>
            ))}
      </div>

      {/* Gráfico por dia + Precisa de você */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 bg-card border border-border rounded-2xl p-5">
          <div className="flex items-center justify-between gap-3 flex-wrap">
            <h2 className="font-display font-semibold text-ink">
              Mensagens {periodDays === 1 ? 'por hora' : 'por dia'}
            </h2>
            <div className="flex items-center gap-4 text-xs font-body text-muted">
              <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-success inline-block" /> Recebidas</span>
              <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-accent inline-block" /> Enviadas</span>
            </div>
          </div>

          {loading ? (
            <div className="h-48 mt-5 animate-pulse bg-surface rounded-xl" />
          ) : (
            <>
              <div className="flex items-end gap-1.5 h-48 mt-5">
                {series.map((b, i) => (
                  <div
                    key={i}
                    className="flex-1 flex flex-col justify-end h-full gap-0"
                    title={`${b.label} — Recebidas: ${b.inbound} · Enviadas: ${b.sent}`}
                  >
                    <div className="w-full rounded-t-md bg-accent transition-all" style={{ height: `${(b.sent / maxBar) * 100}%`, minHeight: b.sent > 0 ? 3 : 0 }} />
                    <div className="w-full bg-success transition-all" style={{ height: `${(b.inbound / maxBar) * 100}%`, minHeight: b.inbound > 0 ? 3 : 0 }} />
                  </div>
                ))}
              </div>
              <div className="flex gap-1.5 mt-2">
                {series.map((b, i) => (
                  <div key={i} className="flex-1 text-center text-[10px] font-mono text-muted truncate">
                    {periodDays === 30 && i % 5 !== 0 ? '' : b.label}
                  </div>
                ))}
              </div>
            </>
          )}
        </div>

        {/* Precisa de você */}
        <div className="bg-card border border-border rounded-2xl p-5 flex flex-col">
          <div className="flex items-center justify-between">
            <h2 className="font-display font-semibold text-ink flex items-center gap-2">
              <AlertTriangle size={17} className="text-gold" />
              Precisa de você
            </h2>
            <span className="text-[11px] font-display font-bold bg-surface text-muted px-2 py-0.5 rounded-full tabular-nums">
              {pendingTotal}
            </span>
          </div>

          <div className="flex flex-wrap gap-1.5 mt-3">
            <span className="text-[11px] font-body font-semibold bg-red-500/10 text-red-600 px-2.5 py-1 rounded-full">
              {pendingTotal} sem resposta
            </span>
            {pendingOld > 0 && (
              <span className="text-[11px] font-body font-semibold bg-gold/15 text-gold px-2.5 py-1 rounded-full">
                {pendingOld} há mais de 24h
              </span>
            )}
          </div>

          <div className="mt-4 space-y-3 flex-1">
            {loading ? (
              <div className="h-24 animate-pulse bg-surface rounded-xl" />
            ) : pendingList.length === 0 ? (
              <div className="flex items-start gap-2.5 bg-success/5 border border-success/20 rounded-xl p-3.5">
                <CheckCircle2 size={17} className="text-success shrink-0 mt-0.5" />
                <p className="text-sm font-body text-ink">
                  Nada pendente. Todas as mensagens recebidas já foram tratadas.
                </p>
              </div>
            ) : (
              pendingList.map((m, i) => (
                <Link key={i} to="/conversations" className="block bg-surface/70 hover:bg-surface border border-border/70 rounded-xl p-3.5 transition-colors">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-display font-semibold text-ink truncate">
                      {m.contact?.name || m.phone || 'Cliente'}
                    </p>
                    <span className="text-[10px] font-mono text-muted shrink-0 flex items-center gap-1">
                      <Clock size={10} /> {timeAgo(m.received_at)}
                    </span>
                  </div>
                  {m.message && (
                    <p className="text-xs font-body text-muted italic truncate mt-1">“{m.message}”</p>
                  )}
                </Link>
              ))
            )}
          </div>

          <Link to="/conversations" className="inline-flex items-center gap-1.5 text-sm font-display font-semibold text-accent hover:gap-2.5 transition-all mt-4">
            <MessageCircle size={15} /> Abrir Conversas <ArrowRight size={15} />
          </Link>
        </div>
      </div>

      {/* Atalhos rápidos */}
      <div className="space-y-4">
        <h2 className="font-display font-semibold text-base text-ink">Acesso rápido</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {quickActions.map((act) => {
            const Icon = act.icon
            return (
              <Link
                key={act.label}
                to={act.to}
                className="btn-press group bg-card border border-border hover:border-accent/40 rounded-2xl p-5 flex items-center justify-between gap-4 transition-all"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                      act.primary
                        ? 'bg-accent text-on-accent'
                        : 'bg-surface text-ink group-hover:bg-accent/10 group-hover:text-accent transition-colors'
                    }`}
                  >
                    <Icon size={18} />
                  </div>
                  <div className="min-w-0">
                    <p className="font-display font-semibold text-sm text-ink truncate">{act.label}</p>
                    <p className="text-xs text-muted truncate mt-0.5">{act.desc}</p>
                  </div>
                </div>
                <ArrowRight size={16} className="text-muted group-hover:text-accent group-hover:translate-x-0.5 transition-all shrink-0" />
              </Link>
            )
          })}
        </div>
      </div>

      {/* Rodapé discreto com totais */}
      <p className="text-xs font-body text-muted flex items-center gap-1.5">
        <Send size={12} />
        Base com {contactsTotal.toLocaleString('pt-BR')} {term.customers.toLowerCase()} · {campaignsPeriod} campanha(s) no período · Mensagens enviadas contam campanhas (message_logs).
      </p>
    </div>
  )
}
