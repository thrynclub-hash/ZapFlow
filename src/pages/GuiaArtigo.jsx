import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowRight, ArrowLeft, Clock3, XCircle, Copy, Check, BookOpen } from 'lucide-react'
import { GUIAS } from '../content/guias'

// Artigo no template estudado do ZapGPT: resposta primeiro (caixa de
// destaque), "o que NÃO faz", passo a passo numerado, prompt copia-e-cola,
// FAQ e CTA rastreável (utm_content=guia-[slug]-fim).

export default function GuiaArtigo() {
  const { slug } = useParams()
  const [copied, setCopied] = useState(false)
  const artigo = GUIAS.find((g) => g.slug === slug)

  if (!artigo) {
    return (
      <div className="min-h-screen bg-bg text-ink flex flex-col items-center justify-center px-6 text-center">
        <BookOpen size={36} className="text-muted mb-4" />
        <h1 className="font-display font-bold text-2xl">Guia não encontrado</h1>
        <p className="text-muted font-body mt-2">Esse endereço não existe (ou mudou de lugar).</p>
        <Link to="/guias" className="mt-6 inline-flex items-center gap-2 text-accent font-display font-semibold hover:gap-3 transition-all">
          <ArrowLeft size={15} /> Voltar aos guias
        </Link>
      </div>
    )
  }

  async function copyPrompt() {
    try {
      await navigator.clipboard.writeText(artigo.prompt)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch { /* clipboard indisponível — texto continua selecionável */ }
  }

  return (
    <div className="min-h-screen bg-bg text-ink flex flex-col">
      <header className="sticky top-0 z-30 bg-card/90 backdrop-blur-md border-b border-border">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2.5 shrink-0">
            <img src="/logo-zap-arte.svg" alt="ZapArte" className="h-9 w-auto" />
          </Link>
          <Link to="/login" className="btn-press inline-flex items-center gap-1.5 bg-accent hover:bg-accent-dim text-on-accent text-sm font-display font-semibold px-4 py-2 rounded-xl shadow-xs">
            Acessar sistema <ArrowRight size={15} />
          </Link>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-6 py-12 w-full flex-1 animate-fadein">
        <Link to="/guias" className="inline-flex items-center gap-1.5 text-sm font-display font-semibold text-accent hover:gap-2.5 transition-all">
          <ArrowLeft size={15} /> Todos os guias
        </Link>

        <p className="text-[11px] font-mono uppercase tracking-wide text-accent font-bold mt-6">{artigo.category}</p>
        <h1 className="font-display font-bold text-3xl sm:text-4xl text-ink mt-2 leading-tight">{artigo.title}</h1>
        <p className="text-xs font-body text-muted mt-3 flex items-center gap-3 flex-wrap">
          <span>Por Leonardo Marusso</span>
          <span className="flex items-center gap-1"><Clock3 size={11} /> {artigo.readMinutes} min de leitura</span>
          <span>Atualizado em {artigo.updated}</span>
        </p>

        {/* Resposta primeiro */}
        <div className="bg-accent/5 border border-accent/20 rounded-2xl p-5 mt-7">
          <p className="text-[11px] font-mono uppercase tracking-wide text-accent font-bold">Resposta direta</p>
          <p className="text-base font-body text-ink leading-relaxed mt-2">{artigo.answer}</p>
        </div>

        {/* O que NÃO faz */}
        {artigo.notDo?.length > 0 && (
          <div className="bg-gold/5 border border-gold/25 rounded-2xl p-5 mt-4">
            <p className="text-[11px] font-mono uppercase tracking-wide text-gold font-bold">O que isso NÃO faz</p>
            <ul className="mt-2.5 space-y-2">
              {artigo.notDo.map((item) => (
                <li key={item} className="flex items-start gap-2 text-sm font-body text-ink leading-relaxed">
                  <XCircle size={15} className="text-gold shrink-0 mt-0.5" /> {item}
                </li>
              ))}
            </ul>
          </div>
        )}

        {artigo.sections.map((sec) => (
          <section key={sec.h} className="mt-9">
            <h2 className="font-display font-bold text-xl text-ink">{sec.h}</h2>
            {sec.paragraphs?.map((p, i) => (
              <p key={i} className="text-[15px] font-body text-muted leading-relaxed mt-3">{p}</p>
            ))}
            {sec.steps && (
              <ol className="mt-4 space-y-2.5">
                {sec.steps.map((step, i) => (
                  <li key={i} className="flex gap-3 text-[15px] font-body text-ink leading-relaxed">
                    <span className="font-display font-bold text-accent shrink-0">{i + 1}.</span>
                    <span>{step}</span>
                  </li>
                ))}
              </ol>
            )}
          </section>
        ))}

        {artigo.prompt && (
          <section className="mt-9">
            <h2 className="font-display font-bold text-xl text-ink">Prompt pra copiar e usar</h2>
            <div className="relative mt-3">
              <pre className="bg-surface border border-border rounded-2xl p-5 text-[13px] font-mono text-ink whitespace-pre-wrap leading-relaxed overflow-x-auto">{artigo.prompt}</pre>
              <button
                onClick={copyPrompt}
                className="btn-press absolute top-3 right-3 inline-flex items-center gap-1.5 bg-card border border-border hover:border-accent text-xs font-display font-semibold text-ink px-3 py-1.5 rounded-lg transition-colors"
              >
                {copied ? <><Check size={12} className="text-success" /> Copiado!</> : <><Copy size={12} /> Copiar</>}
              </button>
            </div>
            <p className="text-xs font-body text-muted mt-2">Troque os trechos entre colchetes pelo seu negócio antes de colar no Estúdio do Agente.</p>
          </section>
        )}

        {artigo.faqs?.length > 0 && (
          <section className="mt-9">
            <h2 className="font-display font-bold text-xl text-ink">Perguntas frequentes</h2>
            <div className="mt-4 space-y-3">
              {artigo.faqs.map((f) => (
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
        )}

        {artigo.sources?.length > 0 && (
          <p className="text-[11px] font-body text-muted mt-8">
            Fontes: {artigo.sources.map((s) => `${s.label} (${s.note})`).join(' · ')}
          </p>
        )}

        {/* CTA final rastreável */}
        <div className="bg-card border-2 border-accent/30 rounded-3xl p-6 mt-10 text-center">
          <h2 className="font-display font-bold text-xl text-ink">Quer isso rodando no seu WhatsApp?</h2>
          <p className="text-sm text-muted font-body mt-2">
            ZapArte completo por R$ 147/mês, Pix recorrente, sem fidelidade.
          </p>
          <Link
            to={`/login?utm_content=guia-${artigo.slug}-fim`}
            className="btn-press mt-4 inline-flex items-center gap-2 bg-accent hover:bg-accent-dim text-on-accent text-sm font-display font-semibold px-6 py-3.5 rounded-xl shadow-sm"
          >
            Entrar no sistema <ArrowRight size={16} />
          </Link>
        </div>
      </main>

      <footer className="border-t border-border bg-card">
        <div className="max-w-6xl mx-auto px-6 py-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-muted">
          <p>© {new Date().getFullYear()} ZapArte · Leonardo Marusso. Todos os direitos reservados.</p>
          <div className="flex items-center gap-5">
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
