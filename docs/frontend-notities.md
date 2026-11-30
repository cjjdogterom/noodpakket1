# Frontend-notities

_Bijgehouden door de website-bouwer. Laatst bijgewerkt: 30-11-2026._

## Routes

| Route | Type | Inhoud |
|---|---|---|
| `/` | statisch | Hero met interactieve paklijst (Gezin 72), advies vs. pakket, pakketten (Gezin + Zonder stroom & gas uitgelicht), "Heb je al?" in 3 stappen, transparantietabel, wat we niet doen, CO-waarschuwing, Altijd vers, reviews (eerlijke placeholder), FAQ, CTA |
| `/pakketten` | statisch | Overzicht + vergelijkingstabel van alle items per pakket |
| `/pakketten/[slug]` | SSG (4×) | Inhoud per categorie met "waarom het erin zit", CO-waarschuwing bij brander, "dit moet je zelf toevoegen" (water aanvullen, gascartouche, contant geld, medicijnen), schema.org Product |
| `/samenstellen?pakket=&heb=` | dynamisch | Configurator "Heb je al?": pakketkeuze, paklijst met vinkjes + uitleg, add-ons, live prijs, mobiele prijsbalk |
| `/winkelwagen` | statisch (client) | Regels, aantallen, totaal |
| `/afrekenen` | statisch (client) | Klantgegevens → `POST /api/checkout` → redirect naar `checkoutUrl` |
| `/bedankt?order=` | dynamisch | Pollt `GET /api/orders/<id>/status` (elke 3 s, max 20×); leegt de winkelwagen bij `paid` |
| `/abonnement` | statisch | Altijd vers, maand/jaar, toevoegen aan winkelwagen |
| `/zakelijk` | statisch | B2B-formulier → `POST /api/b2b-lead` (met honeypot `website`) |
| `/faq` | statisch | Alle vragen + schema.org FAQPage |
| `/voorwaarden`, `/privacy`, `/retour`, `/contact` | statisch | Conceptteksten met duidelijke "concept"-melding |

## Afspraken met de backend

- **Prijsregel** (`src/components/configurator/price.ts`): pakketprijs − round(som losse prijzen weggelaten items × 0,85), minimaal ceil(pakketprijs × 0,4). Afronding gelijkgetrokken met `src/lib/pricing/quote.ts`. Alleen items met `optionalInConfigurator: true` die in het pakket zitten kunnen weg; de frontend filtert de rest al.
- **Abonnement**: de eerste termijn telt mee in het totaal in de winkelwagen (zoals de server doet). Afrekenen is geblokkeerd als er alleen een abonnement in de wagen zit (`SUBSCRIPTION_REQUIRES_BUNDLE`).
- **Foutmeldingen checkout**: de frontend leest `{ error, details: [{ path, message }] }` en zet `customer.*`-paden als veldfout. 404/405 → "nog niet beschikbaar", 503 → de `error`-tekst van de server.
- **Zakelijk**: `employees` wordt als string-bereik verstuurd ("1–10", "11–50", "51–250", "251–1000", "Meer dan 1000"), past in `b2bLeadSchema`.
- **Winkelwagen**: `localStorage` key `np-cart-v1`, max 20 per regel (server staat 25 toe).

## Open punten / verwacht van backend of eigenaar

1. **Verzendkosten**: de site noemt nergens een bedrag ("zie je bij het betalen"). `SHIPPING_CENTS = 0` in de backend; als gratis verzending definitief is, kunnen we dat als verkoopargument tonen.
2. **Water per persoon**: de coördinator vroeg om "3 L houdbaar water per persoon" te communiceren, maar dat klopt niet voor elk pakket: Zonder stroom & gas heeft 3 L voor 1–2 personen, Gezin 72 heeft 9 L voor 2–4 personen. Daarom toont de site per pakket het exacte aantal liters en zegt de FAQ "startvoorraad (in Basis 72 is dat 3 liter)". Graag aantallen of `persons` gelijktrekken.
3. **Losse prijzen vs. pakketprijs**: de som van de losse prijzen ligt ruim boven de pakketprijs. We tonen per item de losse prijs (nodig om "Heb je al?" uit te leggen) maar bewust géén "je bespaart X%". Als items niet echt los te koop zijn, is een vergelijking met losse prijzen een risico (ACM, referentieprijzen). Overweeg de term "waarde" of verkoop items ook los.
4. **Minimumprijs 40%** wordt snel bereikt (bij Basis 72 al na radio + EHBO). De site legt dat uit, maar het kan teleurstellen; overweeg 30%.
5. **CO-veiligheidskaart**: de site belooft "in elk pakket met een brander zit een veiligheidskaart". Graag bevestigen dat die echt in de doos gaat.
6. **Reviews**: bewust een eerlijke placeholder; geen nep-reviews of sterren in schema.org. De backend heeft een cron `review-uitnodigingen`; zodra er reviews zijn, kan een sectie + AggregateRating erbij.
7. **schema.org `availability`** staat vast op InStock; koppelen aan voorraad als die API er is.
8. **Juridische teksten** zijn concepten met placeholders: KvK, btw-nummer, adres, verwerkers, retourkosten, abonnementsvoorwaarden (looptijd, opzeggen, wat wordt vervangen).
9. **E-mailadres** komt uit `site.email` (nu `info@example.com`).
10. **Productfoto's**: er worden geen afbeeldingen gebruikt (alleen lucide-iconen en een eigen SVG-logo-merkje). `Product.image` wordt nog niet getoond.
11. **Dev-servers**: twee `next dev`-processen in dezelfde map delen `.next` en breken elkaar (404 op chunks). De backend-agent draaide op poort 3005; ik heb daarop gecontroleerd en mijn eigen server gestopt. Bouwen (`next build`) terwijl een dev-server draait, breekt die server ook.

## Ontwerp in het kort

Zie `docs/design-referenties.md`. Tokens staan in `src/app/globals.css` (`@theme`): linnen/inkt/dennengroen/salie/lamplicht-amber/CO-rood. Lettertypes via `next/font`: Archivo (verbreed, koppen), Atkinson Hyperlegible (tekst), IBM Plex Mono (aantallen/prijzen). Signatuur: de paklijst-component (`src/components/configurator/Paklijst.tsx`).
