import { Link } from 'react-router-dom'
import {
  ArrowRight, MessageCircle, Megaphone, Bot, Cake, BarChart2,
  Check, TrendingUp, GraduationCap, ShieldCheck
} from 'lucide-react'

// Landing pública do ZapArte — identidade Marusso (creme/azul elétrico/
// Fraunces, tom honesto "sem promessa milagrosa"), no espírito da landing
// do ZapGPT: hero direto, recursos em cards, história do criador com foto,
// preço único aberto e FAQ honesto. Nada de número inventado.

const FEATURES = [
  {
    icon: Megaphone,
    title: 'Campanhas segmentadas',
    desc: 'Disparo por tag, com limite diário e janela de envio configuráveis pra proteger seu número — e lembrete automático pra quem não respondeu.',
  },
  {
    icon: Bot,
    title: 'Agente de IA 24h',
    desc: 'Atendente virtual que entende texto, áudio e imagem, qualifica o cliente e chama você quando precisa de gente. Você pausa quando assume a conversa.',
  },
  {
    icon: MessageCircle,
    title: 'Conversas em um lugar só',
    desc: 'Bandeja única com histórico completo de cada cliente, busca rápida e “precisa de você” sempre visível no painel.',
  },
  {
    icon: TrendingUp,
    title: 'Pipeline simples',
    desc: 'Relacionamento e vendas no mesmo quadro: arrasta o contato ou o negócio entre as etapas — modelos prontos de Vendas, Agendamento e Suporte.',
  },
  {
    icon: Cake,
    title: 'Aniversários automáticos',
    desc: 'Mensagem de aniversário sai sozinha no dia certo, todo ano, sem você lembrar de ninguém.',
  },
  {
    icon: BarChart2,
    title: 'Relatórios honestos',
    desc: 'Recebidas, enviadas e pendentes com o período que você escolher. Número real do seu histórico — sem maquiagem.',
  },
]

const STORY = [
  {
    n: '1',
    title: 'Comecei aos 13, na obra',
    desc: 'Pedreiro, pintor, barbeiro, mecânico, repositor. Depois, 7 anos numa usina multinacional, onde aprendi vídeo.',
  },
  {
    n: '2',
    title: 'Vendi plaquinha na rua',
    desc: 'Recebi não atrás de não até um lojista pedir uma plaquinha personalizada. Eu disse sim sem saber fazer — e aprendi fazendo.',
  },
  {
    n: '3',
    title: 'Nasceram Toqy, GCard Pro e Ordre',
    desc: 'As plaquinhas viraram produto digital. O gerador de biosites chegou a 100 assinantes — software de verdade, pra negócio local.',
  },
  {
    n: '4',
    title: 'Agora, o ZapArte',
    desc: 'O WhatsApp é onde o pequeno negócio vende. Montei a automação que eu queria ter quando vendia na rua: campanha, atendimento com IA e lembrete de quem sumiu — sem sistema pesado.',
  },
]

const FAQ = [
  {
    q: 'Preciso deixar o computador ligado?',
    a: 'Não. O ZapArte roda na nuvem, 24 horas. Você acompanha pelo computador ou pelo celular, quando quiser.',
  },
  {
    q: 'A IA substitui minha equipe?',
    a: 'Não. Ela responde o repetitivo (preço, horário, dúvida comum) e chama você quando a conversa precisa de gente. A qualquer momento você assume — a IA pausa naquela conversa.',
  },
  {
    q: 'Meu número pode ser bloqueado?',
    a: 'Nenhuma automação é 100% segura — quem promete isso não está sendo honesto. O ZapArte reduz o risco com limite diário por número, janela de envio espalhada e variação de mensagem, tudo configurável.',
  },
  {
    q: 'Quanto custa e como pago?',
    a: 'R$ 147/mês, tudo incluído (1 número, campanhas, IA e atualizações), pago por Pix recorrente. Sem fidelidade: cancela quando quiser.',
  },
]

export default function Landing() {
  return (
    <div className="min-h-screen bg-bg text-ink flex flex-col">
      {/* Navbar */}
      <header className="sticky top-0 z-30 bg-card/90 backdrop-blur-md border-b border-border">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2.5 shrink-0" aria-label="ZapArte — página inicial">
            <img src="/logo-zap-arte.svg" alt="ZapArte" className="h-9 w-auto" />
          </Link>

          <nav className="hidden md:flex items-center gap-6 text-sm font-body text-muted">
            <a href="#recursos" className="hover:text-ink transition-colors">Recursos</a>
            <Link to="/sobre" className="hover:text-ink transition-colors">Quem criou</Link>
            <a href="#planos" className="hover:text-ink transition-colors">Planos</a>
            <Link to="/whitelabel" className="hover:text-ink transition-colors">Revenda</Link>
            <Link to="/guias" className="hover:text-ink transition-colors">Guias</Link>
          </nav>

          <div className="flex items-center gap-3">
            <Link to="/login" className="text-sm font-medium text-muted hover:text-ink px-3 py-2 transition-colors">
              Entrar
            </Link>
            <Link
              to="/cadastro"
              className="btn-press inline-flex items-center gap-1.5 bg-accent hover:bg-accent-dim text-on-accent text-sm font-display font-semibold px-4 py-2 rounded-xl shadow-xs"
            >
              Criar conta grátis
              <ArrowRight size={15} />
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="max-w-6xl mx-auto px-6 pt-16 pb-14 grid lg:grid-cols-2 gap-10 items-center animate-fadein">
        <div>
          <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-accent/10 text-accent text-xs font-mono font-semibold uppercase tracking-wider">
            Automação de WhatsApp com IA
          </span>
          <h1 className="font-display font-bold text-4xl sm:text-5xl text-ink tracking-tight mt-6 leading-[1.08]">
            Seu WhatsApp atendendo, vendendo e lembrando de todo mundo.
          </h1>
          <p className="mt-5 text-base sm:text-lg text-muted max-w-xl font-body leading-relaxed">
            Campanhas que chegam, agente de IA que responde na hora, aniversários automáticos
            e um funil simples pra ninguém se perder. Feito pra clínica, loja e prestador
            de serviço — sem sistema pesado, sem tela cheia de botão confuso.
          </p>
          <div className="mt-8 flex flex-col sm:flex-row gap-3">
            <Link
              to="/cadastro"
              className="btn-press inline-flex items-center justify-center gap-2 bg-accent hover:bg-accent-dim text-on-accent text-sm font-display font-semibold px-6 py-3.5 rounded-xl shadow-sm"
            >
              Criar conta grátis <ArrowRight size={16} />
            </Link>
            <Link to="/login" className="btn-press inline-flex items-center justify-center gap-2 bg-card hover:bg-surface text-ink border border-border text-sm font-display font-semibold px-6 py-3.5 rounded-xl">
              Já sou cliente — Entrar
            </Link>
          </div>
          <p className="mt-4 text-xs font-body text-muted flex items-center gap-1.5">
            <ShieldCheck size={13} className="text-success" />
            R$ 147/mês por Pix recorrente · sem fidelidade · roda na nuvem, sem instalar nada
          </p>
        </div>

        {/* Mock do painel (divs, sem imagem externa) */}
        <div className="relative" aria-hidden="true">
          <div className="bg-card border border-border rounded-3xl p-5 shadow-lg rotate-1">
            <div className="flex items-center justify-between">
              <p className="font-display font-bold text-ink">Dashboard</p>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-accent text-on-accent font-bold">7 dias</span>
            </div>
            <div className="grid grid-cols-3 gap-3 mt-4">
              {[
                { l: 'Recebidas', v: '128', c: 'text-success' },
                { l: 'Enviadas', v: '412', c: 'text-accent' },
                { l: 'Aguardando', v: '3', c: 'text-gold' },
              ].map((k) => (
                <div key={k.l} className="bg-surface/60 border border-border rounded-xl p-3">
                  <p className="text-[9px] font-mono uppercase tracking-wide text-muted">{k.l}</p>
                  <p className={`font-display font-bold text-xl mt-0.5 ${k.c}`}>{k.v}</p>
                </div>
              ))}
            </div>
            <div className="flex items-end gap-1.5 h-24 mt-4">
              {[35, 55, 40, 70, 52, 85, 64].map((h, i) => (
                <div key={i} className="flex-1 flex flex-col justify-end h-full">
                  <div className="w-full bg-accent rounded-t-md" style={{ height: `${h * 0.55}%` }} />
                  <div className="w-full bg-success" style={{ height: `${h * 0.45}%` }} />
                </div>
              ))}
            </div>
            <p className="text-[10px] font-mono text-muted mt-2">Recebidas × Enviadas · últimos 7 dias</p>
          </div>

          <div className="absolute -bottom-6 -left-3 sm:-left-8 bg-card border border-border rounded-2xl shadow-lg p-3.5 w-64 -rotate-2">
            <p className="text-[10px] font-mono uppercase tracking-wide text-muted">Agente de IA · agora</p>
            <div className="mt-2 rounded-xl rounded-bl-none px-3 py-2 text-xs font-body text-ink" style={{ backgroundColor: '#D9FDD3' }}>
              Oi, Maria! Temos horário amanhã às 9h. Quer que eu reserve?
            </div>
            <p className="text-[11px] font-body text-success mt-2 flex items-center gap-1">
              <Check size={11} /> Respondeu em segundos, 21h47
            </p>
          </div>
        </div>
      </section>

      {/* Recursos */}
      <section id="recursos" className="max-w-6xl mx-auto px-6 py-16 scroll-mt-20">
        <div className="text-center max-w-xl mx-auto mb-12">
          <h2 className="font-display font-bold text-2xl sm:text-3xl text-ink">
            Tudo o que um negócio local precisa — e nada além disso
          </h2>
          <p className="text-sm text-muted mt-2 font-body">
            Módulos claros que se encaixam no seu ritmo. Você ativa só o que usa.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {FEATURES.map((f) => {
            const Icon = f.icon
            return (
              <div key={f.title} className="bg-card border border-border rounded-2xl p-6 hover:border-accent/30 transition-colors">
                <div className="w-10 h-10 rounded-xl bg-accent/10 text-accent flex items-center justify-center mb-4">
                  <Icon size={19} />
                </div>
                <h3 className="font-display font-semibold text-base text-ink">{f.title}</h3>
                <p className="text-sm text-muted mt-1.5 leading-relaxed font-body">{f.desc}</p>
              </div>
            )
          })}
        </div>
      </section>

      {/* Quem criou — história real */}
      <section id="quem-criou" className="border-y border-border bg-card/60 scroll-mt-20">
        <div className="max-w-6xl mx-auto px-6 py-16 grid lg:grid-cols-[380px_1fr] gap-10 items-start">
          <div>
            <img
              src="/leonardo-retrato.webp"
              alt="Leonardo Marusso, criador do ZapArte"
              className="w-full max-w-sm rounded-3xl border border-border shadow-md object-cover aspect-[4/5]"
            />
            <p className="font-display font-bold text-ink mt-4">Leonardo Marusso</p>
            <p className="text-sm text-muted font-body">Indaiatuba/SP · criador do ZapArte, Toqy e GCard Pro</p>
            <a
              href="https://www.leonardomarusso.com.br"
              target="_blank" rel="noreferrer"
              className="inline-flex items-center gap-1.5 text-sm font-display font-semibold text-accent mt-3 hover:gap-2.5 transition-all"
            >
              Conhecer meu trabalho <ArrowRight size={14} />
            </a>
          </div>

          <div>
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-accent/10 text-accent text-xs font-mono font-semibold uppercase tracking-wider">
              <GraduationCap size={13} /> Quem criou
            </span>
            <h2 className="font-display font-bold text-2xl sm:text-3xl text-ink mt-4">
              Não sou guru. Sou o cara que montou isso pra própria operação.
            </h2>
            <p className="text-sm text-muted mt-2 font-body">
              Sem promessa milagrosa: bastidor real, número na mesa e aprendizado toda semana — o mesmo tom da minha Academy.
            </p>

            <div className="mt-8 space-y-5">
              {STORY.map((s) => (
                <div key={s.n} className="flex gap-4">
                  <span className="font-display font-bold text-accent text-lg leading-none mt-0.5">{s.n}</span>
                  <div>
                    <h3 className="font-display font-semibold text-ink">{s.title}</h3>
                    <p className="text-sm text-muted font-body leading-relaxed mt-0.5">{s.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Planos */}
      <section id="planos" className="max-w-6xl mx-auto px-6 py-16 scroll-mt-20">
        <div className="text-center max-w-xl mx-auto mb-10">
          <h2 className="font-display font-bold text-2xl sm:text-3xl text-ink">Um plano só. Preço aberto.</h2>
          <p className="text-sm text-muted mt-2 font-body">Sem letra miúda, sem surpresa na fatura.</p>
        </div>

        <div className="max-w-md mx-auto bg-card border-2 border-accent/40 rounded-3xl p-7 shadow-md">
          <div className="flex items-center justify-between">
            <h3 className="font-display font-bold text-lg text-ink">ZapArte completo</h3>
            <span className="text-[10px] font-display font-bold uppercase tracking-wide bg-accent text-on-accent px-2 py-1 rounded-full">Pix recorrente</span>
          </div>
          <p className="mt-3">
            <span className="font-display font-bold text-4xl text-ink">R$ 147</span>
            <span className="text-muted font-body">/mês</span>
          </p>
          <ul className="mt-5 space-y-2.5">
            {[
              '1 número de WhatsApp conectado',
              'Campanhas segmentadas + follow-up',
              'Agente de IA 24h (texto, áudio e imagem)',
              'Bandeja de conversas em equipe',
              'Pipeline de relacionamento e vendas',
              'Aniversários automáticos',
              'Relatórios e dashboards',
              'Atualizações e suporte inclusos',
            ].map((item) => (
              <li key={item} className="flex items-center gap-2.5 text-sm font-body text-muted">
                <Check size={15} className="text-success shrink-0" /> {item}
              </li>
            ))}
          </ul>
          <Link
            to="/cadastro"
            className="btn-press mt-6 w-full inline-flex items-center justify-center gap-2 bg-accent hover:bg-accent-dim text-on-accent text-sm font-display font-semibold px-6 py-3.5 rounded-xl shadow-sm"
          >
            Criar conta e testar 7 dias <ArrowRight size={16} />
          </Link>
          <p className="text-[11px] text-muted font-body text-center mt-3">
            Pagamento mensal por Pix recorrente, sem fidelidade. Ativação feita com você.
          </p>
        </div>
      </section>

      {/* FAQ */}
      <section className="max-w-3xl mx-auto px-6 pb-16">
        <h2 className="font-display font-bold text-2xl text-ink text-center">Perguntas honestas</h2>
        <div className="mt-8 space-y-3">
          {FAQ.map((f) => (
            <details key={f.q} className="bg-card border border-border rounded-2xl px-5 py-4 group">
              <summary className="font-display font-semibold text-ink cursor-pointer list-none flex items-center justify-between">
                {f.q}
                <ArrowRight size={15} className="text-muted group-open:rotate-90 transition-transform shrink-0 ml-3" />
              </summary>
              <p className="text-sm text-muted font-body leading-relaxed mt-2.5">{f.a}</p>
            </details>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="mt-auto border-t border-border bg-card">
        <div className="max-w-6xl mx-auto px-6 py-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-muted">
          <div className="flex items-center gap-3">
            <img src="/zap.svg" alt="" className="w-6 h-6 rounded-md" />
            <p>© {new Date().getFullYear()} ZapArte · Leonardo Marusso. Todos os direitos reservados.</p>
          </div>
          <div className="flex items-center gap-5">
            <Link to="/sobre" className="hover:text-ink transition-colors">Sobre</Link>
            <Link to="/whitelabel" className="hover:text-ink transition-colors">Revenda</Link>
            <Link to="/guias" className="hover:text-ink transition-colors">Guias</Link>
            <Link to="/termos" className="hover:text-ink transition-colors">Termos</Link>
            <Link to="/privacidade" className="hover:text-ink transition-colors">Privacidade</Link>
            <Link to="/cookies" className="hover:text-ink transition-colors">Cookies</Link>
          </div>
        </div>
      </footer>
    </div>
  )
}
