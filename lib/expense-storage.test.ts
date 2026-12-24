import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { loadExpenses, saveExpenses, STORAGE_KEY } from "@/lib/expense-storage";
import { localISODate, type Expense } from "@/lib/expenses";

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

describe("loadExpenses normalization", () => {
  afterEach(() => vi.useRealTimers());

  const stored = () => JSON.parse(storage.getItem(STORAGE_KEY)!) as Expense[];

  function omit<T extends object>(value: T, key: keyof T) {
    const copy: Partial<T> = { ...value };
    delete copy[key];
    return copy;
  }

  test("an undated entry takes the local date of its createdAt and is saved", () => {
    const createdAt = new Date(2026, 10, 5, 23, 30).getTime();
    const taxi = omit({ ...coffee, id: "t", description: "Taxi", createdAt }, "date");
    storage.setItem(STORAGE_KEY, JSON.stringify([taxi]));
    const loaded = loadExpenses();
    expect(loaded).toEqual([{ ...taxi, date: "2026-11-05" }]);
    expect(stored()).toEqual(loaded);
  });

  test.each([null, ""])("a %j date is treated as missing", (date) => {
    const createdAt = new Date(2026, 10, 5, 12).getTime();
    storage.setItem(STORAGE_KEY, JSON.stringify([{ ...coffee, date, createdAt }]));
    expect(loadExpenses()[0].date).toBe("2026-11-05");
  });

  test("an entry with neither date nor createdAt gets today, fixed across later loads", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 11, 24, 9));
    const snack = { id: "s", description: "Snack", amountCents: 300 };
    storage.setItem(STORAGE_KEY, JSON.stringify([snack]));

    expect(loadExpenses()).toEqual([{ ...snack, date: "2026-12-24", createdAt: 0 }]);

    vi.setSystemTime(new Date(2026, 11, 27, 9));
    expect(loadExpenses()[0].date).toBe("2026-12-24");
    expect(stored()[0].date).toBe("2026-12-24");
  });

  test("an undated entry with a present but non-numeric createdAt is dropped", () => {
    const rest = omit(coffee, "date");
    storage.setItem(STORAGE_KEY, JSON.stringify([{ ...rest, createdAt: "now" }, lunch]));
    expect(loadExpenses()).toEqual([lunch]);
  });

  test("a dated entry without createdAt defaults createdAt to 0", () => {
    const rest = omit(coffee, "createdAt");
    storage.setItem(STORAGE_KEY, JSON.stringify([rest]));
    expect(loadExpenses()).toEqual([{ ...rest, createdAt: 0 }]);
  });

  test("future-dated entries are kept unchanged", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 11, 24, 9));
    const concert = { ...coffee, id: "c", description: "Concert", date: "2027-01-10" };
    storage.setItem(STORAGE_KEY, JSON.stringify([concert]));
    expect(loadExpenses()).toEqual([concert]);
  });

  test("a present but malformed date still drops the entry", () => {
    storage.setItem(STORAGE_KEY, JSON.stringify([{ ...coffee, date: "20/12/2026" }, lunch]));
    expect(loadExpenses()).toEqual([lunch]);
  });

  test("writes back once when migrating and not on a clean load", () => {
    const undated = omit(coffee, "date");
    storage.setItem(STORAGE_KEY, JSON.stringify([undated, lunch]));
    const setItem = vi.spyOn(storage, "setItem");

    loadExpenses();
    expect(setItem).toHaveBeenCalledTimes(1);

    setItem.mockClear();
    loadExpenses();
    expect(setItem).not.toHaveBeenCalled();
  });

  test("a failed write-back still returns the normalized list", () => {
    const undated = omit(coffee, "date");
    storage.setItem(STORAGE_KEY, JSON.stringify([undated]));
    vi.spyOn(storage, "setItem").mockImplementation(() => {
      throw new Error("QuotaExceededError");
    });
    expect(loadExpenses()).toEqual([{ ...undated, date: localISODate(coffee.createdAt) }]);
  });
});
