# Expense Tracker

A small web app for recording what you spend, one month at a time. You can:

- add an expense with a description, an amount, and a date (today by default; dates in the future aren't allowed)
- see the selected month's expenses, newest date first, and that month's total
- step to the previous or next month (back as far as you like, forward up to the current month)
- delete an expense
- switch between Light, Dark, and System appearance from the button in the header

The app opens on the current month. An expense's date decides which month it belongs to, so a new month starts empty while earlier months stay saved. Adding an expense dated in another month switches to that month.

## Where your data lives

Expenses are saved only in your browser's `localStorage`, under the key `expense-tracker:expenses:v1`. There is no server or account. Your data stays in the browser where you entered it: it does not sync to other browsers or devices, and you lose it if you clear site data or use a private window.

The appearance follows your operating system's light or dark setting until you pick Light or Dark. Your choice is kept in this browser under `expense-tracker:theme`, separate from your expenses.

If saved data from an older version has an expense with no date, the app gives it the date the expense was created (or today, if that isn't known) when it loads, and saves that date.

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
