import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Mail, Lock, User, Building2, Phone } from 'lucide-react'
import { supabase } from '../lib/supabase'

// Cadastro público (self-service): cria conta real de e-mail/senha +
// cliente em teste de 7 dias (edge function self-signup) e já entra
// no painel. Sem número conectado até o admin liberar — por design.

export default function Cadastro() {
  const [form, setForm] = useState({ full_name: '', business_name: '', email: '', whatsapp: '', password: '' })
  const [honeypot, setHoneypot] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const navigate = useNavigate()

  async function handleSubmit(e) {
    e.preventDefault()
    setLoading(true)
    setError('')
    try {
      const { data, error: fnError } = await supabase.functions.invoke('self-signup', {
        body: { ...form, website: honeypot },
      })
      if (fnError || !data?.ok) throw new Error(data?.error || fnError?.message || 'Não consegui criar sua conta. Tente de novo.')
      const { error: authError } = await supabase.auth.signInWithPassword({ email: form.email.trim(), password: form.password })
      if (authError) throw new Error('Conta criada! Faça login com seu e-mail e senha na tela de Entrar.')
      navigate('/dashboard')
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const field = (label, icon, input) => (
    <div>
      <label className="block text-xs text-muted font-body mb-1.5">{label}</label>
      <div className="relative">
        <span className="absolute left-4 top-1/2 -translate-y-1/2 text-muted">{icon}</span>
        {input}
      </div>
    </div>
  )
  const inputCls = "w-full bg-card border border-border rounded-lg pl-11 pr-4 py-3 text-ink text-sm font-body placeholder-muted/40 focus:outline-none focus:border-accent transition-colors"

  return (
    <div className="min-h-screen bg-bg flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-md">
        <Link to="/" className="flex items-center gap-3 mb-8 w-fit">
          <img src="/logo-zap-arte.svg" alt="ZapArte" className="h-10 w-auto" />
        </Link>

        <h1 className="font-display font-bold text-2xl text-ink mb-1">Criar sua conta</h1>
        <p className="text-muted text-sm font-body mb-8">
          7 dias de teste no ZapArte completo — sem cartão, sem instalar nada.
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          {field('Seu nome', <User size={15} />,
            <input required value={form.full_name} onChange={e => setForm(f => ({ ...f, full_name: e.target.value }))} placeholder="Ex: Maria Silva" autoComplete="name" className={inputCls} />)}
          {field('Nome do negócio', <Building2 size={15} />,
            <input required value={form.business_name} onChange={e => setForm(f => ({ ...f, business_name: e.target.value }))} placeholder="Ex: Clínica Sorriso" className={inputCls} />)}
          {field('E-mail', <Mail size={15} />,
            <input required type="email" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} placeholder="voce@empresa.com.br" autoComplete="email" className={inputCls} />)}
          {field('Seu WhatsApp', <Phone size={15} />,
            <input value={form.whatsapp} onChange={e => setForm(f => ({ ...f, whatsapp: e.target.value }))} placeholder="(19) 99999-9999" autoComplete="tel" className={inputCls} />)}
          {field('Senha (mínimo 8 caracteres)', <Lock size={15} />,
            <input required type="password" minLength={8} value={form.password} onChange={e => setForm(f => ({ ...f, password: e.target.value }))} placeholder="••••••••" autoComplete="new-password" className={inputCls} />)}

          {/* Honeypot anti-robô */}
          <input type="text" name="website" value={honeypot} onChange={e => setHoneypot(e.target.value)} tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />

          {error && (
            <div className="bg-red-500/10 border border-red-500/20 rounded-lg px-4 py-3">
              <p className="text-red-600 text-sm font-body">{error}</p>
            </div>
          )}

          <button type="submit" disabled={loading}
            className="btn-press w-full bg-accent hover:bg-accent-dim text-on-accent font-display font-bold py-3.5 rounded-xl transition-colors disabled:opacity-50">
            {loading ? 'Criando sua conta…' : 'Criar conta e testar 7 dias'}
          </button>
        </form>

        <p className="text-center text-sm text-muted font-body mt-6">
          Já tem conta?{' '}
          <Link to="/login" className="text-accent font-display font-semibold hover:underline">Entrar</Link>
        </p>
        <p className="text-center text-[11px] text-muted font-body mt-3">
          Ao criar, você concorda com os <Link to="/termos" className="underline hover:text-ink">Termos</Link> e a{' '}
          <Link to="/privacidade" className="underline hover:text-ink">Privacidade</Link>. Depois dos 7 dias, o plano é R$ 147/mês por Pix recorrente.
        </p>
      </div>
    </div>
  )
}
