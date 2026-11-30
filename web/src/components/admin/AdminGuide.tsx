import Link from "next/link";
import { Bot, Boxes, FileText, PackageOpen, ShoppingBasket, CalendarClock, ClipboardList, PackageSearch, ShoppingCart, Truck } from "lucide-react";

const sections = [
  { href: "/admin/pakketten", icon: PackageOpen, title: "Pakketten samenstellen", text: "Kies per niveau (Basis, Lite, Pro, Max) welke producten erin zitten en hoeveel, met naam, omschrijving en prijs. Inkoop en marge rekenen live mee.", needsDb: false },
  { href: "/admin/bestellen", icon: ShoppingBasket, title: "Bestellen", text: "Alle producten op een rij met leverancier, prijs, MOQ, levertijd en een knop naar de bestelpagina.", needsDb: false },
  { href: "/admin/inkoop", icon: ClipboardList, title: "Inkoop / bestellijst", text: "Vul in hoeveel pakketten je wilt maken en zie per leverancier wat je moet bestellen. Downloadbaar als CSV.", needsDb: false },
  { href: "/admin/leveranciers", icon: Truck, title: "Leveranciers", text: "Alle leveranciers met voorwaarden, artikelen, prijzen en minimale afname (MOQ).", needsDb: false },
  { href: "/admin/documenten", icon: FileText, title: "Documenten", text: "Alle onderzoeken, plannen en handleidingen, leesbaar en per onderwerp ingedeeld.", needsDb: false },
  { href: "/admin/agents", icon: Bot, title: "Agents", text: "Je AI-agents: wat ze doen, met welke tools, en de voorgestelde extra agents.", needsDb: false },
  { href: "/admin/orders", icon: ShoppingCart, title: "Orders", text: "Bestellingen van klanten, betaalstatus, verzending en terugbetalingen.", needsDb: true },
  { href: "/admin/voorraad", icon: Boxes, title: "Voorraad", text: "Voorraad per product en wat onder het minimum zit.", needsDb: true },
  { href: "/admin/batches", icon: CalendarClock, title: "Batches", text: "Houdbaarheid per inkooppartij (oudste eerst de deur uit).", needsDb: true },
];

export function AdminGuide({ dbReady }: { dbReady: boolean }) {
  return (
    <section className="mb-8">
      <h2 className="mb-3 flex items-center gap-2 font-display text-lg font-bold">
        <PackageSearch aria-hidden className="size-5 text-pine" /> Waar staat wat?
      </h2>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {sections.map(({ href, icon: Icon, title, text, needsDb }) => (
          <Link key={href} href={href} className="group rounded-xl border border-line bg-surface p-4 transition hover:border-pine">
            <div className="flex items-center gap-2">
              <Icon aria-hidden className="size-5 text-pine" />
              <span className="font-semibold group-hover:text-pine">{title}</span>
              {needsDb && !dbReady ? (
                <span className="ml-auto rounded-full bg-lamp-soft px-2 py-0.5 text-[11px] font-semibold">na koppelen database</span>
              ) : null}
            </div>
            <p className="mt-1.5 text-sm text-muted">{text}</p>
          </Link>
        ))}
      </div>
    </section>
  );
}
