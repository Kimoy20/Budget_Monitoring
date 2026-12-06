import { useMemo, useState } from 'react'
import { useApp } from '../context/AppContext'
import { categoryById } from '../lib/store'
import { cn, fmtDate, fmtMoney } from '../lib/utils'
import { Card, EmptyState, Modal, inputCls } from '../components/ui'
import { DynIcon } from '../components/icons'
import { Search, Pencil, Trash2, Plus, Repeat } from 'lucide-react'
import { Link } from 'react-router-dom'
import type { Transaction } from '../types'

type SortKey = 'newest' | 'oldest' | 'highest' | 'lowest'

export default function Transactions() {
  const { data, openTxModal, deleteTransaction, deleteCategory } = useApp()
  const [query, setQuery] = useState('')
  const [catFilter, setCatFilter] = useState('all')
  const [typeFilter, setTypeFilter] = useState<'all' | 'expense' | 'income'>('all')
  const [sort, setSort] = useState<SortKey>('newest')
  const [dateFrom, setDateFrom] = useState('')
  const [dateTo, setDateTo] = useState('')
  const [editingCat, setEditingCat] = useState(false)
  const [deleting, setDeleting] = useState<Transaction | null>(null)

  const cur = data.settings.currency

  const filtered = useMemo(() => {
    let list = [...data.transactions]
    if (query) {
      const q = query.toLowerCase()
      list = list.filter(t => t.description.toLowerCase().includes(q) || (t.note ?? '').toLowerCase().includes(q))
    }
    if (catFilter !== 'all') list = list.filter(t => t.categoryId === catFilter)
    if (typeFilter !== 'all') list = list.filter(t => t.type === typeFilter)
    if (dateFrom) list = list.filter(t => t.date >= dateFrom)
    if (dateTo) list = list.filter(t => t.date <= dateTo)
    switch (sort) {
      case 'newest': list.sort((a, b) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt)); break
      case 'oldest': list.sort((a, b) => a.date.localeCompare(b.date)); break
      case 'highest': list.sort((a, b) => b.amount - a.amount); break
      case 'lowest': list.sort((a, b) => a.amount - b.amount); break
    }
    return list
  }, [data.transactions, query, catFilter, typeFilter, sort, dateFrom, dateTo])

  const totalShown = filtered.reduce((s, t) => s + (t.type === 'income' ? t.amount : -t.amount), 0)

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Transactions</h1>
          <p className="text-sm text-charcoal/50 dark:text-cream-100/50">{filtered.length} transactions · Net {fmtMoney(totalShown, cur, true)}</p>
        </div>
        <div className="flex gap-2">
          <Link to="/recurring" className="flex items-center gap-1.5 text-xs font-semibold text-charcoal/60 dark:text-cream-100/60 bg-black/[0.05] dark:bg-white/[0.08] px-3 py-2 rounded-xl"><Repeat size={13} /> Recurring</Link>
          <button onClick={() => setEditingCat(true)} className="text-xs font-semibold text-sage-600 dark:text-sage-300 bg-sage-500/10 px-3 py-2 rounded-xl">Categories</button>
        </div>
      </div>

      {/* Search + filters */}
      <Card className="!p-3 space-y-3">
        <div className="relative">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-charcoal/35 dark:text-cream-100/35" />
          <input className={cn(inputCls, 'pl-10')} placeholder="Search transactions…" value={query} onChange={e => setQuery(e.target.value)} />
        </div>
        <div className="flex gap-2 overflow-x-auto pb-1 -mx-1 px-1">
          {(['all', 'expense', 'income'] as const).map(t => (
            <button key={t} onClick={() => setTypeFilter(t)} className={cn('px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-colors', typeFilter === t ? 'bg-charcoal text-cream-100 dark:bg-cream-100 dark:text-charcoal' : 'bg-black/[0.05] dark:bg-white/[0.08] text-charcoal/60 dark:text-cream-100/60')}>
              {t === 'all' ? 'All' : t === 'expense' ? 'Expenses' : 'Income'}
            </button>
          ))}
          <select value={catFilter} onChange={e => setCatFilter(e.target.value)} className="px-3 py-1.5 rounded-full text-xs font-semibold bg-black/[0.05] dark:bg-white/[0.08] text-charcoal/70 dark:text-cream-100/70 border-0 focus:outline-none">
            <option value="all">All categories</option>
            {data.categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
          <select value={sort} onChange={e => setSort(e.target.value as SortKey)} className="px-3 py-1.5 rounded-full text-xs font-semibold bg-black/[0.05] dark:bg-white/[0.08] text-charcoal/70 dark:text-cream-100/70 border-0 focus:outline-none flex items-center gap-1">
            <option value="newest">Newest</option>
            <option value="oldest">Oldest</option>
            <option value="highest">Highest</option>
            <option value="lowest">Lowest</option>
          </select>
        </div>
        <div className="flex gap-2 items-center">
          <input type="date" value={dateFrom} onChange={e => setDateFrom(e.target.value)} className={cn(inputCls, '!py-1.5 text-xs w-auto')} />
          <span className="text-charcoal/40 text-xs">to</span>
          <input type="date" value={dateTo} onChange={e => setDateTo(e.target.value)} className={cn(inputCls, '!py-1.5 text-xs w-auto')} />
          {(dateFrom || dateTo) && <button onClick={() => { setDateFrom(''); setDateTo('') }} className="text-xs text-[#E08E79] font-semibold">Clear</button>}
        </div>
      </Card>

      {/* List */}
      <Card className="!p-0 overflow-hidden">
        {filtered.length === 0 ? (
          <EmptyState icon={<Search size={22} />} title="No transactions found" subtitle="Try adjusting your filters or add a new transaction." action={<button onClick={() => openTxModal()} className="px-4 py-2 rounded-xl bg-sage-500 text-white text-sm font-semibold flex items-center gap-1.5"><Plus size={15} /> Add Transaction</button>} />
        ) : (
          <div className="divide-y divide-black/[0.04] dark:divide-white/[0.06]">
            {filtered.map(t => {
              const cat = categoryById(data, t.categoryId)
              return (
                <div key={t.id} className="flex items-center gap-3 px-4 sm:px-5 py-3 group hover:bg-black/[0.02] dark:hover:bg-white/[0.03] transition-colors">
                  <span className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0" style={{ backgroundColor: (cat?.color ?? '#9AA39E') + '1F', color: cat?.color ?? '#9AA39E' }}>
                    <DynIcon name={cat?.icon ?? 'CircleEllipsis'} size={17} />
                  </span>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{t.description}</p>
                    <p className="text-[11px] text-charcoal/45 dark:text-cream-100/45 truncate">
                      {cat?.name}{t.paymentMethod ? ` · ${t.paymentMethod}` : ''} · {fmtDate(t.date)}
                    </p>
                  </div>
                  <span className={cn('text-sm font-bold mr-1', t.type === 'income' ? 'text-sage-600 dark:text-sage-300' : 'text-charcoal dark:text-cream-100')}>
                    {t.type === 'income' ? '+' : '−'}{fmtMoney(t.amount, cur)}
                  </span>
                  <div className="flex gap-1 opacity-0 group-hover:opacity-100 sm:opacity-100 transition-opacity">
                    <button onClick={() => openTxModal(t)} className="w-8 h-8 rounded-lg flex items-center justify-center text-charcoal/40 dark:text-cream-100/40 hover:bg-black/[0.06] dark:hover:bg-white/10"><Pencil size={14} /></button>
                    <button onClick={() => setDeleting(t)} className="w-8 h-8 rounded-lg flex items-center justify-center text-[#E08E79] hover:bg-[#E08E79]/10"><Trash2 size={14} /></button>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </Card>

      {/* Manage categories modal */}
      <Modal open={editingCat} onClose={() => setEditingCat(false)} title="Manage Categories" wide>
        <p className="text-xs text-charcoal/50 dark:text-cream-100/50 mb-4">Custom categories can be created while adding a transaction. Remove custom ones here.</p>
        <div className="grid sm:grid-cols-2 gap-2">
          {data.categories.filter(c => c.custom).map(c => (
            <div key={c.id} className="flex items-center gap-3 p-3 rounded-xl bg-black/[0.03] dark:bg-white/[0.05]">
              <span className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ backgroundColor: c.color + '22', color: c.color }}><DynIcon name={c.icon} size={15} /></span>
              <span className="flex-1 text-sm font-medium">{c.name}</span>
              <span className="text-[10px] uppercase text-charcoal/40">{c.type}</span>
              <button onClick={() => { if (confirm(`Delete category "${c.name}"? Its transactions will move to Other.`)) deleteCategory(c.id) }} className="text-charcoal/30 hover:text-[#E08E79]"><Trash2 size={14} /></button>
            </div>
          ))}
          {!data.categories.some(c => c.custom) && <p className="text-sm text-charcoal/45 col-span-2 py-4 text-center">No custom categories yet.</p>}
        </div>
      </Modal>

      {/* Delete confirm */}
      <Modal open={!!deleting} onClose={() => setDeleting(null)} title="Delete Transaction">
        <p className="text-sm text-charcoal/60 dark:text-cream-100/60 mb-5">
          Delete <span className="font-semibold">{deleting?.description}</span> ({fmtMoney(deleting?.amount ?? 0, cur)})? This can't be undone.
        </p>
        <div className="flex gap-3">
          <button onClick={() => setDeleting(null)} className="flex-1 py-2.5 rounded-xl bg-black/[0.05] dark:bg-white/10 text-sm font-semibold">Cancel</button>
          <button onClick={() => { if (deleting) { deleteTransaction(deleting.id); setDeleting(null) } }} className="flex-1 py-2.5 rounded-xl bg-[#E08E79] text-white text-sm font-semibold">Delete</button>
        </div>
      </Modal>
    </div>
  )
}
