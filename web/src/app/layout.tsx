import type { Metadata, Viewport } from "next";
import { Archivo, Atkinson_Hyperlegible, IBM_Plex_Mono } from "next/font/google";
import { site } from "@/config/site";
import { CartProvider } from "@/hooks/useCart";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { getSiteMode } from "@/config/site-mode";
import "./globals.css";

const archivo = Archivo({
  variable: "--font-archivo",
  subsets: ["latin"],
  axes: ["wdth"],
  display: "swap",
});

const atkinson = Atkinson_Hyperlegible({
  variable: "--font-atkinson",
  subsets: ["latin"],
  weight: ["400", "700"],
  display: "swap",
});

const plexMono = IBM_Plex_Mono({
  variable: "--font-plex-mono",
  subsets: ["latin"],
  weight: ["400", "500"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: `${site.name}: noodpakket voor 72 uur, eerlijk samengesteld`,
    template: `%s | ${site.name}`,
  },
  description:
    "Eén noodpakket voor je huishouden: comfort en gezelligheid bij stroom- en gasuitval. Spellen, sfeervol licht, warmte en een gasstel met 3 butaan-gascassettes. Eten en water koop je zelf of voeg je toe bij de kassa. Per item uitgelegd waarom het erin zit.",
  openGraph: {
    type: "website",
    locale: "nl_NL",
    siteName: site.name,
  },
};

export const viewport: Viewport = {
  themeColor: "#f1f3ef",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const isAdminSite = getSiteMode() === "admin";
  return (
    <html lang="nl">
      <body className={`${archivo.variable} ${atkinson.variable} ${plexMono.variable} min-h-dvh antialiased`}>
        <a
          href="#inhoud"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-ink focus:px-4 focus:py-3 focus:text-white"
        >
          Naar de inhoud
        </a>
        <CartProvider>
          {isAdminSite ? null : <SiteHeader />}
          <main id="inhoud" className="min-h-[70vh]">{children}</main>
          {isAdminSite ? null : <SiteFooter />}
        </CartProvider>
      </body>
    </html>
  );
}
