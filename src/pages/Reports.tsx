import { useMemo, useState } from 'react'
import {
  BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, XAxis, YAxis,
  Tooltip, ResponsiveContainer, CartesianGrid, Legend,
} from 'recharts'
import { useApp } from '../context/AppContext'
import { categoryById } from '../lib/store'
import { cn, fmtMoney, todayISO } from '../lib/utils'
import { Card, SectionTitle } from '../components/ui'
import { TrendingUp, TrendingDown, Wallet, Percent } from 'lucide-react'

const RANGES = [
  { key: 'month', label: 'This Month' },
  { key: 'lastMonth', label: 'Last Month' },
  { key: 'quarter', label: 'Last 3 Months' },
  { key: 'year', label: 'This Year' },
  { key: 'all', label: 'All Time' },
  { key: 'custom', label: 'Custom' },
]

function rangeDates(key: string): [string, string] {
  const today = todayISO()
  const [y, m] = today.split('-').map(Number)
  if (key === 'month') return [`${today.slice(0, 7)}-01`, today]
  if (key === 'lastMonth') {
    const d = new Date(y, m - 2, 1)
    const lm = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
    return [`${lm}-01`, `${lm}-${String(new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate()).padStart(2, '0')}`]
  }
  if (key === 'quarter') {
    const d = new Date(y, m - 4, 1)
    return [d.toISOString().slice(0, 10), today]
  }
  if (key === 'year') return [`${y}-01-01`, today]
  return ['2000-01-01', '2099-12-31']
}

export default function Reports() {
  const { data } = useApp()
  const cur = data.settings.currency
  const [range, setRange] = useState('month')
  const [customFrom, setCustomFrom] = useState('')
  const [customTo, setCustomTo] = useState('')

  const [from, to] = range === 'custom'
    ? [customFrom || '2000-01-01', customTo || '2099-12-31']
    : rangeDates(range)

  const txs = useMemo(() => data.transactions.filter(t => t.date >= from && t.date <= to), [data.transactions, from, to])
  const expenses = txs.filter(t => t.type === 'expense')
  const incomes = txs.filter(t => t.type === 'income')
  const totalExp = expenses.reduce((s, t) => s + t.amount, 0)
  const totalInc = incomes.reduce((s, t) => s + t.amount, 0)

  const days = useMemo(() => {
    const set = new Set(expenses.map(t => t.date))
    return Math.max(1, set.size)
  }, [expenses])
  const avgDaily = totalExp / days

  const savingsRate = totalInc > 0 ? ((totalInc - totalExp) / totalInc) * 100 : 0

  // daily spending series
  const daily = useMemo(() => {
    const map = new Map<string, number>()
    for (const t of expenses) map.set(t.date, (map.get(t.date) ?? 0) + t.amount)
    const sorted = [...map.entries()].sort((a, b) => a[0].localeCompare(b[0]))
    // aggregate by month if range > ~62 days
    if (sorted.length > 62) {
      const mm = new Map<string, number>()
      for (const [d, v] of sorted) {
        const k = d.slice(0, 7)
        mm.set(k, (mm.get(k) ?? 0) + v)
      }
      return [...mm.entries()].map(([k, v]) => ({ name: new Date(k + '-01T00:00:00').toLocaleDateString('en-US', { month: 'short', year: '2-digit' }), amount: v }))
    }
    return sorted.map(([d, v]) => ({ name: new Date(d + 'T00:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric' }), amount: v }))
  }, [expenses])

  // income vs expense by month
  const incVsExp = useMemo(() => {
    const map = new Map<string, { income: number; expenses: number }>()
    for (const t of txs) {
      const k = t.date.slice(0, 7)
      const e = map.get(k) ?? { income: 0, expenses: 0 }
      if (t.type === 'income') e.income += t.amount; else e.expenses += t.amount
      map.set(k, e)
    }
    return [...map.entries()].sort((a, b) => a[0].localeCompare(b[0])).map(([k, v]) => ({
      name: new Date(k + '-01T00:00:00').toLocaleDateString('en-US', { month: 'short' }), ...v,
    }))
  }, [txs])

  const byCat = useMemo(() => {
    const map = new Map<string, number>()
    for (const t of expenses) map.set(t.categoryId, (map.get(t.categoryId) ?? 0) + t.amount)
    return [...map.entries()]
      .map(([id, amount]) => ({ id, name: categoryById(data, id)?.name ?? 'Other', color: categoryById(data, id)?.color ?? '#9AA39E', amount }))
      .sort((a, b) => b.amount - a.amount)
  }, [expenses, data])

  const topCat = byCat[0]

  const statCards = [
    { label: 'Total Expenses', value: fmtMoney(totalExp, cur, true), icon: TrendingDown, color: 'text-[#E08E79] bg-[#E08E79]/10' },
    { label: 'Total Income', value: fmtMoney(totalInc, cur, true), icon: TrendingUp, color: 'text-sage-600 dark:text-sage-300 bg-sage-500/10' },
    { label: 'Avg Daily Spend', value: fmtMoney(avgDaily, cur), icon: Wallet, color: 'text-mist bg-mist/15' },
    { label: 'Savings Rate', value: `${savingsRate.toFixed(0)}%`, icon: Percent, color: 'text-peach bg-peach/15' },
  ]

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Reports</h1>
        <p className="text-sm text-charcoal/50 dark:text-cream-100/50">Analyze your spending patterns</p>
      </div>

      {/* Range selector */}
      <div className="flex gap-2 overflow-x-auto pb-1 -mx-1 px-1">
        {RANGES.map(r => (
          <button key={r.key} onClick={() => setRange(r.key)} className={cn('px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-colors', range === r.key ? 'bg-charcoal text-cream-100 dark:bg-cream-100 dark:text-charcoal' : 'bg-white dark:bg-[#232826] text-charcoal/60 dark:text-cream-100/60 border border-black/[0.06] dark:border-white/[0.08]')}>
            {r.label}
          </button>
        ))}
      </div>
      {range === 'custom' && (
        <Card className="!p-3 flex gap-2 items-center">
          <input type="date" value={customFrom} onChange={e => setCustomFrom(e.target.value)} className="flex-1 rounded-xl border border-black/[0.08] dark:border-white/10 bg-white dark:bg-white/[0.05] px-3 py-2 text-sm" />
          <span className="text-xs text-charcoal/40">to</span>
          <input type="date" value={customTo} onChange={e => setCustomTo(e.target.value)} className="flex-1 rounded-xl border border-black/[0.08] dark:border-white/10 bg-white dark:bg-white/[0.05] px-3 py-2 text-sm" />
        </Card>
      )}

      {/* Stat cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {statCards.map(s => (
          <Card key={s.label} className="!p-4">
            <span className={cn('w-9 h-9 rounded-xl flex items-center justify-center mb-2', s.color)}><s.icon size={17} /></span>
            <p className="text-xs text-charcoal/50 dark:text-cream-100/50 font-medium">{s.label}</p>
            <p className="text-xl font-bold mt-0.5">{s.value}</p>
          </Card>
        ))}
      </div>

      {topCat && (
        <Card className="!p-4 flex items-center gap-3">
          <span className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ backgroundColor: topCat.color + '1F', color: topCat.color }}>
            <Wallet size={18} />
          </span>
          <div>
            <p className="text-sm font-semibold">Top Category: {topCat.name}</p>
            <p className="text-xs text-charcoal/50 dark:text-cream-100/50">{fmtMoney(topCat.amount, cur)} · {totalExp > 0 ? Math.round((topCat.amount / totalExp) * 100) : 0}% of spending</p>
          </div>
        </Card>
      )}

      {/* Charts */}
      <div className="grid lg:grid-cols-2 gap-4">
        <Card>
          <SectionTitle>{daily.length > 40 ? 'Monthly Spending' : 'Daily Spending'}</SectionTitle>
          <div className="h-60">
            {daily.length === 0 ? <p className="text-sm text-charcoal/45 text-center py-16">No expenses in this range</p> : (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={daily} margin={{ top: 5, right: 8, left: -14, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(128,128,128,0.15)" />
                  <XAxis dataKey="name" tick={{ fontSize: 10 }} axisLine={false} tickLine={false} interval="preserveStartEnd" />
                  <YAxis tick={{ fontSize: 10 }} axisLine={false} tickLine={false} tickFormatter={v => String(v / 1000) + 'k'} />
                  <Tooltip formatter={(v) => fmtMoney(Number(v) || 0, cur)} contentStyle={{ borderRadius: 12, border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.12)', fontSize: 12 }} />
                  <Line type="monotone" dataKey="amount" stroke="#E08E79" strokeWidth={2.5} dot={false} name="Spent" />
                </LineChart>
              </ResponsiveContainer>
            )}
          </div>
        </Card>

        <Card>
          <SectionTitle>Income vs Expenses</SectionTitle>
          <div className="h-60">
            {incVsExp.length === 0 ? <p className="text-sm text-charcoal/45 text-center py-16">No data in this range</p> : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={incVsExp} margin={{ top: 5, right: 8, left: -14, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(128,128,128,0.15)" />
                  <XAxis dataKey="name" tick={{ fontSize: 10 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 10 }} axisLine={false} tickLine={false} tickFormatter={v => String(v / 1000) + 'k'} />
                  <Tooltip formatter={(v) => fmtMoney(Number(v) || 0, cur)} contentStyle={{ borderRadius: 12, border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.12)', fontSize: 12 }} cursor={{ fill: 'rgba(139,175,156,0.08)' }} />
                  <Legend wrapperStyle={{ fontSize: 11 }} />
                  <Bar dataKey="income" fill="#8BAF9C" radius={[5, 5, 0, 0]} name="Income" />
                  <Bar dataKey="expenses" fill="#E08E79" radius={[5, 5, 0, 0]} name="Expenses" />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </Card>

        <Card className="lg:col-span-2">
          <SectionTitle>Spending by Category</SectionTitle>
          <div className="grid md:grid-cols-2 gap-4 items-center">
            <div className="h-56">
              {byCat.length === 0 ? <p className="text-sm text-charcoal/45 text-center py-16">No expenses in this range</p> : (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={byCat.slice(0, 8)} dataKey="amount" nameKey="name" innerRadius={55} outerRadius={85} paddingAngle={3} strokeWidth={0}>
                      {byCat.slice(0, 8).map(c => <Cell key={c.id} fill={c.color} />)}
                    </Pie>
                    <Tooltip formatter={(v) => fmtMoney(Number(v) || 0, cur)} contentStyle={{ borderRadius: 12, border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.12)', fontSize: 12 }} />
                  </PieChart>
                </ResponsiveContainer>
              )}
            </div>
            <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
              {byCat.map(c => (
                <div key={c.id} className="flex items-center justify-between text-sm">
                  <span className="flex items-center gap-2 text-charcoal/70 dark:text-cream-100/70">
                    <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: c.color }} />{c.name}
                  </span>
                  <span className="font-semibold">{fmtMoney(c.amount, cur, true)} <span className="text-charcoal/35 dark:text-cream-100/35 font-normal text-xs">({totalExp ? Math.round((c.amount / totalExp) * 100) : 0}%)</span></span>
                </div>
              ))}
            </div>
          </div>
        </Card>
      </div>
    </div>
  )
}
