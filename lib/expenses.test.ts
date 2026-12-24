import { afterEach, describe, expect, test, vi } from "vitest";
import {
  createExpense,
  currentMonth,
  expensesInMonth,
  formatMonth,
  localISODate,
  monthOf,
  shiftMonth,
  formatCents,
  sortExpenses,
  todayLocalISODate,
  totalCents,
  validateExpenseInput,
  type Expense,
} from "@/lib/expenses";

const valid = { description: "Coffee", amount: "4.50", date: "2026-12-20" };

describe("validateExpenseInput", () => {
  test("accepts valid input and returns trimmed values with integer cents", () => {
    const result = validateExpenseInput({ ...valid, description: "  Coffee  " });
    expect(result).toEqual({
      ok: true,
      value: { description: "Coffee", amountCents: 450, date: "2026-12-20" },
    });
  });

  test("parses '4.5' to 450 cents", () => {
    const result = validateExpenseInput({ ...valid, amount: "4.5" });
    expect(result.ok && result.value.amountCents).toBe(450);
  });

  test("parses whole and two-decimal amounts exactly", () => {
    const cents = (amount: string) => {
      const r = validateExpenseInput({ ...valid, amount });
      return r.ok ? r.value.amountCents : null;
    };
    expect(cents("12")).toBe(1200);
    expect(cents("0.10")).toBe(10);
    expect(cents("0.29")).toBe(29);
    expect(cents("1234.56")).toBe(123456);
  });

  test.each(["", "   "])("rejects description %j as required", (description) => {
    const result = validateExpenseInput({ ...valid, description });
    expect(result.ok).toBe(false);
    expect(!result.ok && result.errors.description).toMatch(/required/i);
  });

  test.each(["0", "0.00", "-5"])(
    "rejects amount %j as not greater than zero",
    (amount) => {
      const result = validateExpenseInput({ ...valid, amount });
      expect(result.ok).toBe(false);
      expect(!result.ok && result.errors.amount).toMatch(/greater than zero/i);
    },
  );

  test("rejects amount with more than two decimal places", () => {
    const result = validateExpenseInput({ ...valid, amount: "1.234" });
    expect(result.ok).toBe(false);
    expect(!result.ok && result.errors.amount).toMatch(/two decimal places/i);
  });

  test.each(["", "abc", "1.2.3", "1e3", ".5"])(
    "rejects non-numeric amount %j",
    (amount) => {
      const result = validateExpenseInput({ ...valid, amount });
      expect(result.ok).toBe(false);
      expect(!result.ok && result.errors.amount).toBeTruthy();
    },
  );

  test("rejects a missing date as required", () => {
    const result = validateExpenseInput({ ...valid, date: "" });
    expect(result.ok).toBe(false);
    expect(!result.ok && result.errors.date).toMatch(/required/i);
  });

  test("rejects a date after today", () => {
    const result = validateExpenseInput({ ...valid, date: "2026-12-25" }, "2026-12-24");
    expect(result.ok).toBe(false);
    expect(!result.ok && result.errors.date).toBe("Date cannot be in the future.");
  });

  test.each(["2026-12-24", "2025-01-01"])("accepts date %s on or before today", (date) => {
    const result = validateExpenseInput({ ...valid, date }, "2026-12-24");
    expect(result.ok).toBe(true);
  });

  test("defaults today to the local clock", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 11, 24, 12));
    try {
      expect(validateExpenseInput({ ...valid, date: "2026-12-25" }).ok).toBe(false);
      expect(validateExpenseInput({ ...valid, date: "2026-12-24" }).ok).toBe(true);
    } finally {
      vi.useRealTimers();
    }
  });

  test("reports every invalid field at once", () => {
    const result = validateExpenseInput({ description: " ", amount: "0", date: "" });
    expect(result.ok).toBe(false);
    expect(!result.ok && Object.keys(result.errors).sort()).toEqual([
      "amount",
      "date",
      "description",
    ]);
  });
});

function expense(overrides: Partial<Expense>): Expense {
  return {
    id: crypto.randomUUID(),
    description: "Item",
    amountCents: 100,
    date: "2026-12-01",
    createdAt: 0,
    ...overrides,
  };
}

describe("createExpense", () => {
  afterEach(() => vi.useRealTimers());

  test("assigns a unique id and createdAt", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-12-20T10:00:00Z"));
    const input = { description: "Coffee", amountCents: 450, date: "2026-12-20" };
    const a = createExpense(input);
    const b = createExpense(input);
    expect(a).toMatchObject({ ...input, createdAt: Date.parse("2026-12-20T10:00:00Z") });
    expect(typeof a.id).toBe("string");
    expect(a.id).not.toBe(b.id);
  });
});

describe("sortExpenses", () => {
  test("orders by date descending", () => {
    const list = [
      expense({ date: "2026-12-01" }),
      expense({ date: "2026-12-15" }),
      expense({ date: "2026-12-10" }),
    ];
    expect(sortExpenses(list).map((e) => e.date)).toEqual([
      "2026-12-15",
      "2026-12-10",
      "2026-12-01",
    ]);
  });

  test("breaks same-date ties by most recently added first", () => {
    const list = [
      expense({ description: "Lunch", date: "2026-12-20", createdAt: 1 }),
      expense({ description: "Dinner", date: "2026-12-20", createdAt: 2 }),
    ];
    expect(sortExpenses(list).map((e) => e.description)).toEqual(["Dinner", "Lunch"]);
  });

  test("does not mutate its input", () => {
    const list = [expense({ date: "2026-12-01" }), expense({ date: "2026-12-15" })];
    const copy = [...list];
    sortExpenses(list);
    expect(list).toEqual(copy);
  });
});

describe("totalCents / formatCents", () => {
  test("4.50 + 12.25 totals 16.75", () => {
    const list = [expense({ amountCents: 450 }), expense({ amountCents: 1225 })];
    expect(formatCents(totalCents(list))).toBe("16.75");
  });

  test("no expenses totals 0.00", () => {
    expect(formatCents(totalCents([]))).toBe("0.00");
  });

  test("0.10 + 0.20 totals exactly 0.30", () => {
    const list = [expense({ amountCents: 10 }), expense({ amountCents: 20 })];
    expect(totalCents(list)).toBe(30);
    expect(formatCents(totalCents(list))).toBe("0.30");
  });

  test("formats with thousands separators", () => {
    expect(formatCents(123450)).toBe("1,234.50");
  });
});

describe("todayLocalISODate", () => {
  afterEach(() => vi.useRealTimers());

  test("returns the local calendar date as YYYY-MM-DD", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 0, 5, 23, 59)); // local time, Jan 5
    expect(todayLocalISODate()).toBe("2026-01-05");
  });

  test("matches the YYYY-MM-DD shape for the real clock", () => {
    expect(todayLocalISODate()).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });
});

describe("month helpers", () => {
  afterEach(() => vi.useRealTimers());

  test("monthOf takes the YYYY-MM part of a date", () => {
    expect(monthOf("2026-12-20")).toBe("2026-12");
  });

  test("shiftMonth crosses year boundaries both ways", () => {
    expect(shiftMonth("2026-01", -1)).toBe("2025-12");
    expect(shiftMonth("2025-12", 1)).toBe("2026-01");
    expect(shiftMonth("2026-06", -1)).toBe("2026-05");
    expect(shiftMonth("2026-06", 0)).toBe("2026-06");
  });

  test("formatMonth names the month and year", () => {
    expect(formatMonth("2026-12")).toBe("December 2026");
    expect(formatMonth("2026-01")).toBe("January 2026");
  });

  test("currentMonth follows the local clock", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 11, 24, 12));
    expect(currentMonth()).toBe("2026-12");
    expect(currentMonth("2027-03-01")).toBe("2027-03");
  });

  test("localISODate formats a timestamp as a local date", () => {
    expect(localISODate(new Date(2026, 10, 5, 23, 30).getTime())).toBe("2026-11-05");
  });

  test("expensesInMonth keeps only that month", () => {
    const nov = expense({ description: "Rent", date: "2026-11-30" });
    const dec = expense({ description: "Coffee", date: "2026-12-01" });
    expect(expensesInMonth([nov, dec], "2026-12")).toEqual([dec]);
    expect(expensesInMonth([nov, dec], "2026-11")).toEqual([nov]);
    expect(expensesInMonth([nov, dec], "2026-10")).toEqual([]);
  });
});
