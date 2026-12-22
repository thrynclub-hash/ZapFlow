import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Send, ArrowRight, Sparkles, Check } from 'lucide-react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../contexts/AuthContext'

// Assistente de criação do agente (remodel do onboarding conversacional
// estudado no ZapGPT/"Naki"): a atendente é montada por chat — chips que
// abrem campo de texto quando a opção pede detalhe ("Outro", "Num link",
// "Chama você"...) — e no fim grava em ai_agent_settings (mesma tabela do
// Estúdio) + notify_phone em reply_flows. Dá pra parar em qualquer passo:
// Salvar acontece só no fim, mas cada avanço guarda a resposta na tela.

const SEGMENTS = [
  'Serviços profissionais (advocacia, contabilidade…)',
  'Loja com entrega',
  'Imobiliária',
  'Saúde',
  'Orçamento sob medida (móveis, reformas, gráfica…)',
  'Produto digital/software',
  'Escola/cursos',
  'Beleza/estética',
  'Restaurante/delivery (lanchonete, pizzaria, marmita…)',
  'Outro',
]
const GOALS = ['Vender/fechar pedido', 'Agendar', 'Fazer orçamento', 'Triagem e passar pra equipe', 'Cadastro/baixar algo', 'Tirar dúvidas']
const ASK_FIELDS = ['Nome', 'Cidade/bairro', 'O que procura', 'Medidas ou especificação', 'CEP e CPF/CNPJ', 'Idade, série e período', 'Nº do pedido ou processo', 'Outro']
const PRICE_OPTIONS = [
  'Passa os valores',
  'Manda um link',
  'Depende de avaliação: explica e oferece o próximo passo',
  'Chama você para o valor',
  'Não vendemos nada com preço',
]
const BOOKING_OPTIONS = ['Pela conversa, e a equipe confirma', 'Num link', 'Por telefone']
const TONES = ['Formal', 'Próximo e simpático', 'Direto ao ponto']
const NAME_SUGGESTIONS = ['Ana', 'Léo', 'Clara', 'Sofia']

function digitsWithCountry(phone) {
  const d = String(phone || '').replace(/\D/g, '')
  if (!d) return ''
  if (d.startsWith('55')) return d
  return `55${d}`
}

export default function OnboardingAgente() {
  const { profile } = useAuth()
  const clientId = profile?.client_id
  const bottomRef = useRef(null)

  const [step, setStep] = useState(0)
  const [messages, setMessages] = useState([
    { from: 'bot', text: 'Vou te ajudar a criar sua atendente de WhatsApp.' },
    { from: 'bot', text: 'Qual é o seu negócio?' },
  ])
  const [segment, setSegment] = useState('')
  const [otherSegment, setOtherSegment] = useState('')
  const [businessName, setBusinessName] = useState('')
  const [agentName, setAgentName] = useState('')
  const [businessDesc, setBusinessDesc] = useState('')
  const [goals, setGoals] = useState([])
  const [askFields, setAskFields] = useState(['Nome'])
  const [otherAsk, setOtherAsk] = useState('')
  const [priceBehavior, setPriceBehavior] = useState('')
  const [priceLink, setPriceLink] = useState('')
  const [freebie, setFreebie] = useState('')
  const [booking, setBooking] = useState('')
  const [bookingDetail, setBookingDetail] = useState('')
  const [tone, setTone] = useState('')
  const [handoff, setHandoff] = useState('')
  const [handoffDetail, setHandoffDetail] = useState('')
  const [knowledge, setKnowledge] = useState('')
  const [siteLink, setSiteLink] = useState('')
  const [saving, setSaving] = useState(false)
  const [saveError, setSaveError] = useState('')

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, step])

  function push(...msgs) {
    setMessages((m) => [...m, ...msgs])
  }
  const bot = (text) => ({ from: 'bot', text })
  const user = (text) => ({ from: 'user', text })

  function toggleIn(list, setList, value) {
    setList(list.includes(value) ? list.filter((v) => v !== value) : [...list, value])
  }

  // ---- avanço dos passos ----
  function pickSegment(seg) {
    if (seg === 'Outro') { setSegment(seg); return }
    setSegment(seg)
    push(user(seg), bot('Vou montar sua atendente. Primeiro, o básico do negócio.'), bot('Como seu negócio se chama?'))
    setStep(1)
  }
  function submitSegmentOther() {
    const label = otherSegment.trim()
    if (!label) return
    setSegment(label)
    push(user(label), bot('Vou montar sua atendente. Primeiro, o básico do negócio.'), bot('Como seu negócio se chama?'))
    setStep(1)
  }
  function submitNames() {
    if (!businessName.trim() || !agentName.trim()) return
    push(
      user(`${businessName.trim()}. A atendente vai se chamar ${agentName.trim()}.`),
      bot('Me conta o que vocês fazem, pra quem e onde ficam.'),
    )
    setStep(2)
  }
  function submitDesc(skip) {
    push(
      user(skip ? 'Prefiro pular por agora' : businessDesc.trim()),
      bot(`Pronto, criei a ${agentName.trim() || 'atendente'}. Agora me conta mais umas coisas pra ela ficar do seu jeito. Dá pra parar quando quiser.`),
      bot('O que a conversa precisa conseguir?'),
    )
    setStep(3)
  }
  function submitGoals() {
    const ask = [...askFields.filter((f) => f !== 'Outro'), ...(askFields.includes('Outro') && otherAsk.trim() ? [otherAsk.trim()] : [])]
    push(
      user(`${goals.length ? goals.join(', ') : 'Tirar dúvidas'}. Antes de me chamar, ela pergunta: ${ask.join(', ')}.`),
      bot('Quando alguém perguntar preço, ela…'),
    )
    setStep(4)
  }
  function submitPrice() {
    push(
      user(priceBehavior + (priceLink.trim() ? ` (${priceLink.trim()})` : '')),
      bot(freebie.trim() ? 'Anotado.' : 'Sem isso, quando perguntarem preço, ela responde como em “Chama você para o valor”.'),
      bot('Como o cliente marca?'),
    )
    setStep(5)
  }
  function pickBooking(opt) {
    if (opt !== 'Pela conversa, e a equipe confirma') { setBooking(opt); return }
    setBooking(opt)
    push(user(opt), bot('Jeito de falar dela:'))
    setStep(6)
  }
  function submitBookingDetail() {
    push(user(`${booking}: ${bookingDetail.trim()}`), bot('Jeito de falar dela:'))
    setStep(6)
  }
  function pickTone(t) {
    setTone(t)
    push(user(t), bot('Se ela não souber ou precisar de você…'))
    setStep(7)
  }
  function pickHandoff(opt) {
    if (opt === 'Configurar depois') {
      setHandoff(opt)
      push(user('Configurar depois'), bot(`Quer que a ${agentName.trim()} saiba mais coisas? Cole um texto ou mande um arquivo.`))
      setStep(8)
      return
    }
    setHandoff(opt)
  }
  function submitHandoff() {
    push(
      user(handoffDetail.trim() ? `${handoff} — ${handoffDetail.trim()}` : handoff),
      bot(`Quer que a ${agentName.trim()} saiba mais coisas? Cole um texto ou mande um arquivo.`),
    )
    setStep(8)
  }

  async function saveAndFinish(skipKnowledge) {
    if (!clientId) { setSaveError('Sessão sem cliente vinculado — faça login de novo.'); return }
    setSaving(true)
    setSaveError('')
    push(bot('Perfeito, montando sua atendente com tudo isso…'))
    try {
      const ask = [...askFields.filter((f) => f !== 'Outro'), ...(askFields.includes('Outro') && otherAsk.trim() ? [otherAsk.trim()] : [])]
      const customParts = [
        `NEGÓCIO: ${businessName.trim()} (${segment}).`,
        businessDesc.trim() ? `O QUE FAZEM: ${businessDesc.trim()}` : null,
        `OBJETIVO DA CONVERSA: ${goals.length ? goals.join('; ') : 'Tirar dúvidas'}.`,
        `ANTES DE CHAMAR A EQUIPE, PERGUNTE: ${ask.join(', ')}.`,
        `PREÇO: ${priceBehavior || 'Chama você para o valor'}.${priceLink.trim() ? ` Link: ${priceLink.trim()}` : ''}${freebie.trim() ? ` Algo grátis pra começar: ${freebie.trim()}.` : ''}`,
        `COMO O CLIENTE MARCA: ${booking || 'Pela conversa, e a equipe confirma'}.${bookingDetail.trim() ? ` Detalhe: ${bookingDetail.trim()}.` : ''}`,
        `TOM DE VOZ: ${tone || 'Próximo e simpático'}.`,
        handoff ? `SE NÃO SOUBER: ${handoff}.${handoffDetail.trim() ? ` Detalhe: ${handoffDetail.trim()}.` : ''}` : null,
        siteLink.trim() ? `SITE: ${siteLink.trim()}` : null,
        !skipKnowledge && knowledge.trim() ? `CONHECIMENTO EXTRA:\n${knowledge.trim()}` : null,
        'Se você não souber a resposta com certeza, chame a equipe em vez de inventar.',
      ].filter(Boolean)

      const { error: agError } = await supabase.from('ai_agent_settings').upsert({
        client_id: clientId,
        provider: 'grok',
        model: 'grok-beta',
        persona_name: agentName.trim(),
        persona_role: businessDesc.trim() ? businessDesc.trim().slice(0, 120) : segment,
        greeting_message: `Olá! Seja bem-vindo(a) à ${businessName.trim()}. Como posso te ajudar hoje?`,
        allow_send_photos: true,
        allow_send_pix: goals.includes('Vender/fechar pedido'),
        auto_promo_announcement: goals.includes('Vender/fechar pedido'),
        custom_instructions: customParts.join('\n'),
        active: true,
        updated_at: new Date().toISOString(),
      }, { onConflict: 'client_id' })
      if (agError) throw agError

      if (handoff === 'Chama você' && handoffDetail.trim()) {
        const { error: flowError } = await supabase.from('reply_flows').upsert({
          client_id: clientId,
          notify_phone: digitsWithCountry(handoffDetail),
        }, { onConflict: 'client_id' })
        if (flowError) throw flowError
      }

      push(bot(`Pronto, criei a ${agentName.trim()}. É assim que ela vai responder seus clientes. Quer testar antes de colocar no número?`))
      setStep(9)
    } catch (e) {
      setSaveError(e.message || String(e))
      push(bot('Algo não salvou — confira a mensagem abaixo e tente de novo.'))
    } finally {
      setSaving(false)
    }
  }

  const chipCls = (active) =>
    `btn-press px-3.5 py-2 rounded-full text-[13px] font-body border transition-colors ${active ? 'bg-success text-pure-white border-success font-semibold' : 'bg-white/5 border-white/25 text-[#F6F4EF] hover:border-white/60'}`
  const inputCls = "w-full bg-white/10 border border-white/20 rounded-xl px-3.5 py-2.5 text-sm text-[#F6F4EF] font-body placeholder-[#F6F4EF]/40 focus:outline-none focus:border-success"
  const continueBtn = (label, onClick, disabled) => (
    <button type="button" onClick={onClick} disabled={disabled}
      className="btn-press bg-success hover:opacity-90 disabled:opacity-40 text-pure-white font-display font-bold px-5 py-2.5 rounded-xl text-sm transition-all">
      {label}
    </button>
  )

  return (
    <div className="max-w-3xl mx-auto animate-fadein">
      {/* Cabeçalho do assistente */}
      <div className="flex items-center justify-between gap-3 mb-6">
        <div className="flex items-center gap-3">
          <img src="/zap.svg" alt="" className="w-10 h-10 rounded-full border border-border bg-card object-contain p-1" />
          <div>
            <p className="font-display font-bold text-ink leading-none">Assistente de criação</p>
            <p className="text-xs text-muted font-body mt-1">Monta sua atendente perguntando — dá pra parar quando quiser</p>
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <Link to="/dashboard" className="btn-press hidden sm:inline-flex items-center gap-1.5 text-xs font-display font-semibold bg-card border border-border text-muted hover:text-ink px-3.5 py-2 rounded-xl transition-colors">
            Explorar a plataforma
          </Link>
          <Link to="/ai-agent" className="btn-press inline-flex items-center gap-1.5 text-xs font-display font-semibold bg-success/10 border border-success/30 text-success px-3.5 py-2 rounded-xl hover:bg-success/20 transition-colors">
            <Sparkles size={13} /> Abrir Estúdio
          </Link>
        </div>
      </div>

      {/* Conversa */}
      <div className="space-y-3 pb-4 max-h-[52vh] overflow-y-auto pr-1">
        {messages.map((m, i) => (
          <div key={i} className={`flex items-start gap-2 ${m.from === 'user' ? 'justify-end' : ''}`}>
            {m.from === 'bot' && <img src="/zap.svg" alt="" className="w-6 h-6 rounded-full border border-border bg-card object-contain p-0.5 shrink-0 mt-0.5" />}
            <div className={`max-w-[82%] px-4 py-2.5 rounded-2xl text-sm font-body leading-relaxed whitespace-pre-wrap ${
              m.from === 'user' ? 'bg-accent text-on-accent rounded-br-md' : 'bg-card border border-border text-ink rounded-bl-md shadow-xs'
            }`}>
              {m.text}
            </div>
          </div>
        ))}
        <div ref={bottomRef} />
      </div>

      {/* Painel do passo atual */}
      <div className="bg-ink border border-ink rounded-3xl p-5 shadow-md space-y-4 text-[#F6F4EF]">
        {step === 0 && (
          <>
            <div className="flex flex-wrap gap-2">
              {SEGMENTS.map((s) => (
                <button key={s} type="button" onClick={() => pickSegment(s)} className={chipCls(segment === s)}>{s}</button>
              ))}
            </div>
            {segment === 'Outro' && (
              <div className="flex gap-2">
                <input value={otherSegment} onChange={e => setOtherSegment(e.target.value)} placeholder="Descreva seu negócio em poucas palavras…" className={inputCls} />
                {continueBtn('Continuar', submitSegmentOther, !otherSegment.trim())}
              </div>
            )}
          </>
        )}

        {step === 1 && (
          <div className="space-y-3">
            <input value={businessName} onChange={e => setBusinessName(e.target.value)} placeholder="Nome do seu negócio" className={inputCls} />
            <div>
              <label className="block text-xs font-body text-[#F6F4EF]/70 mb-1.5">Como ela vai se chamar?</label>
              <input value={agentName} onChange={e => setAgentName(e.target.value)} placeholder="Ex.: Ana" className={inputCls} />
              <div className="flex flex-wrap gap-2 mt-2">
                {NAME_SUGGESTIONS.map((n) => (
                  <button key={n} type="button" onClick={() => setAgentName(n)} className={chipCls(agentName === n)}>{n}</button>
                ))}
              </div>
            </div>
            {continueBtn('Continuar', submitNames, !businessName.trim() || !agentName.trim())}
          </div>
        )}

        {step === 2 && (
          <div className="space-y-3">
            <p className="text-xs font-body text-[#F6F4EF]/70">Começar com um modelo:</p>
            <div className="flex flex-wrap gap-2">
              <button type="button" onClick={() => setBusinessDesc(`Somos uma ${segment.toLowerCase()} em __. Atendemos __.`)} className={chipCls(false)}>
                Somos de ___, em ___. Atendemos ___.
              </button>
              <button type="button" onClick={() => setBusinessDesc(`Sou ${businessName.trim() || '___'} e atendo em ___.`)} className={chipCls(false)}>
                Sou ___ e atendo em ___.
              </button>
            </div>
            <textarea value={businessDesc} onChange={e => setBusinessDesc(e.target.value)} rows={3}
              placeholder="Escreva com suas palavras ou comece por um modelo…" className={inputCls + " resize-none"} />
            <div className="flex items-center gap-3">
              <button type="button" onClick={() => submitDesc(true)} className="btn-press px-4 py-2.5 rounded-xl text-sm font-body border border-white/25 text-[#F6F4EF]/80 hover:text-pure-white transition-colors">Pular por agora</button>
              {continueBtn('Continuar', () => submitDesc(false), !businessDesc.trim())}
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-4">
            <div className="flex flex-wrap gap-2">
              {GOALS.map((g) => (
                <button key={g} type="button" onClick={() => toggleIn(goals, setGoals, g)} className={chipCls(goals.includes(g))}>{g}</button>
              ))}
            </div>
            <div>
              <p className="text-xs font-body text-[#F6F4EF]/70 mb-2">Antes de te chamar, ela pergunta:</p>
              <div className="flex flex-wrap gap-2">
                {ASK_FIELDS.map((f) => (
                  <button key={f} type="button" onClick={() => toggleIn(askFields, setAskFields, f)} className={chipCls(askFields.includes(f))}>
                    {askFields.includes(f) ? '✓ ' : '+ '}{f}
                  </button>
                ))}
              </div>
              {askFields.includes('Outro') && (
                <input value={otherAsk} onChange={e => setOtherAsk(e.target.value)} placeholder="Qual outra pergunta?" className={inputCls + " mt-2"} />
              )}
            </div>
            {continueBtn('Continuar', submitGoals, false)}
          </div>
        )}

        {step === 4 && (
          <div className="space-y-3">
            <div className="flex flex-wrap gap-2">
              {PRICE_OPTIONS.map((o) => (
                <button key={o} type="button" onClick={() => setPriceBehavior(o)} className={chipCls(priceBehavior === o)}>{o}</button>
              ))}
            </div>
            {priceBehavior === 'Manda um link' && (
              <input value={priceLink} onChange={e => setPriceLink(e.target.value)} placeholder="Link de preços/serviços…" className={inputCls} />
            )}
            <input value={freebie} onChange={e => setFreebie(e.target.value)} placeholder="Tem algo grátis pra começar? (opcional — ex.: frete grátis, amostra, primeira aula)" className={inputCls} />
            {continueBtn('Continuar', submitPrice, !priceBehavior)}
          </div>
        )}

        {step === 5 && (
          <div className="space-y-3">
            <div className="flex flex-wrap gap-2">
              {BOOKING_OPTIONS.map((o) => (
                <button key={o} type="button" onClick={() => pickBooking(o)} className={chipCls(booking === o)}>{o}</button>
              ))}
            </div>
            {booking && booking !== 'Pela conversa, e a equipe confirma' && (
              <div className="flex gap-2">
                <input value={bookingDetail} onChange={e => setBookingDetail(e.target.value)}
                  placeholder={booking === 'Num link' ? 'Cole o link de agendamento…' : 'Telefone/link para marcar…'} className={inputCls} />
                {continueBtn('Continuar', submitBookingDetail, !bookingDetail.trim())}
              </div>
            )}
          </div>
        )}

        {step === 6 && (
          <div className="flex flex-wrap gap-2">
            {TONES.map((t) => (
              <button key={t} type="button" onClick={() => pickTone(t)} className={chipCls(tone === t)}>{t}</button>
            ))}
          </div>
        )}

        {step === 7 && (
          <div className="space-y-3">
            <div className="flex flex-wrap gap-2">
              {['Chama você', 'Indica outro canal', 'Configurar depois'].map((o) => (
                <button key={o} type="button" onClick={() => pickHandoff(o)} className={chipCls(handoff === o)}>{o}</button>
              ))}
            </div>
            {handoff === 'Chama você' && (
              <div>
                <label className="block text-xs font-body text-[#F6F4EF]/70 mb-1.5">Em qual WhatsApp ela te avisa?</label>
                <div className="flex gap-2">
                  <input value={handoffDetail} onChange={e => setHandoffDetail(e.target.value)} placeholder="19999999999" inputMode="tel" className={inputCls} />
                  {continueBtn('Continuar', submitHandoff, !handoffDetail.trim())}
                </div>
                <p className="text-[11px] font-body text-[#F6F4EF]/60 mt-1.5">Vale também quando perguntarem um preço que ela não tem.</p>
              </div>
            )}
            {handoff === 'Indica outro canal' && (
              <div className="flex gap-2">
                <input value={handoffDetail} onChange={e => setHandoffDetail(e.target.value)} placeholder="Ex.: e-mail, telefone ou link…" className={inputCls} />
                {continueBtn('Continuar', submitHandoff, !handoffDetail.trim())}
              </div>
            )}
          </div>
        )}

        {step === 8 && (
          <div className="space-y-3">
            <div className="flex flex-wrap gap-2">
              <button type="button" onClick={() => {}} className={chipCls(!!siteLink)}>Link do site</button>
              <span className="text-xs font-body text-[#F6F4EF]/70 self-center">Cole abaixo site (opcional) e um texto com o essencial: serviços, preços, regras.</span>
            </div>
            <input value={siteLink} onChange={e => setSiteLink(e.target.value)} placeholder="https://seusite.com.br (opcional)" className={inputCls} />
            <textarea value={knowledge} onChange={e => setKnowledge(e.target.value)} rows={4}
              placeholder="Cole um texto: roteiro de atendimento, perguntas mais feitas e respostas, tabela de preços…" className={inputCls + " resize-none"} />
            {saveError && <p className="text-xs text-red-300 font-body">{saveError}</p>}
            <div className="flex items-center gap-3 flex-wrap">
              <button type="button" onClick={() => saveAndFinish(false)} disabled={saving}
                className="btn-press bg-success hover:opacity-90 disabled:opacity-40 text-pure-white font-display font-bold px-5 py-2.5 rounded-xl text-sm transition-all flex items-center gap-2">
                <Check size={15} /> {saving ? 'Criando…' : 'Criar minha atendente'}
              </button>
              <button type="button" onClick={() => saveAndFinish(true)} disabled={saving}
                className="btn-press px-4 py-2.5 rounded-xl text-sm font-body border border-white/25 text-[#F6F4EF]/80 hover:text-pure-white transition-colors">Pular e criar mesmo assim</button>
            </div>
          </div>
        )}

        {step === 9 && (
          <div className="flex flex-wrap gap-3">
            <Link to="/ai-agent" className="btn-press inline-flex items-center gap-2 bg-success hover:opacity-90 text-pure-white font-display font-bold px-5 py-2.5 rounded-xl text-sm transition-all">
              <Send size={14} /> Testar no Estúdio
            </Link>
            <Link to="/ai-agent" className="btn-press inline-flex items-center gap-2 bg-card border border-border text-ink font-display font-semibold px-5 py-2.5 rounded-xl text-sm hover:border-accent/40 transition-colors">
              Ensinar agora <ArrowRight size={14} />
            </Link>
            <Link to="/settings" className="btn-press inline-flex items-center gap-2 bg-white/10 border border-white/25 text-[#F6F4EF] font-display font-semibold px-5 py-2.5 rounded-xl text-sm hover:bg-white/20 transition-colors">
              Conectar meu WhatsApp <ArrowRight size={14} />
            </Link>
            <Link to="/dashboard" className="btn-press inline-flex items-center gap-2 bg-card border border-border text-muted font-display font-semibold px-5 py-2.5 rounded-xl text-sm hover:text-ink transition-colors">
              Ir pro Dashboard
            </Link>
          </div>
        )}
      </div>

      <p className="text-center text-[11px] text-muted font-body mt-4">
        Tem alguma dúvida? Pergunte ao suporte pelo WhatsApp da sua conta — ou ajuste tudo depois no Estúdio do Agente.
      </p>
    </div>
  )
}
