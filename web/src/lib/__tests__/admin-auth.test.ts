import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { ADMIN_SESSION_SECONDS, checkAdminPassword, createAdminSession, isValidAdminSession } from "../admin-auth";

const ORIGINAL = process.env.ADMIN_PASSWORD;

describe("admin-login met alleen wachtwoord", () => {
  beforeEach(() => {
    process.env.ADMIN_PASSWORD = "test-wachtwoord-123";
  });
  afterEach(() => {
    process.env.ADMIN_PASSWORD = ORIGINAL;
  });

  it("accepteert alleen het juiste wachtwoord", () => {
    expect(checkAdminPassword("test-wachtwoord-123")).toBe(true);
    expect(checkAdminPassword("fout")).toBe(false);
    expect(checkAdminPassword("")).toBe(false);
  });

  it("weigert alles als ADMIN_PASSWORD niet is ingesteld", async () => {
    delete process.env.ADMIN_PASSWORD;
    expect(checkAdminPassword("")).toBe(false);
    expect(await createAdminSession()).toBeNull();
    expect(await isValidAdminSession("123.abc")).toBe(false);
  });

  it("een nieuwe sessie is geldig", async () => {
    const token = await createAdminSession();
    expect(await isValidAdminSession(token)).toBe(true);
  });

  it("een verlopen sessie is ongeldig", async () => {
    const now = Date.now();
    const token = await createAdminSession(now);
    expect(await isValidAdminSession(token, now + (ADMIN_SESSION_SECONDS + 60) * 1000)).toBe(false);
  });

  it("een vervalste of aangepaste sessie is ongeldig", async () => {
    const token = (await createAdminSession())!;
    const [exp, sig] = token.split(".");
    expect(await isValidAdminSession(`${Number(exp) + 99999}.${sig}`)).toBe(false);
    expect(await isValidAdminSession(`${exp}.${"0".repeat(sig.length)}`)).toBe(false);
    expect(await isValidAdminSession("onzin")).toBe(false);
    expect(await isValidAdminSession(undefined)).toBe(false);
  });

  it("een nieuw wachtwoord maakt oude sessies ongeldig", async () => {
    const token = await createAdminSession();
    process.env.ADMIN_PASSWORD = "nieuw-wachtwoord";
    expect(await isValidAdminSession(token)).toBe(false);
  });
});
