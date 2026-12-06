import { useState } from 'react'
import { supabase } from '../lib/supabase'
import { inputCls } from './ui'

export default function AuthScreen() {
  const [mode, setMode] = useState<'signin' | 'signup'>('signin')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [notice, setNotice] = useState('')

  const submit = async () => {
    if (!email || !password) return setError('Enter your email and password')
    setLoading(true); setError(''); setNotice('')
    try {
      if (mode === 'signin') {
        const { error } = await supabase!.auth.signInWithPassword({ email, password })
        if (error) throw error
      } else {
        const { data, error } = await supabase!.auth.signUp({ email, password })
        if (error) throw error
        if (!data.session) setNotice('Check your email to confirm your account, then sign in.')
      }
    } catch (e: any) {
      setError(e.message ?? 'Authentication failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-paper dark:bg-[#171A18] flex items-center justify-center p-4">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <div className="w-16 h-16 rounded-2xl bg-sage-500 text-white flex items-center justify-center text-3xl font-serif font-bold mx-auto mb-4">F</div>
          <h1 className="text-2xl font-bold text-charcoal dark:text-cream-100">Welcome to Finora</h1>
          <p className="text-sm text-charcoal/50 dark:text-cream-100/50 mt-1">{mode === 'signin' ? 'Sign in to sync your finances' : 'Create your account'}</p>
        </div>

        <div className="bg-white dark:bg-[#232826] rounded-3xl shadow-card border border-black/[0.04] dark:border-white/[0.06] p-6 space-y-4">
          <input className={inputCls} type="email" placeholder="Email" value={email} onChange={e => setEmail(e.target.value)} autoComplete="email" />
          <input className={inputCls} type="password" placeholder="Password" value={password} onChange={e => setPassword(e.target.value)} autoComplete={mode === 'signin' ? 'current-password' : 'new-password'} onKeyDown={e => e.key === 'Enter' && submit()} />
          {error && <p className="text-sm text-[#E08E79] font-medium">{error}</p>}
          {notice && <p className="text-sm text-sage-600 dark:text-sage-300 font-medium">{notice}</p>}
          <button onClick={submit} disabled={loading} className="w-full py-3 rounded-xl bg-sage-500 hover:bg-sage-600 disabled:opacity-50 text-white font-semibold text-sm transition-colors">
            {loading ? 'Please wait…' : mode === 'signin' ? 'Sign In' : 'Create Account'}
          </button>
          <button onClick={() => { setMode(mode === 'signin' ? 'signup' : 'signin'); setError(''); setNotice('') }} className="w-full text-sm font-semibold text-sage-600 dark:text-sage-300">
            {mode === 'signin' ? "Don't have an account? Sign up" : 'Already have an account? Sign in'}
          </button>
        </div>
        <p className="text-center text-[11px] text-charcoal/35 dark:text-cream-100/35 mt-6">Your data is encrypted in transit and isolated to your account.</p>
      </div>
    </div>
  )
}
