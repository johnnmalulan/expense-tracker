# Expense Tracker

A small web app for recording what you spend. You can:

- add an expense with a description, an amount, and a date
- see every expense, newest date first
- delete an expense
- see the total of all expenses, which updates as you add or delete

## Where your data lives

Expenses are saved only in your browser's `localStorage`, under the key `expense-tracker:expenses:v1`. There is no server or account. Your data stays in the browser where you entered it: it does not sync to other browsers or devices, and you lose it if you clear site data or use a private window.

## Development

Requires Node.js 22.12 or a newer LTS release.

```bash
npm install
npm run dev     # start the dev server at http://localhost:3000
npm test        # run the unit tests (Vitest)
```

Other scripts: `npm run lint`, `npm run build`, `npm start`.

## Project layout

- `lib/expenses.ts`: expense model, validation, sorting, totals, and formatting (pure functions)
- `lib/expense-storage.ts`: loading and saving expenses in `localStorage`
- `components/expenses/`: the tracker UI (form, list, total)
- `app/page.tsx`: the page that renders the tracker
