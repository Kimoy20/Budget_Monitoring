export function cn(...inputs: (string | false | null | undefined)[]) {
  return inputs.filter(Boolean).join(' ')
}

export const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36)

export const todayISO = () => new Date().toISOString().slice(0, 10)

export const fmtDate = (iso: string) =>
  new Date(iso + 'T00:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })

export const fmtDateShort = (iso: string) =>
  new Date(iso + 'T00:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric' })

export const monthKey = (iso: string) => iso.slice(0, 7)

export const currentMonthKey = () => todayISO().slice(0, 7)

export const CURRENCIES: Record<string, { symbol: string; locale: string }> = {
  PHP: { symbol: '₱', locale: 'en-PH' },
  USD: { symbol: '$', locale: 'en-US' },
  EUR: { symbol: '€', locale: 'en-EU' },
  GBP: { symbol: '£', locale: 'en-GB' },
  JPY: { symbol: '¥', locale: 'ja-JP' },
  SGD: { symbol: 'S$', locale: 'en-SG' },
  AUD: { symbol: 'A$', locale: 'en-AU' },
}

export function fmtMoney(amount: number, currency = 'PHP', compact = false) {
  const c = CURRENCIES[currency] ?? CURRENCIES.USD
  return new Intl.NumberFormat(c.locale, {
    style: 'currency',
    currency,
    notation: compact ? 'compact' : 'standard',
    maximumFractionDigits: compact ? 1 : 2,
  }).format(amount)
}

export function fmtMoneyPlain(amount: number, currency = 'PHP') {
  const c = CURRENCIES[currency] ?? CURRENCIES.USD
  return new Intl.NumberFormat(c.locale, { style: 'currency', currency }).format(amount)
}

export const PAYMENT_METHODS = ['Cash', 'Card', 'Bank Transfer', 'GCash', 'Maya', 'Other']
