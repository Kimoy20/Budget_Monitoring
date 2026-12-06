import { useMemo, useState } from 'react'
import { useApp } from '../context/AppContext'
import { categoryById, dailyTotals } from '../lib/store'
import { cn, fmtMoney, todayISO } from '../lib/utils'
import { Card, Modal } from '../components/ui'
import { DynIcon } from '../components/icons'
import { ChevronLeft, ChevronRight, Plus } from 'lucide-react'

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

export default function CalendarPage() {
  const { data, openTxModal } = useApp()
  const cur = data.settings.currency
  const today = todayISO()
  const [viewMonth, setViewMonth] = useState(today.slice(0, 7))
  const [selected, setSelected] = useState<string | null>(null)

  const [y, m] = viewMonth.split('-').map(Number)

  const days = useMemo(() => {
    const first = new Date(y, m - 1, 1)
    const startDow = first.getDay()
    const daysInMonth = new Date(y, m, 0).getDate()
    const cells: (string | null)[] = []
    for (let i = 0; i < startDow; i++) cells.push(null)
    for (let d = 1; d <= daysInMonth; d++) cells.push(`${viewMonth}-${String(d).padStart(2, '0')}`)
    return cells
  }, [viewMonth, y, m])

  const totals = useMemo(() => dailyTotals(data, viewMonth), [data, viewMonth])
  const monthExpense = [...totals.values()].reduce((s, v) => s + v, 0)

  const selectedTxs = useMemo(() =>
    selected ? data.transactions.filter(t => t.date === selected).sort((a, b) => b.createdAt.localeCompare(a.createdAt)) : [],
    [selected, data.transactions])

  const shift = (delta: number) => {
    const d = new Date(y, m - 1 + delta, 1)
    setViewMonth(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`)
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Calendar</h1>
          <p className="text-sm text-charcoal/50 dark:text-cream-100/50">{fmtMoney(monthExpense, cur)} spent in {new Date(y, m - 1).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}</p>
        </div>
        <div className="flex items-center gap-1 bg-white dark:bg-[#232826] rounded-xl shadow-card border border-black/[0.04] dark:border-white/[0.06] p-1">
          <button onClick={() => shift(-1)} className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-black/[0.05] dark:hover:bg-white/10"><ChevronLeft size={16} /></button>
          <span className="text-sm font-semibold px-2 min-w-[100px] text-center">{new Date(y, m - 1).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}</span>
          <button onClick={() => shift(1)} className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-black/[0.05] dark:hover:bg-white/10"><ChevronRight size={16} /></button>
        </div>
      </div>

      <Card className="!p-3 sm:!p-4">
        <div className="grid grid-cols-7 gap-1 sm:gap-2 mb-2">
          {WEEKDAYS.map(d => <div key={d} className="text-center text-[10px] font-bold text-charcoal/40 dark:text-cream-100/40 uppercase py-1">{d}</div>)}
        </div>
        <div className="grid grid-cols-7 gap-1 sm:gap-2">
          {days.map((iso, i) => {
            if (!iso) return <div key={i} />
            const day = parseInt(iso.slice(8))
            const spent = totals.get(iso) ?? 0
            const isToday = iso === today
            const isSelected = iso === selected
            return (
              <button
                key={iso}
                onClick={() => setSelected(iso === selected ? null : iso)}
                className={cn(
                  'relative aspect-square rounded-xl flex flex-col items-center justify-start pt-1.5 transition-all active:scale-95',
                  isSelected ? 'bg-sage-500 text-white shadow-sm' : 'hover:bg-black/[0.04] dark:hover:bg-white/[0.06]',
                  isToday && !isSelected && 'ring-2 ring-sage-500/50',
                )}
              >
                <span className={cn('text-xs font-semibold w-6 h-6 rounded-full flex items-center justify-center', isToday && !isSelected && 'bg-sage-500 text-white')}>{day}</span>
                {spent > 0 && (
                  <span className={cn('text-[9px] sm:text-[10px] font-medium mt-0.5', isSelected ? 'text-white/90' : 'text-charcoal/50 dark:text-cream-100/50')}>
                    {fmtMoney(spent, cur, true)}
                  </span>
                )}
                {spent > 0 && <span className={cn('absolute bottom-1.5 w-1 h-1 rounded-full', isSelected ? 'bg-white' : 'bg-[#E08E79]')} />}
              </button>
            )
          })}
        </div>
      </Card>

      {/* Day detail */}
      <Modal open={!!selected} onClose={() => setSelected(null)} title={selected ? new Date(selected + 'T00:00:00').toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' }) : ''}>
        {selectedTxs.length === 0 ? (
          <div className="text-center py-6">
            <p className="text-sm text-charcoal/50 dark:text-cream-100/50 mb-4">No transactions on this day.</p>
            <button onClick={() => { openTxModal(null, { date: selected!, type: 'expense' }); setSelected(null) }} className="px-4 py-2 rounded-xl bg-sage-500 text-white text-sm font-semibold inline-flex items-center gap-1.5">
              <Plus size={15} /> Add Expense
            </button>
          </div>
        ) : (
          <div className="space-y-2">
            <p className="text-xs font-semibold text-charcoal/50 dark:text-cream-100/50 uppercase tracking-wide mb-2">
              Total spent: {fmtMoney(selectedTxs.filter(t => t.type === 'expense').reduce((s, t) => s + t.amount, 0), cur)}
            </p>
            {selectedTxs.map(t => {
              const cat = categoryById(data, t.categoryId)
              return (
                <div key={t.id} className="flex items-center gap-3 p-2.5 rounded-xl bg-black/[0.03] dark:bg-white/[0.04]">
                  <span className="w-9 h-9 rounded-lg flex items-center justify-center shrink-0" style={{ backgroundColor: (cat?.color ?? '#9AA39E') + '1F', color: cat?.color ?? '#9AA39E' }}>
                    <DynIcon name={cat?.icon ?? 'CircleEllipsis'} size={15} />
                  </span>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{t.description}</p>
                    <p className="text-[11px] text-charcoal/45 dark:text-cream-100/45">{cat?.name}</p>
                  </div>
                  <span className={cn('text-sm font-bold', t.type === 'income' ? 'text-sage-600 dark:text-sage-300' : 'text-charcoal dark:text-cream-100')}>
                    {t.type === 'income' ? '+' : '−'}{fmtMoney(t.amount, cur)}
                  </span>
                </div>
              )
            })}
            <button onClick={() => { openTxModal(null, { date: selected!, type: 'expense' }); setSelected(null) }} className="w-full py-2.5 rounded-xl bg-sage-500/10 text-sage-700 dark:text-sage-300 text-sm font-semibold mt-2">
              + Add transaction this day
            </button>
          </div>
        )}
      </Modal>
    </div>
  )
}
