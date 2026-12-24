# Design

## Context

See proposal.md for motivation and specs/expense-tracking/spec.md for required behavior.

Current state that shapes the approach:
- `Expense.date` is already a local calendar date string, `"YYYY-MM-DD"`, so an expense's month is its first seven characters, and comparing those strings gives chronological order.
- `ExpenseTracker` renders only in the browser: it calls `use(browser())` inside `<Suspense>` and loads state with a lazy `useState(() => loadExpenses())`. Anything it initializes from the clock or `localStorage` therefore can't cause a hydration mismatch.
- `eslint-config-next@16` enables the React Hooks v7 rules, so state can't be set from a mount effect, and render must stay pure.
- `loadExpenses` currently drops any entry without a valid `YYYY-MM-DD` date or a numeric `createdAt`.
- Money is integer cents. `formatCents` uses `Intl.NumberFormat("en-US")`.

## Goals / Non-Goals

**Goals:**
- Keep month logic (month of a date, previous/next, labels, filtering, future-date check) in pure functions in `lib/`, unit-tested without a browser.
- Change nothing in the stored format and keep the same storage key, so data written by this version is still readable by the previous one.
- Pass `npm run lint` and `npm run build` with no rule suppressions.

**Non-Goals:**
- Putting the selected month in the URL or remembering it across reloads (the spec says it resets to the current month).
- Moving the selected month forward automatically if the tab stays open past midnight at month end.
- Locale-aware month names. Labels are fixed English, matching the existing `en-US` number formatting.

## Decisions

### 1. Month as a `"YYYY-MM"` string key
Represent a month as `"YYYY-MM"` (`type MonthKey = string`). Helpers in `lib/expenses.ts`:
- `monthOf(date)`: `date.slice(0, 7)`
- `currentMonth(today = todayLocalISODate())`
- `shiftMonth(month, delta)`: integer year/month arithmetic, so January minus one is December of the previous year
- `formatMonth(month)`: `Intl.DateTimeFormat("en-US", { month: "long", year: "numeric", timeZone: "UTC" })` applied to `Date.UTC(y, m - 1, 1)`, giving "December 2026"
- `expensesInMonth(expenses, month)`

*Why:* It matches the existing date format, comparison works on the strings directly, and nothing depends on time zones. Formatting the label in UTC from a UTC date avoids the label landing on a neighbouring month.
*Alternatives:* `Date` objects (time-zone shifts, mutable); a `{ year, month }` object (needs custom comparison and equality for no gain).

### 2. Selected month is component state, derived views on render
`ExpenseTracker` holds `selectedMonth` in `useState(() => currentMonth())` and `currentMonthKey` in `useState(() => currentMonth())`, both read once on mount. Each render computes `visible = sortExpenses(expensesInMonth(expenses, selectedMonth))` and `totalCents(visible)`. Add and delete still operate on the full array and save the full array, so other months are never touched.
- *Why:* Filtering is derived and never stored, so the existing write-through persistence stays unchanged. Reading the clock in lazy initializers keeps render pure for the React Hooks lint rules.
- *Alternatives:* a `?month=` search param (survives reload and is shareable, but the spec resets on reload and it adds routing work); per-month storage buckets (changes the stored format and complicates deletes).

### 3. Navigation limits
Previous is always enabled. Next is disabled when `selectedMonth >= currentMonthKey`; the handler checks the same condition, so going past the current month is impossible either way. There is no lower bound.

### 4. Adding switches to the expense's month
`handleAdd` saves the new expense, then sets `selectedMonth` to `monthOf(value.date)`. Because future dates are rejected, this never selects a month after the current one.

### 5. Future-date validation
`validateExpenseInput(input, today = todayLocalISODate())` rejects `date > today` (string comparison) with "Date cannot be in the future." Passing `today` in makes it testable. The form calls the validator in its submit handler, so the clock is read at submit time, not when the form mounted. The date input also gets `max={today}` so the native picker greys out future days. That is only a hint: validation is the rule that enforces it.

### 6. Loading undated and future-dated saved expenses
`loadExpenses` normalizes entries before validating them:
- If `date` is absent, `null`, or `""`: use the local date of `createdAt` when it is a finite number (`localISODate(ms)`, factored out of `todayLocalISODate`); otherwise use today.
- If `createdAt` is absent: use `0`, so it sorts after other expenses on the same day.
- A `date` that is present but not `YYYY-MM-DD`, and every other malformed field, still drops the entry, as today.
- Future-dated entries pass unchanged. They are filtered out of every month the user can select until their month arrives.

When normalization changed anything, `loadExpenses` writes the normalized array back with `saveExpenses`, as a best effort. This fixes a "today" fallback date permanently, so the expense doesn't drift to a new day on every load.
- *Why here:* the storage module owns the stored shape. Writing back inside `loadExpenses` keeps the component's lazy initializer free of side effects it would otherwise need. A second call finds nothing to fix and writes nothing, so it's safe even though React Strict Mode runs initializers twice.
- *Alternatives:* migrate in memory only (the "today" fallback would move every day); a versioned key `v2` with a migrator (unnecessary, since the shape doesn't change).

### 7. UI
- New `components/expenses/month-nav.tsx`: previous and next icon `Button`s (`ChevronLeft`/`ChevronRight`, `aria-label` "Previous month" / "Next month") around an `<h2 aria-live="polite">` with the month label. Next gets `disabled` at the current month.
- `ExpenseList` takes the month label for its empty state: "No expenses in December 2026 yet."
- `ExpenseTotal` is labelled "Total for December 2026".
- Layout order: form, save-failure notice, month navigation, total, list.

## Risks / Trade-offs

- [The tab stays open across a month boundary, so "current month" and the Next limit are stale until reload] → Accepted (Non-Goal). Validation still reads the clock at submit time, so future dates are still rejected correctly.
- [Future-dated saved expenses are invisible until their month comes] → Accepted, per the user's decision. They are not deleted, and the proposal states it.
- [Writing back the normalized data fails (quota, storage disabled)] → The in-memory list is still correct. An undated, no-`createdAt` entry may get a new "today" date on a later visit. That edge case is rare enough that no notice is shown.
- [Strict Mode runs the lazy initializer twice] → Normalization is idempotent, so the second run finds nothing to fix and doesn't write.
- [The `max` attribute and validation could disagree around midnight] → Validation is the rule that enforces it and reads the clock at submit time. The form resets `max` and the default date to today on each successful submit.

## Migration Plan

No deploy steps. The storage key and stored shape are unchanged. Normalized entries are ordinary valid expenses, so rolling back to the previous version reads them fine. Undated entries are the only data affected, and the previous version was already dropping them.
