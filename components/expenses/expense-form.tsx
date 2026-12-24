"use client";

import { useId, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  todayLocalISODate,
  validateExpenseInput,
  type ExpenseErrors,
  type ExpenseInput,
  type ValidExpense,
} from "@/lib/expenses";

type ExpenseFormProps = {
  onAdd: (expense: ValidExpense) => void;
};

function emptyInput(): ExpenseInput {
  return { description: "", amount: "", date: todayLocalISODate() };
}

export function ExpenseForm({ onAdd }: ExpenseFormProps) {
  const id = useId();
  const [input, setInput] = useState<ExpenseInput>(emptyInput);
  // Upper bound for the native date picker; validation still checks the
  // clock at submit time.
  const [maxDate, setMaxDate] = useState(todayLocalISODate);
  const [errors, setErrors] = useState<ExpenseErrors>({});

  function update(field: keyof ExpenseInput, value: string) {
    setInput((prev) => ({ ...prev, [field]: value }));
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const result = validateExpenseInput(input);
    if (!result.ok) {
      setErrors(result.errors);
      return;
    }
    onAdd(result.value);
    setInput(emptyInput());
    setMaxDate(todayLocalISODate());
    setErrors({});
  }

  const fields = {
    description: `${id}-description`,
    amount: `${id}-amount`,
    date: `${id}-date`,
  };

  function errorFor(field: keyof ExpenseInput) {
    const message = errors[field];
    if (!message) return null;
    return (
      <p id={`${fields[field]}-error`} className="text-sm text-destructive">
        {message}
      </p>
    );
  }

  function a11y(field: keyof ExpenseInput) {
    const invalid = Boolean(errors[field]);
    return {
      id: fields[field],
      "aria-invalid": invalid || undefined,
      "aria-describedby": invalid ? `${fields[field]}-error` : undefined,
    };
  }

  return (
    <form
      noValidate
      onSubmit={handleSubmit}
      aria-label="Add expense"
      className="grid gap-4 sm:grid-cols-[2fr_1fr_1fr_auto] sm:items-start"
    >
      <div className="grid gap-2">
        <Label htmlFor={fields.description}>Description</Label>
        <Input
          {...a11y("description")}
          value={input.description}
          onChange={(e) => update("description", e.target.value)}
          placeholder="Coffee"
          autoComplete="off"
        />
        {errorFor("description")}
      </div>

      <div className="grid gap-2">
        <Label htmlFor={fields.amount}>Amount</Label>
        <Input
          {...a11y("amount")}
          value={input.amount}
          onChange={(e) => update("amount", e.target.value)}
          inputMode="decimal"
          placeholder="0.00"
          autoComplete="off"
        />
        {errorFor("amount")}
      </div>

      <div className="grid gap-2">
        <Label htmlFor={fields.date}>Date</Label>
        <Input
          {...a11y("date")}
          type="date"
          max={maxDate}
          value={input.date}
          onChange={(e) => update("date", e.target.value)}
        />
        {errorFor("date")}
      </div>

      <Button type="submit" className="sm:mt-6">
        Add expense
      </Button>
    </form>
  );
}
