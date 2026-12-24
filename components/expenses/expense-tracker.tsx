"use client";

import { use, useState } from "react";
import { browser } from "react-dom";
import { ExpenseForm } from "@/components/expenses/expense-form";
import { ExpenseList } from "@/components/expenses/expense-list";
import { ExpenseTotal } from "@/components/expenses/expense-total";
import { loadExpenses, saveExpenses } from "@/lib/expense-storage";
import {
  createExpense,
  sortExpenses,
  totalCents,
  type Expense,
  type ValidExpense,
} from "@/lib/expenses";

export function ExpenseTracker() {
  use(browser("Expenses are stored in this browser's localStorage."));

  const [expenses, setExpenses] = useState<Expense[]>(() => loadExpenses());
  const [saveFailed, setSaveFailed] = useState(false);

  function commit(next: Expense[]) {
    setExpenses(next);
    setSaveFailed(!saveExpenses(next));
  }

  function handleAdd(value: ValidExpense) {
    commit([...expenses, createExpense(value)]);
  }

  function handleDelete(id: string) {
    commit(expenses.filter((e) => e.id !== id));
  }

  return (
    <div className="grid gap-6">
      <ExpenseForm onAdd={handleAdd} />

      {saveFailed && (
        <p
          role="alert"
          className="rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive"
        >
          Couldn&apos;t save to this browser. Your latest changes will be lost
          when you leave or refresh the page.
        </p>
      )}

      <ExpenseTotal cents={totalCents(expenses)} />
      <ExpenseList expenses={sortExpenses(expenses)} onDelete={handleDelete} />
    </div>
  );
}
