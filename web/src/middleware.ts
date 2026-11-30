import { NextResponse, type NextRequest } from "next/server";
import { isValidAdminAuth } from "@/lib/admin-auth";

// Beveiligt /admin met HTTP Basic Auth (ADMIN_USER / ADMIN_PASSWORD).
// Zonder ADMIN_PASSWORD is /admin volledig dicht (503).
// Let op: server actions controleren dit ZELF ook opnieuw (zie app/admin/actions.ts).
export function middleware(request: NextRequest) {
  if (!process.env.ADMIN_PASSWORD) {
    return new NextResponse("Admin is niet geconfigureerd (ADMIN_PASSWORD ontbreekt).", { status: 503 });
  }
  if (isValidAdminAuth(request.headers.get("authorization"))) {
    const response = NextResponse.next();
    response.headers.set("X-Robots-Tag", "noindex, nofollow");
    response.headers.set("Cache-Control", "no-store");
    return response;
  }
  return new NextResponse("Inloggen vereist.", {
    status: 401,
    headers: { "WWW-Authenticate": 'Basic realm="Noodpakket admin", charset="UTF-8"' },
  });
}

export const config = {
  matcher: ["/admin", "/admin/:path*"],
};
