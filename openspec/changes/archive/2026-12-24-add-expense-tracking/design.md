# Design

## Context

The app is an unmodified Create Next App on Next.js 16.5 / React 19.3 (App Router) with Tailwind 4 and shadcn `base-nova` primitives already in `components/ui/` (`button`, `input`, `label`, `card`, `table`). There is no backend, no data layer, and no test runner. See proposal.md for motivation and specs/expense-tracking/spec.md for required behavior.

Two Next 16 constraints shape the approach (from `node_modules/next/dist/docs/`):
- Client Components still prerender on the server, so reading `localStorage` during render causes a hydration mismatch.
- `eslint-config-next@16` enables `react-hooks/set-state-in-effect` as an error, so the old "load from storage in a mount `useEffect`, then `setState`" pattern fails lint. The documented replacement is `use(browser())` inside a `<Suspense>` boundary plus a lazy `useState` initializer.

## Goals / Non-Goals

**Goals:**
- Keep all expense logic (validation, sorting, totals, storage parsing) in plain, framework-free functions that can be unit tested without a browser.
- Exact money arithmetic.
- Pass `npm run lint` and `npm run build` with no rule suppressions.

**Non-Goals:**
- Syncing between open tabs of the same browser (last write wins; a refresh picks up the latest).
- A server-side data store or API routes.
- Currency symbols or locale-specific currency formatting.

## Decisions

### 1. Persistence: `localStorage`, write-through
Store the full expense array as JSON under a versioned key, `expense-tracker:expenses:v1`, and rewrite it on every add/delete.
- *Why:* The spec only requires surviving a refresh in the same browser; no accounts exist. Data volume is tiny, so rewriting the whole array is fine.
- *Alternatives:* IndexedDB (async, more code, no benefit at this scale); a server DB via route handlers or Server Actions (needs infra and identity, out of scope).
- The version suffix leaves room for a future schema migration without misreading old data.

### 2. Browser-only rendering via `use(browser())`
`app/page.tsx` stays a Server Component that renders the page heading and a `<Suspense>` boundary with a lightweight skeleton fallback. Inside it, a `'use client'` `ExpenseTracker` component calls `use(browser(...))`, then initializes state with `useState(() => loadExpenses())`.
- *Why:* This is the documented Next 16 / React 19.3 pattern; it avoids hydration mismatches and the `set-state-in-effect` lint error, and there is no flash of an empty list.
- *Alternatives:* `next/dynamic` with `ssr: false` (only needed if a module touches `window` at import time, which ours won't); `useSyncExternalStore` over `localStorage` (more ceremony for no gain here).

### 3. Data model
```ts
type Expense = {
  id: string;          // crypto.randomUUID()
  description: string; // trimmed, non-empty
  amountCents: number; // positive integer
  date: string;        // "YYYY-MM-DD", the user's chosen calendar date
  createdAt: number;   // Date.now() at add time, for tie-breaking
};
```
- **Integer cents** satisfy the "no floating-point drift" scenario: totals are integer sums, formatted only at display time. Input is parsed from the string (`"4.5"` → 450) with a regex `^\d+(\.\d{1,2})?$`, not by multiplying a float.
- **Date as a plain `YYYY-MM-DD` string**, not a `Date`/timestamp, so it never shifts across time zones, and lexical comparison equals chronological comparison.
- **Sort** by `date` descending, then `createdAt` descending, computed on render (derived, never stored).

### 4. Module layout
- `lib/expenses.ts`: `Expense` type, `validateExpenseInput`, `createExpense`, `sortExpenses`, `totalCents`, `formatCents`, `todayLocalISODate`.
- `lib/expense-storage.ts`: `loadExpenses` / `saveExpenses`. `loadExpenses` returns `[]` on missing, unparsable, or wrongly shaped data, dropping malformed entries (the "corrupt stored data" scenario).
- `components/expenses/expense-tracker.tsx` (client): owns state and persistence; composes:
  - `expense-form.tsx`: controlled inputs (`Input`, `Label`, `Button`), shows per-field error messages, date defaults to today.
  - `expense-list.tsx`: `Table` of description / date / amount / delete button; empty-state message.
  - `expense-total.tsx`: `Card` showing the formatted total.

### 5. Testing: Vitest for `lib/`
Add Vitest as a dev dependency with a `test` script. Unit-test the pure functions in `lib/` (validation, cents parsing, sorting tie-break, totals, corrupt-storage handling with a stubbed `localStorage`). UI behavior is checked manually against the spec scenarios in the running app; component/E2E testing is not added in this change.
- *Alternatives:* Jest (heavier config with TS/ESM); Playwright E2E (worthwhile later, heavier than this change needs).
- Check the current Vitest setup docs (via Context7) at apply time rather than assuming config.

### 6. Display formatting
Amounts and the total are shown as plain numbers with two decimals and thousands separators (e.g. `1,234.50`) via `Intl.NumberFormat` with fixed 2 fraction digits. Dates are shown as stored (`YYYY-MM-DD`) to avoid time-zone surprises.

## Risks / Trade-offs

- [Data is tied to one browser profile; clearing site data or using private mode loses it] → Accepted for this scope and stated in the proposal; a server store is a future change.
- [`localStorage` write can throw (quota exceeded, storage disabled)] → `saveExpenses` catches errors; the in-memory state still updates and the user sees an inline "couldn't save" notice.
- [Two open tabs overwrite each other] → Accepted (Non-Goal); could add a `storage` event listener later.
- [Delete is immediate with no undo or confirm] → Matches the spec; accidental deletions are cheap to re-enter. Undo can come later.
- [`use(browser())` means the tracker isn't in prerendered HTML] → Fine: the content is private per-user data and not meant to be indexed; the heading stays outside the boundary.
