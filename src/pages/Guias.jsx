import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Clock3, BookOpen } from 'lucide-react'
import { GUIAS, GUIA_CATEGORIES } from '../content/guias'

export default function Guias() {
  const [category, setCategory] = useState('Todos')
  const list = category === 'Todos' ? GUIAS : GUIAS.filter((g) => g.category === category)

  return (
    <div className="min-h-screen bg-bg text-ink flex flex-col">
      <header className="sticky top-0 z-30 bg-card/90 backdrop-blur-md border-b border-border">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2.5 shrink-0">
            <img src="/logo-zap-arte.svg" alt="ZapArte" className="h-9 w-auto" />
          </Link>
          <div className="flex items-center gap-3">
            <Link to="/login" className="text-sm font-medium text-muted hover:text-ink px-3 py-2 transition-colors">Entrar</Link>
            <Link to="/login" className="btn-press inline-flex items-center gap-1.5 bg-accent hover:bg-accent-dim text-on-accent text-sm font-display font-semibold px-4 py-2 rounded-xl shadow-xs">
              Acessar sistema <ArrowRight size={15} />
            </Link>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 py-14 w-full flex-1 animate-fadein">
        <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-accent/10 text-accent text-xs font-mono font-semibold uppercase tracking-wider">
          <BookOpen size={13} /> Guias ZapArte
        </span>
        <h1 className="font-display font-bold text-3xl sm:text-4xl text-ink mt-5 max-w-2xl leading-tight">
          Como vender e atender melhor pelo WhatsApp — com print e passo a passo
        </h1>
        <p className="text-muted font-body mt-3 max-w-2xl leading-relaxed">
          Sem teoria solta: resposta direta primeiro, o que a ferramenta não faz, e o caminho
          exato dentro do painel. Escrito por quem usa todo dia.
        </p>

        <div className="flex flex-wrap gap-2 mt-8">
          {['Todos', ...GUIA_CATEGORIES].map((c) => (
            <button
              key={c}
              onClick={() => setCategory(c)}
              className={`btn-press px-3.5 py-1.5 rounded-full text-xs font-display font-semibold border transition-colors ${category === c ? 'bg-accent text-on-accent border-accent' : 'bg-card border-border text-muted hover:text-ink'}`}
            >
              {c}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 mt-8">
          {list.map((g) => (
            <Link
              key={g.slug}
              to={`/guias/${g.slug}`}
              className="group bg-card border border-border hover:border-accent/40 rounded-2xl p-6 transition-all flex flex-col"
            >
              <span className="text-[10px] font-mono uppercase tracking-wide text-accent font-bold">{g.category}</span>
              <h2 className="font-display font-bold text-lg text-ink mt-2 leading-snug group-hover:text-accent transition-colors">{g.title}</h2>
              <p className="text-sm text-muted font-body leading-relaxed mt-2 flex-1">{g.excerpt}</p>
              <p className="text-[11px] font-body text-muted mt-4 flex items-center gap-3">
                <span className="flex items-center gap-1"><Clock3 size={11} /> {g.readMinutes} min de leitura</span>
                <span>Atualizado em {g.updated}</span>
              </p>
            </Link>
          ))}
        </div>
      </main>

      <footer className="border-t border-border bg-card">
        <div className="max-w-6xl mx-auto px-6 py-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-muted">
          <p>© {new Date().getFullYear()} ZapArte · Leonardo Marusso. Todos os direitos reservados.</p>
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
