import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Stethoscope, Store, Briefcase, UtensilsCrossed, Layers,
  ArrowLeft, ArrowRight, Check, Sparkles, Users, MessageCircle,
  TrendingUp, Calendar, Package, ShieldCheck
} from 'lucide-react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../contexts/AuthContext'
import { VERTICAL_PRESETS, MODULE_CATALOG, getVerticalPreset } from '../lib/verticals'
import Button from '../components/Button'

const ICONS = {
  Stethoscope,
  Store,
  Briefcase,
  UtensilsCrossed,
  Layers,
}

const PAIN_POINTS = [
  { id: 'leads', label: 'Perco leads e demoro para responder no WhatsApp', icon: MessageCircle },
  { id: 'financeiro', label: 'Falta previsibilidade no financeiro e nas cobranças', icon: TrendingUp },
  { id: 'organizacao', label: 'Contatos, agenda ou pedidos ficam espalhados', icon: Calendar },
  { id: 'estoque', label: 'Preciso controlar estoque, caixa e vendas no mesmo lugar', icon: Package },
]

const TEAM_SIZES = [
  { id: 'solo', label: 'Só eu por enquanto', desc: 'Quero automação máxima para ganhar tempo' },
  { id: 'small', label: '2 a 5 pessoas', desc: 'Pequena equipe atendendo e vendendo' },
  { id: 'medium', label: '6 a 15 pessoas', desc: 'Operação em crescimento com múltiplos setores' },
  { id: 'large', label: 'Mais de 15 pessoas', desc: 'Operação estruturada precisando de controle total' },
]

export default function Onboarding() {
  const navigate = useNavigate()
  const { client, clientId } = useAuth()

  const initialPreset = getVerticalPreset(client?.vertical)
  const [step, setStep] = useState(0)
  const [vertical, setVertical] = useState(client?.vertical && VERTICAL_PRESETS[client.vertical] ? client.vertical : 'clinica')
  const [painPoint, setPainPoint] = useState('leads')
  const [teamSize, setTeamSize] = useState('small')
  const [modules, setModules] = useState({ ...initialPreset.modules, ...(client?.modules || {}) })
  const [terminology, setTerminology] = useState({ ...initialPreset.terminology })
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const totalSteps = 5
  const progress = Math.round(((step + 1) / totalSteps) * 100)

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
    setSaving(true)
    setError('')
    try {
      const targetId = clientId || client?.id
      if (targetId) {
        // Salva no Supabase os campos já existentes na tabela clients
        const { error: upErr } = await supabase
          .from('clients')
          .update({
            vertical,
            modules,
            item_noun: terminology.item || 'Item',
          })
          .eq('id', targetId)

        if (upErr) throw upErr

        // Salva terminologia estendida e flag de onboarding no localStorage
        // (funciona imediatamente mesmo antes da migration opcional de terminology)
        localStorage.setItem(`zapflow_terminology_${targetId}`, JSON.stringify(terminology))
        localStorage.setItem(`zapflow_onboarding_done_${targetId}`, 'true')
        localStorage.setItem(`zapflow_onboarding_meta_${targetId}`, JSON.stringify({ painPoint, teamSize }))
      }

      // Recarrega para refletir imediatamente os novos módulos/terminologia no AuthContext
      window.location.href = '/dashboard'
    } catch (err) {
      setError(err.message || 'Não foi possível salvar suas preferências.')
      setSaving(false)
    }
  }

  return (
    <div className="min-h-screen bg-bg flex flex-col">
      {/* Barra superior minimalista com progresso */}
      <header className="w-full max-w-2xl mx-auto px-6 pt-6 pb-4">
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
              Personalização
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
      </header>

      {/* Conteúdo central — 1 pergunta focada por tela */}
      <main className="flex-1 flex items-center justify-center px-6 py-6">
        <div key={step} className="w-full max-w-xl animate-slideup">
          {step === 0 && (
            <div className="space-y-6">
              <div>
                <h1 className="font-display font-bold text-2xl sm:text-3xl text-ink">
                  Qual é o segmento do seu negócio?
                </h1>
                <p className="mt-2 text-sm text-muted font-body">
                  Vamos adaptar os menus, termos e módulos do CRM &amp; ERP automaticamente para a sua operação.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-3">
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
                          ? 'bg-accent/5 border-accent ring-2 ring-accent/20'
                          : 'bg-card border-border hover:border-accent/40'
                      }`}
                    >
                      <div
                        className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${
                          selected ? 'bg-accent text-on-accent' : 'bg-surface text-ink'
                        }`}
                      >
                        <Icon size={20} />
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

          {step === 1 && (
            <div className="space-y-6">
              <div>
                <h1 className="font-display font-bold text-2xl sm:text-3xl text-ink">
                  Qual é o seu maior gargalo hoje?
                </h1>
                <p className="mt-2 text-sm text-muted font-body">
                  Isso ajuda a priorizar os atalhos e indicadores certos no seu Centro de Comando.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-3">
                {PAIN_POINTS.map((item) => {
                  const Icon = item.icon
                  const selected = painPoint === item.id
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setPainPoint(item.id)}
                      className={`btn-press w-full text-left p-4 rounded-2xl border transition-all flex items-center gap-4 ${
                        selected
                          ? 'bg-accent/5 border-accent ring-2 ring-accent/20'
                          : 'bg-card border-border hover:border-accent/40'
                      }`}
                    >
                      <div
                        className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                          selected ? 'bg-accent text-on-accent' : 'bg-surface text-ink'
                        }`}
                      >
                        <Icon size={18} />
                      </div>
                      <p className="flex-1 font-medium text-sm text-ink">{item.label}</p>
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
            <div className="space-y-6">
              <div>
                <h1 className="font-display font-bold text-2xl sm:text-3xl text-ink">
                  Quantas pessoas trabalham na operação?
                </h1>
                <p className="mt-2 text-sm text-muted font-body">
                  Ajustamos a experiência para quem opera sozinho ou em equipe.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {TEAM_SIZES.map((t) => {
                  const selected = teamSize === t.id
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setTeamSize(t.id)}
                      className={`btn-press text-left p-4 rounded-2xl border transition-all ${
                        selected
                          ? 'bg-accent/5 border-accent ring-2 ring-accent/20'
                          : 'bg-card border-border hover:border-accent/40'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <Users size={18} className={selected ? 'text-accent' : 'text-muted'} />
                        {selected && (
                          <span className="w-5 h-5 rounded-full bg-accent text-on-accent flex items-center justify-center">
                            <Check size={12} />
                          </span>
                        )}
                      </div>
                      <p className="font-display font-semibold text-sm text-ink">{t.label}</p>
                      <p className="text-xs text-muted mt-1">{t.desc}</p>
                    </button>
                  )
                })}
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-6">
              <div>
                <h1 className="font-display font-bold text-2xl sm:text-3xl text-ink">
                  Como você chama o dia a dia do seu negócio?
                </h1>
                <p className="mt-2 text-sm text-muted font-body">
                  Já preenchemos com base no seu segmento, mas você pode ajustar cada termo livremente.
                </p>
              </div>

              <div className="bg-card border border-border rounded-2xl p-5 space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-mono uppercase tracking-wider text-muted mb-1.5">
                      Quem compra de você (plural)
                    </label>
                    <input
                      value={terminology.customers || ''}
                      onChange={(e) => setTerminology((prev) => ({ ...prev, customers: e.target.value }))}
                      placeholder="Ex: Pacientes, Clientes, Alunos"
                      className="w-full bg-surface/60 border border-border rounded-xl px-3.5 py-2.5 text-sm text-ink focus:outline-none focus:border-accent"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-mono uppercase tracking-wider text-muted mb-1.5">
                      Suas vendas / negociações
                    </label>
                    <input
                      value={terminology.deals || ''}
                      onChange={(e) => setTerminology((prev) => ({ ...prev, deals: e.target.value }))}
                      placeholder="Ex: Orçamentos, Pedidos, Negócios"
                      className="w-full bg-surface/60 border border-border rounded-xl px-3.5 py-2.5 text-sm text-ink focus:outline-none focus:border-accent"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-mono uppercase tracking-wider text-muted mb-1.5">
                      O que você vende (singular)
                    </label>
                    <input
                      value={terminology.item || ''}
                      onChange={(e) => setTerminology((prev) => ({ ...prev, item: e.target.value }))}
                      placeholder="Ex: Procedimento, Produto, Serviço"
                      className="w-full bg-surface/60 border border-border rounded-xl px-3.5 py-2.5 text-sm text-ink focus:outline-none focus:border-accent"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-mono uppercase tracking-wider text-muted mb-1.5">
                      Nome da sua unidade
                    </label>
                    <input
                      value={terminology.unit || ''}
                      onChange={(e) => setTerminology((prev) => ({ ...prev, unit: e.target.value }))}
                      placeholder="Ex: Clínica, Loja, Empresa"
                      className="w-full bg-surface/60 border border-border rounded-xl px-3.5 py-2.5 text-sm text-ink focus:outline-none focus:border-accent"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {step === 4 && (
            <div className="space-y-6">
              <div>
                <h1 className="font-display font-bold text-2xl sm:text-3xl text-ink">
                  Quais módulos deseja ativar agora?
                </h1>
                <p className="mt-2 text-sm text-muted font-body">
                  Deixe apenas o que faz sentido hoje — você pode ligar ou desligar qualquer módulo depois.
                </p>
              </div>

              <div className="space-y-2.5">
                {MODULE_CATALOG.map((mod) => {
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
                <span>Seus dados existentes de contatos e campanhas permanecem 100% intactos.</span>
              </div>
            </div>
          )}

          {/* Rodapé de navegação do step */}
          <div className="mt-8 flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => navigate('/dashboard')}
              className="text-xs font-medium text-muted hover:text-ink transition-colors"
            >
              Pular por enquanto
            </button>

            {step < totalSteps - 1 ? (
              <Button size="lg" onClick={() => setStep((s) => s + 1)}>
                Continuar
                <ArrowRight size={16} />
              </Button>
            ) : (
              <Button size="lg" loading={saving} onClick={handleFinish}>
                Ativar meu workspace
                <Sparkles size={16} />
              </Button>
            )}
          </div>
        </div>
      </main>
    </div>
  )
}
