import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { AppProvider, useApp } from './context/AppContext'
import Layout from './components/Layout'
import TransactionForm from './components/TransactionForm'
import AuthScreen from './components/AuthScreen'
import Dashboard from './pages/Dashboard'
import Transactions from './pages/Transactions'
import CalendarPage from './pages/CalendarPage'
import Budgets from './pages/Budgets'
import Goals from './pages/Goals'
import Reports from './pages/Reports'
import Recurring from './pages/Recurring'
import Settings from './pages/Settings'

function Gate({ children }: { children: React.ReactNode }) {
  const { authEnabled, authLoading, session } = useApp()
  if (authEnabled && authLoading) {
    return (
      <div className="min-h-screen bg-paper dark:bg-[#171A18] flex items-center justify-center">
        <div className="w-10 h-10 rounded-xl bg-sage-500 animate-pulse" />
      </div>
    )
  }
  if (authEnabled && !session) return <AuthScreen />
  return <>{children}</>
}

export default function App() {
  return (
    <AppProvider>
      <Gate>
        <BrowserRouter>
          <Routes>
            <Route element={<Layout />}>
              <Route index element={<Dashboard />} />
              <Route path="transactions" element={<Transactions />} />
              <Route path="calendar" element={<CalendarPage />} />
              <Route path="budgets" element={<Budgets />} />
              <Route path="goals" element={<Goals />} />
              <Route path="reports" element={<Reports />} />
              <Route path="recurring" element={<Recurring />} />
              <Route path="settings" element={<Settings />} />
            </Route>
          </Routes>
          <TransactionForm />
        </BrowserRouter>
      </Gate>
    </AppProvider>
  )
}
