import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Search, CalendarCheck, Code2, Wallet, ArrowRight, Clock3 } from 'lucide-react'

// Integrações (remodel da tela do ZapGPT): o que já funciona hoje vem
// primeiro e é clicável; o catálogo OAuth fica em "Em breve" — nada de
// botão Conectar falso levando a lugar nenhum.

const ACTIVE = [
  {
    icon: CalendarCheck,
    title: 'Agenda do agente (ZapArte)',
    desc: 'A IA marca horários pela conversa usando as regras do Estúdio — funciona hoje, sem conta externa.',
    to: '/ai-agent',
    cta: 'Configurar',
  },
  {
    icon: Code2,
    title: 'API do seu sistema',
    desc: 'Envie mensagens e leia conversas pelo seu sistema com chave própria (zpk_).',
    to: '/desenvolvedores',
    cta: 'Configurar',
  },
  {
    icon: Wallet,
    title: 'Pix para fechar venda',
    desc: 'A IA envia sua chave Pix copia e cola quando a conversa chega no fechamento — cadastrada no Estúdio → Vendas.',
    to: '/ai-agent',
    cta: 'Configurar no Estúdio',
  },
]

const APPS = [
  { name: 'Google Calendar', category: 'Produtividade', desc: 'A IA marca na sua agenda do Google durante a conversa.' },
  { name: 'Google Sheets', category: 'Produtividade', desc: 'Consulte preço/estoque numa planilha e anote pedidos em linhas novas.' },
  { name: 'Gmail', category: 'Comunicação', desc: 'Leia e envie e-mail pelo fluxo de atendimento.' },
  { name: 'Google Drive', category: 'Armazenamento', desc: 'A IA busca arquivos e fotos cadastradas no Drive.' },
  { name: 'Slack', category: 'Comunicação', desc: 'Avisos de conversa e leads direto no canal da equipe.' },
  { name: 'Notion', category: 'Produtividade', desc: 'Consulte e registre informações das suas páginas.' },
  { name: 'Trello', category: 'Produtividade', desc: 'Crie cards a partir das conversas atendidas.' },
  { name: 'Asana', category: 'Produtividade', desc: 'Transforme atendimento em tarefas para a equipe.' },
  { name: 'Zoom', category: 'Comunicação', desc: 'Agende reuniões e envie o link na conversa.' },
  { name: 'HubSpot', category: 'Vendas & CRM', desc: 'Sincronize contatos e negócios com seu CRM.' },
  { name: 'Salesforce', category: 'Vendas & CRM', desc: 'Registre leads e oportunidades no seu pipeline corporativo.' },
  { name: 'Stripe', category: 'Vendas & CRM', desc: 'Links de pagamento e cobrança além do Pix.' },
]

const CATEGORIES = ['Todos', 'Produtividade', 'Comunicação', 'Armazenamento', 'Vendas & CRM']

export default function Integracoes() {
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('Todos')

  const apps = useMemo(() => APPS.filter((a) =>
    (category === 'Todos' || a.category === category) &&
    a.name.toLowerCase().includes(query.toLowerCase())
  ), [query, category])

  return (
    <div className="max-w-6xl mx-auto space-y-6 animate-fadein">
      <div>
        <h1 className="font-display font-bold text-3xl text-ink">Conexões</h1>
        <p className="text-sm text-muted font-body mt-1">Gerencie suas integrações com apps externos</p>
      </div>

      {/* O que já funciona hoje */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {ACTIVE.map((a) => {
          const Icon = a.icon
          return (
            <div key={a.title} className="bg-card border border-border rounded-2xl p-5 flex flex-col">
              <div className="w-10 h-10 rounded-xl bg-success/10 text-success flex items-center justify-center mb-3">
                <Icon size={19} />
              </div>
              <h3 className="font-display font-semibold text-ink">{a.title}</h3>
              <p className="text-sm text-muted font-body leading-relaxed mt-1 flex-1">{a.desc}</p>
              <Link to={a.to} className="btn-press mt-4 inline-flex items-center gap-1.5 text-sm font-display font-bold text-accent hover:gap-2.5 transition-all">
                {a.cta} <ArrowRight size={14} />
              </Link>
            </div>
          )
        })}
      </div>

      {/* Catálogo OAuth (em breve, honesto) */}
      <div>
        <div className="flex items-center justify-between flex-wrap gap-3">
          <h2 className="font-display font-bold text-xl text-ink">Apps disponíveis</h2>
          <div className="relative">
            <Search size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted" />
            <input value={query} onChange={e => setQuery(e.target.value)} placeholder="Buscar apps..."
              className="bg-card border border-border rounded-xl pl-10 pr-4 py-2 text-sm text-ink font-body placeholder-muted/50 focus:outline-none focus:border-accent w-56" />
          </div>
        </div>
        <p className="text-xs text-muted font-body mt-1.5 flex items-center gap-1.5">
          <Clock3 size={12} className="text-gold" />
          As conexões abaixo dependem de conta de desenvolvedor em cada serviço e chegam nas próximas versões — por isso estão marcadas “Em breve”, sem botão falso.
        </p>

        <div className="flex flex-wrap gap-1.5 mt-4">
          {CATEGORIES.map((c) => (
            <button key={c} onClick={() => setCategory(c)}
              className={`btn-press px-3.5 py-1.5 rounded-full text-xs font-display font-semibold border transition-colors ${category === c ? 'bg-accent text-on-accent border-accent' : 'bg-card border-border text-muted hover:text-ink'}`}>
              {c}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mt-5">
          {apps.map((a) => (
            <div key={a.name} className="bg-card border border-border rounded-2xl p-5 opacity-90">
              <div className="flex items-start justify-between gap-2">
                <h3 className="font-display font-semibold text-ink">{a.name}</h3>
                <span className="text-[9px] font-display font-bold uppercase tracking-wide bg-gold/15 text-gold px-2 py-0.5 rounded-full shrink-0">Em breve</span>
              </div>
              <p className="text-[10px] font-mono uppercase tracking-wide text-muted mt-1">{a.category}</p>
              <p className="text-sm text-muted font-body leading-relaxed mt-2">{a.desc}</p>
              <button disabled className="mt-4 w-full py-2 rounded-lg text-sm font-display font-semibold bg-surface border border-border text-muted cursor-not-allowed">
                Conectar (em breve)
              </button>
            </div>
          ))}
          {apps.length === 0 && (
            <p className="text-sm font-body text-muted col-span-full py-8 text-center">Nenhum app nessa busca.</p>
          )}
        </div>
      </div>
    </div>
  )
}
