import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { loadExpenses, saveExpenses, STORAGE_KEY } from "@/lib/expense-storage";
import type { Expense } from "@/lib/expenses";

class MemoryStorage implements Storage {
  private data = new Map<string, string>();
  get length() {
    return this.data.size;
  }
  clear() {
    this.data.clear();
  }
  getItem(key: string) {
    return this.data.get(key) ?? null;
  }
  key(index: number) {
    return [...this.data.keys()][index] ?? null;
  }
  removeItem(key: string) {
    this.data.delete(key);
  }
  setItem(key: string, value: string) {
    this.data.set(key, String(value));
  }
}

const coffee: Expense = {
  id: "a",
  description: "Coffee",
  amountCents: 450,
  date: "2026-12-20",
  createdAt: 1,
};
const lunch: Expense = {
  id: "b",
  description: "Lunch",
  amountCents: 1225,
  date: "2026-12-21",
  createdAt: 2,
};

let storage: MemoryStorage;

beforeEach(() => {
  storage = new MemoryStorage();
  vi.stubGlobal("localStorage", storage);
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("loadExpenses / saveExpenses", () => {
  test("uses the versioned key", () => {
    expect(STORAGE_KEY).toBe("expense-tracker:expenses:v1");
  });

  test("round-trips saved expenses", () => {
    expect(saveExpenses([coffee, lunch])).toBe(true);
    expect(JSON.parse(storage.getItem(STORAGE_KEY)!)).toEqual([coffee, lunch]);
    expect(loadExpenses()).toEqual([coffee, lunch]);
  });

  test("returns [] when nothing is stored", () => {
    expect(loadExpenses()).toEqual([]);
  });

  test("returns [] for unparsable JSON", () => {
    storage.setItem(STORAGE_KEY, "not json");
    expect(loadExpenses()).toEqual([]);
  });

  test.each([
    ["an object", "{}"],
    ["a string", '"hello"'],
    ["null", "null"],
    ["a number", "42"],
  ])("returns [] when the stored value is %s", (_label, raw) => {
    storage.setItem(STORAGE_KEY, raw);
    expect(loadExpenses()).toEqual([]);
  });

  test("drops malformed entries and keeps valid ones", () => {
    const entries = [
      coffee,
      null,
      "x",
      { ...lunch, id: 5 },
      { ...lunch, description: "   " },
      { ...lunch, amountCents: 0 },
      { ...lunch, amountCents: 1.5 },
      { ...lunch, amountCents: "1225" },
      { ...lunch, date: "20/12/2026" },
      { ...lunch, createdAt: "now" },
      { id: "c", description: "Partial" },
      lunch,
    ];
    storage.setItem(STORAGE_KEY, JSON.stringify(entries));
    expect(loadExpenses()).toEqual([coffee, lunch]);
  });

  test("returns [] when reading storage throws", () => {
    vi.spyOn(storage, "getItem").mockImplementation(() => {
      throw new Error("SecurityError");
    });
    expect(loadExpenses()).toEqual([]);
  });

  test("reports failure when setItem throws", () => {
    vi.spyOn(storage, "setItem").mockImplementation(() => {
      throw new Error("QuotaExceededError");
    });
    expect(saveExpenses([coffee])).toBe(false);
  });
});
