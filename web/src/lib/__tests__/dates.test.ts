import { describe, expect, it } from "vitest";
import { addInterval, addMonths, toIsoDate } from "@/lib/dates";
import { suggestOrderQty } from "@/lib/jobs/stock-alerts";

describe("datums", () => {
  it("telt Mollie-intervallen op", () => {
    const d = new Date("2026-01-31T12:00:00Z");
    expect(toIsoDate(addInterval(d, "1 month"))).toBe("2026-02-28");
    expect(toIsoDate(addInterval(d, "12 months"))).toBe("2027-01-31");
    expect(toIsoDate(addInterval(d, "2 weeks"))).toBe("2026-02-14");
    expect(toIsoDate(addMonths(new Date("2026-08-31T00:00:00Z"), 6))).toBe("2027-02-28");
    expect(() => addInterval(d, "1 eeuw")).toThrow();
  });
});

describe("inkoopvoorstel", () => {
  it("vult aan tot 2× minimum of de bestelhoeveelheid", () => {
    expect(suggestOrderQty(3, 10, 0)).toBe(17);
    expect(suggestOrderQty(3, 10, 50)).toBe(50);
    expect(suggestOrderQty(30, 10, 0)).toBe(0);
  });
});
