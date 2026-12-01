import { describe, expect, it } from "vitest";
import { centsToInput, inputToCents } from "@/components/admin/euro";

describe("EuroInput: bedrag typen", () => {
  it("leest komma, punt, hele euro's en het euroteken", () => {
    expect(inputToCents("114,95")).toBe(11495);
    expect(inputToCents("114.95")).toBe(11495);
    expect(inputToCents("99")).toBe(9900);
    expect(inputToCents("€ 89,5")).toBe(8950);
    expect(inputToCents("12,")).toBe(1200); // halverwege typen
  });

  it("weigert onzin en meer dan 2 decimalen", () => {
    expect(inputToCents("")).toBeNull();
    expect(inputToCents("abc")).toBeNull();
    expect(inputToCents("1,999")).toBeNull();
    expect(inputToCents("-5")).toBeNull();
  });

  it("toont bedragen met een komma", () => {
    expect(centsToInput(11495)).toBe("114,95");
    expect(centsToInput(800)).toBe("8,00");
  });
});
