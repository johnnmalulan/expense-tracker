import { Suspense } from "react";
import { ExpenseTracker } from "@/components/expenses/expense-tracker";
import { ThemeToggle } from "@/components/theme-toggle";

function TrackerSkeleton() {
  return (
    <div className="grid gap-6" aria-busy="true" aria-label="Loading expenses">
      <div className="h-16 animate-pulse rounded-lg bg-muted" />
      <div className="h-28 animate-pulse rounded-xl bg-muted" />
      <div className="h-40 animate-pulse rounded-xl bg-muted" />
    </div>
  );
}

export default function Home() {
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-8 px-4 py-12 sm:px-8">
      <header className="flex items-start justify-between gap-4">
        <div className="grid gap-1">
          <h1 className="text-3xl font-semibold tracking-tight">Expense tracker</h1>
          <p className="text-muted-foreground">
            Record what you spend. Everything stays in this browser.
          </p>
        </div>
        <ThemeToggle />
      </header>
      <Suspense fallback={<TrackerSkeleton />}>
        <ExpenseTracker />
      </Suspense>
    </main>
  );
}
