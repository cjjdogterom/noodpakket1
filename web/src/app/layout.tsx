import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { site } from "@/config/site";
import { CartProvider } from "@/hooks/useCart";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { getSiteMode } from "@/config/site-mode";
import { VisitTracker } from "@/components/analytics/VisitTracker";
import { ChatWidget } from "@/components/chat/ChatWidget";
import "./globals.css";

const geist = Geist({
  variable: "--font-geist",
  subsets: ["latin"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  weight: ["400", "500"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: `${site.name}: noodpakket bij stroom- en gasuitval`,
    template: `%s | ${site.name}`,
  },
  description:
    "Het noodpakket bij stroom- en gasuitval: koken, licht, warmte, radio en opladen in één pakket met één prijs. Eten en water koop je zelf of voeg je toe bij de kassa.",
  openGraph: {
    type: "website",
    locale: "nl_NL",
    siteName: site.name,
  },
};

export const viewport: Viewport = {
  themeColor: "#f4f5f2",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const isAdminSite = getSiteMode() === "admin";
  return (
    <html lang="nl">
      <body className={`${geist.variable} ${geistMono.variable} min-h-dvh antialiased`}>
        <a
          href="#inhoud"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-ink focus:px-4 focus:py-3 focus:text-white"
        >
          Naar de inhoud
        </a>
        <CartProvider>
          {isAdminSite ? null : <SiteHeader />}
          <main id="inhoud" className="min-h-[70vh]">{children}</main>
          {isAdminSite ? null : <SiteFooter />}
          {isAdminSite ? null : <VisitTracker />}
          {isAdminSite ? null : <ChatWidget />}
        </CartProvider>
      </body>
    </html>
  );
}
