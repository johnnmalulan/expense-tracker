import { Card, CardContent, CardDescription, CardHeader } from "@/components/ui/card";
import { formatCents } from "@/lib/expenses";

type ExpenseTotalProps = {
  cents: number;
  /** Display label of the month totalled, e.g. "December 2026". */
  monthLabel: string;
};

export function ExpenseTotal({ cents, monthLabel }: ExpenseTotalProps) {
  return (
    <Card>
      <CardHeader>
        <CardDescription>Total for {monthLabel}</CardDescription>
      </CardHeader>
      <CardContent>
        <p
          className="text-3xl font-semibold tabular-nums tracking-tight"
          aria-live="polite"
        >
          {formatCents(cents)}
        </p>
      </CardContent>
    </Card>
  );
}
