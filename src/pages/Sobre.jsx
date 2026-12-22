import { Link } from 'react-router-dom'
import { ArrowRight, ShieldCheck, TrendingUp, Hammer } from 'lucide-react'

// /sobre — quem criou e por quê (padrão da página "Sobre" do ZapGPT,
// remodelada com a história real do Leonardo, já pública no
// leonardomarusso.com.br). Sem data de fundação inventada.

const CHAPTERS = [
  {
    title: 'Comecei aos 13, na obra',
    desc: 'Pedreiro, pintor, barbeiro, mecânico, repositor. Depois, 7 anos numa usina multinacional, onde aprendi vídeo — e aprendi que brasileiro trabalhador entende de esforço, não de jargão.',
  },
  {
    title: 'Vendi plaquinha na rua',
    desc: 'Recebi não atrás de não até um lojista pedir uma plaquinha personalizada. Eu disse sim sem saber fazer — e aprendi fazendo. Foi aí que entendi: o pequeno negócio vende no relacionamento, não no sistema bonito.',
  },
  {
    title: 'As plaquinhas viraram software',
    desc: 'Nasceram o Toqy (biosites — chegou a 100 assinantes), o GCard Pro e o Ordre. Software pro negócio local brasileiro, com preço em reais e suporte de verdade.',
  },
  {
    title: 'O ZapArte nasceu de um cliente real',
    desc: 'Uma clínica real precisava disparar campanha toda semana, lembrar paciente e não perder quem sumia entre uma conversa e outra. O ZapArte começou aí — e cresceu virando o que é hoje: campanhas, agente de IA, funil e lembrete automático num lugar só. O ERP pesado saiu; ficou o essencial que vende pelo WhatsApp.',
  },
]

export default function Sobre() {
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
        <section className="max-w-6xl mx-auto px-6 pt-16 pb-10 grid lg:grid-cols-[380px_1fr] gap-10 items-start">
          <div>
            <img
              src="/leonardo-retrato.webp"
              alt="Leonardo Marusso, criador do ZapArte"
              className="w-full max-w-sm rounded-3xl border border-border shadow-md object-cover aspect-[4/5]"
            />
            <p className="font-display font-bold text-ink mt-4">Leonardo Marusso</p>
            <p className="text-sm text-muted font-body">Indaiatuba/SP · Marusso Produções</p>
          </div>

          <div>
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-accent/10 text-accent text-xs font-mono font-semibold uppercase tracking-wider">
              Sobre o ZapArte
            </span>
            <h1 className="font-display font-bold text-3xl sm:text-4xl text-ink mt-5 leading-tight">
              Não sou guru. Sou o cara que montou isso pra própria operação.
            </h1>
            <p className="text-base text-muted font-body leading-relaxed mt-4 max-w-2xl">
              O ZapArte é a automação de WhatsApp que faltava pro negócio local brasileiro:
              campanha que chega sem queimar o número, IA que atende quando você não pode,
              funil simples e lembrete de quem sumiu. Sem promessa milagrosa — número real na mesa.
            </p>

            <div className="grid sm:grid-cols-3 gap-4 mt-8">
              {[
                { icon: Hammer, title: 'Feito na mão', desc: 'Nada de template importado: cada tela nasceu de operação real de cliente.' },
                { icon: ShieldCheck, title: 'Sem promessa milagrosa', desc: 'Preço aberto, limite explicado e o que a IA não faz, escrito na página.' },
                { icon: TrendingUp, title: 'Bastidor aberto', desc: 'O mesmo tom da Marusso Academy: mostro o que testo, erro e aprendo.' },
              ].map((v) => {
                const Icon = v.icon
                return (
                  <div key={v.title} className="bg-card border border-border rounded-2xl p-4">
                    <div className="w-9 h-9 rounded-xl bg-accent/10 text-accent flex items-center justify-center mb-3">
                      <Icon size={17} />
                    </div>
                    <h3 className="font-display font-semibold text-sm text-ink">{v.title}</h3>
                    <p className="text-xs text-muted font-body leading-relaxed mt-1">{v.desc}</p>
                  </div>
                )
              })}
            </div>
          </div>
        </section>

        <section className="max-w-3xl mx-auto px-6 pb-16">
          <h2 className="font-display font-bold text-2xl text-ink">Como cheguei até aqui</h2>
          <div className="mt-8 space-y-7">
            {CHAPTERS.map((c, i) => (
              <div key={c.title} className="flex gap-4">
                <span className="font-display font-bold text-accent text-xl leading-none mt-0.5">{i + 1}</span>
                <div>
                  <h3 className="font-display font-semibold text-lg text-ink">{c.title}</h3>
                  <p className="text-[15px] text-muted font-body leading-relaxed mt-1">{c.desc}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="bg-accent/5 border border-accent/20 rounded-3xl p-7 mt-12 text-center">
            <h3 className="font-display font-bold text-xl text-ink">Quer testar no seu número?</h3>
            <p className="text-sm text-muted font-body mt-2">R$ 147/mês, Pix recorrente, sem fidelidade. Ativação feita com você.</p>
            <Link to="/login" className="btn-press mt-5 inline-flex items-center gap-2 bg-accent hover:bg-accent-dim text-on-accent text-sm font-display font-semibold px-6 py-3.5 rounded-xl shadow-sm">
              Entrar no sistema <ArrowRight size={16} />
            </Link>
            <p className="mt-4">
              <a href="https://www.leonardomarusso.com.br" target="_blank" rel="noreferrer" className="text-sm font-display font-semibold text-accent hover:underline">
                Conhecer meu trabalho e a Academy →
              </a>
            </p>
          </div>
        </section>
      </main>

      <footer className="border-t border-border bg-card">
        <div className="max-w-6xl mx-auto px-6 py-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-muted">
          <p>© {new Date().getFullYear()} ZapArte · Leonardo Marusso. Todos os direitos reservados.</p>
          <div className="flex items-center gap-5">
            <Link to="/guias" className="hover:text-ink transition-colors">Guias</Link>
            <Link to="/whitelabel" className="hover:text-ink transition-colors">Revenda</Link>
            <Link to="/termos" className="hover:text-ink transition-colors">Termos</Link>
            <Link to="/privacidade" className="hover:text-ink transition-colors">Privacidade</Link>
          </div>
        </div>
      </footer>
    </div>
  )
}
