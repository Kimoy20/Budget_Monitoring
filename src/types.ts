export type TxType = 'expense' | 'income'

export interface Category {
  id: string
  name: string
  type: TxType | 'both'
  color: string
  icon: string // lucide icon key
  custom?: boolean
}

export interface Transaction {
  id: string
  type: TxType
  amount: number
  description: string
  categoryId: string
  date: string // ISO yyyy-mm-dd
  paymentMethod?: string
  note?: string
  recurringId?: string
  createdAt: string
}

export interface Budget {
  id: string
  categoryId: string | 'overall'
  amount: number // monthly limit
}

export interface SavingsGoal {
  id: string
  name: string
  target: number
  saved: number
  deadline?: string
  color: string
  icon: string
  createdAt: string
}

export interface GoalContribution {
  id: string
  goalId: string
  amount: number
  date: string
  note?: string
}

export interface Recurring {
  id: string
  type: TxType
  amount: number
  description: string
  categoryId: string
  frequency: 'daily' | 'weekly' | 'monthly'
  paymentMethod?: string
  nextDate: string
  active: boolean
  createdAt: string
}

export interface Settings {
  name: string
  currency: string
  theme: 'light' | 'dark' | 'system'
  monthlyBudget: number
  notifications: {
    dailyReminder: boolean
    weeklySummary: boolean
    budgetWarnings: boolean
    goalReminders: boolean
    recurringBills: boolean
  }
}

export interface AppData {
  transactions: Transaction[]
  categories: Category[]
  budgets: Budget[]
  goals: SavingsGoal[]
  contributions: GoalContribution[]
  recurring: Recurring[]
  settings: Settings
}
