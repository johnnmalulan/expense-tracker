import { Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatCents, type Expense } from "@/lib/expenses";

type ExpenseListProps = {
  expenses: readonly Expense[];
  /** Display label of the month shown, e.g. "December 2026". */
  monthLabel: string;
  onDelete: (id: string) => void;
};

export function ExpenseList({ expenses, monthLabel, onDelete }: ExpenseListProps) {
  if (expenses.length === 0) {
    return (
      <p className="rounded-xl border border-dashed p-8 text-center text-sm text-muted-foreground">
        No expenses in {monthLabel} yet.
      </p>
    );
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Description</TableHead>
          <TableHead>Date</TableHead>
          <TableHead className="text-right">Amount</TableHead>
          <TableHead className="w-0">
            <span className="sr-only">Actions</span>
          </TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {expenses.map((expense) => (
          <TableRow key={expense.id}>
            <TableCell className="whitespace-normal break-words">
              {expense.description}
            </TableCell>
            <TableCell className="tabular-nums">{expense.date}</TableCell>
            <TableCell className="text-right tabular-nums">
              {formatCents(expense.amountCents)}
            </TableCell>
            <TableCell>
              <Button
                variant="ghost"
                size="icon-sm"
                aria-label={`Delete ${expense.description}`}
                onClick={() => onDelete(expense.id)}
              >
                <Trash2 aria-hidden="true" />
              </Button>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
