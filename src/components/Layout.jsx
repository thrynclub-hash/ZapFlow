import { useState, useEffect } from 'react'
import { Outlet, Link, useNavigate } from 'react-router-dom'
import { Menu, Search, Clock, Building2, Zap, CreditCard } from 'lucide-react'
import { supabase } from '../lib/supabase'
import Sidebar from './Sidebar'
import CommandPalette from './CommandPalette'
import { useAuth } from '../contexts/AuthContext'
import { getQuickAction } from '../lib/verticals'

export default function Layout({ isAdmin = false, isReseller = false }) {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  const [paletteOpen, setPaletteOpen] = useState(false)
  const { profile, client, resellerBrand, logout } = useAuth()
  const navigate = useNavigate()

  const activeClient = client || profile?.client
  const quickAction = getQuickAction(activeClient)

  // Relógio em tempo real
  const [currentTime, setCurrentTime] = useState('')
  useEffect(() => {
    function updateClock() {
      const now = new Date()
      setCurrentTime(now.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }))
    }
    updateClock()
    const timer = setInterval(updateClock, 1000)
    return () => clearInterval(timer)
  }, [])

  // Atalho real F2 para a ação rápida contextual do segmento
  useEffect(() => {
    if (isAdmin) return
    function onKeyDown(e) {
      if (e.key === 'F2') {
        e.preventDefault()
        navigate(quickAction.to)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [isAdmin, navigate, quickAction.to])

  const brand = isAdmin ? null : isReseller ? client : resellerBrand
  const brandName = brand?.name || client?.name || 'ZapArte'

  // Teste de 7 dias (cadastro público): vencido -> tela de assinatura;
  // faltando pouco -> faixa de aviso. Assinar cria a assinatura Wiven
  // da PRÓPRIA conta (R$147 fixo, validado na edge function) e o
  // webhook libera sozinho quando o Pix cai.
  const trialEndsAt = client?.plan_next_charge_at ? new Date(client.plan_next_charge_at) : null
  const trialExpired = !isAdmin && !isReseller && client?.status === 'trial' && !!trialEndsAt && trialEndsAt < new Date()
  const trialDaysLeft = trialEndsAt ? Math.ceil((trialEndsAt - new Date()) / 86400000) : null
  const [subscribing, setSubscribing] = useState(false)

  async function subscribeSelf() {
    setSubscribing(true)
    try {
      const { data, error } = await supabase.functions.invoke('wiven-create-subscription', { body: {} })
      if (error || !data?.ok) throw new Error(data?.error || error?.message || 'erro ao criar assinatura')
      alert('Assinatura Pix recorrente criada! Pague o Pix para ativar — o painel libera sozinho assim que o pagamento cair.')
      window.location.reload()
    } catch (e) {
      alert('Não consegui criar a assinatura: ' + (e.message || e))
    } finally {
      setSubscribing(false)
    }
  }

  if (trialExpired) {
    return (
      <div className="min-h-screen bg-bg flex items-center justify-center px-4">
        <div className="bg-card border border-border rounded-3xl p-8 max-w-md w-full text-center space-y-4 shadow-md animate-fadein">
          <img src="/zap.svg" alt="ZapArte" className="w-14 h-14 rounded-2xl mx-auto" />
          <h1 className="font-display font-bold text-2xl text-ink">Seu teste de 7 dias acabou</h1>
          <p className="text-sm text-muted font-body leading-relaxed">
            Pra continuar usando campanhas, IA e conversas, assine o ZapArte completo por{' '}
            <strong className="text-ink">R$ 147/mês</strong> no Pix recorrente — sem fidelidade.
          </p>
          <button onClick={subscribeSelf} disabled={subscribing}
            className="btn-press w-full inline-flex items-center justify-center gap-2 bg-accent hover:bg-accent-dim disabled:opacity-50 text-on-accent font-display font-bold py-3.5 rounded-xl transition-colors">
            <CreditCard size={16} /> {subscribing ? 'Criando assinatura…' : 'Assinar por R$ 147/mês'}
          </button>
          <button onClick={logout} className="text-xs text-muted hover:text-ink font-body">Sair da conta</button>
        </div>
      </div>
    )
  }

  return (
    <div className="flex min-h-screen bg-bg">
      <Sidebar
        isAdmin={isAdmin}
        isReseller={isReseller}
        open={sidebarOpen}
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed((c) => !c)}
        onClose={() => setSidebarOpen(false)}
      />

      <div className="flex-1 min-w-0 flex flex-col">
        <header className="bg-card/95 backdrop-blur-sm border-b border-border h-14 px-4 sm:px-6 flex items-center justify-between gap-3 sticky top-0 z-30">
          {/* Lado Esquerdo */}
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => setSidebarOpen(true)}
              className="md:hidden text-ink p-1 -ml-1 rounded-lg hover:bg-surface"
              aria-label="Abrir menu"
            >
              <Menu size={20} />
            </button>

            <div className="hidden sm:flex items-center gap-2 text-xs font-mono min-w-0">
              <span className="flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-emerald-500/10 text-emerald-700 font-semibold border border-emerald-500/20 shrink-0">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                <span>ONLINE</span>
              </span>
              <span className="text-muted/50">|</span>
              <span className="text-muted font-body font-medium flex items-center gap-1.5 truncate">
                <Building2 size={13} className="text-muted shrink-0" />
                <strong className="text-ink font-semibold truncate">{brandName}</strong>
              </span>
            </div>

            <span className="sm:hidden font-display font-bold text-sm text-ink truncate max-w-[150px]">
              {brandName}
            </span>
          </div>

          {/* Centro: Busca rápida (Command Palette Ctrl+K) */}
          {!isAdmin && (
            <button
              type="button"
              onClick={() => setPaletteOpen(true)}
              className="hidden md:flex items-center justify-between gap-4 w-64 lg:w-72 px-3 py-1.5 rounded-xl bg-surface/70 hover:bg-surface border border-border/80 text-xs text-muted transition-colors"
            >
              <span className="flex items-center gap-2">
                <Search size={13} />
                <span>Buscar tela ou ação...</span>
              </span>
              <kbd className="px-1.5 py-0.5 rounded bg-card border border-border text-[10px] font-mono text-muted">
                Ctrl K
              </kbd>
            </button>
          )}

          {/* Lado Direito */}
          <div className="flex items-center gap-2.5 shrink-0">
            <div className="hidden xl:flex items-center gap-1.5 text-xs font-mono text-muted bg-surface/60 px-2.5 py-1.5 rounded-lg border border-border/80">
              <Clock size={13} />
              <span className="tabular-nums font-medium">{currentTime || '00:00'}</span>
            </div>

            {!isAdmin && (
              <Link
                to={quickAction.to}
                className="btn-press bg-accent hover:bg-accent-dim text-on-accent text-xs font-display font-semibold px-3.5 py-1.5 rounded-xl shadow-xs flex items-center gap-1.5"
              >
                <Zap size={13} />
                <span className="hidden sm:inline">{quickAction.label}</span>
                <span className="text-[10px] font-mono opacity-80">({quickAction.shortcut})</span>
              </Link>
            )}

            <div className="flex items-center gap-2 pl-2 border-l border-border/80">
              <div className="w-7 h-7 rounded-lg bg-surface flex items-center justify-center font-bold text-xs text-ink border border-border">
                {(profile?.full_name || profile?.email || 'U')[0].toUpperCase()}
              </div>
              <div className="hidden lg:block text-left text-xs leading-none">
                <p className="font-medium text-ink truncate max-w-[110px]">
                  {profile?.full_name || profile?.email?.split('@')[0]}
                </p>
                <span className="text-[10px] text-muted font-mono">{isAdmin ? 'Admin' : 'Operador'}</span>
              </div>
            </div>
          </div>
        </header>

        <main className="flex-1 overflow-auto">
          {client?.status === 'trial' && trialDaysLeft !== null && trialDaysLeft >= 0 && trialDaysLeft < 7 && (
            <div className="bg-amber-500/10 border-b border-amber-500/30 px-4 sm:px-6 py-2.5 flex items-center justify-between gap-3 flex-wrap">
              <p className="text-xs font-body text-amber-800 font-medium">
                Seu teste termina em {trialDaysLeft} dia(s). Assine por R$ 147/mês no Pix recorrente pra não interromper.
              </p>
              <button onClick={subscribeSelf} disabled={subscribing} className="btn-press inline-flex items-center gap-1.5 bg-accent text-on-accent text-xs font-display font-bold px-3 py-1.5 rounded-lg disabled:opacity-50 transition-colors">
                <CreditCard size={13} /> {subscribing ? 'Criando…' : 'Assinar agora'}
              </button>
            </div>
          )}
          <div className="p-4 sm:p-6 md:p-8 animate-fadein">
            <Outlet />
          </div>
        </main>
      </div>

      {!isAdmin && <CommandPalette open={paletteOpen} onClose={setPaletteOpen} />}
    </div>
  )
}
