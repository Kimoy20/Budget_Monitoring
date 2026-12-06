import type { ReactNode } from 'react'
import { cn } from '../lib/utils'

export function Card({ children, className, onClick }: { children: ReactNode; className?: string; onClick?: () => void }) {
  return (
    <div onClick={onClick} className={cn('bg-white dark:bg-charcoal/40 dark:bg-[#232826] rounded-2xl shadow-card border border-black/[0.04] dark:border-white/[0.06] p-4 sm:p-5', onClick && 'cursor-pointer active:scale-[0.99] transition-transform', className)}>
      {children}
    </div>
  )
}

export function SectionTitle({ children, right }: { children: ReactNode; right?: ReactNode }) {
  return (
    <div className="flex items-center justify-between mb-3">
      <h3 className="text-sm font-semibold text-charcoal dark:text-cream-100 tracking-tight">{children}</h3>
      {right}
    </div>
  )
}

export function ProgressBar({ value, max, color = '#8BAF9C', className, danger }: { value: number; max: number; color?: string; className?: string; danger?: boolean }) {
  const pct = max > 0 ? Math.min(100, (value / max) * 100) : 0
  return (
    <div className={cn('h-2 w-full rounded-full bg-black/[0.06] dark:bg-white/10 overflow-hidden', className)}>
      <div
        className={cn('h-full rounded-full transition-all duration-700 ease-out', danger && pct >= 100 && 'animate-pulse')}
        style={{ width: `${pct}%`, backgroundColor: danger && pct >= 90 ? '#E08E79' : color }}
      />
    </div>
  )
}

export function ProgressRing({ pct, size = 120, stroke = 10, color = '#8BAF9C', children }: { pct: number; size?: number; stroke?: number; color?: string; children?: ReactNode }) {
  const r = (size - stroke) / 2
  const c = 2 * Math.PI * r
  const clamped = Math.min(100, Math.max(0, pct))
  return (
    <div className="relative inline-flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} stroke="currentColor" strokeWidth={stroke} fill="none" className="text-black/[0.07] dark:text-white/10" />
        <circle
          cx={size / 2} cy={size / 2} r={r} stroke={color} strokeWidth={stroke} fill="none"
          strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - clamped / 100)}
          className="transition-all duration-700 ease-out"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">{children}</div>
    </div>
  )
}

export function EmptyState({ icon, title, subtitle, action }: { icon: ReactNode; title: string; subtitle?: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center justify-center py-10 text-center">
      <div className="w-14 h-14 rounded-2xl bg-sage-50 dark:bg-sage-500/10 flex items-center justify-center text-sage-600 dark:text-sage-300 mb-3">
        {icon}
      </div>
      <p className="font-semibold text-charcoal dark:text-cream-100">{title}</p>
      {subtitle && <p className="text-sm text-charcoal/50 dark:text-cream-100/50 mt-1 max-w-xs">{subtitle}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  )
}

export function Modal({ open, onClose, title, children, wide }: { open: boolean; onClose: () => void; title?: string; children: ReactNode; wide?: boolean }) {
  if (!open) return null
  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="absolute inset-0 bg-charcoal/40 backdrop-blur-sm" onClick={onClose} />
      <div className={cn(
        'relative w-full bg-cream dark:bg-[#1E2220] rounded-t-3xl sm:rounded-3xl shadow-pop max-h-[92vh] overflow-y-auto animate-slide-up',
        wide ? 'sm:max-w-2xl' : 'sm:max-w-md',
      )}>
        <div className="sticky top-0 bg-cream dark:bg-[#1E2220] flex items-center justify-between px-5 pt-5 pb-3 z-10">
          <h2 className="text-lg font-bold text-charcoal dark:text-cream-100">{title}</h2>
          <button onClick={onClose} className="w-8 h-8 rounded-full bg-black/[0.05] dark:bg-white/10 flex items-center justify-center text-charcoal dark:text-cream-100">
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none"><path d="M1 1l12 12M13 1L1 13" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/></svg>
          </button>
        </div>
        <div className="px-5 pb-8 pt-1">{children}</div>
      </div>
    </div>
  )
}

export function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="block mb-4">
      <span className="block text-xs font-semibold text-charcoal/60 dark:text-cream-100/60 mb-1.5 uppercase tracking-wide">{label}</span>
      {children}
    </label>
  )
}

export const inputCls = 'w-full rounded-xl border border-black/[0.08] dark:border-white/10 bg-white dark:bg-white/[0.05] px-3.5 py-2.5 text-sm text-charcoal dark:text-cream-100 placeholder:text-charcoal/30 dark:placeholder:text-cream-100/30 focus:outline-none focus:ring-2 focus:ring-sage-500/40 focus:border-sage-500 transition'

export function Toggle({ on, onChange }: { on: boolean; onChange: (v: boolean) => void }) {
  return (
    <button
      onClick={() => onChange(!on)}
      className={cn('relative w-11 h-6 rounded-full transition-colors duration-200', on ? 'bg-sage-500' : 'bg-black/15 dark:bg-white/15')}
      role="switch" aria-checked={on}
    >
      <span className={cn('absolute top-0.5 w-5 h-5 rounded-full bg-white shadow transition-all duration-200', on ? 'left-[22px]' : 'left-0.5')} />
    </button>
  )
}
