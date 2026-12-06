import { useMemo, useState } from 'react'
import { useApp } from '../context/AppContext'
import { cn, fmtDate, fmtMoney } from '../lib/utils'
import { Card, ProgressRing, Modal, Field, inputCls, EmptyState } from '../components/ui'
import { DynIcon, ICON_CHOICES } from '../components/icons'
import { Plus, Trash2, HandCoins, PiggyBank } from 'lucide-react'
import type { SavingsGoal } from '../types'

const GOAL_COLORS = ['#8BAF9C', '#A9C4D8', '#F2C6B4', '#E8A87C', '#D9A5A0', '#B5C99A', '#7FB5D5']

export default function Goals() {
  const { data, addGoal, deleteGoal, addContribution, deleteContribution } = useApp()
  const cur = data.settings.currency
  const [showAdd, setShowAdd] = useState(false)
  const [contributing, setContributing] = useState<SavingsGoal | null>(null)
  const [name, setName] = useState('')
  const [target, setTarget] = useState('')
  const [deadline, setDeadline] = useState('')
  const [color, setColor] = useState(GOAL_COLORS[0])
  const [icon, setIcon] = useState('PiggyBank')
  const [cAmount, setCAmount] = useState('')
  const [cDate, setCDate] = useState(new Date().toISOString().slice(0, 10))
  const [cNote, setCNote] = useState('')

  const goals = useMemo(() => [...data.goals].sort((a, b) => (b.saved / b.target) - (a.saved / a.target)), [data.goals])

  const saveGoal = () => {
    const t = parseFloat(target)
    if (!name.trim() || !t || t <= 0) return
    addGoal({ name: name.trim(), target: t, deadline: deadline || undefined, color, icon })
    setShowAdd(false); setName(''); setTarget(''); setDeadline(''); setColor(GOAL_COLORS[0]); setIcon('PiggyBank')
  }

  const saveContribution = () => {
    const a = parseFloat(cAmount)
    if (!contributing || !a || a <= 0) return
    addContribution(contributing.id, a, cDate, cNote.trim() || undefined)
    setContributing(null); setCAmount(''); setCNote('')
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Savings Goals</h1>
          <p className="text-sm text-charcoal/50 dark:text-cream-100/50">{fmtMoney(data.goals.reduce((s, g) => s + g.saved, 0), cur)} saved across {data.goals.length} goals</p>
        </div>
        <button onClick={() => setShowAdd(true)} className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-sage-500 text-white text-sm font-semibold active:scale-95 transition-transform">
          <Plus size={16} /> New Goal
        </button>
      </div>

      {goals.length === 0 ? (
        <Card>
          <EmptyState icon={<PiggyBank size={22} />} title="No savings goals yet" subtitle="Create a goal like an Emergency Fund or Vacation and watch your progress grow." action={<button onClick={() => setShowAdd(true)} className="px-4 py-2 rounded-xl bg-sage-500 text-white text-sm font-semibold">Create Goal</button>} />
        </Card>
      ) : (
        <div className="grid sm:grid-cols-2 gap-4">
          {goals.map(g => {
            const pct = g.target > 0 ? (g.saved / g.target) * 100 : 0
            const contribs = data.contributions.filter(c => c.goalId === g.id).sort((a, b) => b.date.localeCompare(a.date))
            return (
              <Card key={g.id} className="relative overflow-hidden">
                <div className="absolute -right-6 -top-6 w-28 h-28 rounded-full blur-2xl opacity-20" style={{ backgroundColor: g.color }} />
                <div className="relative flex items-start gap-4">
                  <ProgressRing pct={pct} size={86} stroke={8} color={g.color}>
                    <span className="text-xs font-bold">{Math.round(pct)}%</span>
                  </ProgressRing>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="w-7 h-7 rounded-lg flex items-center justify-center" style={{ backgroundColor: g.color + '22', color: g.color }}>
                        <DynIcon name={g.icon} size={14} />
                      </span>
                      <p className="font-bold truncate">{g.name}</p>
                    </div>
                    <p className="text-sm text-charcoal/60 dark:text-cream-100/60 mt-1">
                      <span className="font-bold text-charcoal dark:text-cream-100">{fmtMoney(g.saved, cur)}</span> of {fmtMoney(g.target, cur)}
                    </p>
                    <p className="text-[11px] text-charcoal/45 dark:text-cream-100/45 mt-0.5">
                      {fmtMoney(Math.max(0, g.target - g.saved), cur)} remaining{g.deadline ? ` · due ${fmtDate(g.deadline)}` : ''}
                    </p>
                  </div>
                  <button onClick={() => { if (confirm(`Delete goal "${g.name}"?`)) deleteGoal(g.id) }} className="text-charcoal/25 hover:text-[#E08E79] transition-colors"><Trash2 size={15} /></button>
                </div>
                <div className="relative flex gap-2 mt-4">
                  <button onClick={() => { setCAmount(''); setContributing(g) }} className="flex-1 py-2 rounded-xl bg-sage-500/10 text-sage-700 dark:text-sage-300 text-xs font-bold flex items-center justify-center gap-1.5">
                    <HandCoins size={14} /> Add Funds
                  </button>
                  {contribs.length > 0 && (
                    <details className="flex-1">
                      <summary className="py-2 rounded-xl bg-black/[0.04] dark:bg-white/[0.06] text-xs font-bold text-charcoal/60 dark:text-cream-100/60 text-center cursor-pointer list-none">History ({contribs.length})</summary>
                      <div className="mt-2 space-y-1.5 max-h-32 overflow-y-auto">
                        {contribs.map(c => (
                          <div key={c.id} className="flex items-center justify-between text-xs px-2 py-1.5 rounded-lg bg-black/[0.03] dark:bg-white/[0.04]">
                            <span className="text-charcoal/60 dark:text-cream-100/60">{fmtDate(c.date)}{c.note ? ` · ${c.note}` : ''}</span>
                            <span className="flex items-center gap-2">
                              <span className="font-bold text-sage-600 dark:text-sage-300">+{fmtMoney(c.amount, cur, true)}</span>
                              <button onClick={() => deleteContribution(c.id)} className="text-charcoal/30 hover:text-[#E08E79]"><Trash2 size={12} /></button>
                            </span>
                          </div>
                        ))}
                      </div>
                    </details>
                  )}
                </div>
              </Card>
            )
          })}
        </div>
      )}

      {/* Add goal modal */}
      <Modal open={showAdd} onClose={() => setShowAdd(false)} title="New Savings Goal">
        <Field label="Goal name">
          <input className={inputCls} placeholder="e.g. Emergency Fund, New Laptop" value={name} onChange={e => setName(e.target.value)} autoFocus />
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Target amount">
            <input className={inputCls} type="number" min="0" step="0.01" placeholder="0.00" value={target} onChange={e => setTarget(e.target.value)} />
          </Field>
          <Field label="Target date (optional)">
            <input className={inputCls} type="date" value={deadline} onChange={e => setDeadline(e.target.value)} />
          </Field>
        </div>
        <Field label="Color">
          <div className="flex gap-2 flex-wrap">
            {GOAL_COLORS.map(col => (
              <button key={col} onClick={() => setColor(col)} className={cn('w-8 h-8 rounded-full transition-transform', color === col && 'ring-2 ring-offset-2 ring-charcoal/30 scale-110')} style={{ backgroundColor: col }} />
            ))}
          </div>
        </Field>
        <Field label="Icon">
          <div className="flex gap-2 flex-wrap">
            {ICON_CHOICES.slice(0, 16).map(ic => (
              <button key={ic} onClick={() => setIcon(ic)} className={cn('w-9 h-9 rounded-xl flex items-center justify-center', icon === ic ? 'bg-sage-500 text-white' : 'bg-black/[0.05] dark:bg-white/[0.07] text-charcoal/60 dark:text-cream-100/60')}>
                <DynIcon name={ic} size={16} />
              </button>
            ))}
          </div>
        </Field>
        <button onClick={saveGoal} className="w-full py-3 rounded-xl bg-sage-500 text-white font-semibold text-sm mt-1">Create Goal</button>
      </Modal>

      {/* Contribute modal */}
      <Modal open={!!contributing} onClose={() => setContributing(null)} title={`Add to ${contributing?.name ?? ''}`}>
        <Field label="Amount">
          <input className={inputCls} type="number" min="0" step="0.01" placeholder="0.00" value={cAmount} onChange={e => setCAmount(e.target.value)} autoFocus />
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Date">
            <input className={inputCls} type="date" value={cDate} onChange={e => setCDate(e.target.value)} />
          </Field>
          <Field label="Note (optional)">
            <input className={inputCls} placeholder="e.g. Bonus" value={cNote} onChange={e => setCNote(e.target.value)} />
          </Field>
        </div>
        <button onClick={saveContribution} className="w-full py-3 rounded-xl bg-sage-500 text-white font-semibold text-sm">Add Funds</button>
      </Modal>
    </div>
  )
}
