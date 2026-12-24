# Proposal

## Why

The app is still the Create Next App starter page and does nothing useful. Expense tracking is its core purpose: users need a quick way to record what they spent, review it, remove mistakes, and see how much they've spent overall. Without that, there is no product.

## What Changes

- Replace the starter home page with an expense tracker screen.
- Users can add an expense with a description, an amount, and a date. Invalid input is rejected with a visible message.
- Users see all recorded expenses in a list, newest date first.
- Users can delete an expense from the list.
- Users see the total of all recorded expenses, which updates as expenses are added or deleted.
- Expenses persist in the user's browser so they survive a page refresh.

**Out of scope:** editing an existing expense, categories, charts, multi-currency, accounts or syncing across devices.

## Capabilities

### New Capabilities
- `expense-tracking`: Recording, listing, deleting, and totaling a user's expenses, and keeping them across page reloads.

### Modified Capabilities
<!-- None: the project has no existing specs. -->

## Impact

- `app/page.tsx`: starter content replaced by the expense tracker.
- `app/layout.tsx`: metadata title and description updated.
- New UI components under `components/` built on the existing shadcn primitives (`button`, `input`, `label`, `card`, `table`).
- New expense model and storage logic under `lib/`.
- New dev dependency: a unit test runner (the project currently has none).
- No backend, API, or database. Data lives only in the browser where it was entered.
