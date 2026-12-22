import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { supabase } from '../lib/supabase'
import { Key, Mail, Lock } from 'lucide-react'

// Dois jeitos de entrar:
// - Chave de acesso: clientes provisionados pelo admin (fluxo original).
// - E-mail e senha: contas criadas pelo cadastro público (/cadastro)
//   e futuros logins reais (AuthContext restaura a sessão normalmente).

export default function Login() {
  const [mode, setMode] = useState('key') // 'key' | 'email'
  const [accessKey, setAccessKey] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const navigate = useNavigate()
  const { loginWithKey } = useAuth()

  async function handleKeyLogin(e) {
    e.preventDefault()
    setLoading(true)
    setError('')
    try {
      const result = await loginWithKey(accessKey)
      navigate(result.isReseller ? '/reseller' : '/dashboard')
    } catch (err) {
      setError(err.message)
    }
    setLoading(false)
  }

  async function handleEmailLogin(e) {
    e.preventDefault()
    setLoading(true)
    setError('')
    try {
      const { error: authError } = await supabase.auth.signInWithPassword({ email: email.trim(), password })
      if (authError) throw new Error('E-mail ou senha não conferem. Confira e tente de novo.')
      navigate('/dashboard')
    } catch (err) {
      setError(err.message)
    }
    setLoading(false)
  }

  const inputCls = "w-full bg-card border border-border rounded-lg pl-11 pr-4 py-3 text-ink text-sm font-body placeholder-muted/40 focus:outline-none focus:border-accent transition-colors"

  return (
    <div className="min-h-screen bg-bg flex items-center justify-center px-4">
      <div className="w-full max-w-sm">
        <div className="flex items-center gap-3 mb-10">
          <img src="/zap.svg" alt="ZapArte" className="w-10 h-10 rounded-xl" />
          <div>
            <h1 className="font-display font-bold text-ink text-xl leading-none">ZapArte</h1>
            <p className="text-muted text-xs font-body mt-0.5">por Marusso Produções</p>
          </div>
        </div>

        <h2 className="font-display font-bold text-2xl text-ink mb-1">Acessar painel</h2>
        <p className="text-muted text-sm font-body mb-5">Escolha como você entra</p>

        <div className="flex bg-surface border border-border rounded-full p-1 mb-5">
          {[
            { key: 'key', label: 'Chave de acesso' },
            { key: 'email', label: 'E-mail e senha' },
          ].map((t) => (
            <button
              key={t.key}
              type="button"
              onClick={() => { setMode(t.key); setError('') }}
              className={`btn-press flex-1 px-3 py-2 rounded-full text-xs font-display font-semibold transition-colors ${mode === t.key ? 'bg-accent text-on-accent shadow-xs' : 'text-muted hover:text-ink'}`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {mode === 'key' ? (
          <form onSubmit={handleKeyLogin} className="space-y-4">
            <div>
              <label className="block text-xs text-muted font-body mb-1.5">Chave de acesso</label>
              <div className="relative">
                <Key size={15} className="absolute left-4 top-1/2 -translate-y-1/2 text-muted" />
                <input type="text" value={accessKey} onChange={e => setAccessKey(e.target.value)} required
                  placeholder="xxxx-xxxx-xxxx-xxxx" autoComplete="off" spellCheck={false}
                  className={inputCls + " tracking-widest"} />
              </div>
            </div>
            {error && (
              <div className="bg-red-500/10 border border-red-500/20 rounded-lg px-4 py-3">
                <p className="text-red-600 text-sm font-body">{error}</p>
              </div>
            )}
            <button type="submit" disabled={loading || !accessKey.trim()}
              className="w-full bg-accent hover:bg-accent-dim text-on-accent font-display font-bold py-3 rounded-lg transition-colors disabled:opacity-50">
              {loading ? 'Verificando...' : 'Entrar'}
            </button>
          </form>
        ) : (
          <form onSubmit={handleEmailLogin} className="space-y-4">
            <div>
              <label className="block text-xs text-muted font-body mb-1.5">E-mail</label>
              <div className="relative">
                <Mail size={15} className="absolute left-4 top-1/2 -translate-y-1/2 text-muted" />
                <input type="email" value={email} onChange={e => setEmail(e.target.value)} required
                  placeholder="voce@empresa.com.br" autoComplete="email" className={inputCls} />
              </div>
            </div>
            <div>
              <label className="block text-xs text-muted font-body mb-1.5">Senha</label>
              <div className="relative">
                <Lock size={15} className="absolute left-4 top-1/2 -translate-y-1/2 text-muted" />
                <input type="password" value={password} onChange={e => setPassword(e.target.value)} required
                  placeholder="••••••••" autoComplete="current-password" className={inputCls} />
              </div>
            </div>
            {error && (
              <div className="bg-red-500/10 border border-red-500/20 rounded-lg px-4 py-3">
                <p className="text-red-600 text-sm font-body">{error}</p>
              </div>
            )}
            <button type="submit" disabled={loading || !email.trim() || !password}
              className="w-full bg-accent hover:bg-accent-dim text-on-accent font-display font-bold py-3 rounded-lg transition-colors disabled:opacity-50">
              {loading ? 'Entrando...' : 'Entrar'}
            </button>
          </form>
        )}

        <p className="text-center text-sm text-muted font-body mt-8">
          {mode === 'email' ? (
            <>Não tem conta?{' '}
              <Link to="/cadastro" className="text-accent font-display font-semibold hover:underline">Criar conta grátis</Link></>
          ) : (
            <>Não tem sua chave?{' '}
              <Link to="/cadastro" className="text-accent font-display font-semibold hover:underline">Criar conta grátis</Link>
              {' '}· ou fale com o administrador.</>
          )}
        </p>
      </div>
    </div>
  )
}
