# Finora – Personal Budget & Expense Tracker

A premium, mobile-first Progressive Web App for tracking expenses, managing budgets, growing savings, and understanding spending habits.

## Features

- **Dashboard** — balance overview, monthly stats, savings progress, spending charts, recent transactions
- **Expense & Income tracking** — full CRUD, custom categories with icons/colors, search, filters, sorting
- **Budgets** — overall + per-category monthly budgets with 75%/90%/over-budget alerts
- **Savings Goals** — targets, deadlines, contributions, progress rings
- **Reports** — daily/weekly/monthly/yearly analytics, income vs expenses, category breakdown, savings rate
- **Calendar view** — daily spending totals and per-day transaction detail
- **Recurring transactions** — daily/weekly/monthly auto-logging for bills, subscriptions, salary
- **Settings** — profile, 7 currencies (₱ default), light/dark/system theme, notification preferences, CSV export
- **PWA** — installable on Android & iOS, offline support via service worker

## Tech Stack

React 19 · TypeScript · Vite · Tailwind CSS · Recharts · vite-plugin-pwa

Data is persisted locally in the browser (localStorage) with realistic demo data seeded on first launch.

## Getting Started

```bash
npm install
npm run dev
```

## Production Build

```bash
npm run build
npm run preview
```

## Install as an App

- **Android (Chrome):** menu → *Add to Home screen* / *Install app*
- **iPhone (Safari):** Share → *Add to Home Screen*
