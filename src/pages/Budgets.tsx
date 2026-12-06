import { useMemo, useState } from 'react'
import { useApp } from '../context/AppContext'
import { spentForCategory } from '../lib/store'
import { cn, fmtMoney } from '../lib/utils'
import { Card, SectionTitle, ProgressBar, Modal, Field, inputCls } from '../components/ui'
import { DynIcon } from '../components/icons'
import { AlertTriangle, Pencil } from 'lucide-react'

export default function Budgets() {
  const { data, month, setBudget, deleteBudget, updateSettings } = useApp()
  const cur = data.settings.currency
  const [editingOverall, setEditingOverall] = useState(false)
  const [overallVal, setOverallVal] = useState('')
  const [editingCat, setEditingCat] = useState<string | null>(null)
  const [catVal, setCatVal] = useState('')

  const expenseCats = data.categories.filter(c => c.type === 'expense')
  const budgets = data.budgets

  const rows = useMemo(() => expenseCats.map(c => {
    const budget = budgets.find(b => b.categoryId === c.id)?.amount ?? 0
    const spent = spentForCategory(data, month, c.id)
    return { cat: c, budget, spent, pct: budget > 0 ? (spent / budget) * 100 : 0, remaining: budget - spent }
  }), [expenseCats, budgets, data, month])

  const overall = budgets.find(b => b.categoryId === 'overall')?.amount ?? data.settings.monthlyBudget
  const totalSpent = data.transactions.filter(t => t.type === 'expense' && t.date.startsWith(month)).reduce((s, t) => s + t.amount, 0)
  const overallPct = (totalSpent / overall) * 100
  const overBudgetCats = rows.filter(r => r.budget > 0 && r.spent > r.budget)
  const warnCats = rows.filter(r => r.budget > 0 && r.pct >= 75 && r.pct < 100)

  const saveOverall = () => {
    const v = parseFloat(overallVal)
    if (v > 0) { setBudget('overall', v); updateSettings({ monthlyBudget: v }) }
    setEditingOverall(false)
  }

  const saveCat = (catId: string) => {
    const v = parseFloat(catVal)
    if (v > 0) setBudget(catId, v)
    else deleteBudget(catId)
    setEditingCat(null)
  }

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Budgets</h1>
        <p className="text-sm text-charcoal/50 dark:text-cream-100/50">Plan your spending for {new Date(month + '-01T00:00:00').toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}</p>
      </div>

      {/* Overall budget */}
      <Card className="!bg-charcoal !border-0 text-cream-100 relative overflow-hidden">
        <div className="absolute -right-8 -top-8 w-40 h-40 rounded-full bg-sage-500/20 blur-2xl" />
        <div className="relative">
          <div className="flex items-center justify-between">
            <p className="text-sm text-cream-100/60 font-medium">Overall Monthly Budget</p>
            <button onClick={() => { setOverallVal(String(overall)); setEditingOverall(true) }} className="flex items-center gap-1 text-xs font-semibold bg-white/10 px-3 py-1.5 rounded-lg hover:bg-white/20 transition-colors">
              <Pencil size={12} /> Edit
            </button>
          </div>
          <div className="flex items-end justify-between mt-2">
            <p className="text-3xl font-bold">{fmtMoney(totalSpent, cur)} <span className="text-base font-medium text-cream-100/50">/ {fmtMoney(overall, cur)}</span></p>
            <p className={cn('text-sm font-bold', overallPct > 100 ? 'text-[#F0A08F]' : overallPct >= 90 ? 'text-peach' : 'text-sage-300')}>
              {Math.round(overallPct)}%
            </p>
          </div>
          <ProgressBar value={totalSpent} max={overall} color="#8BAF9C" className="mt-3 !bg-white/10" danger />
          <p className="text-xs text-cream-100/50 mt-2">{fmtMoney(Math.max(0, overall - totalSpent), cur)} remaining this month</p>
        </div>
      </Card>

      {/* Alerts */}
      {(overBudgetCats.length > 0 || warnCats.length > 0) && (
        <div className="space-y-2">
          {overBudgetCats.map(r => (
            <div key={r.cat.id} className="flex items-center gap-3 p-3 rounded-xl bg-[#E08E79]/10 border border-[#E08E79]/20 text-[#C05B45] dark:text-[#F0A08F] text-sm">
              <AlertTriangle size={16} className="shrink-0" />
              <span className="font-medium">{r.cat.name} budget exceeded by {fmtMoney(r.spent - r.budget, cur)}</span>
            </div>
          ))}
          {warnCats.map(r => (
            <div key={r.cat.id} className="flex items-center gap-3 p-3 rounded-xl bg-peach/15 border border-peach/30 text-[#B0764F] dark:text-peach text-sm">
              <AlertTriangle size={16} className="shrink-0" />
              <span className="font-medium">{r.cat.name} is at {Math.round(r.pct)}% of its budget</span>
            </div>
          ))}
        </div>
      )}

      {/* Category budgets */}
      <Card>
        <SectionTitle>Category Budgets</SectionTitle>
        <div className="space-y-4">
          {rows.map(r => (
            <div key={r.cat.id} className="flex items-center gap-3">
              <span className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0" style={{ backgroundColor: r.cat.color + '1F', color: r.cat.color }}>
                <DynIcon name={r.cat.icon} size={16} />
              </span>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between text-xs mb-1">
                  <span className="font-semibold text-charcoal dark:text-cream-100">{r.cat.name}</span>
                  <span className={cn('font-medium', r.pct >= 100 ? 'text-[#E08E79]' : r.pct >= 90 ? 'text-[#D99A5B]' : 'text-charcoal/50 dark:text-cream-100/50')}>
                    {r.budget > 0 ? `${fmtMoney(r.spent, cur, true)} / ${fmtMoney(r.budget, cur, true)}` : 'No budget set'}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <ProgressBar value={r.spent} max={r.budget} color={r.cat.color} className="flex-1" danger />
                  <button
                    onClick={() => { setCatVal(r.budget ? String(r.budget) : ''); setEditingCat(r.cat.id) }}
                    className="w-7 h-7 rounded-lg flex items-center justify-center text-charcoal/40 dark:text-cream-100/40 hover:bg-black/[0.06] dark:hover:bg-white/10 shrink-0"
                  >
                    <Pencil size={13} />
                  </button>
                </div>
                {r.budget > 0 && (
                  <p className={cn('text-[11px] mt-1', r.remaining < 0 ? 'text-[#E08E79]' : 'text-charcoal/40 dark:text-cream-100/40')}>
                    {r.remaining >= 0 ? `${fmtMoney(r.remaining, cur, true)} left` : `${fmtMoney(-r.remaining, cur, true)} over budget`}
                  </p>
                )}
              </div>
            </div>
          ))}
        </div>
      </Card>

      {/* Overall edit modal */}
      <Modal open={editingOverall} onClose={() => setEditingOverall(false)} title="Monthly Budget">
        <Field label="Overall monthly spending limit">
          <input className={inputCls} type="number" min="0" step="0.01" value={overallVal} onChange={e => setOverallVal(e.target.value)} autoFocus />
        </Field>
        <button onClick={saveOverall} className="w-full py-3 rounded-xl bg-sage-500 text-white font-semibold text-sm">Save Budget</button>
      </Modal>

      {/* Category edit modal */}
      <Modal open={!!editingCat} onClose={() => setEditingCat(null)} title={`Budget: ${rows.find(r => r.cat.id === editingCat)?.cat.name ?? ''}`}>
        <Field label="Monthly limit for this category">
          <input className={inputCls} type="number" min="0" step="0.01" value={catVal} onChange={e => setCatVal(e.target.value)} autoFocus placeholder="e.g. 5000" />
        </Field>
        <div className="flex gap-3">
          <button onClick={() => { if (editingCat) deleteBudget(editingCat); setEditingCat(null) }} className="px-4 py-3 rounded-xl bg-[#E08E79]/10 text-[#E08E79] text-sm font-semibold">Remove</button>
          <button onClick={() => editingCat && saveCat(editingCat)} className="flex-1 py-3 rounded-xl bg-sage-500 text-white font-semibold text-sm">Save</button>
        </div>
      </Modal>
    </div>
  )
}
