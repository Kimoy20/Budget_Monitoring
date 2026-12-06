import { useState } from 'react'
import { useApp } from '../context/AppContext'
import { cn } from '../lib/utils'
import { Card, SectionTitle, Toggle, Modal, Field, inputCls } from '../components/ui'
import { DynIcon } from '../components/icons'
import { Download, RotateCcw, Smartphone, Share, Check } from 'lucide-react'
import { CURRENCIES } from '../lib/utils'

const NOTIF_ITEMS = [
  { key: 'dailyReminder', label: 'Daily expense reminder', desc: 'Nudge you to log expenses each day' },
  { key: 'weeklySummary', label: 'Weekly spending summary', desc: 'A recap of your week\'s spending' },
  { key: 'budgetWarnings', label: 'Budget warnings', desc: 'Alerts at 75%, 90% and 100% of budgets' },
  { key: 'goalReminders', label: 'Savings goal reminders', desc: 'Encouragement toward your goals' },
  { key: 'recurringBills', label: 'Upcoming recurring bills', desc: 'Reminders before bills are due' },
] as const

export default function Settings() {
  const { data, updateSettings, exportData, resetDemoData, authEnabled, session, signOut, syncing } = useApp()
  const s = data.settings
  const [showInstall, setShowInstall] = useState(false)
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null)
  const [installed, setInstalled] = useState(false)

  // capture install prompt
  if (typeof window !== 'undefined' && !(window as any).__finoraPromptHook) {
    (window as any).__finoraPromptHook = true
    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault()
      setDeferredPrompt(e)
    })
    window.addEventListener('appinstalled', () => setInstalled(true))
  }

  const install = async () => {
    if (deferredPrompt) {
      deferredPrompt.prompt()
      await deferredPrompt.userChoice
      setDeferredPrompt(null)
    } else setShowInstall(true)
  }

  return (
    <div className="space-y-4 max-w-2xl">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Settings</h1>
        <p className="text-sm text-charcoal/50 dark:text-cream-100/50">Profile, preferences & data</p>
      </div>

      {/* Account */}
      {authEnabled && (
        <Card>
          <SectionTitle>Account</SectionTitle>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-semibold">{session?.user?.email}</p>
              <p className="text-[11px] text-charcoal/45 dark:text-cream-100/45 flex items-center gap-1.5 mt-0.5">
                <span className={cn('w-1.5 h-1.5 rounded-full', syncing ? 'bg-[#D99A5B] animate-pulse' : 'bg-sage-500')} />
                {syncing ? 'Syncing…' : 'Cloud sync active'}
              </p>
            </div>
            <button onClick={() => signOut()} className="px-4 py-2 rounded-xl bg-black/[0.05] dark:bg-white/[0.08] text-sm font-semibold text-[#E08E79] hover:bg-[#E08E79]/10 transition-colors">
              Sign Out
            </button>
          </div>
        </Card>
      )}

      {/* Profile */}
      <Card>
        <SectionTitle>Profile</SectionTitle>
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-sage-500 text-white flex items-center justify-center text-xl font-bold">
            {(s.name || 'U').charAt(0).toUpperCase()}
          </div>
          <div className="flex-1">
            <Field label="Display name">
              <input className={inputCls} value={s.name} onChange={e => updateSettings({ name: e.target.value })} placeholder="Your name" />
            </Field>
          </div>
        </div>
      </Card>

      {/* Preferences */}
      <Card>
        <SectionTitle>Preferences</SectionTitle>
        <div className="space-y-4">
          <div>
            <p className="text-xs font-semibold text-charcoal/60 dark:text-cream-100/60 mb-2 uppercase tracking-wide">Currency</p>
            <div className="flex flex-wrap gap-2">
              {Object.keys(CURRENCIES).map(code => (
                <button key={code} onClick={() => updateSettings({ currency: code })} className={cn('px-3.5 py-2 rounded-xl text-sm font-semibold transition-all', s.currency === code ? 'bg-sage-500 text-white shadow-sm' : 'bg-black/[0.05] dark:bg-white/[0.07] text-charcoal/60 dark:text-cream-100/60')}>
                  {code} · {CURRENCIES[code].symbol}
                </button>
              ))}
            </div>
          </div>
          <div>
            <p className="text-xs font-semibold text-charcoal/60 dark:text-cream-100/60 mb-2 uppercase tracking-wide">Theme</p>
            <div className="flex gap-2">
              {(['light', 'dark', 'system'] as const).map(t => (
                <button key={t} onClick={() => updateSettings({ theme: t })} className={cn('flex-1 py-2.5 rounded-xl text-sm font-semibold capitalize transition-all flex items-center justify-center gap-1.5', s.theme === t ? 'bg-sage-500 text-white shadow-sm' : 'bg-black/[0.05] dark:bg-white/[0.07] text-charcoal/60 dark:text-cream-100/60')}>
                  <DynIcon name={t === 'light' ? 'Sun' : t === 'dark' ? 'Moon' : 'Monitor'} size={15} /> {t}
                </button>
              ))}
            </div>
          </div>
          <Field label="Default monthly budget">
            <input className={inputCls} type="number" min="0" step="0.01" value={s.monthlyBudget} onChange={e => updateSettings({ monthlyBudget: parseFloat(e.target.value) || 0 })} />
          </Field>
        </div>
      </Card>

      {/* Notifications */}
      <Card>
        <SectionTitle>Notifications</SectionTitle>
        <div className="divide-y divide-black/[0.05] dark:divide-white/[0.06]">
          {NOTIF_ITEMS.map(n => (
            <div key={n.key} className="flex items-center justify-between py-3">
              <div className="pr-4">
                <p className="text-sm font-medium">{n.label}</p>
                <p className="text-[11px] text-charcoal/45 dark:text-cream-100/45">{n.desc}</p>
              </div>
              <Toggle on={s.notifications[n.key]} onChange={v => updateSettings({ notifications: { [n.key]: v } as typeof s.notifications })} />
            </div>
          ))}
        </div>
        <p className="text-[11px] text-charcoal/40 dark:text-cream-100/40 mt-3">Reminders appear on your device while the app is open. Enable browser notifications for full support.</p>
      </Card>

      {/* Install app */}
      <Card>
        <SectionTitle>Install App</SectionTitle>
        {installed ? (
          <p className="text-sm text-sage-600 dark:text-sage-300 font-medium flex items-center gap-2"><Check size={16} /> Finora is installed on this device.</p>
        ) : (
          <>
            <button onClick={install} className="w-full py-3 rounded-xl bg-sage-500 text-white font-semibold text-sm flex items-center justify-center gap-2 active:scale-[0.99] transition-transform">
              <Smartphone size={16} /> Install Finora
            </button>
            <div className="mt-4 space-y-2 text-xs text-charcoal/55 dark:text-cream-100/55">
              <p className="font-semibold text-charcoal/70 dark:text-cream-100/70">Android (Chrome):</p>
              <p>1. Open this page in Chrome → tap ⋮ menu → <strong>Add to Home screen</strong> / <strong>Install app</strong>.</p>
              <p className="font-semibold text-charcoal/70 dark:text-cream-100/70 pt-1">iPhone (Safari):</p>
              <p>1. Open in Safari → tap Share <Share size={11} className="inline" /> → <strong>Add to Home Screen</strong>.</p>
            </div>
          </>
        )}
      </Card>

      {/* Data */}
      <Card>
        <SectionTitle>Data</SectionTitle>
        <div className="space-y-2">
          <button onClick={exportData} className="w-full flex items-center justify-between p-3.5 rounded-xl bg-black/[0.03] dark:bg-white/[0.05] hover:bg-black/[0.05] dark:hover:bg-white/[0.08] transition-colors text-left">
            <span className="flex items-center gap-3 text-sm font-medium"><Download size={17} className="text-sage-600 dark:text-sage-300" /> Export transactions (CSV)</span>
            <span className="text-xs text-charcoal/40">{data.transactions.length} rows</span>
          </button>
          <button onClick={() => { if (confirm('Reset all data and restore the demo dataset?')) resetDemoData() }} className="w-full flex items-center gap-3 p-3.5 rounded-xl bg-black/[0.03] dark:bg-white/[0.05] hover:bg-black/[0.05] dark:hover:bg-white/[0.08] transition-colors text-left text-sm font-medium text-[#E08E79]">
            <RotateCcw size={17} /> Reset demo data
          </button>
        </div>
      </Card>

      <p className="text-center text-[11px] text-charcoal/35 dark:text-cream-100/35 pb-4">
        Finora · Your data is stored locally on this device.
      </p>

      <Modal open={showInstall} onClose={() => setShowInstall(false)} title="Install Finora">
        <div className="space-y-3 text-sm text-charcoal/65 dark:text-cream-100/65">
          <p><strong className="text-charcoal dark:text-cream-100">Android:</strong> Open Chrome menu (⋮) → "Add to Home screen" or "Install app".</p>
          <p><strong className="text-charcoal dark:text-cream-100">iPhone:</strong> Open in Safari → Share button → "Add to Home Screen".</p>
          <p className="text-xs text-charcoal/45">The install prompt will appear automatically when your browser supports it.</p>
        </div>
        <button onClick={() => setShowInstall(false)} className="w-full mt-4 py-2.5 rounded-xl bg-sage-500 text-white font-semibold text-sm">Got it</button>
      </Modal>
    </div>
  )
}
