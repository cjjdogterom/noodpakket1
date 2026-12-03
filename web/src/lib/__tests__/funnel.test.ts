import { describe, expect, it } from "vitest";
import { computeFunnel, stepConversion } from "@/lib/analytics/funnel";

describe("verkooptrechter", () => {
  const rows = [
    { day: "2026-12-03", visitor_hash: "a", path: "/pakket" },
    { day: "2026-12-03", visitor_hash: "a", path: "/pakket" }, // dubbel telt één keer
    { day: "2026-12-03", visitor_hash: "a", path: "/_stap/in-winkelwagen" },
    { day: "2026-12-03", visitor_hash: "b", path: "/pakket" },
    { day: "2026-12-03", visitor_hash: "a", path: "/winkelwagen" },
    { day: "2026-12-03", visitor_hash: "a", path: "/afrekenen" },
    { day: "2026-12-04", visitor_hash: "a", path: "/afrekenen" }, // andere dag = nieuwe bezoeker
    { day: "2026-12-03", visitor_hash: "a", path: "/_stap/betaalknop" },
    { day: "2026-12-03", visitor_hash: "c", path: "/faq" }, // hoort bij geen stap
  ];

  it("telt unieke bezoekers per stap", () => {
    const f = computeFunnel(60, rows, 1);
    expect(f.map((s) => [s.key, s.visitors])).toEqual([
      ["bezoekers", 60],
      ["pakket", 2],
      ["in-winkelwagen", 1],
      ["winkelwagen", 1],
      ["afrekenen", 2],
      ["betaalknop", 1],
      ["betaald", 1],
    ]);
  });

  it("rekent het deel dat doorging", () => {
    const f = computeFunnel(60, rows, 0);
    expect(stepConversion(f, 0)).toBeNull();
    expect(stepConversion(f, 1)).toBe(3); // 2 van 60
    expect(stepConversion(f, 2)).toBe(50); // 1 van 2
    expect(stepConversion(computeFunnel(0, [], 0), 1)).toBeNull();
  });
});
