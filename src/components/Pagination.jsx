import { ChevronLeft, ChevronRight } from 'lucide-react'

// Paginação numerada padrão (1 2 3 … Próxima) — listas mostram
// 10–15 itens por página em vez de crescer até o infinito.
export default function Pagination({ page, totalPages, onChange, label = 'itens' }) {
  if (totalPages <= 1) {
    return (
      <p className="text-xs text-muted font-body">Página 1 de 1 · {label}</p>
    )
  }
  const pages = []
  const start = Math.max(1, Math.min(page - 2, totalPages - 4))
  const end = Math.min(totalPages, start + 4)
  for (let i = start; i <= end; i++) pages.push(i)

  const btn = (p, content, disabled) => (
    <button
      key={p}
      type="button"
      disabled={disabled}
      onClick={() => onChange(p)}
      className={`btn-press min-w-8 px-2 py-1.5 rounded-lg text-xs font-display font-semibold border transition-colors ${p === page ? 'bg-accent text-on-accent border-accent' : 'bg-card border-border text-muted hover:text-ink hover:border-accent/40'} disabled:opacity-40 disabled:cursor-not-allowed`}
    >
      {content}
    </button>
  )

  return (
    <div className="flex items-center gap-1.5 flex-wrap justify-center">
      <button
        type="button"
        disabled={page <= 1}
        onClick={() => onChange(page - 1)}
        className="btn-press inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-display font-semibold bg-card border border-border text-muted hover:text-ink disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
      >
        <ChevronLeft size={13} /> Anterior
      </button>
      {start > 1 && (
        <>
          {btn(1, '1')}
          <span className="text-muted text-xs px-1">…</span>
        </>
      )}
      {pages.map((p) => btn(p, String(p)))}
      {end < totalPages && (
        <>
          <span className="text-muted text-xs px-1">…</span>
          {btn(totalPages, String(totalPages))}
        </>
      )}
      <button
        type="button"
        disabled={page >= totalPages}
        onClick={() => onChange(page + 1)}
        className="btn-press inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-display font-semibold bg-card border border-border text-muted hover:text-ink disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
      >
        Próxima <ChevronRight size={13} />
      </button>
    </div>
  )
}
