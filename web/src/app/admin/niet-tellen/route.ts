import { NextResponse } from "next/server";
import { OWNER_COOKIE } from "@/lib/analytics/visitor";
import { isAdminRequest } from "@/lib/chat/admin-guard";

export const dynamic = "force-dynamic";

/** Markeer dit apparaat als van de eigenaar: bezoeken ervan tellen niet meer mee (1 jaar). */
export async function GET(request: Request) {
  if (!(await isAdminRequest())) return NextResponse.redirect(new URL("/admin/login", request.url));
  const res = NextResponse.redirect(new URL("/admin/bezoekers?niet-tellen=1", request.url));
  res.cookies.set(OWNER_COOKIE, "1", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 365 * 24 * 60 * 60,
  });
  return res;
}
