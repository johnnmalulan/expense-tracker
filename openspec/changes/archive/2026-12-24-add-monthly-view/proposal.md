# Proposal

## Why

The tracker shows every expense ever recorded in one list with one all-time total, so the list keeps growing and the total stops answering the question people actually ask: "how much have I spent this month?" Viewing one calendar month at a time makes the list and total useful again without deleting any history.

## What Changes

- The app opens on the current month and shows only that month's expenses and that month's total. An expense's date decides its month.
- A month with no expenses shows the empty state and a total of 0.00, so each new month starts empty. Nothing is deleted or reset, and earlier months stay saved.
- Users can step to the previous or next month. The selected month is shown by name, e.g. "December 2026". Going back has no limit; going forward stops at the current month.
- Adding an expense dated in a month other than the one on screen switches the view to that expense's month, so the new expense is visible right away.
- **BREAKING (behavior):** Expenses can no longer be dated after today. A future date is rejected with a message. Expenses already saved with a future date are kept unchanged and appear once their month becomes the current month.
- Date still defaults to today.
- Saved expenses with no date are kept instead of being discarded. Each one gets the local calendar date of its creation time if it has one, otherwise today, and that date is saved so it stays fixed. Today, such entries are dropped on load as malformed. The current app has never saved an expense without a date, so this only affects older or hand-edited data.
- Data stays in the existing browser storage under the existing key. No new storage format.

**Out of scope:** budgets, charts, export, recurring expenses, carrying balances from one month to the next, jumping straight to an arbitrary month, and an all-time total view.

## Capabilities

### New Capabilities
<!-- None: month-by-month viewing is how the existing expense-tracking capability now presents expenses. -->

### Modified Capabilities
- `expense-tracking`:
  - Adds a requirement for selecting the month to view.
  - Scopes the list, empty state, and total to the selected month.
  - Adding an expense switches to that expense's month.
  - Validation rejects future dates.
  - Persistence keeps undated saved expenses by assigning them a date, and keeps future-dated saved expenses.

## Impact

- `lib/expenses.ts`: month helpers (month key of a date, current month, previous/next month, month label), month filtering, and future-date validation.
- `lib/expense-storage.ts`: loading assigns a date to entries missing one, instead of dropping them, and saves the result.
- `components/expenses/`: new month navigation control. The tracker holds the selected month and filters the list and total by it. The form blocks future dates.
- Unit tests for the new `lib/` behavior.
- No new dependencies, storage keys, or server pieces.
