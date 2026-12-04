import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Users, MessageCircle, Megaphone, ShoppingCart, Package,
  Wallet, Landmark, ArrowRight, Plus, TrendingUp, AlertTriangle, Bot
} from 'lucide-react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../contexts/AuthContext'
import { getTerminology } from '../lib/verticals'

function money(val) {
  return `R$ ${Number(val || 0).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
}

export default function Dashboard() {
  const { profile, client } = useAuth()
  const activeClient = client || profile?.client
  const clientId = profile?.client_id || activeClient?.id
  const modules = activeClient?.modules || {}
  const term = getTerminology(activeClient)

  const hasPdv = modules.pdv === true
  const hasStock = modules.estoque === true
  const hasCrm = modules.crm === true
  const hasFinance = modules.financeiro === true
  const hasIa = modules.ia_agent === true

  const [loading, setLoading] = useState(true)
  const [stats, setStats] = useState({
    contacts: 0,
    campaigns: 0,
    messagesToday: 0,
    salesToday: 0,
    salesCount: 0,
    lowStock: 0,
  })

  useEffect(() => {
    if (!clientId) return
    let active = true

    async function load() {
      setLoading(true)
      try {
        const today = new Date()
        today.setHours(0, 0, 0, 0)
        const todayIso = today.toISOString()

        const [contactsRes, campaignsRes, inboundRes] = await Promise.all([
          supabase.from('contacts').select('id', { count: 'exact', head: true }).eq('client_id', clientId),
          supabase.from('campaigns').select('id', { count: 'exact', head: true }).eq('client_id', clientId),
          supabase.from('inbound_messages').select('id', { count: 'exact', head: true }).eq('client_id', clientId).gte('created_at', todayIso),
        ])

        let salesToday = 0
        let salesCount = 0
        if (hasPdv) {
          const { data: opps } = await supabase
            .from('opportunities')
            .select('id, opportunity_payments (amount)')
            .eq('client_id', clientId)
            .eq('stage', 'Ganho')
            .gte('closed_at', todayIso)
          salesCount = (opps || []).length
          salesToday = (opps || []).reduce(
            (acc, o) => acc + (o.opportunity_payments || []).reduce((s, p) => s + Number(p.amount || 0), 0),
            0
          )
        }

        let lowStock = 0
        if (hasStock) {
          const { data: prods } = await supabase
            .from('products')
            .select('id, stock_quantity, min_stock')
            .eq('client_id', clientId)
          lowStock = (prods || []).filter(
            (p) => Number(p.stock_quantity || 0) <= Number(p.min_stock || 3)
          ).length
        }

        if (active) {
          setStats({
            contacts: contactsRes.count || 0,
            campaigns: campaignsRes.count || 0,
            messagesToday: inboundRes.count || 0,
            salesToday,
            salesCount,
            lowStock,
          })
        }
      } finally {
        if (active) setLoading(false)
      }
    }

    load()
    return () => { active = false }
  }, [clientId, hasPdv, hasStock])

  const kpis = [
    {
      label: term.customers,
      value: stats.contacts.toLocaleString('pt-BR'),
      sub: 'cadastrados na base',
      icon: Users,
      to: '/contacts',
    },
    {
      label: 'Mensagens hoje',
      value: stats.messagesToday.toLocaleString('pt-BR'),
      sub: 'recebidas no WhatsApp',
      icon: MessageCircle,
      to: '/conversations',
    },
    ...(hasPdv
      ? [
          {
            label: 'Vendas hoje',
            value: money(stats.salesToday),
            sub: `${stats.salesCount} venda(s) concluída(s)`,
            icon: TrendingUp,
            to: '/pdv',
          },
        ]
      : [
          {
            label: 'Campanhas',
            value: stats.campaigns.toLocaleString('pt-BR'),
            sub: 'criadas no sistema',
            icon: Megaphone,
            to: '/campaigns',
          },
        ]),
    ...(hasStock
      ? [
          {
            label: 'Estoque baixo',
            value: String(stats.lowStock),
            sub: `${term.items.toLowerCase()} em atenção`,
            icon: AlertTriangle,
            to: '/stock',
          },
        ]
      : []),
  ]

  const quickActions = [
    { label: 'Nova Campanha', desc: 'Enviar mensagem no WhatsApp', to: '/campaigns/new', icon: Megaphone, primary: true },
    { label: `Novo ${term.customer}`, desc: 'Adicionar na sua base', to: '/contacts', icon: Plus },
    { label: 'Abrir Conversas', desc: 'Responder clientes agora', to: '/conversations', icon: MessageCircle },
    ...(hasPdv ? [{ label: 'Abrir PDV', desc: 'Registrar venda no balcão', to: '/pdv', icon: ShoppingCart }] : []),
    ...(hasCrm ? [{ label: term.deals, desc: 'Ver funil de vendas', to: '/pipeline', icon: TrendingUp }] : []),
    ...(hasFinance ? [{ label: 'Financeiro', desc: 'Contas a pagar e receber', to: '/financeiro', icon: Landmark }] : []),
    ...(hasStock ? [{ label: `${term.items} & Estoque`, desc: 'Gerenciar catálogo local', to: '/stock', icon: Package }] : []),
    ...(hasIa ? [{ label: 'Agente de IA', desc: 'Configurar atendimento 24h', to: '/ai-agent', icon: Bot }] : []),
  ]

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      {/* Cabeçalho limpo */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-mono uppercase tracking-wider text-muted">
            {term.unit} · Painel de Controle
          </p>
          <h1 className="font-display font-bold text-2xl sm:text-3xl text-ink mt-1">
            Olá, {activeClient?.name || 'bem-vindo'}
          </h1>
        </div>

        <Link
          to={hasPdv ? '/pdv' : '/campaigns/new'}
          className="btn-press inline-flex items-center justify-center gap-2 bg-accent hover:bg-accent-dim text-on-accent text-sm font-display font-semibold px-4 py-2.5 rounded-xl shadow-xs"
        >
          <Plus size={16} />
          <span>{hasPdv ? 'Nova Venda (PDV)' : 'Nova Campanha'}</span>
        </Link>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {loading
          ? Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="h-28 skeleton rounded-2xl" />
            ))
          : kpis.map((kpi) => {
              const Icon = kpi.icon
              return (
                <Link
                  key={kpi.label}
                  to={kpi.to}
                  className="group bg-card border border-border hover:border-accent/40 rounded-2xl p-5 transition-all"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium text-muted">{kpi.label}</span>
                    <div className="w-8 h-8 rounded-lg bg-surface text-muted group-hover:bg-accent/10 group-hover:text-accent flex items-center justify-center transition-colors">
                      <Icon size={16} />
                    </div>
                  </div>
                  <p className="font-display font-bold text-2xl text-ink tabular-nums mt-3">
                    {kpi.value}
                  </p>
                  <p className="text-xs text-muted mt-1">{kpi.sub}</p>
                </Link>
              )
            })}
      </div>

      {/* Atalhos Rápidos */}
      <div className="space-y-4">
        <h2 className="font-display font-semibold text-base text-ink">
          Acesso rápido
        </h2>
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
                    <p className="font-display font-semibold text-sm text-ink truncate">
                      {act.label}
                    </p>
                    <p className="text-xs text-muted truncate mt-0.5">{act.desc}</p>
                  </div>
                </div>
                <ArrowRight
                  size={16}
                  className="text-muted group-hover:text-accent group-hover:translate-x-0.5 transition-all shrink-0"
                />
              </Link>
            )
          })}
        </div>
      </div>
    </div>
  )
}
