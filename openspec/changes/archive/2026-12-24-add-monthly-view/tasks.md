# Tasks

## 1. Month logic (`lib/expenses.ts`)

- [x] 1.1 Add `MonthKey`, `monthOf`, `currentMonth`, `shiftMonth`, `formatMonth`, and `expensesInMonth`, and factor `localISODate(ms)` out of `todayLocalISODate`. Verify with unit tests: `monthOf("2026-12-20")` → `"2026-12"`; `shiftMonth("2026-01", -1)` → `"2025-12"` and `shiftMonth("2025-12", 1)` → `"2026-01"`; `formatMonth("2026-12")` → `"December 2026"`, with the same result under a non-UTC `TZ`; `expensesInMonth` keeps only that month (11-30 vs 12-01 boundary); `currentMonth` with fake timers set to 2026-12-24 → `"2026-12"`
- [x] 1.2 Extend `validateExpenseInput(input, today = todayLocalISODate())` to reject `date > today` with "Date cannot be in the future." Verify with unit tests: today 2026-12-24 rejects 2026-12-25 with a date error, accepts 2026-12-24 and 2025-01-01, and all existing validation tests still pass

## 2. Loading saved data (`lib/expense-storage.ts`)

- [x] 2.1 In `loadExpenses`, give entries with an absent, `null`, or `""` date the local date of `createdAt` (or today when `createdAt` is not a finite number), and default an absent `createdAt` to `0`. Keep dropping a present-but-malformed `date` and other malformed fields, and keep future-dated entries unchanged. Write the normalized array back only when something changed. Verify with unit tests using the stubbed `localStorage` and fake timers: undated entry with `createdAt` on 2026-11-05 local → dated `2026-11-05`; undated entry without `createdAt` on 2026-12-24 → dated `2026-12-24`, still `2026-12-24` after advancing the clock and reloading; future-dated entry kept; `"20/12/2026"` still dropped; `setItem` called once on a migrating load and not at all on a clean load; existing storage tests still pass

## 3. UI (`components/expenses/`)

- [x] 3.1 Build `month-nav.tsx`: previous and next icon buttons with `aria-label`s "Previous month" / "Next month", and the month label in an `<h2 aria-live="polite">`. Take `month`, `canGoNext`, `onPrevious`, and `onNext` as props, and disable Next when `canGoNext` is false. Verify `npm run lint` passes
- [x] 3.2 Update `expense-list.tsx` to take the month label and show "No expenses in <Month Year> yet." as its empty state, and `expense-total.tsx` to label the total "Total for <Month Year>". Update `expense-form.tsx` to set `max` on the date input to today, recomputed on reset, with validation still reading the clock at submit time. Verify `npm run lint` passes
- [x] 3.3 Update `expense-tracker.tsx`: `selectedMonth` and `currentMonthKey` lazy state from `currentMonth()`, the list and total derived from `expensesInMonth(expenses, selectedMonth)`, previous/next handlers with the Next limit checked in the handler too, `handleAdd` switching to `monthOf(value.date)`, and layout order form → notice → month nav → total → list. Verify `npm run lint` and `npm run build` succeed with no `react-hooks` suppressions
- [x] 3.4 Update README.md to describe the month-by-month view, the no-future-dates rule, and that undated saved expenses get a date when loaded. Verify `npm test` and `npm run dev` still run as documented

## 4. End-to-end verification

- [x] 4.1 Run `npm run dev` and walk every scenario in specs/expense-tracking/spec.md in a browser with the clock fixed to 2026-12-24 local (Playwright `page.clock`). Cover: opens on "December 2026"; previous/next including the January → December year crossing; Next disabled at the current month; no lower limit; reload resets to the current month; adding a 2026-12-03 expense while on November switches to December; adding in the selected month stays put; future date rejected and today accepted; month-scoped list, empty state, and total (11-30 vs 12-01); new-month-empty with history intact (clock on 2026-12-01); persistence of adds and deletes; corrupt storage; seeded undated entries (with and without `createdAt`) placed in the right month and still dated the same after reloading on a later clock; a seeded future-dated entry invisible but still in storage. Verify there are no hydration or console errors

## Workflow follow-up

- Archive the change after review with the openspec archive workflow.
