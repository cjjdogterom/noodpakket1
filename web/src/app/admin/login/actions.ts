"use server";

import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { ADMIN_COOKIE, ADMIN_SESSION_SECONDS, checkAdminPassword, createAdminSession } from "@/lib/admin-auth";
import { rateLimit } from "@/lib/rate-limit";

export interface LoginState {
  error?: string;
}

/** Alleen interne admin-paden als terugkeeradres (geen open redirect). */
function safeReturnPath(value: FormDataEntryValue | null): string {
  const path = typeof value === "string" ? value : "";
  return path.startsWith("/admin") && !path.startsWith("//") && !path.startsWith("/admin/login") ? path : "/admin";
}

export async function login(_prev: LoginState, formData: FormData): Promise<LoginState> {
  const h = await headers();
  const ip = (h.get("x-forwarded-for") ?? "").split(",")[0].trim() || "onbekend";
  // Maximaal 10 pogingen per kwartier per IP-adres (tegen raden).
  if (!rateLimit(`admin-login:${ip}`, 10, 15 * 60 * 1000)) {
    return { error: "Te veel pogingen. Probeer het over een kwartier opnieuw." };
  }

  const password = String(formData.get("wachtwoord") ?? "");
  if (!checkAdminPassword(password)) {
    await new Promise((r) => setTimeout(r, 600)); // vertraagt raden
    return { error: "Wachtwoord klopt niet." };
  }

  const token = await createAdminSession();
  if (!token) return { error: "Admin is niet geconfigureerd (ADMIN_PASSWORD ontbreekt)." };

  (await cookies()).set(ADMIN_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/",
    maxAge: ADMIN_SESSION_SECONDS,
  });
  redirect(safeReturnPath(formData.get("terug")));
}
