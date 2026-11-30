import { NextResponse, type NextRequest } from "next/server";
import { ADMIN_COOKIE, isAdminConfigured, isValidAdminSession } from "@/lib/admin-auth";

// Beveiligt /admin met alleen een wachtwoord (ADMIN_PASSWORD) via de inlogpagina /admin/login.
// Het wachtwoord staat NOOIT in de code: lokaal in .env.local, op Vercel bij Environment Variables.
// Zonder ADMIN_PASSWORD is /admin volledig dicht (503).
// Let op: server actions controleren de sessie ZELF ook opnieuw (zie app/admin/actions.ts).
async function adminAuth(request: NextRequest) {
  if (!isAdminConfigured()) {
    return new NextResponse("Admin is niet geconfigureerd (ADMIN_PASSWORD ontbreekt).", { status: 503 });
  }
  const { pathname, search } = request.nextUrl;
  const loggedIn = await isValidAdminSession(request.cookies.get(ADMIN_COOKIE)?.value);
  const isLogin = pathname === "/admin/login";

  if (!loggedIn && !isLogin) {
    const url = new URL("/admin/login", request.url);
    if (pathname !== "/admin") url.searchParams.set("terug", pathname + search);
    return NextResponse.redirect(url);
  }
  if (loggedIn && isLogin) return NextResponse.redirect(new URL("/admin", request.url));

  const response = NextResponse.next();
  response.headers.set("X-Robots-Tag", "noindex, nofollow");
  response.headers.set("Cache-Control", "no-store");
  return response;
}

// Site-modus (zie src/config/site-mode.ts). Standaard (SITE_MODE=all of leeg) is het één site: shop + /admin.
export async function middleware(request: NextRequest) {
  const mode = process.env.SITE_MODE;
  const { pathname } = request.nextUrl;
  const isAdminPath = pathname === "/admin" || pathname.startsWith("/admin/");

  if (mode === "shop" && isAdminPath) {
    return new NextResponse("Niet gevonden.", { status: 404 });
  }
  if (mode === "admin" && !isAdminPath) {
    if (pathname.startsWith("/api/")) return new NextResponse("Niet gevonden.", { status: 404 });
    return NextResponse.redirect(new URL("/admin", request.url));
  }
  if (isAdminPath) return adminAuth(request);
  return NextResponse.next();
}

export const config = {
  // Alles behalve statische bestanden.
  matcher: ["/((?!_next/static|_next/image|icon.svg|favicon.ico|robots.txt|sitemap.xml).*)"],
};
