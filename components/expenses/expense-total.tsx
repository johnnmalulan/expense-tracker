import { Card, CardContent, CardDescription, CardHeader } from "@/components/ui/card";
import { formatCents } from "@/lib/expenses";

type ExpenseTotalProps = {
  cents: number;
};

export function ExpenseTotal({ cents }: ExpenseTotalProps) {
  return (
    <Card>
      <CardHeader>
        <CardDescription>Total spent</CardDescription>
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
