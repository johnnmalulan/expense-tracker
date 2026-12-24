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

export function validateExpenseInput(input: ExpenseInput): ValidationResult {
  const errors: ExpenseErrors = {};

  const description = input.description.trim();
  if (description === "") errors.description = "Description is required.";

  const amount = validateAmount(input.amount);
  if ("error" in amount) errors.amount = amount.error;

  const date = input.date.trim();
  if (date === "") errors.date = "Date is required.";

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

export function todayLocalISODate(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}
