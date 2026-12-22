import { Link } from 'react-router-dom'
import { ArrowRight, BadgePercent, Building2, Palette, Wallet, Rocket } from 'lucide-react'

// /whitelabel — revenda do ZapArte com marca própria (remodelado da
// página de whitelabel do ZapGPT, só com o que o produto já tem:
// painel do parceiro, logo própria por revendedor e repasse Pix
// configurável via Wiven).

const STEPS = [
  { icon: Rocket, title: '1. Você entra como parceiro', desc: 'Ativação feita comigo: seu painel de parceiro nasce com sua marca (nome e logo próprios nos seus clientes).' },
  { icon: Building2, title: '2. Cadastra seus clientes', desc: 'Provisiona o login de cada cliente pelo seu painel, com o setup (número, agente, campanhas) pronto pra uso.' },
  { icon: Wallet, title: '3. Cobra por Pix recorrente', desc: 'A mensalidade do seu cliente cai pela Wiven e o ZapArte confirma o pagamento sozinho, todo mês.' },
  { icon: BadgePercent, title: '4. Recebe seu repasse', desc: 'Comissão configurável por parceiro, registrada a cada pagamento confirmado — você confere e transfere pro seu Pix.' },
]

export default function Whitelabel() {
  return (
    <div className="min-h-screen bg-bg text-ink flex flex-col">
      <header className="sticky top-0 z-30 bg-card/90 backdrop-blur-md border-b border-border">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2.5 shrink-0">
            <img src="/logo-zap-arte.svg" alt="ZapArte" className="h-9 w-auto" />
          </Link>
          <div className="flex items-center gap-3">
            <Link to="/guias" className="hidden sm:block text-sm font-medium text-muted hover:text-ink px-3 py-2 transition-colors">Guias</Link>
            <Link to="/login" className="btn-press inline-flex items-center gap-1.5 bg-accent hover:bg-accent-dim text-on-accent text-sm font-display font-semibold px-4 py-2 rounded-xl shadow-xs">
              Acessar sistema <ArrowRight size={15} />
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1 animate-fadein">
        <section className="max-w-3xl mx-auto px-6 pt-16 pb-10 text-center">
          <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-accent/10 text-accent text-xs font-mono font-semibold uppercase tracking-wider">
            <Palette size={13} /> Revenda white-label
          </span>
          <h1 className="font-display font-bold text-3xl sm:text-4xl text-ink mt-5 leading-tight">
            Venda o ZapArte com a sua marca.
          </h1>
          <p className="text-base text-muted font-body leading-relaxed mt-4 max-w-2xl mx-auto">
            Seu cliente vê a sua logo, fala com você e paga a mensalidade recorrente.
            Por trás, o produto, a IA e a cobrança são os do ZapArte — você fica com a relação
            e o repasse de cada pagamento confirmado.
          </p>
        </section>

        <section className="max-w-6xl mx-auto px-6 pb-16">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {STEPS.map((s) => {
              const Icon = s.icon
              return (
                <div key={s.title} className="bg-card border border-border rounded-2xl p-6">
                  <div className="w-10 h-10 rounded-xl bg-accent/10 text-accent flex items-center justify-center mb-4">
                    <Icon size={19} />
                  </div>
                  <h3 className="font-display font-semibold text-base text-ink">{s.title}</h3>
                  <p className="text-sm text-muted font-body leading-relaxed mt-1.5">{s.desc}</p>
                </div>
              )
            })}
          </div>

          <div className="bg-card border border-border rounded-3xl p-7 mt-8 grid md:grid-cols-2 gap-6 items-center">
            <div>
              <h2 className="font-display font-bold text-xl text-ink">Repasse transparente, sem letra miúda</h2>
              <ul className="mt-3 space-y-2 text-sm font-body text-muted leading-relaxed">
                <li>• Percentual de comissão configurado por parceiro antes de começar.</li>
                <li>• Cada pagamento confirmado na Wiven gera o registro do repasse no painel.</li>
                <li>• Você transfere pro seu Pix com a chave cadastrada — nada de saldo preso sem explicação.</li>
              </ul>
            </div>
            <div className="bg-accent/5 border border-accent/20 rounded-2xl p-5 text-center">
              <p className="text-[11px] font-mono uppercase tracking-wide text-muted">Mensalidade do seu cliente</p>
              <p className="font-display font-bold text-3xl text-ink mt-1">R$ 147<span className="text-base text-muted font-body font-normal">/mês</span></p>
              <p className="text-xs text-muted font-body mt-2">Pix recorrente · seu percentual entra sobre cada pagamento confirmado.</p>
            </div>
          </div>

          <div className="text-center mt-12">
            <h2 className="font-display font-bold text-2xl text-ink">Quer revender na sua cidade?</h2>
            <p className="text-sm text-muted font-body mt-2">A ativação é feita comigo, um a um — sem formulário frio.</p>
            <div className="mt-6 flex flex-col sm:flex-row items-center justify-center gap-3">
              <a
                href="https://www.leonardomarusso.com.br"
                target="_blank" rel="noreferrer"
                className="btn-press inline-flex items-center gap-2 bg-accent hover:bg-accent-dim text-on-accent text-sm font-display font-semibold px-6 py-3.5 rounded-xl shadow-sm"
              >
                Falar comigo <ArrowRight size={16} />
              </a>
              <Link to="/sobre" className="btn-press inline-flex items-center gap-2 bg-card hover:bg-surface text-ink border border-border text-sm font-display font-semibold px-6 py-3.5 rounded-xl">
                Conhecer quem criou
              </Link>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-border bg-card">
        <div className="max-w-6xl mx-auto px-6 py-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-muted">
          <p>© {new Date().getFullYear()} ZapArte · Leonardo Marusso. Todos os direitos reservados.</p>
          <div className="flex items-center gap-5">
            <Link to="/sobre" className="hover:text-ink transition-colors">Sobre</Link>
            <Link to="/guias" className="hover:text-ink transition-colors">Guias</Link>
            <Link to="/termos" className="hover:text-ink transition-colors">Termos</Link>
            <Link to="/privacidade" className="hover:text-ink transition-colors">Privacidade</Link>
          </div>
        </div>
      </footer>
    </div>
  )
}
