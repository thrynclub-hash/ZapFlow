import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Stethoscope, Store, Briefcase, UtensilsCrossed, Layers,
  ArrowLeft, ArrowRight, Check, Sparkles, Building2, ShieldCheck, CheckCircle2
} from 'lucide-react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../contexts/AuthContext'
import { VERTICAL_PRESETS, getVerticalPreset } from '../lib/verticals'
import Button from '../components/Button'

const ICONS = {
  Stethoscope,
  Store,
  Briefcase,
  UtensilsCrossed,
  Layers,
}

// Catálogo enxuto focado em negócios locais (sem marketplaces/complexidade)
const LOCAL_MODULES = [
  {
    key: 'crm',
    label: 'CRM & Funil de Vendas',
    description: 'Pipeline visual (Kanban), orçamentos e acompanhamento de clientes',
  },
  {
    key: 'financeiro',
    label: 'Financeiro',
    description: 'Contas a pagar, contas a receber e fluxo de caixa simplificado',
  },
  {
    key: 'pdv',
    label: 'PDV & Caixa',
    description: 'Venda rápida no balcão, fechamento de caixa e recibo',
  },
  {
    key: 'estoque',
    label: 'Produtos & Estoque Local',
    description: 'Cadastro de produtos/serviços e controle de estoque interno',
  },
  {
    key: 'ia_agent',
    label: 'Agente de IA no WhatsApp',
    description: 'Atendimento automático 24h qualificando contatos no WhatsApp',
  },
]

export default function Onboarding() {
  const navigate = useNavigate()
  const { isReseller } = useAuth()

  const [clients, setClients] = useState([])
  const [loadingClients, setLoadingClients] = useState(true)
  const [selectedClientId, setSelectedClientId] = useState('')

  const [step, setStep] = useState(0)
  const [vertical, setVertical] = useState('clinica')
  const [modules, setModules] = useState({ ...VERTICAL_PRESETS.clinica.modules })
  const [terminology, setTerminology] = useState({ ...VERTICAL_PRESETS.clinica.terminology })
  const [saving, setSaving] = useState(false)
  const [savedOk, setSavedOk] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    async function fetchClients() {
      setLoadingClients(true)
      const { data } = await supabase
        .from('clients')
        .select('id, name, email, plan, vertical, modules, item_noun, status')
        .order('name', { ascending: true })
      const list = (data || []).filter((c) => c.status !== 'deleted')
      setClients(list)
      if (list.length > 0) {
        selectClient(list[0])
      }
      setLoadingClients(false)
    }
    fetchClients()
  }, [])

  function selectClient(cli) {
    setSelectedClientId(cli.id)
    const v = cli.vertical && VERTICAL_PRESETS[cli.vertical] ? cli.vertical : 'clinica'
    const preset = getVerticalPreset(v)
    setVertical(v)
    setModules({ ...preset.modules, ...(cli.modules || {}) })
    setTerminology({
      ...preset.terminology,
      ...(cli.item_noun ? { item: cli.item_noun } : {}),
    })
  }

  function handleSelectVertical(vId) {
    const preset = getVerticalPreset(vId)
    setVertical(vId)
    setModules({ ...preset.modules })
    setTerminology({ ...preset.terminology })
  }

  function toggleModule(key) {
    setModules((prev) => ({ ...prev, [key]: !prev[key] }))
  }

  async function handleFinish() {
    if (!selectedClientId) return
    setSaving(true)
    setError('')
    try {
      const payload = {
        vertical,
        modules,
        item_noun: terminology.item || 'Item',
        terminology,
        onboarding_completed: true,
      }
      let { error: upErr } = await supabase
        .from('clients')
        .update(payload)
        .eq('id', selectedClientId)

      // Fallback caso a migration de terminology ainda não tenha sido rodada
      if (upErr) {
        const fallback = await supabase
          .from('clients')
          .update({
            vertical,
            modules,
            item_noun: terminology.item || 'Item',
          })
          .eq('id', selectedClientId)
        upErr = fallback.error
      }

      if (upErr) throw upErr

      setSavedOk(true)
      setSaving(false)
    } catch (err) {
      setError(err.message || 'Erro ao salvar configuração do cliente.')
      setSaving(false)
    }
  }

  const totalSteps = 4
  const progress = Math.round(((step + 1) / totalSteps) * 100)
  const currentClient = clients.find((c) => c.id === selectedClientId)

  if (savedOk) {
    return (
      <div className="max-w-lg mx-auto py-16 text-center space-y-5 animate-slideup">
        <div className="w-14 h-14 rounded-2xl bg-emerald-500/10 text-emerald-600 flex items-center justify-center mx-auto">
          <CheckCircle2 size={28} />
        </div>
        <div>
          <h1 className="font-display font-bold text-2xl text-ink">
            Setup salvo com sucesso!
          </h1>
          <p className="text-sm text-muted mt-2">
            O cliente <strong className="text-ink">{currentClient?.name}</strong> já verá apenas os módulos contratados e o vocabulário do segmento escolhido.
          </p>
        </div>
        <div className="flex items-center justify-center gap-3 pt-2">
          <Button
            variant="secondary"
            onClick={() => {
              setSavedOk(false)
              setStep(0)
            }}
          >
            Configurar outro cliente
          </Button>
          <Button onClick={() => navigate(isReseller ? '/reseller/clients' : '/admin/clients')}>
            Voltar para Clientes
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-2xl mx-auto py-4">
      {/* Cabeçalho com progresso */}
      <div className="mb-8">
        <div className="flex items-center justify-between mb-3">
          {step > 0 ? (
            <button
              onClick={() => setStep((s) => Math.max(0, s - 1))}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-muted hover:text-ink transition-colors"
            >
              <ArrowLeft size={15} />
              Voltar
            </button>
          ) : (
            <span className="inline-flex items-center gap-1.5 text-xs font-mono uppercase tracking-wider text-accent font-semibold">
              <Sparkles size={14} />
              Setup do Cliente (Admin / Parceiro)
            </span>
          )}
          <span className="text-xs font-mono text-muted">
            Passo {step + 1} de {totalSteps}
          </span>
        </div>
        <div className="w-full h-1.5 bg-border rounded-full overflow-hidden">
          <div
            className="h-full bg-accent rounded-full transition-all duration-300 ease-out"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      {/* Etapas */}
      <div key={step} className="animate-slideup">
        {step === 0 && (
          <div className="space-y-5">
            <div>
              <h1 className="font-display font-bold text-2xl text-ink">
                Qual cliente você vai configurar agora?
              </h1>
              <p className="mt-1.5 text-sm text-muted">
                O cliente final só enxerga os módulos que você liberar aqui.
              </p>
            </div>

            {loadingClients ? (
              <div className="space-y-3">
                <div className="h-16 skeleton" />
                <div className="h-16 skeleton" />
              </div>
            ) : clients.length === 0 ? (
              <div className="p-6 rounded-2xl bg-card border border-border text-center text-sm text-muted">
                Nenhum cliente cadastrado ainda. Crie um cliente primeiro na aba Clientes.
              </div>
            ) : (
              <div className="space-y-2.5">
                {clients.map((cli) => {
                  const selected = cli.id === selectedClientId
                  return (
                    <button
                      key={cli.id}
                      type="button"
                      onClick={() => selectClient(cli)}
                      className={`btn-press w-full text-left p-4 rounded-2xl border transition-all flex items-center justify-between gap-4 ${
                        selected
                          ? 'bg-accent/5 border-accent ring-2 ring-accent/15'
                          : 'bg-card border-border hover:border-accent/40'
                      }`}
                    >
                      <div className="flex items-center gap-3.5 min-w-0">
                        <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${selected ? 'bg-accent text-on-accent' : 'bg-surface text-ink'}`}>
                          <Building2 size={18} />
                        </div>
                        <div className="min-w-0">
                          <p className="font-display font-semibold text-sm text-ink truncate">{cli.name}</p>
                          <p className="text-xs text-muted truncate">{cli.email || 'Sem e-mail'}</p>
                        </div>
                      </div>
                      <span className="text-[11px] font-mono uppercase px-2.5 py-1 rounded-lg bg-surface text-muted shrink-0">
                        {cli.vertical || 'crm'}
                      </span>
                    </button>
                  )
                })}
              </div>
            )}
          </div>
        )}

        {step === 1 && (
          <div className="space-y-5">
            <div>
              <h1 className="font-display font-bold text-2xl text-ink">
                Qual o segmento de {currentClient?.name}?
              </h1>
              <p className="mt-1.5 text-sm text-muted">
                Isso pré-seleciona os módulos ideais e adapta os textos do sistema.
              </p>
            </div>

            <div className="space-y-2.5">
              {Object.values(VERTICAL_PRESETS).map((preset) => {
                const Icon = ICONS[preset.icon] || Layers
                const selected = vertical === preset.id
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => handleSelectVertical(preset.id)}
                    className={`btn-press w-full text-left p-4 rounded-2xl border transition-all flex items-center gap-4 ${
                      selected
                        ? 'bg-accent/5 border-accent ring-2 ring-accent/15'
                        : 'bg-card border-border hover:border-accent/40'
                    }`}
                  >
                    <div
                      className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                        selected ? 'bg-accent text-on-accent' : 'bg-surface text-ink'
                      }`}
                    >
                      <Icon size={19} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-display font-semibold text-sm text-ink">{preset.label}</p>
                      <p className="text-xs text-muted mt-0.5">{preset.subtitle}</p>
                    </div>
                    {selected && (
                      <span className="w-6 h-6 rounded-full bg-accent text-on-accent flex items-center justify-center shrink-0">
                        <Check size={14} />
                      </span>
                    )}
                  </button>
                )
              })}
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-5">
            <div>
              <h1 className="font-display font-bold text-2xl text-ink">
                Vocabulário do sistema
              </h1>
              <p className="mt-1.5 text-sm text-muted">
                Defina como os menus vão aparecer para {currentClient?.name}.
              </p>
            </div>

            <div className="bg-card border border-border rounded-2xl p-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-mono uppercase tracking-wider text-muted mb-1.5">
                  Clientes (plural)
                </label>
                <input
                  value={terminology.customers || ''}
                  onChange={(e) => setTerminology((prev) => ({ ...prev, customers: e.target.value }))}
                  placeholder="Ex: Pacientes, Clientes"
                  className="w-full bg-surface border border-border rounded-xl px-3.5 py-2.5 text-sm text-ink focus:outline-none focus:border-accent"
                />
              </div>
              <div>
                <label className="block text-xs font-mono uppercase tracking-wider text-muted mb-1.5">
                  Vendas / Funil
                </label>
                <input
                  value={terminology.deals || ''}
                  onChange={(e) => setTerminology((prev) => ({ ...prev, deals: e.target.value }))}
                  placeholder="Ex: Orçamentos, Pedidos"
                  className="w-full bg-surface border border-border rounded-xl px-3.5 py-2.5 text-sm text-ink focus:outline-none focus:border-accent"
                />
              </div>
              <div>
                <label className="block text-xs font-mono uppercase tracking-wider text-muted mb-1.5">
                  O que vende (singular)
                </label>
                <input
                  value={terminology.item || ''}
                  onChange={(e) => setTerminology((prev) => ({ ...prev, item: e.target.value }))}
                  placeholder="Ex: Procedimento, Produto"
                  className="w-full bg-surface border border-border rounded-xl px-3.5 py-2.5 text-sm text-ink focus:outline-none focus:border-accent"
                />
              </div>
              <div>
                <label className="block text-xs font-mono uppercase tracking-wider text-muted mb-1.5">
                  Tipo de unidade
                </label>
                <input
                  value={terminology.unit || ''}
                  onChange={(e) => setTerminology((prev) => ({ ...prev, unit: e.target.value }))}
                  placeholder="Ex: Clínica, Loja, Empresa"
                  className="w-full bg-surface border border-border rounded-xl px-3.5 py-2.5 text-sm text-ink focus:outline-none focus:border-accent"
                />
              </div>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-5">
            <div>
              <h1 className="font-display font-bold text-2xl text-ink">
                Quais módulos {currentClient?.name} contratou?
              </h1>
              <p className="mt-1.5 text-sm text-muted">
                Apenas os módulos ativos abaixo aparecerão no menu do cliente.
              </p>
            </div>

            <div className="space-y-2.5">
              {LOCAL_MODULES.map((mod) => {
                const active = modules[mod.key] === true
                return (
                  <button
                    key={mod.key}
                    type="button"
                    onClick={() => toggleModule(mod.key)}
                    className={`btn-press w-full text-left p-4 rounded-2xl border transition-all flex items-center justify-between gap-4 ${
                      active
                        ? 'bg-accent/5 border-accent'
                        : 'bg-card border-border hover:border-accent/30'
                    }`}
                  >
                    <div className="min-w-0">
                      <p className="font-display font-semibold text-sm text-ink">{mod.label}</p>
                      <p className="text-xs text-muted mt-0.5">{mod.description}</p>
                    </div>
                    <span
                      className={`w-11 h-6 rounded-full p-0.5 transition-colors shrink-0 flex items-center ${
                        active ? 'bg-accent justify-end' : 'bg-border justify-start'
                      }`}
                    >
                      <span className="w-5 h-5 rounded-full bg-pure-white shadow-xs block" />
                    </span>
                  </button>
                )
              })}
            </div>

            {error && (
              <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700">
                {error}
              </div>
            )}

            <div className="flex items-center gap-2 text-xs text-muted">
              <ShieldCheck size={15} className="text-emerald-600 shrink-0" />
              <span>WhatsApp (Conversas + Campanhas) e Contatos vêm liberados em todos os planos.</span>
            </div>
          </div>
        )}

        {/* Rodapé */}
        <div className="mt-8 flex items-center justify-end gap-3">
          {step < totalSteps - 1 ? (
            <Button
              size="lg"
              disabled={step === 0 && !selectedClientId}
              onClick={() => setStep((s) => s + 1)}
            >
              Continuar
              <ArrowRight size={16} />
            </Button>
          ) : (
            <Button size="lg" loading={saving} onClick={handleFinish}>
              Salvar Setup do Cliente
              <Check size={16} />
            </Button>
          )}
        </div>
      </div>
    </div>
  )
}
