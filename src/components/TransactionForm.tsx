import { useEffect, useMemo, useState } from 'react'
import { useApp } from '../context/AppContext'
import type { Transaction } from '../types'
import { PAYMENT_METHODS, cn, fmtMoney, todayISO } from '../lib/utils'
import { Modal, Field, inputCls } from './ui'
import { DynIcon, ICON_CHOICES } from './icons'

const CATEGORY_COLORS = ['#F2C6B4', '#A9C4D8', '#8BAF9C', '#E8A87C', '#D9A5A0', '#B5C99A', '#9AA39E', '#7FB5D5']

export default function TransactionForm() {
  const { data, txModal, closeTxModal, addTransaction, updateTransaction, addCategory } = useApp()
  const [type, setType] = useState<'expense' | 'income'>('expense')
  const [amount, setAmount] = useState('')
  const [description, setDescription] = useState('')
  const [categoryId, setCategoryId] = useState('')
  const [date, setDate] = useState(todayISO())
  const [paymentMethod, setPaymentMethod] = useState('Cash')
  const [note, setNote] = useState('')
  const [showNewCat, setShowNewCat] = useState(false)
  const [newCatName, setNewCatName] = useState('')
  const [newCatIcon, setNewCatIcon] = useState('CircleEllipsis')
  const [newCatColor, setNewCatColor] = useState(CATEGORY_COLORS[0])
  const [error, setError] = useState('')

  const editing = txModal.tx

  useEffect(() => {
    if (txModal.open) {
      const t = txModal.tx
      setType(t?.type ?? txModal.presetType ?? 'expense')
      setAmount(t ? String(t.amount) : '')
      setDescription(t?.description ?? '')
      setDate(t?.date ?? txModal.presetDate ?? todayISO())
      setPaymentMethod(t?.paymentMethod ?? 'Cash')
      setNote(t?.note ?? '')
      setError('')
      setShowNewCat(false)
      const cats = data.categories.filter(c => c.type === (t?.type ?? txModal.presetType ?? 'expense') || c.type === 'both')
      setCategoryId(t?.categoryId ?? cats[0]?.id ?? '')
    }
  }, [txModal, data.categories])

  const categories = useMemo(
    () => data.categories.filter(c => c.type === type || c.type === 'both'),
    [data.categories, type],
  )

  const currency = data.settings.currency

  const submit = () => {
    const amt = parseFloat(amount)
    if (!amt || amt <= 0) return setError('Enter a valid amount')
    if (!description.trim()) return setError('Enter a description')
    if (!categoryId) return setError('Select a category')
    const payload = {
      type, amount: amt, description: description.trim(), categoryId, date,
      paymentMethod: type === 'expense' ? paymentMethod : undefined,
      note: note.trim() || undefined,
    }
    if (editing) updateTransaction(editing.id, payload)
    else addTransaction(payload as Omit<Transaction, 'id' | 'createdAt'>)
    closeTxModal()
  }

  const createCategory = () => {
    if (!newCatName.trim()) return
    const cat = addCategory(newCatName.trim(), type, newCatColor, newCatIcon)
    setCategoryId(cat.id)
    setShowNewCat(false)
    setNewCatName('')
  }

  return (
    <Modal open={txModal.open} onClose={closeTxModal} title={editing ? 'Edit Transaction' : 'Add Transaction'}>
      {/* Type toggle */}
      <div className="flex bg-black/[0.05] dark:bg-white/[0.07] rounded-xl p-1 mb-5">
        {(['expense', 'income'] as const).map(t => (
          <button
            key={t}
            onClick={() => { setType(t); setCategoryId(''); setShowNewCat(false) }}
            className={cn(
              'flex-1 py-2 rounded-lg text-sm font-semibold capitalize transition-all',
              type === t
                ? t === 'expense' ? 'bg-white dark:bg-white/15 text-[#E08E79] shadow-sm' : 'bg-white dark:bg-white/15 text-sage-600 dark:text-sage-300 shadow-sm'
                : 'text-charcoal/50 dark:text-cream-100/50',
            )}
          >
            {t === 'expense' ? 'Expense' : 'Income'}
          </button>
        ))}
      </div>

      <Field label="Amount">
        <div className="relative">
          <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-charcoal/40 dark:text-cream-100/40 font-semibold text-sm">
            {data.settings.currency === 'PHP' ? '₱' : data.settings.currency}
          </span>
          <input
            className={cn(inputCls, 'pl-12 text-lg font-bold')}
            type="number" inputMode="decimal" min="0" step="0.01" placeholder="0.00"
            value={amount} onChange={e => setAmount(e.target.value)} autoFocus
          />
        </div>
      </Field>

      <Field label="Description">
        <input className={inputCls} placeholder={type === 'expense' ? 'e.g. Lunch at café' : 'e.g. Freelance payout'} value={description} onChange={e => setDescription(e.target.value)} />
      </Field>

      <Field label="Category">
        <div className="grid grid-cols-4 gap-2">
          {categories.map(c => (
            <button
              key={c.id}
              onClick={() => setCategoryId(c.id)}
              className={cn(
                'flex flex-col items-center gap-1 py-2.5 rounded-xl border transition-all text-[11px] font-medium',
                categoryId === c.id
                  ? 'border-transparent text-white shadow-sm'
                  : 'border-black/[0.07] dark:border-white/10 text-charcoal/70 dark:text-cream-100/70 bg-white dark:bg-white/[0.04]',
              )}
              style={categoryId === c.id ? { backgroundColor: c.color } : {}}
            >
              <DynIcon name={c.icon} size={18} />
              <span className="truncate w-full text-center px-1">{c.name}</span>
            </button>
          ))}
          <button
            onClick={() => setShowNewCat(!showNewCat)}
            className="flex flex-col items-center gap-1 py-2.5 rounded-xl border border-dashed border-black/15 dark:border-white/15 text-charcoal/50 dark:text-cream-100/50 text-[11px] font-medium"
          >
            <span className="text-lg leading-none">+</span>
            <span>New</span>
          </button>
        </div>
        {showNewCat && (
          <div className="mt-3 p-3 rounded-xl bg-black/[0.03] dark:bg-white/[0.05] space-y-3">
            <input className={inputCls} placeholder="Category name" value={newCatName} onChange={e => setNewCatName(e.target.value)} />
            <div className="flex gap-1.5 flex-wrap">
              {ICON_CHOICES.slice(0, 16).map(ic => (
                <button key={ic} onClick={() => setNewCatIcon(ic)} className={cn('w-8 h-8 rounded-lg flex items-center justify-center', newCatIcon === ic ? 'bg-sage-500 text-white' : 'bg-white dark:bg-white/10 text-charcoal/60 dark:text-cream-100/60')}>
                  <DynIcon name={ic} size={15} />
                </button>
              ))}
            </div>
            <div className="flex gap-1.5 flex-wrap">
              {CATEGORY_COLORS.map(col => (
                <button key={col} onClick={() => setNewCatColor(col)} className={cn('w-7 h-7 rounded-full transition-transform', newCatColor === col && 'ring-2 ring-offset-2 ring-charcoal/30 scale-110')} style={{ backgroundColor: col }} />
              ))}
            </div>
            <button onClick={createCategory} className="w-full py-2 rounded-xl bg-sage-500 text-white text-sm font-semibold">Create Category</button>
          </div>
        )}
      </Field>

      <div className="grid grid-cols-2 gap-3">
        <Field label="Date">
          <input className={inputCls} type="date" value={date} onChange={e => setDate(e.target.value)} />
        </Field>
        {type === 'expense' && (
          <Field label="Payment">
            <select className={inputCls} value={paymentMethod} onChange={e => setPaymentMethod(e.target.value)}>
              {PAYMENT_METHODS.map(m => <option key={m}>{m}</option>)}
            </select>
          </Field>
        )}
      </div>

      <Field label="Note (optional)">
        <input className={inputCls} placeholder="Add a note…" value={note} onChange={e => setNote(e.target.value)} />
      </Field>

      {error && <p className="text-sm text-[#E08E79] font-medium mb-3">{error}</p>}

      <button
        onClick={submit}
        className="w-full py-3 rounded-xl bg-sage-500 hover:bg-sage-600 active:scale-[0.99] text-white font-semibold text-sm transition-all shadow-sm"
      >
        {editing ? 'Save Changes' : `Add ${type === 'expense' ? 'Expense' : 'Income'}`}
      </button>
      <p className="text-center text-[11px] text-charcoal/35 dark:text-cream-100/35 mt-3">
        Preview amount: {fmtMoney(parseFloat(amount) || 0, currency)}
      </p>
    </Modal>
  )
}
