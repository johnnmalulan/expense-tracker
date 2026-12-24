import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";

type MonthNavProps = {
  /** Display label, e.g. "December 2026". */
  month: string;
  canGoNext: boolean;
  onPrevious: () => void;
  onNext: () => void;
};

export function MonthNav({ month, canGoNext, onPrevious, onNext }: MonthNavProps) {
  return (
    <nav aria-label="Month" className="flex items-center justify-between gap-2">
      <Button
        variant="outline"
        size="icon"
        aria-label="Previous month"
        onClick={onPrevious}
      >
        <ChevronLeft aria-hidden="true" />
      </Button>
      <h2 aria-live="polite" className="text-lg font-medium tabular-nums">
        {month}
      </h2>
      <Button
        variant="outline"
        size="icon"
        aria-label="Next month"
        onClick={onNext}
        disabled={!canGoNext}
      >
        <ChevronRight aria-hidden="true" />
      </Button>
    </nav>
  );
}
