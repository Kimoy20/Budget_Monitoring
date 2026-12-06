import { useState } from 'react'
import { useApp } from '../context/AppContext'
import { categoryById } from '../lib/store'
import { cn, fmtDate, fmtMoney } from '../lib/utils'
import { Card, Modal, Field, inputCls, EmptyState, Toggle } from '../components/ui'
import { Plus, Repeat, Trash2, Pencil } from 'lucide-react'
import type { Recurring } from '../types'

export default function Recurring() {
  const { data, addRecurring, updateRecurring, deleteRecurring, openTxModal } = useApp()
  const cur = data.settings.currency
  const [showAdd, setShowAdd] = useState(false)
  const [editing, setEditing] = useState<Recurring | null>(null)
  const [type, setType] = useState<'expense' | 'income'>('expense')
  const [amount, setAmount] = useState('')
  const [description, setDescription] = useState('')
  const [categoryId, setCategoryId] = useState('')
  const [frequency, setFrequency] = useState<Recurring['frequency']>('monthly')
  const [paymentMethod, setPaymentMethod] = useState('Card')

  const categories = data.categories.filter(c => c.type === type || c.type === 'both')

  const reset = () => { setAmount(''); setDescription(''); setCategoryId(''); setFrequency('monthly'); setPaymentMethod('Card'); setType('expense') }

  const openFor = (r?: Recurring) => {
    if (r) {
      setEditing(r); setType(r.type); setAmount(String(r.amount)); setDescription(r.description)
      setCategoryId(r.categoryId); setFrequency(r.frequency); setPaymentMethod(r.paymentMethod ?? 'Card')
    } else { setEditing(null); reset() }
    setShowAdd(true)
  }

  const save = () => {
    const amt = parseFloat(amount)
    if (!amt || amt <= 0 || !description.trim() || !categoryId) return
    const payload = { type, amount: amt, description: description.trim(), categoryId, frequency, paymentMethod: type === 'expense' ? paymentMethod : undefined }
    if (editing) updateRecurring(editing.id, payload)
    else addRecurring(payload)
    setShowAdd(false); reset()
  }

  const sorted = [...data.recurring].sort((a, b) => a.nextDate.localeCompare(b.nextDate))

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Recurring</h1>
          <p className="text-sm text-charcoal/50 dark:text-cream-100/50">Automatic transactions for bills, subscriptions & income</p>
        </div>
        <button onClick={() => openFor()} className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-sage-500 text-white text-sm font-semibold active:scale-95 transition-transform">
          <Plus size={16} /> New
        </button>
      </div>

      {sorted.length === 0 ? (
        <Card><EmptyState icon={<Repeat size={22} />} title="No recurring transactions" subtitle="Add rent, subscriptions, or salary to have them recorded automatically." action={<button onClick={() => openFor()} className="px-4 py-2 rounded-xl bg-sage-500 text-white text-sm font-semibold">Add Recurring</button>} /></Card>
      ) : (
        <div className="space-y-3">
          {sorted.map(r => {
            const cat = categoryById(data, r.categoryId)
            return (
              <Card key={r.id} className={cn(!r.active && 'opacity-50')}>
                <div className="flex items-center gap-3">
                  <span className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0" style={{ backgroundColor: (cat?.color ?? '#9AA39E') + '1F', color: cat?.color ?? '#9AA39E' }}>
                    <Repeat size={17} />
                  </span>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold truncate">{r.description}</p>
                    <p className="text-[11px] text-charcoal/45 dark:text-cream-100/45">
                      {cat?.name} · {r.frequency} · next {fmtDate(r.nextDate)}
                    </p>
                  </div>
                  <span className={cn('text-sm font-bold', r.type === 'income' ? 'text-sage-600 dark:text-sage-300' : 'text-charcoal dark:text-cream-100')}>
                    {r.type === 'income' ? '+' : '−'}{fmtMoney(r.amount, cur)}
                  </span>
                </div>
                <div className="flex items-center justify-between mt-3 pt-3 border-t border-black/[0.05] dark:border-white/[0.06]">
                  <Toggle on={r.active} onChange={v => updateRecurring(r.id, { active: v })} />
                  <div className="flex gap-1">
                    <button onClick={() => openTxModal(null, { type: r.type })} className="text-[11px] font-semibold text-sage-600 dark:text-sage-300 px-2 py-1">Record now</button>
                    <button onClick={() => openFor(r)} className="w-8 h-8 rounded-lg flex items-center justify-center text-charcoal/40 dark:text-cream-100/40 hover:bg-black/[0.06] dark:hover:bg-white/10"><Pencil size={14} /></button>
                    <button onClick={() => { if (confirm('Delete this recurring transaction?')) deleteRecurring(r.id) }} className="w-8 h-8 rounded-lg flex items-center justify-center text-[#E08E79] hover:bg-[#E08E79]/10"><Trash2 size={14} /></button>
                  </div>
                </div>
              </Card>
            )
          })}
        </div>
      )}

      <Modal open={showAdd} onClose={() => setShowAdd(false)} title={editing ? 'Edit Recurring' : 'New Recurring Transaction'}>
        <div className="flex bg-black/[0.05] dark:bg-white/[0.07] rounded-xl p-1 mb-4">
          {(['expense', 'income'] as const).map(t => (
            <button key={t} onClick={() => { setType(t); setCategoryId('') }} className={cn('flex-1 py-2 rounded-lg text-sm font-semibold capitalize transition-all', type === t ? 'bg-white dark:bg-white/15 shadow-sm text-charcoal dark:text-cream-100' : 'text-charcoal/50 dark:text-cream-100/50')}>
              {t}
            </button>
          ))}
        </div>
        <Field label="Amount">
          <input className={inputCls} type="number" min="0" step="0.01" placeholder="0.00" value={amount} onChange={e => setAmount(e.target.value)} />
        </Field>
        <Field label="Description">
          <input className={inputCls} placeholder="e.g. Monthly rent" value={description} onChange={e => setDescription(e.target.value)} />
        </Field>
        <Field label="Category">
          <select className={inputCls} value={categoryId} onChange={e => setCategoryId(e.target.value)}>
            <option value="">Select…</option>
            {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Frequency">
            <select className={inputCls} value={frequency} onChange={e => setFrequency(e.target.value as Recurring['frequency'])}>
              <option value="daily">Daily</option>
              <option value="weekly">Weekly</option>
              <option value="monthly">Monthly</option>
            </select>
          </Field>
          {type === 'expense' && (
            <Field label="Payment">
              <select className={inputCls} value={paymentMethod} onChange={e => setPaymentMethod(e.target.value)}>
                {['Cash', 'Card', 'Bank Transfer', 'GCash', 'Maya', 'Other'].map(m => <option key={m}>{m}</option>)}
              </select>
            </Field>
          )}
        </div>
        <button onClick={save} className="w-full py-3 rounded-xl bg-sage-500 text-white font-semibold text-sm">{editing ? 'Save Changes' : 'Create Recurring'}</button>
        <p className="text-[11px] text-charcoal/40 dark:text-cream-100/40 text-center mt-2">Transactions are auto-recorded when their date arrives.</p>
      </Modal>
    </div>
  )
}
