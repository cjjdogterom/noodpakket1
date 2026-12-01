import { describe, expect, it } from "vitest";
import { cleanEmail, cleanMessage, hashVisitorKey, isValidVisitorKey, shouldNotifyOwner } from "@/lib/chat/chat";

describe("chat", () => {
  it("accepteert alleen echte willekeurige sleutels", () => {
    expect(isValidVisitorKey("a".repeat(43))).toBe(true);
    expect(isValidVisitorKey("kort")).toBe(false);
    expect(isValidVisitorKey("x".repeat(43) + "'; drop")).toBe(false);
    expect(isValidVisitorKey(undefined)).toBe(false);
  });

  it("slaat de sleutel alleen als hash op", () => {
    const key = "b".repeat(43);
    expect(hashVisitorKey(key)).toHaveLength(64);
    expect(hashVisitorKey(key)).not.toContain(key);
    expect(hashVisitorKey(key)).toBe(hashVisitorKey(key));
  });

  it("weigert lege en te lange berichten", () => {
    expect(cleanMessage("  Hoi  ")).toBe("Hoi");
    expect(cleanMessage("   ")).toBeNull();
    expect(cleanMessage("x".repeat(1001))).toBeNull();
    expect(cleanMessage(5)).toBeNull();
  });

  it("controleert e-mailadressen", () => {
    expect(cleanEmail(" Iemand@Example.NL ")).toBe("iemand@example.nl");
    expect(cleanEmail("geen-mail")).toBeNull();
  });

  it("mailt de eigenaar bij het eerste bericht en daarna hooguit eens per 10 minuten", () => {
    const now = new Date("2026-12-01T12:00:00Z");
    expect(shouldNotifyOwner(null, now)).toBe(true);
    expect(shouldNotifyOwner("2026-12-01T11:55:00Z", now)).toBe(false);
    expect(shouldNotifyOwner("2026-12-01T11:49:00Z", now)).toBe(true);
  });
});
