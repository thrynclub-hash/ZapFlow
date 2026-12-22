import { useEffect, useState } from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import {
  LayoutDashboard, Users, Megaphone, BarChart2, Settings,
  LogOut, Shield, Building2, Tag, Smartphone, X, MessageCircle,
  Bot, Sparkles, Zap,
  GitBranch, PanelLeftClose, PanelLeftOpen, CheckCircle2, XCircle, Cake, Code2, Blocks, Map, Image as ImageIcon
} from 'lucide-react'
import { useAuth } from '../contexts/AuthContext'
import { getTerminology } from '../lib/verticals'
import { supabase } from '../lib/supabase'

// Navegação limpa para o cliente final — exibe APENAS o que foi contratado,
// sem poluição de marketplaces, termos técnicos ou botões duplicados.
// Seções em maiúsculas + badge "Novo" (padrão do painel ZapGPT).
function buildClientNavGroups(term) {
  return [
    {
      title: null,
      items: [
        { to: '/dashboard', icon: LayoutDashboard, label: 'Início' },
      ],
    },
    {
      title: 'Clientes & Vendas',
      items: [
        { to: '/contacts', icon: Users, label: term.customers },
        { to: '/pipeline', icon: GitBranch, label: term.deals, module: 'crm' },
      ],
    },
    {
      title: 'WhatsApp',
      items: [
        { to: '/conversations', icon: MessageCircle, label: 'Conversas' },
        { to: '/campaigns', icon: Megaphone, label: 'Campanhas' },
        { to: '/creatives', icon: ImageIcon, label: 'Criativos' },
        { to: '/ai-agent', icon: Bot, label: 'Agente de IA', module: 'ia_agent', badge: 'Novo' },
        { to: '/onboarding-agente', icon: Sparkles, label: 'Criar atendente', module: 'ia_agent' },
      ],
    },
    {
      title: 'Sistema',
      items: [
        { to: '/birthdays', icon: Cake, label: 'Aniversários' },
        { to: '/reports', icon: BarChart2, label: 'Relatórios' },
        { to: '/integracoes', icon: Blocks, label: 'Integrações' },
        { to: '/desenvolvedores', icon: Code2, label: 'Desenvolvedores' },
        { to: '/roadmap', icon: Map, label: 'Roadmap e ideias' },
        { to: '/settings', icon: Settings, label: 'Configurações' },
      ],
    },
  ]
}

const adminNavGroups = [
  {
    title: 'Administração',
    items: [
      { to: '/admin', icon: LayoutDashboard, label: 'Visão Geral' },
      { to: '/admin/clients', icon: Building2, label: 'Clientes' },
      { to: '/admin/setup', icon: Sparkles, label: 'Setup de Cliente' },
      { to: '/admin/numbers', icon: Smartphone, label: 'Números WhatsApp' },
      { to: '/admin/pricing', icon: Tag, label: 'Planos & Margem' },
    ],
  },
]

const resellerNavGroups = [
  {
    title: 'Painel Parceiro',
    items: [
      { to: '/reseller/clients', icon: Building2, label: 'Meus Clientes' },
      { to: '/reseller/setup', icon: Sparkles, label: 'Setup de Cliente' },
      { to: '/reseller/numbers', icon: Smartphone, label: 'Números WhatsApp' },
    ],
  },
]

function initials(name) {
  return (name || '?')
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join('')
}

export default function Sidebar({
  isAdmin,
  isReseller = false,
  open = false,
  collapsed = false,
  onToggleCollapse = () => {},
  onClose = () => {},
}) {
  const { profile, client, resellerBrand, logout } = useAuth()
  const navigate = useNavigate()
  const term = getTerminology(client || profile?.client)
  const rawNavGroups = isAdmin
    ? adminNavGroups
    : isReseller
    ? resellerNavGroups
    : buildClientNavGroups(term)

  const modules = profile?.client?.modules || {}
  const navGroups = rawNavGroups
    .map((g) => ({
      ...g,
      items: g.items.filter((i) => !i.module || modules[i.module] === true),
    }))
    .filter((g) => g.items.length > 0)

  const brand = isAdmin ? null : isReseller ? client : (resellerBrand || client)
  const brandName = brand?.name || 'ZapArte'
  const brandLogo = brand?.logo_url || null
  const userName = profile?.full_name || profile?.email || 'Usuário'

  // Seletor de número (padrão ZapGPT: "Número selecionado" + status
  // Conectado). Lista vem do client_numbers; o campo connection_status é
  // atualizado sozinho pelo run-automations (a cada 5 min) e pelo
  // botão "testar conexão" (zapi-status).
  const clientId = profile?.client_id || null
  const [numbers, setNumbers] = useState([])
  const [selectedNumberId, setSelectedNumberId] = useState(() => localStorage.getItem('zaparte_number_id') || '')

  useEffect(() => {
    if (!clientId || isAdmin) return
    let active = true
    supabase
      .from('client_numbers')
      .select('id, label, phone, active, connection_status')
      .eq('client_id', clientId)
      .eq('active', true)
      .order('created_at', { ascending: true })
      .then(({ data }) => {
        if (!active) return
        const list = data || []
        setNumbers(list)
        setSelectedNumberId((prev) => {
          const valid = prev && list.some((n) => n.id === prev)
          return valid ? prev : (list[0]?.id || '')
        })
      })
    return () => { active = false }
  }, [clientId, isAdmin])

  function pickNumber(id) {
    setSelectedNumberId(id)
    localStorage.setItem('zaparte_number_id', id)
  }

  const selectedNumber = numbers.find((n) => n.id === selectedNumberId) || numbers[0] || null
  const isConnected = selectedNumber?.connection_status === 'connected'

  async function handleLogout() {
    await logout()
    navigate('/login')
  }

  return (
    <>
      {open && <div className="fixed inset-0 bg-ink/40 backdrop-blur-xs z-40 md:hidden" onClick={onClose} />}

      <aside
        className={`${
          collapsed ? 'md:w-[72px]' : 'md:w-64'
        } w-64 shrink-0 bg-card border-r border-border flex flex-col h-screen fixed md:static top-0 left-0 z-50 transition-all duration-200 ${
          open ? 'translate-x-0' : '-translate-x-full'
        } md:translate-x-0`}
      >
        {/* Logo ZapArte (centrada, como no painel de referência) */}
        <div className="px-4 h-16 flex items-center justify-between border-b border-border">
          <div className="min-w-0 flex items-center gap-2.5">
            <img src="/zap.svg" alt="ZapArte" className="w-9 h-9 rounded-xl shrink-0 shadow-xs" />
            {!collapsed && (
              <div className="min-w-0">
                <span className="font-display font-bold text-ink text-base truncate block leading-tight">
                  {brandName}
                </span>
                <p className="font-mono text-[10px] tracking-wider text-muted uppercase truncate">
                  {isReseller ? 'Parceiro' : isAdmin ? 'Admin' : 'Automação com IA'}
                </p>
              </div>
            )}
          </div>

          <button
            onClick={onClose}
            className="md:hidden text-muted hover:text-ink p-1 shrink-0"
            aria-label="Fechar menu"
          >
            <X size={18} />
          </button>

          <button
            onClick={onToggleCollapse}
            className="hidden md:flex text-muted hover:text-ink p-1.5 rounded-lg hover:bg-surface transition-colors shrink-0"
            title={collapsed ? 'Expandir menu' : 'Recolher menu'}
            aria-label={collapsed ? 'Expandir menu' : 'Recolher menu'}
          >
            {collapsed ? <PanelLeftOpen size={15} /> : <PanelLeftClose size={15} />}
          </button>
        </div>

        {/* Seletor de número com status de conexão (padrão ZapGPT) */}
        {!isAdmin && !collapsed && numbers.length > 0 && (
          <div className="mx-3 mt-4 rounded-xl bg-surface border border-border/80 px-3 py-2.5">
            <p className="text-[10px] text-muted font-mono uppercase tracking-wide mb-1">
              Número selecionado
            </p>
            <select
              value={selectedNumber?.id || ''}
              onChange={(e) => pickNumber(e.target.value)}
              className="w-full bg-card border border-border rounded-lg px-2.5 py-2 text-sm text-ink font-body font-medium focus:outline-none focus:border-accent cursor-pointer"
            >
              {numbers.map((n) => (
                <option key={n.id} value={n.id}>
                  {n.label || n.phone || 'Número'}
                </option>
              ))}
            </select>
            <div className="flex items-center gap-1.5 mt-2">
              {isConnected ? (
                <>
                  <CheckCircle2 size={13} className="text-success" />
                  <span className="text-xs font-body font-medium text-success">Conectado</span>
                </>
              ) : (
                <>
                  <XCircle size={13} className="text-muted" />
                  <span className="text-xs font-body text-muted">
                    {selectedNumber?.connection_status === 'disconnected' ? 'Desconectado' : 'Verificando...'}
                  </span>
                </>
              )}
            </div>
          </div>
        )}

        {/* Menu de navegação — seções em maiúsculas */}
        <nav className="flex-1 px-3 py-4 overflow-y-auto space-y-5">
          {navGroups.map((group, i) => (
            <div key={group.title ?? i} className="space-y-1">
              {group.title && !collapsed && (
                <span className="px-3 mb-1.5 block font-mono text-[10px] tracking-wider text-muted/80 uppercase font-semibold">
                  {group.title}
                </span>
              )}
              {group.items.map(({ to, icon: Icon, label, badge }) => (
                <NavLink
                  key={to}
                  to={to}
                  end={to === '/admin' || to === '/dashboard'}
                  onClick={onClose}
                  title={collapsed ? label : undefined}
                  className={({ isActive }) =>
                    `btn-press flex items-center ${
                      collapsed ? 'justify-center px-2' : 'gap-2.5 px-3'
                    } py-2 rounded-xl text-[13px] font-body font-medium transition-all ${
                      isActive
                        ? 'bg-accent/10 text-accent font-semibold'
                        : 'text-muted hover:text-ink hover:bg-surface'
                    }`
                  }
                >
                  <Icon size={16} strokeWidth={1.9} className="shrink-0" />
                  {!collapsed && (
                    <>
                      <span className="truncate flex-1 text-left">{label}</span>
                      {badge && (
                        <span className="text-[9px] font-display font-bold uppercase tracking-wide bg-success/15 text-success px-1.5 py-0.5 rounded-full shrink-0">
                          {badge}
                        </span>
                      )}
                    </>
                  )}
                </NavLink>
              ))}
            </div>
          ))}
        </nav>

        {/* Alternância Admin / Cliente */}
        {profile?.role === 'admin' && (
          <div className="px-3 pb-2 border-t border-border pt-2">
            {isAdmin ? (
              <NavLink
                to="/dashboard"
                onClick={onClose}
                className="flex items-center justify-center md:justify-start gap-2 px-3 py-2 rounded-xl text-xs text-muted hover:text-ink hover:bg-surface font-body"
              >
                <LayoutDashboard size={14} />
                {!collapsed && <span>Ver como Cliente</span>}
              </NavLink>
            ) : (
              <NavLink
                to="/admin"
                onClick={onClose}
                className="flex items-center justify-center md:justify-start gap-2 px-3 py-2 rounded-xl text-xs text-accent hover:bg-accent/5 font-body font-semibold"
              >
                <Shield size={14} />
                {!collapsed && <span>Voltar ao Admin</span>}
              </NavLink>
            )}
          </div>
        )}

        {/* Rodapé do Usuário */}
        <div className="mx-3 mb-3 p-2.5 rounded-xl border border-border bg-surface/60 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="w-7 h-7 rounded-lg bg-accent/10 text-accent font-bold text-xs flex items-center justify-center shrink-0">
              {initials(userName)}
            </span>
            {!collapsed && (
              <div className="min-w-0 leading-tight">
                <p className="text-xs font-semibold text-ink truncate">{userName}</p>
                <p className="text-[10px] font-mono text-muted truncate">{isAdmin ? 'Admin' : 'Conta Ativa'}</p>
              </div>
            )}
          </div>
          {!collapsed && (
            <button
              onClick={handleLogout}
              title="Sair"
              className="text-muted hover:text-red-600 p-1 rounded-lg transition-colors shrink-0"
            >
              <LogOut size={14} />
            </button>
          )}
        </div>
      </aside>
    </>
  )
}
