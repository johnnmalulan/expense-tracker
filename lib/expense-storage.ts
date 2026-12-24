import type { Expense } from "@/lib/expenses";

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

/**
 * Reads saved expenses. Missing, unreadable, or wrongly shaped data yields [];
 * individual malformed entries are dropped.
 */
export function loadExpenses(): Expense[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw === null) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(isExpense);
  } catch {
    return [];
  }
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
