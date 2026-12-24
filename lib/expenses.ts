export type Expense = {
  id: string;
  description: string;
  /** Positive integer number of cents. */
  amountCents: number;
  /** Calendar date chosen by the user, "YYYY-MM-DD". */
  date: string;
  /** Date.now() when the expense was added; breaks same-date ties. */
  createdAt: number;
};

export type ExpenseInput = {
  description: string;
  amount: string;
  date: string;
};

export type ValidExpense = Pick<Expense, "description" | "amountCents" | "date">;

export type ExpenseErrors = Partial<Record<keyof ExpenseInput, string>>;

export type ValidationResult =
  | { ok: true; value: ValidExpense }
  | { ok: false; errors: ExpenseErrors };

const AMOUNT_PATTERN = /^\d+(\.\d{1,2})?$/;
const SIGNED_DECIMAL_PATTERN = /^-?\d+(\.\d+)?$/;

/** Parses a validated amount string to integer cents without float math. */
function parseCents(amount: string): number {
  const [whole, fraction = ""] = amount.split(".");
  return Number(whole) * 100 + Number(fraction.padEnd(2, "0"));
}

function validateAmount(raw: string): { cents: number } | { error: string } {
  const amount = raw.trim();
  if (amount === "") return { error: "Amount is required." };
  if (!SIGNED_DECIMAL_PATTERN.test(amount)) {
    return { error: "Amount must be a number." };
  }
  if (amount.startsWith("-")) {
    return { error: "Amount must be greater than zero." };
  }
  if (!AMOUNT_PATTERN.test(amount)) {
    return { error: "Amount may have at most two decimal places." };
  }
  const cents = parseCents(amount);
  if (cents <= 0) return { error: "Amount must be greater than zero." };
  return { cents };
}

export function validateExpenseInput(
  input: ExpenseInput,
  today: string = todayLocalISODate(),
): ValidationResult {
  const errors: ExpenseErrors = {};

  const description = input.description.trim();
  if (description === "") errors.description = "Description is required.";

  const amount = validateAmount(input.amount);
  if ("error" in amount) errors.amount = amount.error;

  const date = input.date.trim();
  if (date === "") errors.date = "Date is required.";
  else if (date > today) errors.date = "Date cannot be in the future.";

  if (Object.keys(errors).length > 0 || "error" in amount) {
    return { ok: false, errors };
  }
  return { ok: true, value: { description, amountCents: amount.cents, date } };
}

export function createExpense(value: ValidExpense): Expense {
  return { ...value, id: crypto.randomUUID(), createdAt: Date.now() };
}

/** Newest date first; same date, most recently added first. Returns a new array. */
export function sortExpenses(expenses: readonly Expense[]): Expense[] {
  return [...expenses].sort((a, b) => {
    if (a.date !== b.date) return a.date < b.date ? 1 : -1;
    return b.createdAt - a.createdAt;
  });
}

export function totalCents(expenses: readonly Expense[]): number {
  return expenses.reduce((sum, e) => sum + e.amountCents, 0);
}

const centsFormatter = new Intl.NumberFormat("en-US", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
  useGrouping: true,
});

export function formatCents(cents: number): string {
  return centsFormatter.format(cents / 100);
}

/** The local calendar date of a timestamp, as "YYYY-MM-DD". */
export function localISODate(ms: number): string {
  const date = new Date(ms);
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function todayLocalISODate(): string {
  return localISODate(Date.now());
}

/** A calendar month, "YYYY-MM". Compares chronologically as a string. */
export type MonthKey = string;

export function monthOf(date: string): MonthKey {
  return date.slice(0, 7);
}

export function currentMonth(today: string = todayLocalISODate()): MonthKey {
  return monthOf(today);
}

export function shiftMonth(month: MonthKey, delta: number): MonthKey {
  const [year, mon] = month.split("-").map(Number);
  const index = year * 12 + (mon - 1) + delta;
  const y = Math.floor(index / 12);
  const m = (index % 12) + 1;
  return `${String(y).padStart(4, "0")}-${String(m).padStart(2, "0")}`;
}

const monthFormatter = new Intl.DateTimeFormat("en-US", {
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});

/** "2026-12" → "December 2026", independent of the local time zone. */
export function formatMonth(month: MonthKey): string {
  const [year, mon] = month.split("-").map(Number);
  return monthFormatter.format(Date.UTC(year, mon - 1, 1));
}

export function expensesInMonth(
  expenses: readonly Expense[],
  month: MonthKey,
): Expense[] {
  return expenses.filter((e) => monthOf(e.date) === month);
}
