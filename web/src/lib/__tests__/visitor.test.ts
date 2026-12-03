import { describe, expect, it } from "vitest";
import { amsterdamDay, cleanCity, cleanCountry, cleanPath, cleanSource, deviceType, isBot, referrerHost, visitorHash } from "@/lib/analytics/visitor";

describe("bezoekers tellen", () => {
  it("dezelfde bezoeker op dezelfde dag krijgt dezelfde code, de volgende dag een andere", () => {
    const a = visitorHash("geheim", "2026-12-01", "1.2.3.4", "Safari");
    expect(visitorHash("geheim", "2026-12-01", "1.2.3.4", "Safari")).toBe(a);
    expect(visitorHash("geheim", "2026-12-02", "1.2.3.4", "Safari")).not.toBe(a);
    expect(visitorHash("geheim", "2026-12-01", "1.2.3.5", "Safari")).not.toBe(a);
    expect(a).toHaveLength(32);
    expect(a).not.toContain("1.2.3.4");
  });

  it("gebruikt de Nederlandse datum", () => {
    // 23:30 UTC op 1 december is 00:30 op 2 december in Amsterdam (wintertijd).
    expect(amsterdamDay(new Date("2026-12-01T23:30:00Z"))).toBe("2026-12-02");
  });

  it("telt alleen echte webshoppagina's", () => {
    expect(cleanPath("/pakket?utm=flyer")).toBe("/pakket");
    expect(cleanPath("/")).toBe("/");
    expect(cleanPath("/admin/orders")).toBeNull();
    expect(cleanPath("/api/checkout")).toBeNull();
    expect(cleanPath("https://evil.example")).toBeNull();
    expect(cleanPath(42)).toBeNull();
  });

  it("herkent bots", () => {
    expect(isBot("Mozilla/5.0 (compatible; Googlebot/2.1)")).toBe(true);
    expect(isBot("")).toBe(true);
    expect(isBot("Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) Safari")).toBe(false);
  });

  it("bewaart alleen de websitenaam van de verwijzer, niet de eigen site", () => {
    expect(referrerHost("https://www.google.com/search?q=noodpakket", "zonderstroomengas.nl")).toBe("google.com");
    expect(referrerHost("https://zonderstroomengas.nl/pakket", "zonderstroomengas.nl")).toBeNull();
    expect(referrerHost("", "zonderstroomengas.nl")).toBeNull();
    expect(referrerHost("geen-url", "zonderstroomengas.nl")).toBeNull();
  });

  it("herkent het soort apparaat", () => {
    expect(deviceType("Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) Mobile Safari")).toBe("mobiel");
    expect(deviceType("Mozilla/5.0 (Linux; Android 14; Pixel 8) Mobile Safari")).toBe("mobiel");
    expect(deviceType("Mozilla/5.0 (iPad; CPU OS 18_0 like Mac OS X)")).toBe("tablet");
    expect(deviceType("Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) Safari")).toBe("computer");
  });

  it("maakt bron, stad en land schoon", () => {
    expect(cleanSource(" Flyer ")).toBe("flyer");
    expect(cleanSource("<script>")).toBe("script");
    expect(cleanSource("")).toBeNull();
    expect(cleanCity("Den%20Haag")).toBe("Den Haag");
    expect(cleanCity(null)).toBeNull();
    expect(cleanCountry("NL")).toBe("NL");
    expect(cleanCountry("Nederland")).toBeNull();
  });
});
