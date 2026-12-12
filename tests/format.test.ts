import { describe, expect, it } from "vitest";
import { dayKey, formatMXN, mexicaliToUtc } from "@/lib/format";

describe("format", () => {
  it("formats MXN", () => {
    expect(formatMXN(6500)).toBe("$65");
    expect(formatMXN(6550)).toBe("$65.50");
    expect(formatMXN(123400)).toBe("$1,234");
  });
  it("converts Mexicali wall-clock to UTC with DST", () => {
    expect(mexicaliToUtc("2026-12-24", "23:59:59")).toBe("2026-12-25T07:59:59.000Z"); // PST, UTC-8
    expect(mexicaliToUtc("2026-07-04", "00:00:00")).toBe("2026-07-04T07:00:00.000Z"); // PDT, UTC-7
  });
  it("buckets days in Mexicali time", () => {
    expect(dayKey("2026-12-11T06:30:00Z")).toBe("2026-12-10");
    expect(dayKey("2026-12-11T08:30:00Z")).toBe("2026-12-11");
  });
});
