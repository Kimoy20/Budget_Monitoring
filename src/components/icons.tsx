import {
  UtensilsCrossed, Car, ShoppingBag, ShoppingCart, Receipt, Clapperboard, HeartPulse,
  GraduationCap, Plane, Sparkles, Briefcase, Laptop, Store, HandCoins, TrendingUp,
  Gift, CircleEllipsis, Shield, Smartphone, Palmtree, Wallet, PiggyBank, Calendar,
  BarChart3, Settings, ArrowLeftRight, Search, Trash2, Pencil, X, ChevronLeft,
  ChevronRight, Download, Bell, Sun, Moon, Monitor, Check, TrendingDown,
  Repeat, Target, Landmark, Coffee, type LucideIcon,
} from 'lucide-react'

const MAP: Record<string, LucideIcon> = {
  UtensilsCrossed, Car, ShoppingBag, ShoppingCart, Receipt, Clapperboard, HeartPulse,
  GraduationCap, Plane, Sparkles, Briefcase, Laptop, Store, HandCoins, TrendingUp,
  Gift, CircleEllipsis, Shield, Smartphone, Palmtree, Wallet, PiggyBank, Calendar,
  BarChart3, Settings, ArrowLeftRight, Search, Trash2, Pencil, X, ChevronLeft,
  ChevronRight, Download, Bell, Sun, Moon, Monitor, Check, TrendingDown,
  Repeat, Target, Landmark, Coffee,
}

export const ICON_CHOICES = Object.keys(MAP)

export function DynIcon({ name, size = 18, className, style }: { name: string; size?: number; className?: string; style?: React.CSSProperties }) {
  const I = MAP[name] ?? CircleEllipsis
  return <I size={size} className={className} style={style} />
}
