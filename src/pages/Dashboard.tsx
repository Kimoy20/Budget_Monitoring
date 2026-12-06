import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis,
  Tooltip, ResponsiveContainer, CartesianGrid,
} from 'recharts'
import { useApp } from '../context/AppContext'
import { categoryById, monthStats, spentByCategory } from '../lib/store'
import { cn, fmtDateShort, fmtMoney, monthKey } from '../lib/utils'
import { Card, SectionTitle, ProgressBar, ProgressRing } from '../components/ui'
import { DynIcon } from '../components/icons'
import { ChevronLeft, ChevronRight, Wallet, TrendingUp, TrendingDown, PiggyBank, ArrowRight } from 'lucide-react'

function shiftMonth(m: string, delta: number) {
  const [y, mo] = m.split('-').map(Number)
  const d = new Date(y, mo - 1 + delta, 1)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
}

const monthLabel = (m: string) =>
  new Date(m + '-01T00:00:00').toLocaleDateString('en-US', { month: 'long', year: 'numeric' })

export default function Dashboard() {
  const { data, month, setMonth, openTxModal } = useApp()
  const cur = data.settings.currency

  const stats = useMemo(() => monthStats(data, month), [data, month])
  const spent = useMemo(() => spentByCategory(data, month), [data, month])

  const balance = useMemo(() =>
    data.transactions.reduce((s, t) => s + (t.type === 'income' ? t.amount : -t.amount), 0), [data.transactions])

  const overallBudget = data.budgets.find(b => b.categoryId === 'overall')?.amount ?? data.settings.monthlyBudget
  const remaining = overallBudget - stats.expenses

  const totalSaved = data.goals.reduce((s, g) => s + g.saved, 0)
  const totalGoalTarget = data.goals.reduce((s, g) => s + g.target, 0)

  // weekly spending (Mon-Sun buckets within month)
  const weekly = useMemo(() => {
    const buckets = [0, 0, 0, 0, 0]
    for (const t of data.transactions) {
      if (t.type !== 'expense' || !t.date.startsWith(month)) continue
      const week = Math.min(4, Math.floor((parseInt(t.date.slice(8)) - 1) / 7))
      buckets[week] += t.amount
    }
    return buckets.map((v, i) => ({ name: `W${i + 1}`, amount: v }))
  }, [data.transactions, month])

  // last 6 months trend
  const trend = useMemo(() => {
    return Array.from({ length: 6 }, (_, i) => {
      const m = shiftMonth(month, i - 5)
      const s = monthStats(data, m)
      return { name: new Date(m + '-01T00:00:00').toLocaleDateString('en-US', { month: 'short' }), income: s.income, expenses: s.expenses }
    })
  }, [data, month])

  const categoryBreakdown = useMemo(() => {
    return [...spent.entries()]
      .map(([id, amount]) => ({ id, name: categoryById(data, id)?.name ?? 'Other', color: categoryById(data, id)?.color ?? '#9AA39E', amount }))
      .sort((a, b) => b.amount - a.amount)
      .slice(0, 6)
  }, [spent, data])

  const recent = useMemo(() =>
    [...data.transactions].sort((a, b) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt)).slice(0, 6),
    [data.transactions])

  const isCurrentMonth = month === monthKey(new Date().toISOString().slice(0, 10))

  return (
    <div className="space-y-5">
      {/* Month selector */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Dashboard</h1>
          <p className="text-sm text-charcoal/50 dark:text-cream-100/50">{isCurrentMonth ? 'This month overview' : monthLabel(month)}</p>
        </div>
        <div className="flex items-center gap-1 bg-white dark:bg-[#232826] rounded-xl shadow-card border border-black/[0.04] dark:border-white/[0.06] p-1">
          <button onClick={() => setMonth(shiftMonth(month, -1))} className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-black/[0.05] dark:hover:bg-white/10"><ChevronLeft size={16} /></button>
          <span className="text-sm font-semibold px-1 min-w-[110px] text-center">{monthLabel(month)}</span>
          <button onClick={() => setMonth(shiftMonth(month, 1))} disabled={isCurrentMonth} className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-black/[0.05] dark:hover:bg-white/10 disabled:opacity-30"><ChevronRight size={16} /></button>
        </div>
      </div>

      {/* Balance card */}
      <Card className="!bg-charcoal !border-0 text-cream-100 relative overflow-hidden">
        <div className="absolute -right-10 -top-10 w-48 h-48 rounded-full bg-sage-500/20 blur-2xl" />
        <div className="absolute -right-4 bottom-0 w-32 h-32 rounded-full bg-mist/10 blur-xl" />
        <div className="relative">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-cream-100/60 text-sm">
              <Wallet size={16} /> Total Balance
            </div>
            <span className="text-[10px] font-semibold bg-white/10 px-2 py-1 rounded-full">{data.settings.currency}</span>
          </div>
          <p className="text-4xl sm:text-5xl font-bold mt-2 tracking-tight">{fmtMoney(balance, cur)}</p>
          <div className="flex gap-6 mt-5">
            <div>
              <p className="text-[11px] text-cream-100/50 uppercase tracking-wide">Income</p>
              <p className="font-semibold text-sage-300 flex items-center gap-1"><TrendingUp size={14} />{fmtMoney(stats.income, cur, true)}</p>
            </div>
            <div>
              <p className="text-[11px] text-cream-100/50 uppercase tracking-wide">Expenses</p>
              <p className="font-semibold text-peach flex items-center gap-1"><TrendingDown size={14} />{fmtMoney(stats.expenses, cur, true)}</p>
            </div>
            <div>
              <p className="text-[11px] text-cream-100/50 uppercase tracking-wide">Budget Left</p>
              <p className={cn('font-semibold', remaining < 0 ? 'text-[#F0A08F]' : 'text-cream-100')}>{fmtMoney(remaining, cur, true)}</p>
            </div>
          </div>
        </div>
      </Card>

      {/* Quick actions */}
      <div className="grid grid-cols-4 gap-2 sm:gap-3">
        {[
          { label: 'Add Expense', icon: 'TrendingDown', action: () => openTxModal(null, { type: 'expense' }), color: 'text-[#E08E79] bg-[#E08E79]/10' },
          { label: 'Add Income', icon: 'TrendingUp', action: () => openTxModal(null, { type: 'income' }), color: 'text-sage-600 dark:text-sage-300 bg-sage-500/10' },
          { label: 'Set Budget', icon: 'Target', to: '/budgets', color: 'text-mist bg-mist/15' },
          { label: 'Reports', icon: 'BarChart3', to: '/reports', color: 'text-peach bg-peach/15' },
        ].map(a =>
          'to' in a ? (
            <Link key={a.label} to={a.to as string} className="flex flex-col items-center gap-1.5 py-3 rounded-2xl bg-white dark:bg-[#232826] shadow-card border border-black/[0.04] dark:border-white/[0.06] active:scale-95 transition-transform">
              <span className={cn('w-9 h-9 rounded-xl flex items-center justify-center', a.color)}><DynIcon name={a.icon} size={17} /></span>
              <span className="text-[11px] font-medium text-charcoal/70 dark:text-cream-100/70">{a.label}</span>
            </Link>
          ) : (
            <button key={a.label} onClick={a.action} className="flex flex-col items-center gap-1.5 py-3 rounded-2xl bg-white dark:bg-[#232826] shadow-card border border-black/[0.04] dark:border-white/[0.06] active:scale-95 transition-transform">
              <span className={cn('w-9 h-9 rounded-xl flex items-center justify-center', a.color)}><DynIcon name={a.icon} size={17} /></span>
              <span className="text-[11px] font-medium text-charcoal/70 dark:text-cream-100/70">{a.label}</span>
            </button>
          ),
        )}
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <Card className="!p-4">
          <p className="text-xs text-charcoal/50 dark:text-cream-100/50 font-medium">Monthly Income</p>
          <p className="text-xl font-bold text-sage-600 dark:text-sage-300 mt-1">{fmtMoney(stats.income, cur, true)}</p>
        </Card>
        <Card className="!p-4">
          <p className="text-xs text-charcoal/50 dark:text-cream-100/50 font-medium">Monthly Expenses</p>
          <p className="text-xl font-bold text-[#E08E79] mt-1">{fmtMoney(stats.expenses, cur, true)}</p>
        </Card>
        <Card className="!p-4">
          <p className="text-xs text-charcoal/50 dark:text-cream-100/50 font-medium">Budget Remaining</p>
          <p className={cn('text-xl font-bold mt-1', remaining < 0 ? 'text-[#E08E79]' : 'text-charcoal dark:text-cream-100')}>{fmtMoney(remaining, cur, true)}</p>
          <ProgressBar value={stats.expenses} max={overallBudget} className="mt-2" danger />
        </Card>
        <Card className="!p-4 flex items-center gap-3">
          <ProgressRing pct={totalGoalTarget ? (totalSaved / totalGoalTarget) * 100 : 0} size={56} stroke={6}>
            <PiggyBank size={18} className="text-sage-600 dark:text-sage-300" />
          </ProgressRing>
          <div>
            <p className="text-xs text-charcoal/50 dark:text-cream-100/50 font-medium">Savings</p>
            <p className="text-lg font-bold">{fmtMoney(totalSaved, cur, true)}</p>
            <p className="text-[11px] text-charcoal/40 dark:text-cream-100/40">of {fmtMoney(totalGoalTarget, cur, true)}</p>
          </div>
        </Card>
      </div>

      {/* Charts */}
      <div className="grid lg:grid-cols-5 gap-4">
        <Card className="lg:col-span-3">
          <SectionTitle>Spending Trend</SectionTitle>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trend} margin={{ top: 5, right: 5, left: -18, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(128,128,128,0.15)" />
                <XAxis dataKey="name" tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={v => fmtMoney(v, cur, true).replace(/[^\d.,]/g, '')} />
                <Tooltip formatter={(v) => fmtMoney(Number(v) || 0, cur)} contentStyle={{ borderRadius: 12, border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.12)', fontSize: 12 }} />
                <Area type="monotone" dataKey="income" stroke="#8BAF9C" strokeWidth={2} fill="#8BAF9C" fillOpacity={0.15} name="Income" />
                <Area type="monotone" dataKey="expenses" stroke="#E08E79" strokeWidth={2} fill="#E08E79" fillOpacity={0.15} name="Expenses" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="lg:col-span-2">
          <SectionTitle>Spending by Category</SectionTitle>
          {categoryBreakdown.length === 0 ? (
            <p className="text-sm text-charcoal/45 dark:text-cream-100/45 py-8 text-center">No expenses yet this month</p>
          ) : (
            <>
              <div className="h-44">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={categoryBreakdown} dataKey="amount" nameKey="name" innerRadius={48} outerRadius={72} paddingAngle={3} strokeWidth={0}>
                      {categoryBreakdown.map(c => <Cell key={c.id} fill={c.color} />)}
                    </Pie>
                    <Tooltip formatter={(v) => fmtMoney(Number(v) || 0, cur)} contentStyle={{ borderRadius: 12, border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.12)', fontSize: 12 }} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="space-y-1.5 mt-1">
                {categoryBreakdown.slice(0, 4).map(c => (
                  <div key={c.id} className="flex items-center justify-between text-xs">
                    <span className="flex items-center gap-2 text-charcoal/70 dark:text-cream-100/70">
                      <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: c.color }} />{c.name}
                    </span>
                    <span className="font-semibold">{fmtMoney(c.amount, cur, true)}</span>
                  </div>
                ))}
              </div>
            </>
          )}
        </Card>
      </div>

      <div className="grid lg:grid-cols-2 gap-4">
        <Card>
          <SectionTitle>Weekly Spending</SectionTitle>
          <div className="h-44">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={weekly} margin={{ top: 5, right: 5, left: -18, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(128,128,128,0.15)" />
                <XAxis dataKey="name" tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={v => String(v / 1000) + 'k'} />
                <Tooltip formatter={(v) => fmtMoney(Number(v) || 0, cur)} contentStyle={{ borderRadius: 12, border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.12)', fontSize: 12 }} cursor={{ fill: 'rgba(139,175,156,0.08)' }} />
                <Bar dataKey="amount" fill="#A9C4D8" radius={[6, 6, 0, 0]} name="Spent" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card>
          <SectionTitle right={<Link to="/transactions" className="text-xs font-semibold text-sage-600 dark:text-sage-300 flex items-center gap-1">View all <ArrowRight size={12} /></Link>}>
            Recent Transactions
          </SectionTitle>
          <div className="divide-y divide-black/[0.05] dark:divide-white/[0.06]">
            {recent.map(t => {
              const cat = categoryById(data, t.categoryId)
              return (
                <div key={t.id} className="flex items-center gap-3 py-2.5">
                  <span className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0" style={{ backgroundColor: (cat?.color ?? '#9AA39E') + '22', color: cat?.color ?? '#9AA39E' }}>
                    <DynIcon name={cat?.icon ?? 'CircleEllipsis'} size={16} />
                  </span>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{t.description}</p>
                    <p className="text-[11px] text-charcoal/45 dark:text-cream-100/45">{cat?.name} · {fmtDateShort(t.date)}</p>
                  </div>
                  <span className={cn('text-sm font-bold', t.type === 'income' ? 'text-sage-600 dark:text-sage-300' : 'text-charcoal dark:text-cream-100')}>
                    {t.type === 'income' ? '+' : '−'}{fmtMoney(t.amount, cur, true)}
                  </span>
                </div>
              )
            })}
          </div>
        </Card>
      </div>
    </div>
  )
}
