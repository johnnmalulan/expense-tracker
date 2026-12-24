"use client";

import { use, useState } from "react";
import { browser } from "react-dom";
import { ExpenseForm } from "@/components/expenses/expense-form";
import { ExpenseList } from "@/components/expenses/expense-list";
import { ExpenseTotal } from "@/components/expenses/expense-total";
import { MonthNav } from "@/components/expenses/month-nav";
import { loadExpenses, saveExpenses } from "@/lib/expense-storage";
import {
  createExpense,
  currentMonth,
  expensesInMonth,
  formatMonth,
  monthOf,
  shiftMonth,
  sortExpenses,
  totalCents,
  type Expense,
  type MonthKey,
  type ValidExpense,
} from "@/lib/expenses";

export function ExpenseTracker() {
  use(browser("Expenses are stored in this browser's localStorage."));

  const [expenses, setExpenses] = useState<Expense[]>(() => loadExpenses());
  const [saveFailed, setSaveFailed] = useState(false);
  // Read once on mount; the page must be reloaded to see a new month as current.
  const [currentMonthKey] = useState<MonthKey>(() => currentMonth());
  const [selectedMonth, setSelectedMonth] = useState<MonthKey>(currentMonthKey);

  const canGoNext = selectedMonth < currentMonthKey;
  const monthLabel = formatMonth(selectedMonth);
  const visible = sortExpenses(expensesInMonth(expenses, selectedMonth));

  function commit(next: Expense[]) {
    setExpenses(next);
    setSaveFailed(!saveExpenses(next));
  }

  function handleAdd(value: ValidExpense) {
    commit([...expenses, createExpense(value)]);
    setSelectedMonth(monthOf(value.date));
  }

  function handleDelete(id: string) {
    commit(expenses.filter((e) => e.id !== id));
  }

  function handlePrevious() {
    setSelectedMonth((month) => shiftMonth(month, -1));
  }

  function handleNext() {
    setSelectedMonth((month) =>
      month < currentMonthKey ? shiftMonth(month, 1) : month,
    );
  }

  return (
    <div className="grid gap-6">
      <ExpenseForm onAdd={handleAdd} />

      {saveFailed && (
        <p
          role="alert"
          className="rounded-lg border border-destructive/50 px-3 py-2 text-sm text-destructive"
        >
          Couldn&apos;t save to this browser. Your latest changes will be lost
          when you leave or refresh the page.
        </p>
      )}

      <MonthNav
        month={monthLabel}
        canGoNext={canGoNext}
        onPrevious={handlePrevious}
        onNext={handleNext}
      />
      <ExpenseTotal cents={totalCents(visible)} monthLabel={monthLabel} />
      <ExpenseList
        expenses={visible}
        monthLabel={monthLabel}
        onDelete={handleDelete}
      />
    </div>
  );
}
