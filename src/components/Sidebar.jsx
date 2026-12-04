import { NavLink, useNavigate } from 'react-router-dom'
import {
  LayoutDashboard, Users, Megaphone, Cake, BarChart2, Settings,
  LogOut, Shield, Building2, Tag, Smartphone, Workflow, X, MessageCircle,
  Package, DollarSign, ShoppingCart, Wallet, Bot, Sparkles, Calculator,
  Landmark, ShoppingBag, Truck, GitBranch, Image, PanelLeftClose, PanelLeftOpen
} from 'lucide-react'
import { useAuth } from '../contexts/AuthContext'
import { getTerminology } from '../lib/verticals'

function buildClientNavGroups(term) {
  return [
    {
      title: null,
      items: [
        { to: '/dashboard', icon: LayoutDashboard, label: 'Centro de Comando' },
      ],
    },
    {
      title: 'CRM & Vendas',
      items: [
        { to: '/contacts', icon: Users, label: `Contatos & ${term.customers}` },
        { to: '/pipeline', icon: GitBranch, label: 'Pipeline (Kanban)', module: 'crm' },
        { to: '/negocios', icon: DollarSign, label: term.deals, module: 'crm' },
        { to: '/pdv', icon: ShoppingCart, label: 'Terminal PDV', module: 'pdv' },
        { to: '/caixa', icon: Wallet, label: 'Caixa', module: 'pdv' },
      ],
    },
    {
      title: 'Gestão & ERP',
      items: [
        { to: '/financeiro', icon: Landmark, label: 'Financeiro', module: 'financeiro' },
        { to: '/carne-leao', icon: Calculator, label: 'Apoio Carnê-Leão', module: 'pdv' },
        { to: '/stock', icon: Package, label: `Catálogo & ${term.items}`, module: 'estoque' },
        { to: '/fornecedores', icon: Truck, label: 'Fornecedores', module: 'estoque' },
        { to: '/marketplace', icon: ShoppingBag, label: 'Marketplaces', module: 'estoque' },
      ],
    },
    {
      title: 'Atendimento & IA',
      items: [
        { to: '/conversations', icon: MessageCircle, label: 'Conversas WhatsApp' },
        { to: '/ai-agent', icon: Bot, label: 'Agente de IA', module: 'ia_agent' },
        { to: '/birthdays', icon: Cake, label: 'Aniversários' },
      ],
    },
    {
      title: 'Marketing & Automações',
      items: [
        { to: '/automations', icon: Workflow, label: 'Automações' },
        { to: '/campaigns', icon: Megaphone, label: 'Campanhas' },
        { to: '/creatives', icon: Image, label: 'Criativos' },
        { to: '/reports', icon: BarChart2, label: 'Relatórios' },
      ],
    },
    {
      title: 'Workspace',
      items: [
        { to: '/onboarding', icon: Sparkles, label: 'Personalizar Módulos' },
        { to: '/settings', icon: Settings, label: `Configurações` },
      ],
    },
  ]
}

const adminNavGroups = [
  {
    title: null,
    items: [
      { to: '/admin', icon: LayoutDashboard, label: 'Painel Admin' },
      { to: '/admin/clients', icon: Building2, label: 'Clientes' },
      { to: '/admin/numbers', icon: Smartphone, label: 'Números WPP' },
      { to: '/admin/pricing', icon: Tag, label: 'Precificação & Margem' },
    ],
  },
]

const resellerNavGroups = [
  {
    title: null,
    items: [
      { to: '/reseller/clients', icon: Building2, label: 'Meus Clientes' },
      { to: '/reseller/numbers', icon: Smartphone, label: 'Números WPP' },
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

  const brand = isAdmin ? null : isReseller ? client : resellerBrand
  const brandName = brand?.name || 'ZapFlow'
  const brandLogo = brand?.logo_url || null
  const userName = profile?.full_name || profile?.email || 'Usuário'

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
        {/* Logo / Marca */}
        <div className="px-4 pt-5 pb-4 flex items-center justify-between border-b border-border/70">
          <div className="min-w-0 flex items-center gap-2.5">
            {brandLogo ? (
              <img src={brandLogo} alt={brandName} className="w-8 h-8 rounded-lg object-cover shrink-0 border border-border" />
            ) : (
              <div className="w-8 h-8 bg-accent rounded-lg flex items-center justify-center text-on-accent font-display font-bold text-sm shrink-0 shadow-xs">
                {brandName[0]}
              </div>
            )}
            {!collapsed && (
              <div className="min-w-0">
                <span className="font-display font-bold text-ink text-base truncate block leading-tight">
                  {brandName}
                </span>
                <p className="font-mono text-[10px] tracking-wider text-muted uppercase truncate">
                  {isReseller ? 'Parceiro' : isAdmin ? 'Admin' : 'CRM & ERP'}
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
            className="hidden md:flex text-muted hover:text-ink p-1 rounded-lg hover:bg-surface transition-colors shrink-0"
            title={collapsed ? 'Expandir menu' : 'Recolher menu'}
            aria-label={collapsed ? 'Expandir menu' : 'Recolher menu'}
          >
            {collapsed ? <PanelLeftOpen size={16} /> : <PanelLeftClose size={16} />}
          </button>
        </div>

        {/* Informações da Empresa Ativa */}
        {!isAdmin && !collapsed && profile?.client && (
          <div className="mx-3 mt-3 px-3 py-2 rounded-xl bg-surface/70 border border-border/60">
            <p className="text-[9px] text-muted font-mono uppercase tracking-wide">{term.unit} Ativa</p>
            <p className="text-xs text-ink font-body font-bold truncate">{profile.client.name}</p>
            <span className="inline-block mt-1 px-2 py-0.5 rounded font-mono text-[9px] font-semibold bg-accent/10 text-accent">
              Plano {(profile.client.plan || 'Growth').toUpperCase()}
            </span>
          </div>
        )}

        {/* Menu de Navegação */}
        <nav className="flex-1 px-2.5 py-3 overflow-y-auto space-y-4">
          {navGroups.map((group, i) => (
            <div key={group.title ?? i} className="space-y-0.5">
              {group.title && !collapsed && (
                <span className="px-2.5 mb-1.5 block font-mono text-[10px] tracking-wider text-muted/80 uppercase font-semibold">
                  {group.title}
                </span>
              )}
              {group.items.map(({ to, icon: Icon, label }) => (
                <NavLink
                  key={to}
                  to={to}
                  end={to === '/admin' || to === '/dashboard'}
                  onClick={onClose}
                  title={collapsed ? label : undefined}
                  className={({ isActive }) =>
                    `btn-press flex items-center ${
                      collapsed ? 'justify-center px-2' : 'gap-2.5 px-3'
                    } py-2 rounded-xl text-xs font-body font-medium transition-all ${
                      isActive
                        ? 'bg-accent text-on-accent font-semibold shadow-xs'
                        : 'text-muted hover:text-ink hover:bg-surface/80'
                    }`
                  }
                >
                  <Icon size={16} strokeWidth={1.8} className="shrink-0" />
                  {!collapsed && <span className="truncate">{label}</span>}
                </NavLink>
              ))}
            </div>
          ))}
        </nav>

        {/* Modo Alternativo para Admin */}
        {profile?.role === 'admin' && (
          <div className="px-2.5 pb-1 border-t border-border pt-2">
            {isAdmin ? (
              <NavLink
                to="/dashboard"
                onClick={onClose}
                className="flex items-center justify-center md:justify-start gap-2 px-3 py-2 rounded-xl text-xs text-muted hover:text-ink font-body"
              >
                <LayoutDashboard size={14} />
                {!collapsed && <span>Ver como Cliente</span>}
              </NavLink>
            ) : (
              <NavLink
                to="/admin"
                onClick={onClose}
                className="flex items-center justify-center md:justify-start gap-2 px-3 py-2 rounded-xl text-xs text-accent hover:text-accent-dim font-body font-bold"
              >
                <Shield size={14} />
                {!collapsed && <span>Painel Admin</span>}
              </NavLink>
            )}
          </div>
        )}

        {/* Rodapé do Usuário */}
        <div className="mx-2.5 mb-3 p-2 rounded-xl border border-border/80 bg-surface/50 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <span className="w-7 h-7 rounded-lg bg-accent/15 text-accent font-bold text-xs flex items-center justify-center shrink-0">
              {initials(userName)}
            </span>
            {!collapsed && (
              <div className="min-w-0 leading-tight">
                <p className="text-xs font-bold text-ink truncate">{userName}</p>
                <p className="text-[10px] text-muted font-mono truncate">{isAdmin ? 'Admin' : 'Operador'}</p>
              </div>
            )}
          </div>
          {!collapsed && (
            <button
              onClick={handleLogout}
              title="Sair"
              className="text-muted hover:text-red-500 p-1 rounded-lg transition-colors shrink-0"
            >
              <LogOut size={14} />
            </button>
          )}
        </div>
      </aside>
    </>
  )
}
