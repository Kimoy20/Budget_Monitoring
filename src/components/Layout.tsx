import { NavLink, Outlet, useLocation } from 'react-router-dom'
import { useApp } from '../context/AppContext'
import { cn, fmtMoney } from '../lib/utils'
import { DynIcon } from './icons'

const NAV = [
  { to: '/', label: 'Home', icon: 'Wallet' },
  { to: '/transactions', label: 'Transactions', icon: 'ArrowLeftRight' },
  { to: '/recurring', label: 'Recurring', icon: 'Repeat' },
  { to: '/calendar', label: 'Calendar', icon: 'Calendar' },
  { to: '/budgets', label: 'Budgets', icon: 'Target' },
  { to: '/goals', label: 'Savings', icon: 'PiggyBank' },
  { to: '/reports', label: 'Reports', icon: 'BarChart3' },
  { to: '/settings', label: 'Settings', icon: 'Settings' },
]

const MOBILE_NAV = ['/', '/transactions', '/calendar', '/reports', '/settings']

export default function Layout() {
  const { data, openTxModal, month } = useApp()
  const { pathname } = useLocation()
  const currency = data.settings.currency

  const income = data.transactions.filter(t => t.type === 'income' && t.date.startsWith(month)).reduce((s, t) => s + t.amount, 0)
  const expenses = data.transactions.filter(t => t.type === 'expense' && t.date.startsWith(month)).reduce((s, t) => s + t.amount, 0)

  const navLinkCls = ({ isActive }: { isActive: boolean }) =>
    cn(
      'flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors',
      isActive
        ? 'bg-sage-500/10 text-sage-700 dark:text-sage-300'
        : 'text-charcoal/60 dark:text-cream-100/60 hover:bg-black/[0.04] dark:hover:bg-white/[0.05]',
    )

  return (
    <div className="min-h-screen bg-paper dark:bg-[#171A18] text-charcoal dark:text-cream-100">
      {/* Desktop sidebar */}
      <aside className="hidden md:flex fixed inset-y-0 left-0 w-60 flex-col border-r border-black/[0.05] dark:border-white/[0.06] bg-cream/60 dark:bg-[#1B1F1D]/80 backdrop-blur-xl z-30">
        <div className="flex items-center gap-2.5 px-5 h-16 border-b border-black/[0.05] dark:border-white/[0.06]">
          <div className="w-9 h-9 rounded-xl bg-sage-500 flex items-center justify-center text-white font-serif font-bold text-lg">F</div>
          <div>
            <p className="font-bold text-charcoal dark:text-cream-100 leading-tight">Finora</p>
            <p className="text-[10px] text-charcoal/45 dark:text-cream-100/45">Budget & Expense Tracker</p>
          </div>
        </div>
        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {NAV.map(n => (
            <NavLink key={n.to} to={n.to} end={n.to === '/'} className={navLinkCls}>
              <DynIcon name={n.icon} size={18} />
              {n.label}
            </NavLink>
          ))}
        </nav>
        <div className="p-4 border-t border-black/[0.05] dark:border-white/[0.06]">
          <button
            onClick={() => openTxModal()}
            className="w-full py-2.5 rounded-xl bg-sage-500 hover:bg-sage-600 text-white text-sm font-semibold transition-colors"
          >
            + Add Transaction
          </button>
        </div>
      </aside>

      {/* Main */}
      <div className="md:pl-60 pb-24 md:pb-8">
        {/* Top bar (mobile) */}
        <header className="md:hidden sticky top-0 z-20 bg-paper/80 dark:bg-[#171A18]/80 backdrop-blur-xl border-b border-black/[0.05] dark:border-white/[0.06]">
          <div className="flex items-center justify-between px-4 h-14">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-sage-500 flex items-center justify-center text-white font-serif font-bold">F</div>
              <span className="font-bold">Finora</span>
            </div>
            <div className="text-right">
              <p className="text-[10px] text-charcoal/45 dark:text-cream-100/45 leading-none">Net this month</p>
              <p className={cn('text-sm font-bold leading-tight', income - expenses >= 0 ? 'text-sage-600 dark:text-sage-300' : 'text-[#E08E79]')}>
                {fmtMoney(income - expenses, currency, true)}
              </p>
            </div>
          </div>
        </header>

        <main className="px-4 sm:px-6 lg:px-8 py-5 max-w-6xl mx-auto">
          <Outlet />
        </main>
      </div>

      {/* Mobile bottom nav */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 z-30 bg-cream/90 dark:bg-[#1B1F1D]/90 backdrop-blur-xl border-t border-black/[0.06] dark:border-white/[0.08]" style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}>
        <div className="flex items-center justify-around h-16">
          {MOBILE_NAV.map(to => {
            const item = NAV.find(x => x.to === to)!
            return (
              <NavLink
                key={to}
                to={to}
                end={to === '/'}
                className={({ isActive }) => cn('flex flex-col items-center gap-0.5 py-1.5 px-3 rounded-xl transition-colors', isActive ? 'text-sage-600 dark:text-sage-300' : 'text-charcoal/40 dark:text-cream-100/40')}
              >
                <DynIcon name={item.icon} size={20} />
                <span className="text-[10px] font-medium">{item.label}</span>
              </NavLink>
            )
          })}
        </div>
      </nav>

      {/* Mobile FAB */}
      {pathname !== '/transactions' && (
        <button
          onClick={() => openTxModal()}
          className="md:hidden fixed bottom-20 right-4 z-30 w-14 h-14 rounded-2xl bg-sage-500 text-white shadow-pop flex items-center justify-center active:scale-95 transition-transform"
          aria-label="Add transaction"
        >
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none"><path d="M12 5v14M5 12h14" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"/></svg>
        </button>
      )}
    </div>
  )
}
