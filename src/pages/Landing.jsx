import { Link } from 'react-router-dom'
import {
  ArrowRight, MessageCircle, Users, Landmark, Package,
  Bot, ShieldCheck, Check, Stethoscope, Store, Briefcase
} from 'lucide-react'

const FEATURES = [
  {
    icon: MessageCircle,
    title: 'WhatsApp Centralizado',
    desc: 'Atendimento em equipe, campanhas segmentadas e histórico completo de cada cliente.',
  },
  {
    icon: Users,
    title: 'CRM & Funil Simples',
    desc: 'Acompanhe orçamentos, pedidos e negociações sem planilhas perdidas.',
  },
  {
    icon: Landmark,
    title: 'Financeiro & Caixa',
    desc: 'Contas a pagar, receber, PDV de balcão e visão clara do caixa diário.',
  },
  {
    icon: Package,
    title: 'Produtos & Estoque Local',
    desc: 'Controle simples de itens e estoque para o dia a dia do seu negócio.',
  },
  {
    icon: Bot,
    title: 'Agente de IA 24h',
    desc: 'Responda dúvidas e qualifique novos contatos automaticamente no WhatsApp.',
  },
  {
    icon: ShieldCheck,
    title: 'Sob Medida para Você',
    desc: 'Você ativa apenas os módulos que usa — zero botões desnecessários.',
  },
]

const SEGMENTS = [
  {
    icon: Stethoscope,
    name: 'Clínicas & Saúde',
    items: ['Cadastro de pacientes', 'Orçamentos e retornos', 'Campanhas no WhatsApp', 'Financeiro simplificado'],
  },
  {
    icon: Store,
    name: 'Lojas & Comércio Local',
    items: ['PDV e fechamento de caixa', 'Controle de estoque local', 'Clientes e pós-venda', 'Disparos promocionais'],
  },
  {
    icon: Briefcase,
    name: 'Serviços & Escritórios',
    items: ['Funil de propostas', 'Atendimento com IA', 'Contas a pagar e receber', 'Relatórios objetivos'],
  },
]

export default function Landing() {
  return (
    <div className="min-h-screen bg-bg text-ink flex flex-col">
      {/* Navbar clean */}
      <header className="sticky top-0 z-30 bg-card/90 backdrop-blur-md border-b border-border">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-accent text-on-accent font-display font-bold text-sm flex items-center justify-center">
              Z
            </div>
            <span className="font-display font-bold text-base text-ink">ZapFlow</span>
          </div>

          <div className="flex items-center gap-3">
            <Link
              to="/login"
              className="text-sm font-medium text-muted hover:text-ink px-3 py-2 transition-colors"
            >
              Entrar
            </Link>
            <Link
              to="/login"
              className="btn-press inline-flex items-center gap-1.5 bg-accent hover:bg-accent-dim text-on-accent text-sm font-display font-semibold px-4 py-2 rounded-xl shadow-xs"
            >
              Acessar sistema
              <ArrowRight size={15} />
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="max-w-5xl mx-auto px-6 pt-20 pb-16 text-center animate-fadein">
        <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-accent/10 text-accent text-xs font-mono font-semibold uppercase tracking-wider">
          CRM + ERP + WhatsApp para Negócios Locais
        </span>
        <h1 className="font-display font-bold text-4xl sm:text-5xl md:text-6xl text-ink tracking-tight mt-6 leading-[1.1]">
          Gerencie clientes, vendas e WhatsApp em um só lugar.
        </h1>
        <p className="mt-5 text-base sm:text-lg text-muted max-w-2xl mx-auto font-body leading-relaxed">
          Feito para clínicas, lojas e prestadores de serviço que querem vender mais e organizar a casa — sem sistemas pesados nem telas cheias de botões confusos.
        </p>

        <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
          <Link
            to="/login"
            className="btn-press w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-accent hover:bg-accent-dim text-on-accent text-sm font-display font-semibold px-6 py-3.5 rounded-xl shadow-sm"
          >
            Entrar na minha conta
            <ArrowRight size={16} />
          </Link>
          <a
            href="#recursos"
            className="btn-press w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-card hover:bg-surface text-ink border border-border text-sm font-display font-semibold px-6 py-3.5 rounded-xl"
          >
            Ver como funciona
          </a>
        </div>
      </section>

      {/* Recursos */}
      <section id="recursos" className="max-w-6xl mx-auto px-6 py-16">
        <div className="text-center max-w-xl mx-auto mb-12">
          <h2 className="font-display font-bold text-2xl sm:text-3xl text-ink">
            Tudo o que um negócio local precisa — e nada além disso
          </h2>
          <p className="text-sm text-muted mt-2">
            Módulos claros que se encaixam no seu ritmo de trabalho.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {FEATURES.map((f) => {
            const Icon = f.icon
            return (
              <div
                key={f.title}
                className="bg-card border border-border rounded-2xl p-6 hover:border-accent/30 transition-colors"
              >
                <div className="w-10 h-10 rounded-xl bg-accent/10 text-accent flex items-center justify-center mb-4">
                  <Icon size={19} />
                </div>
                <h3 className="font-display font-semibold text-base text-ink">{f.title}</h3>
                <p className="text-sm text-muted mt-1.5 leading-relaxed">{f.desc}</p>
              </div>
            )
          })}
        </div>
      </section>

      {/* Segmentos */}
      <section className="max-w-6xl mx-auto px-6 py-16">
        <div className="text-center max-w-xl mx-auto mb-12">
          <h2 className="font-display font-bold text-2xl sm:text-3xl text-ink">
            Adaptado para o seu segmento
          </h2>
          <p className="text-sm text-muted mt-2">
            Configuramos o sistema pronto para a sua operação antes mesmo de você começar.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {SEGMENTS.map((seg) => {
            const Icon = seg.icon
            return (
              <div key={seg.name} className="bg-card border border-border rounded-2xl p-6">
                <div className="flex items-center gap-3 mb-5">
                  <div className="w-10 h-10 rounded-xl bg-surface text-ink flex items-center justify-center">
                    <Icon size={19} />
                  </div>
                  <h3 className="font-display font-bold text-base text-ink">{seg.name}</h3>
                </div>
                <ul className="space-y-2.5">
                  {seg.items.map((item) => (
                    <li key={item} className="flex items-center gap-2.5 text-sm text-muted">
                      <Check size={15} className="text-accent shrink-0" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )
          })}
        </div>
      </section>

      {/* Footer */}
      <footer className="mt-auto border-t border-border bg-card">
        <div className="max-w-6xl mx-auto px-6 py-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-muted">
          <p>© {new Date().getFullYear()} ZapFlow. Todos os direitos reservados.</p>
          <div className="flex items-center gap-5">
            <Link to="/termos" className="hover:text-ink transition-colors">Termos</Link>
            <Link to="/privacidade" className="hover:text-ink transition-colors">Privacidade</Link>
            <Link to="/cookies" className="hover:text-ink transition-colors">Cookies</Link>
          </div>
        </div>
      </footer>
    </div>
  )
}
