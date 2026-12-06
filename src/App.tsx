import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { AppProvider } from './context/AppContext'
import Layout from './components/Layout'
import TransactionForm from './components/TransactionForm'
import Dashboard from './pages/Dashboard'
import Transactions from './pages/Transactions'
import CalendarPage from './pages/CalendarPage'
import Budgets from './pages/Budgets'
import Goals from './pages/Goals'
import Reports from './pages/Reports'
import Recurring from './pages/Recurring'
import Settings from './pages/Settings'

export default function App() {
  return (
    <AppProvider>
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
    </AppProvider>
  )
}
