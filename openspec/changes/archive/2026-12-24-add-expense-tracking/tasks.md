# Tasks

## 1. Test setup

- [x] 1.1 Look up current Vitest setup docs, add Vitest as a dev dependency, add a `test` script (`vitest run`) to package.json, and configure the `@/` path alias; verify `npm test` runs and exits cleanly with a trivial placeholder test

## 2. Expense domain logic (`lib/expenses.ts`)

- [x] 2.1 Define the `Expense` type and `validateExpenseInput` (trimmed non-empty description; amount matching `^\d+(\.\d{1,2})?$` and > 0, parsed to integer cents without float math; required date) returning per-field errors; verify with unit tests covering every validation scenario in the spec (empty/whitespace description, `0`, `-5`, `1.234`, missing date, and `4.5` → 450 cents)
- [x] 2.2 Implement `createExpense` (assigns `id` and `createdAt`) and `sortExpenses` (date desc, then `createdAt` desc); verify with unit tests for the "ordered by date descending" and "same-date tie broken by entry order" scenarios
- [x] 2.3 Implement `totalCents`, `formatCents` (2 fraction digits, grouping), and `todayLocalISODate`; verify with unit tests: 450 + 1225 → `16.75`, empty → `0.00`, 10 + 20 → `0.30`, 123450 → `1,234.50`, and today's local date in `YYYY-MM-DD`

## 3. Persistence (`lib/expense-storage.ts`)

- [x] 3.1 Implement `loadExpenses` / `saveExpenses` against key `expense-tracker:expenses:v1`; `loadExpenses` returns `[]` for missing, unparsable, or non-array data and drops malformed entries; `saveExpenses` catches storage errors and reports failure; verify with unit tests using a stubbed `localStorage` (round-trip, corrupt JSON, wrong shape, mixed valid/invalid entries, throwing `setItem`)

## 4. UI components (`components/expenses/`)

- [x] 4.1 Build `expense-form.tsx` with `Label`/`Input`/`Button`: description, amount (`inputMode="decimal"`), date (defaults to today), per-field error messages, clears fields and resets date to today on successful submit; verify `npm run lint` passes
- [x] 4.2 Build `expense-list.tsx` using `Table` with description, date, amount, and an accessible delete button per row (`aria-label` includes the description), plus an empty-state message; verify `npm run lint` passes
- [x] 4.3 Build `expense-total.tsx` using `Card` to show the formatted total; verify `npm run lint` passes
- [x] 4.4 Build the client `expense-tracker.tsx`: `use(browser(...))`, `useState(() => loadExpenses())`, add/delete handlers that update state and call `saveExpenses`, an inline notice when saving fails, and the list rendered via `sortExpenses`; verify `npm run lint` passes with no `react-hooks` suppressions

## 5. Page wiring

- [x] 5.1 Replace the starter content in `app/page.tsx` with a heading plus `<Suspense>` (skeleton fallback) wrapping `ExpenseTracker`, and update `metadata` in `app/layout.tsx` to the app's title/description; remove now-unused starter imports; verify `npm run lint` and `npm run build` succeed
- [x] 5.2 Update README.md with what the app does, that data is stored only in the browser, and the `dev`/`test` commands; verify the documented commands run as written

## 6. End-to-end verification

- [x] 6.1 Run `npm run dev` and walk every scenario in specs/expense-tracking/spec.md in the browser: add valid expense, each validation error, newest-first ordering and same-date tie-break, delete, total updates (including 0.10 + 0.20 → 0.30), refresh persistence of adds and deletes, and corrupt storage (set the key to `not json` in devtools, reload, page shows empty list); verify no hydration or console errors appear

## Workflow follow-up

- Archive the change after review with the openspec archive workflow.
