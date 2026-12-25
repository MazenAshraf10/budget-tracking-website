# Budget Tracking Website

HCI course project (Team 8) — a web app that helps users track their income, expenses, monthly budgets and savings goals.

Built with **Angular 22** (NgModule-based), **json-server** as a REST API, **Chart.js** and **Angular Material**. The UI prototype was designed in **Axure RP 9**.

## Features

| Page | What it does |
|------|--------------|
| Register / Login | Create an account and log in (protected routes with an auth guard) |
| Dashboard | Monthly income, expenses and balance, charts by category and by month, goals progress |
| Income | Add, edit, delete and search income sources |
| Expenses | Add, edit, delete expenses by category, mark them as recurring, filter |
| Budgets | Create a monthly budget with categories and limits, spent vs limit |
| Goals | Set savings goals and track progress |
| Reports | Income vs expenses, budget variance and savings progress for any month |

## Project structure

```
budget-tracker/   Angular application
  db.json         Data used by json-server
  src/app/
    pages/        The 8 pages (login, register, dashboard, income, expenses, budgets, goals, reports)
    services/     HTTP services (GET, POST, PUT, DELETE) and report calculations
    shared/       Reusable components (navbar, summary card, chart, progress bar) and a custom pipe
    models/       TypeScript interfaces
    guards/       Route guard
prototype/        Axure RP 9 prototype (.rp file, HTML export and screenshots)
```

## How to run

Requirements: **Node.js 22.22.3+ or 24.15+**

```bash
cd budget-tracker
npm install
```

Then run these in **two terminals**:

```bash
npm run api     # json-server on http://localhost:3000
```

```bash
npm start       # Angular app on http://localhost:4200
```

Demo account: `demo@budget.com` / `demo1234`

## Prototype

Open `prototype/BudgetTracker.rp` in Axure RP 9, or open `prototype/html/login.html` in the browser (or run `node prototype/serve-prototype.js` and go to `http://localhost:5050/login.html`). Screenshots are in `prototype/screenshots/`.
