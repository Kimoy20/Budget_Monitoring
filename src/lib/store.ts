import type {
  AppData, Category, GoalContribution, Recurring, SavingsGoal,
  Settings, Transaction, TxType,
} from '../types'
import { todayISO, uid } from './utils'

const KEY = 'finora-data-v1'

export const DEFAULT_CATEGORIES: Category[] = [
  { id: 'food', name: 'Food & Dining', type: 'expense', color: '#F2C6B4', icon: 'UtensilsCrossed' },
  { id: 'transport', name: 'Transportation', type: 'expense', color: '#A9C4D8', icon: 'Car' },
  { id: 'shopping', name: 'Shopping', type: 'expense', color: '#C9B8D9', icon: 'ShoppingBag' },
  { id: 'groceries', name: 'Groceries', type: 'expense', color: '#9CC5A1', icon: 'ShoppingCart' },
  { id: 'bills', name: 'Bills & Utilities', type: 'expense', color: '#E8A87C', icon: 'Receipt' },
  { id: 'entertainment', name: 'Entertainment', type: 'expense', color: '#D9A5A0', icon: 'Clapperboard' },
  { id: 'health', name: 'Health', type: 'expense', color: '#8FBFB0', icon: 'HeartPulse' },
  { id: 'education', name: 'Education', type: 'expense', color: '#B5C99A', icon: 'GraduationCap' },
  { id: 'travel', name: 'Travel', type: 'expense', color: '#7FB5D5', icon: 'Plane' },
  { id: 'personal', name: 'Personal Care', type: 'expense', color: '#D8B4C4', icon: 'Sparkles' },
  { id: 'salary', name: 'Salary', type: 'income', color: '#8BAF9C', icon: 'Briefcase' },
  { id: 'freelance', name: 'Freelance', type: 'income', color: '#A9C4D8', icon: 'Laptop' },
  { id: 'business', name: 'Business', type: 'income', color: '#6E9380', icon: 'Store' },
  { id: 'allowance', name: 'Allowance', type: 'income', color: '#F2C6B4', icon: 'HandCoins' },
  { id: 'investments', name: 'Investments', type: 'income', color: '#B5C99A', icon: 'TrendingUp' },
  { id: 'gifts', name: 'Gifts', type: 'income', color: '#D9A5A0', icon: 'Gift' },
  { id: 'other-exp', name: 'Other', type: 'expense', color: '#9AA39E', icon: 'CircleEllipsis' },
  { id: 'other-inc', name: 'Other', type: 'income', color: '#9AA39E', icon: 'CircleEllipsis' },
]

const DEFAULT_SETTINGS: Settings = {
  name: 'there',
  currency: 'PHP',
  theme: 'system',
  monthlyBudget: 30000,
  notifications: {
    dailyReminder: false,
    weeklySummary: true,
    budgetWarnings: true,
    goalReminders: true,
    recurringBills: true,
  },
}

function seed(): AppData {
  const cats = DEFAULT_CATEGORIES.map(c => ({ ...c }))
  const txs: Transaction[] = []
  const now = new Date()
  const mk = (type: TxType, amount: number, description: string, categoryId: string, daysAgo: number, paymentMethod = 'Card') => {
    const d = new Date(now)
    d.setDate(d.getDate() - daysAgo)
    txs.push({
      id: uid(), type, amount, description, categoryId,
      date: d.toISOString().slice(0, 10), paymentMethod,
      createdAt: d.toISOString(),
    })
  }
  // Income this month
  mk('income', 45000, 'Monthly Salary', 'salary', 5, 'Bank Transfer')
  mk('income', 3500, 'Freelance Project', 'freelance', 12)
  mk('income', 800, 'Birthday Gift', 'gifts', 20, 'Cash')
  // Expenses spread over past ~45 days
  const exp: [string, string, number][] = [
    ['Grocery run – SM Megamall', 'groceries', 2450],
    ['Lunch with team', 'food', 380],
    ['Grab ride to office', 'transport', 120],
    ['Electricity bill', 'bills', 1850],
    ['Netflix subscription', 'entertainment', 249],
    ['Pharmacy – vitamins', 'health', 560],
    ['Coffee & pastry', 'food', 180],
    ['Gas refill', 'transport', 700],
    ['Online shopping – shoes', 'shopping', 3200],
    ['Internet bill', 'bills', 1299],
    ['Movie night', 'entertainment', 450],
    ['Water bill', 'bills', 480],
    ['Weekend groceries', 'groceries', 1820],
    ['Bookstore purchase', 'education', 890],
    ['Manicure & skincare', 'personal', 650],
    ['Lunch delivery', 'food', 310],
    ['Jeepney fares', 'transport', 60],
    ['Streaming music', 'entertainment', 149],
    ['Rice & household', 'groceries', 1240],
    ['Fuel top-up', 'transport', 600],
    ['Dinner out', 'food', 920],
  ]
  exp.forEach(([desc, cat, amt], i) => mk('expense', amt, desc, cat, i * 2 + 1, i % 3 === 0 ? 'Cash' : 'Card'))

  const goals: SavingsGoal[] = [
    { id: uid(), name: 'Emergency Fund', target: 100000, saved: 42000, deadline: addMonthsISO(6), color: '#8BAF9C', icon: 'Shield', createdAt: now.toISOString() },
    { id: uid(), name: 'New Phone', target: 35000, saved: 15000, color: '#A9C4D8', icon: 'Smartphone', createdAt: now.toISOString() },
    { id: uid(), name: 'Vacation Fund', target: 50000, saved: 8000, deadline: addMonthsISO(9), color: '#F2C6B4', icon: 'Palmtree', createdAt: now.toISOString() },
  ]
  const contributions: GoalContribution[] = [
    { id: uid(), goalId: goals[0].id, amount: 20000, date: addDaysISO(-30), note: 'Initial deposit' },
    { id: uid(), goalId: goals[0].id, amount: 22000, date: addDaysISO(-3) },
    { id: uid(), goalId: goals[1].id, amount: 10000, date: addDaysISO(-15) },
    { id: uid(), goalId: goals[1].id, amount: 5000, date: addDaysISO(-2) },
    { id: uid(), goalId: goals[2].id, amount: 8000, date: addDaysISO(-10) },
  ]
  const recurring: Recurring[] = [
    { id: uid(), type: 'expense', amount: 1299, description: 'Internet subscription', categoryId: 'bills', frequency: 'monthly', nextDate: firstOfNextMonth(), active: true, createdAt: now.toISOString() },
    { id: uid(), type: 'expense', amount: 249, description: 'Netflix subscription', categoryId: 'entertainment', frequency: 'monthly', nextDate: firstOfNextMonth(), active: true, createdAt: now.toISOString() },
    { id: uid(), type: 'income', amount: 45000, description: 'Monthly Salary', categoryId: 'salary', frequency: 'monthly', nextDate: '2026-12-01', active: true, createdAt: now.toISOString() },
  ]
  return {
    transactions: txs,
    categories: cats,
    budgets: [
      { id: uid(), categoryId: 'overall', amount: 30000 },
      { id: uid(), categoryId: 'food', amount: 5000 },
      { id: uid(), categoryId: 'groceries', amount: 8000 },
      { id: uid(), categoryId: 'transport', amount: 3000 },
      { id: uid(), categoryId: 'bills', amount: 5000 },
      { id: uid(), categoryId: 'shopping', amount: 4000 },
      { id: uid(), categoryId: 'entertainment', amount: 1500 },
    ],
    goals,
    contributions,
    recurring,
    settings: DEFAULT_SETTINGS,
  }
}

function addDaysISO(n: number) {
  const d = new Date(); d.setDate(d.getDate() + n); return d.toISOString().slice(0, 10)
}
function addMonthsISO(n: number) {
  const d = new Date(); d.setMonth(d.getMonth() + n); return d.toISOString().slice(0, 10)
}
function firstOfNextMonth() {
  const d = new Date(); d.setMonth(d.getMonth() + 1); d.setDate(1); return d.toISOString().slice(0, 10)
}

export function loadData(): AppData {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) {
      const d = seed()
      localStorage.setItem(KEY, JSON.stringify(d))
      return d
    }
    const data = JSON.parse(raw) as AppData
    // migrate: ensure settings fields exist
    data.settings = { ...DEFAULT_SETTINGS, ...data.settings, notifications: { ...DEFAULT_SETTINGS.notifications, ...data.settings?.notifications } }
    return processRecurring(data)
  } catch {
    const d = seed()
    localStorage.setItem(KEY, JSON.stringify(d))
    return d
  }
}

function saveData(data: AppData) {
  localStorage.setItem(KEY, JSON.stringify(data))
}

function advanceDate(date: string, freq: Recurring['frequency']): string {
  const d = new Date(date + 'T00:00:00')
  if (freq === 'daily') d.setDate(d.getDate() + 1)
  else if (freq === 'weekly') d.setDate(d.getDate() + 7)
  else d.setMonth(d.getMonth() + 1)
  return d.toISOString().slice(0, 10)
}

// Materialize recurring transactions whose nextDate has arrived (up to today)
function processRecurring(data: AppData): AppData {
  const today = todayISO()
  let changed = false
  const txs = [...data.transactions]
  const recs = data.recurring.map(r => {
    if (!r.active) return r
    let next = r.nextDate
    const newTxs: Transaction[] = []
    let guard = 0
    while (next <= today && guard < 400) {
      newTxs.push({
        id: uid(), type: r.type, amount: r.amount, description: r.description,
        categoryId: r.categoryId, date: next, paymentMethod: r.paymentMethod,
        recurringId: r.id, createdAt: new Date().toISOString(),
      })
      next = advanceDate(next, r.frequency)
      guard++
      changed = true
    }
    if (newTxs.length) txs.push(...newTxs)
    return next === r.nextDate ? r : { ...r, nextDate: next }
  })
  if (changed) {
    data = { ...data, transactions: txs, recurring: recs }
    saveData(data)
  }
  return data
}

// ---------- derived selectors ----------

export function txInMonth(tx: Transaction, month: string) {
  return tx.date.startsWith(month)
}

export function monthStats(data: AppData, month: string) {
  const txs = data.transactions.filter(t => txInMonth(t, month))
  const income = txs.filter(t => t.type === 'income').reduce((s, t) => s + t.amount, 0)
  const expenses = txs.filter(t => t.type === 'expense').reduce((s, t) => s + t.amount, 0)
  return { income, expenses, net: income - expenses, count: txs.length }
}

export function spentByCategory(data: AppData, month: string) {
  const map = new Map<string, number>()
  for (const t of data.transactions) {
    if (t.type === 'expense' && txInMonth(t, month)) {
      map.set(t.categoryId, (map.get(t.categoryId) ?? 0) + t.amount)
    }
  }
  return map
}

export function dailyTotals(data: AppData, month: string) {
  const map = new Map<string, number>()
  for (const t of data.transactions) {
    if (t.type === 'expense' && txInMonth(t, month)) {
      map.set(t.date, (map.get(t.date) ?? 0) + t.amount)
    }
  }
  return map
}

export function spentForCategory(data: AppData, month: string, categoryId: string) {
  return data.transactions
    .filter(t => t.type === 'expense' && txInMonth(t, month) && t.categoryId === categoryId)
    .reduce((s, t) => s + t.amount, 0)
}

export function categoryById(data: AppData, id: string) {
  return data.categories.find(c => c.id === id)
}

export function exportCSV(data: AppData): string {
  const rows = [['Date', 'Type', 'Category', 'Description', 'Amount', 'Payment Method', 'Note']]
  const sorted = [...data.transactions].sort((a, b) => b.date.localeCompare(a.date))
  for (const t of sorted) {
    const cat = data.categories.find(c => c.id === t.categoryId)?.name ?? ''
    rows.push([t.date, t.type, cat, `"${t.description.replace(/"/g, '""')}"`, t.amount.toFixed(2), t.paymentMethod ?? '', `"${(t.note ?? '').replace(/"/g, '""')}"`])
  }
  return rows.map(r => r.join(',')).join('\n')
}

export function downloadCSV(data: AppData) {
  const blob = new Blob([exportCSV(data)], { type: 'text/csv' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `finora-transactions-${todayISO()}.csv`
  a.click()
  URL.revokeObjectURL(url)
}
