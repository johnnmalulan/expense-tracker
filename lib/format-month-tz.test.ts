import { afterEach, expect, test } from "vitest";
import { formatMonth } from "@/lib/expenses";

const originalTZ = process.env.TZ;
afterEach(() => {
  process.env.TZ = originalTZ;
});

// Zones far ahead of and behind UTC catch a label shifting to a neighbouring month.
test.each(["Pacific/Kiritimati", "Pacific/Pago_Pago", "UTC"])(
  "formatMonth is stable in %s",
  (tz) => {
    process.env.TZ = tz;
    expect(formatMonth("2026-12")).toBe("December 2026");
    expect(formatMonth("2026-01")).toBe("January 2026");
  },
);
