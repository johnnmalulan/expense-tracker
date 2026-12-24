import { localISODate, todayLocalISODate, type Expense } from "@/lib/expenses";

export const STORAGE_KEY = "expense-tracker:expenses:v1";

const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

function isExpense(value: unknown): value is Expense {
  if (typeof value !== "object" || value === null) return false;
  const e = value as Record<string, unknown>;
  return (
    typeof e.id === "string" &&
    typeof e.description === "string" &&
    e.description.trim() !== "" &&
    Number.isSafeInteger(e.amountCents) &&
    (e.amountCents as number) > 0 &&
    typeof e.date === "string" &&
    DATE_PATTERN.test(e.date) &&
    typeof e.createdAt === "number" &&
    Number.isFinite(e.createdAt)
  );
}

function isMissing(value: unknown): boolean {
  return value === undefined || value === null || value === "";
}

/**
 * Fills in fields that older saved data may lack: a missing date becomes the
 * local date of createdAt (or today), and a missing createdAt becomes 0.
 * Returns the value unchanged when nothing is missing.
 */
function normalize(value: unknown): unknown {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    return value;
  }
  const e = value as Record<string, unknown>;
  const dateMissing = isMissing(e.date);
  const createdAtMissing = e.createdAt === undefined;
  if (!dateMissing && !createdAtMissing) return value;

  const next = { ...e };
  if (dateMissing) {
    next.date =
      typeof e.createdAt === "number" && Number.isFinite(e.createdAt)
        ? localISODate(e.createdAt)
        : todayLocalISODate();
  }
  if (createdAtMissing) next.createdAt = 0;
  return next;
}

/**
 * Reads saved expenses. Missing, unreadable, or wrongly shaped data yields [];
 * individual malformed entries are dropped. Entries missing a date or
 * createdAt are filled in, and the filled-in list is saved so a date given
 * today stays fixed on later visits.
 */
export function loadExpenses(): Expense[] {
  let parsed: unknown;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw === null) return [];
    parsed = JSON.parse(raw);
  } catch {
    return [];
  }
  if (!Array.isArray(parsed)) return [];

  let changed = false;
  const expenses = parsed
    .map((entry) => {
      const next = normalize(entry);
      if (next !== entry && isExpense(next)) changed = true;
      return next;
    })
    .filter(isExpense);

  if (changed) saveExpenses(expenses);
  return expenses;
}

/** Writes all expenses. Returns false if the browser refused the write. */
export function saveExpenses(expenses: readonly Expense[]): boolean {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(expenses));
    return true;
  } catch {
    return false;
  }
}
