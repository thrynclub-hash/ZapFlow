import { useEffect, useState, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Search, LayoutDashboard, Users, Megaphone, MessageCircle, Workflow,
  ShoppingCart, Wallet, Landmark, Package, DollarSign, Bot, Settings,
  Sparkles, BarChart2, GitBranch, Image, Cake, Truck, ShoppingBag, X
} from 'lucide-react'
import { useAuth } from '../contexts/AuthContext'
import { getTerminology } from '../lib/verticals'

export default function CommandPalette({ open, onClose }) {
  const [query, setQuery] = useState('')
  const navigate = useNavigate()
  const { profile, client } = useAuth()
  const modules = profile?.client?.modules || {}
  const term = getTerminology(client || profile?.client)

  useEffect(() => {
    if (!open) setQuery('')
  }, [open])

  useEffect(() => {
    function onKeyDown(e) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        onClose(!open)
      } else if (e.key === 'Escape' && open) {
        onClose(false)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [open, onClose])

  const items = useMemo(() => {
    const all = [
      { to: '/dashboard', label: 'Centro de Comando', group: 'Geral', icon: LayoutDashboard },
      { to: '/contacts', label: `Contatos & ${term.customers}`, group: 'CRM', icon: Users },
      { to: '/pipeline', label: 'Pipeline (Kanban)', group: 'CRM', icon: GitBranch, module: 'crm' },
      { to: '/negocios', label: term.deals, group: 'CRM', icon: DollarSign, module: 'crm' },
      { to: '/pdv', label: 'Terminal PDV', group: 'Operação', icon: ShoppingCart, module: 'pdv' },
      { to: '/caixa', label: 'Caixa', group: 'Operação', icon: Wallet, module: 'pdv' },
      { to: '/financeiro', label: 'Contas a Pagar/Receber', group: 'Financeiro', icon: Landmark, module: 'financeiro' },
      { to: '/stock', label: `Catálogo & ${term.items}`, group: 'Operação', icon: Package, module: 'estoque' },
      { to: '/fornecedores', label: 'Fornecedores', group: 'Operação', icon: Truck, module: 'estoque' },
      { to: '/marketplace', label: 'Pedidos Marketplace', group: 'Operação', icon: ShoppingBag, module: 'estoque' },
      { to: '/conversations', label: 'Bandeja de Conversas', group: 'WhatsApp', icon: MessageCircle },
      { to: '/ai-agent', label: 'Agente de IA', group: 'WhatsApp', icon: Bot, module: 'ia_agent' },
      { to: '/campaigns', label: 'Campanhas & Histórico', group: 'Marketing', icon: Megaphone },
      { to: '/campaigns/new', label: 'Nova Campanha WhatsApp', group: 'Ação Rápida', icon: Megaphone },
      { to: '/creatives', label: 'Biblioteca de Criativos', group: 'Marketing', icon: Image },
      { to: '/birthdays', label: 'Aniversários', group: 'Marketing', icon: Cake },
      { to: '/automations', label: 'Automações Visuais', group: 'Marketing', icon: Workflow },
      { to: '/reports', label: 'Relatórios', group: 'Geral', icon: BarChart2 },
      { to: '/onboarding', label: 'Personalizar Workspace (Onboarding)', group: 'Configurações', icon: Sparkles },
      { to: '/settings', label: `Configurações da ${term.unit}`, group: 'Configurações', icon: Settings },
    ]
    return all.filter((i) => !i.module || modules[i.module] === true)
  }, [modules, term])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return items
    return items.filter(
      (i) => i.label.toLowerCase().includes(q) || i.group.toLowerCase().includes(q)
    )
  }, [items, query])

  if (!open) return null

  return (
    <div
      className="fixed inset-0 z-50 bg-ink/40 backdrop-blur-xs flex items-start justify-center pt-[12vh] px-4 animate-fadein"
      onClick={() => onClose(false)}
    >
      <div
        className="w-full max-w-lg bg-card border border-border rounded-2xl shadow-2xl overflow-hidden animate-slideup"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 px-4 py-3 border-b border-border">
          <Search size={18} className="text-muted shrink-0" />
          <input
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Ir para tela ou ação rápida..."
            className="flex-1 bg-transparent text-sm text-ink placeholder-muted/70 focus:outline-none font-body"
          />
          <button
            onClick={() => onClose(false)}
            className="text-muted hover:text-ink p-1 rounded-lg"
            aria-label="Fechar busca"
          >
            <X size={16} />
          </button>
        </div>

        <div className="max-h-80 overflow-y-auto p-2 space-y-0.5">
          {filtered.length === 0 ? (
            <p className="text-center text-xs text-muted py-8 font-body">
              Nenhum resultado para "{query}"
            </p>
          ) : (
            filtered.map((item) => {
              const Icon = item.icon
              return (
                <button
                  key={item.to}
                  onClick={() => {
                    navigate(item.to)
                    onClose(false)
                  }}
                  className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-left text-sm text-ink hover:bg-surface transition-colors group"
                >
                  <span className="flex items-center gap-2.5">
                    <Icon size={16} className="text-muted group-hover:text-accent transition-colors" />
                    <span className="font-medium">{item.label}</span>
                  </span>
                  <span className="text-[10px] font-mono uppercase tracking-wider text-muted">
                    {item.group}
                  </span>
                </button>
              )
            })
          )}
        </div>

        <div className="px-4 py-2 border-t border-border bg-surface/50 flex items-center justify-between text-[11px] text-muted font-mono">
          <span>Clique para navegar</span>
          <span>ESC para fechar</span>
        </div>
      </div>
    </div>
  )
}
