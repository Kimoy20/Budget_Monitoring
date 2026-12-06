import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import type { Session } from '@supabase/supabase-js'
import type { AppData, Category, Recurring, SavingsGoal, Settings, Transaction } from '../types'
import { loadData, downloadCSV } from '../lib/store'
import { currentMonthKey, uid } from '../lib/utils'
import { supabase, authEnabled } from '../lib/supabase'
import { pullState, pushState } from '../lib/remote'

interface AppCtx {
  data: AppData
  addTransaction: (t: Omit<Transaction, 'id' | 'createdAt'> & { id?: string }) => void
  updateTransaction: (id: string, patch: Partial<Transaction>) => void
  deleteTransaction: (id: string) => void
  addCategory: (name: string, type: 'expense' | 'income', color: string, icon: string) => Category
  deleteCategory: (id: string) => void
  setBudget: (categoryId: string, amount: number) => void
  deleteBudget: (categoryId: string) => void
  addGoal: (g: Omit<SavingsGoal, 'id' | 'createdAt' | 'saved'> & { saved?: number }) => void
  updateGoal: (id: string, patch: Partial<SavingsGoal>) => void
  deleteGoal: (id: string) => void
  addContribution: (goalId: string, amount: number, date: string, note?: string) => void
  deleteContribution: (id: string) => void
  addRecurring: (r: Omit<Recurring, 'id' | 'nextDate' | 'active' | 'createdAt'>) => void
  updateRecurring: (id: string, patch: Partial<Recurring>) => void
  deleteRecurring: (id: string) => void
  updateSettings: (patch: Partial<Settings>) => void
  exportData: () => void
  resetDemoData: () => void
  // modal state
  txModal: { open: boolean; tx?: Transaction | null; presetDate?: string; presetType?: 'expense' | 'income' }
  openTxModal: (tx?: Transaction | null, preset?: { date?: string; type?: 'expense' | 'income' }) => void
  closeTxModal: () => void
  month: string
  setMonth: (m: string) => void
  // auth & sync
  authEnabled: boolean
  authLoading: boolean
  session: Session | null
  signIn: (email: string, password: string) => Promise<{ error?: string }>
  signUp: (email: string, password: string) => Promise<{ error?: string; notice?: string }>
  signOut: () => Promise<void>
  syncing: boolean
}

const Ctx = createContext<AppCtx | null>(null)

function computeNextDate(freq: Recurring['frequency']): string {
  const d = new Date()
  if (freq === 'daily') return d.toISOString().slice(0, 10)
  if (freq === 'weekly') { d.setDate(d.getDate() + 7); return d.toISOString().slice(0, 10) }
  return new Date(d.getFullYear(), d.getMonth() + 1, 1).toISOString().slice(0, 10)
}

function persist(data: AppData) {
  localStorage.setItem('finora-data-v1', JSON.stringify(data))
}

export function AppProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<AppData>(() => loadData())
  const [txModal, setTxModal] = useState<AppCtx['txModal']>({ open: false })
  const [month, setMonth] = useState(currentMonthKey())
  const [session, setSession] = useState<Session | null>(null)
  const [authLoading, setAuthLoading] = useState(authEnabled)
  const [syncing, setSyncing] = useState(false)
  const lastSync = useRef('')
  const pushTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const dataRef = useRef(data)
  dataRef.current = data

  const schedulePush = useCallback(() => {
    if (!session || !supabase) return
    if (pushTimer.current) clearTimeout(pushTimer.current)
    pushTimer.current = setTimeout(async () => {
      setSyncing(true)
      const ts = await pushState(dataRef.current)
      if (ts) lastSync.current = ts
      setSyncing(false)
    }, 800)
  }, [session])

  const pull = useCallback(async () => {
    if (!session) return
    setSyncing(true)
    const remote = await pullState()
    if (remote && remote.updatedAt !== lastSync.current) {
      lastSync.current = remote.updatedAt
      setData(remote.data)
      persist(remote.data)
    } else if (!remote) {
      // first sync: upload local state
      const ts = await pushState(dataRef.current)
      if (ts) lastSync.current = ts
    }
    setSyncing(false)
  }, [session])

  // auth session lifecycle
  useEffect(() => {
    if (!supabase) { setAuthLoading(false); return }
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session)
      setAuthLoading(false)
    })
    const { data: sub } = supabase.auth.onAuthStateChange((_e, s) => setSession(s))
    return () => sub.subscription.unsubscribe()
  }, [])

  // pull remote state on sign-in / session restore
  useEffect(() => { if (session) pull() }, [session?.user?.id]) // eslint-disable-line react-hooks/exhaustive-deps

  // refresh remote on window focus (multi-device)
  useEffect(() => {
    const onFocus = () => { if (session) pull() }
    window.addEventListener('focus', onFocus)
    return () => window.removeEventListener('focus', onFocus)
  }, [session, pull])

  const update = useCallback((fn: (d: AppData) => AppData) => {
    setData(prev => {
      const next = fn(prev)
      persist(next)
      return next
    })
    schedulePush()
  }, [schedulePush])

  // theme
  useEffect(() => {
    const apply = () => {
      const t = data.settings.theme
      const dark = t === 'dark' || (t === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches)
      document.documentElement.classList.toggle('dark', dark)
    }
    apply()
    const mq = window.matchMedia('(prefers-color-scheme: dark)')
    mq.addEventListener('change', apply)
    return () => mq.removeEventListener('change', apply)
  }, [data.settings.theme])

  const value = useMemo<AppCtx>(() => ({
    data, month, setMonth,
    addTransaction: (t) => update(d => ({
      ...d,
      transactions: [...d.transactions, { ...t, id: uid(), createdAt: new Date().toISOString() }],
    })),
    updateTransaction: (id, patch) => update(d => ({
      ...d,
      transactions: d.transactions.map(t => t.id === id ? { ...t, ...patch } : t),
    })),
    deleteTransaction: (id) => update(d => ({
      ...d,
      transactions: d.transactions.filter(t => t.id !== id),
    })),
    addCategory: (name, type, color, icon) => {
      const cat: Category = { id: uid(), name, type, color, icon, custom: true }
      update(d => ({ ...d, categories: [...d.categories, cat] }))
      return cat
    },
    deleteCategory: (id) => update(d => {
      const cat = d.categories.find(c => c.id === id)
      const fallback = cat?.type === 'income' ? 'other-inc' : 'other-exp'
      return {
        ...d,
        categories: d.categories.filter(c => c.id !== id),
        transactions: d.transactions.map(t => t.categoryId === id ? { ...t, categoryId: fallback } : t),
      }
    }),
    setBudget: (categoryId, amount) => update(d => {
      const existing = d.budgets.find(b => b.categoryId === categoryId)
      if (existing) return { ...d, budgets: d.budgets.map(b => b.categoryId === categoryId ? { ...b, amount } : b) }
      return { ...d, budgets: [...d.budgets, { id: uid(), categoryId, amount }] }
    }),
    deleteBudget: (categoryId) => update(d => ({ ...d, budgets: d.budgets.filter(b => b.categoryId !== categoryId) })),
    addGoal: (g) => update(d => ({
      ...d,
      goals: [...d.goals, { ...g, id: uid(), saved: g.saved ?? 0, createdAt: new Date().toISOString() }],
    })),
    updateGoal: (id, patch) => update(d => ({ ...d, goals: d.goals.map(g => g.id === id ? { ...g, ...patch } : g) })),
    deleteGoal: (id) => update(d => ({
      ...d,
      goals: d.goals.filter(g => g.id !== id),
      contributions: d.contributions.filter(c => c.goalId !== id),
    })),
    addContribution: (goalId, amount, date, note) => update(d => ({
      ...d,
      contributions: [...d.contributions, { id: uid(), goalId, amount, date, note }],
      goals: d.goals.map(g => g.id === goalId ? { ...g, saved: g.saved + amount } : g),
    })),
    deleteContribution: (id) => update(d => {
      const c = d.contributions.find(x => x.id === id)
      return {
        ...d,
        contributions: d.contributions.filter(x => x.id !== id),
        goals: c ? d.goals.map(g => g.id === c.goalId ? { ...g, saved: Math.max(0, g.saved - c.amount) } : g) : d.goals,
      }
    }),
    addRecurring: (r) => update(d => ({
      ...d,
      recurring: [...d.recurring, { ...r, id: uid(), nextDate: computeNextDate(r.frequency), active: true, createdAt: new Date().toISOString() }],
    })),
    updateRecurring: (id, patch) => update(d => ({ ...d, recurring: d.recurring.map(r => r.id === id ? { ...r, ...patch } : r) })),
    deleteRecurring: (id) => update(d => ({ ...d, recurring: d.recurring.filter(r => r.id !== id) })),
    updateSettings: (patch) => update(d => ({ ...d, settings: { ...d.settings, ...patch, notifications: { ...d.settings.notifications, ...(patch.notifications ?? {}) } } })),
    exportData: () => downloadCSV(data),
    resetDemoData: () => {
      localStorage.removeItem('finora-data-v1')
      const fresh = loadData()
      setData(fresh)
      persist(fresh)
      schedulePush()
    },
    txModal, openTxModal: (tx, preset) => setTxModal({ open: true, tx: tx ?? null, presetDate: preset?.date, presetType: preset?.type }),
    closeTxModal: () => setTxModal({ open: false }),
    authEnabled, authLoading, session, syncing,
    signIn: async (email, password) => {
      if (!supabase) return {}
      const { error } = await supabase.auth.signInWithPassword({ email, password })
      return error ? { error: error.message } : {}
    },
    signUp: async (email, password) => {
      if (!supabase) return {}
      const { data, error } = await supabase.auth.signUp({ email, password })
      if (error) return { error: error.message }
      if (!data.session) return { notice: 'Check your email to confirm your account, then sign in.' }
      return {}
    },
    signOut: async () => { if (supabase) await supabase.auth.signOut() },
  }), [data, month, txModal, update, authLoading, session, syncing])

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export function useApp() {
  const ctx = useContext(Ctx)
  if (!ctx) throw new Error('useApp must be used within AppProvider')
  return ctx
}
