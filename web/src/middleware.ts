import { NextResponse, type NextRequest } from "next/server";
import { isValidAdminAuth } from "@/lib/admin-auth";

// Beveiligt /admin met HTTP Basic Auth (ADMIN_USER / ADMIN_PASSWORD).
// Het wachtwoord staat NOOIT in de code: lokaal in .env.local, op Vercel bij Environment Variables.
// Zonder ADMIN_PASSWORD is /admin volledig dicht (503).
// Let op: server actions controleren dit ZELF ook opnieuw (zie app/admin/actions.ts).
function adminAuth(request: NextRequest) {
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

// Site-modus (zie src/config/site-mode.ts): shop en admin draaien als aparte Vercel-sites.
export function middleware(request: NextRequest) {
  const mode = process.env.SITE_MODE;
  const { pathname } = request.nextUrl;
  const isAdminPath = pathname === "/admin" || pathname.startsWith("/admin/");

  if (mode === "shop" && isAdminPath) {
    return new NextResponse("Niet gevonden.", { status: 404 });
  }
  if (mode === "admin" && !isAdminPath) {
    // De admin-site heeft geen shop en geen API (checkout, webhooks en cron draaien op de shop-site).
    if (pathname.startsWith("/api/")) return new NextResponse("Niet gevonden.", { status: 404 });
    return NextResponse.redirect(new URL("/admin", request.url));
  }
  if (isAdminPath) return adminAuth(request);
  return NextResponse.next();
}

export const config = {
  // Alles behalve statische bestanden; in de shop-modus is dit een snelle doorgang.
  matcher: ["/((?!_next/static|_next/image|icon.svg|favicon.ico|robots.txt|sitemap.xml).*)"],
};
