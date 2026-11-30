# Open punten en tegenstrijdigheden

> **In het kort:** Bij het herschrijven van alle documenten (30-11-2026) zijn plekken gevonden waar documenten elkaar tegenspreken, meestal omdat later onderzoek nieuwere cijfers opleverde. **Leidend zijn altijd de catalogus van de webshop (`web/src/data/catalog.ts`) en de admin-pagina's Leveranciers en Inkoop.** De oudere documenten zijn niet aangepast, zodat je kunt zien hoe het onderzoek is verlopen. Hieronder staat per punt wat er verschilt en wat je moet beslissen.

## Wat moet jij doen?

1. Beslis de punten in de tabel "Te beslissen". Die bepalen inkoop en marge.
2. Laat de leveranciers-inkoper daarna de oudere documenten gelijktrekken, of laat ze staan als geschiedenis.

## Te beslissen

| # | Onderwerp | Wat verschilt | Voorstel |
|---|---|---|---|
| 1 | **Verzendkosten** | De code rekent gratis verzending (`SHIPPING_CENTS = 0`). De margeberekening gaat uit van €6,95–14,00 per pakket. | Gratis bij Basis, verzendkosten bij zware pakketten (Gezin, Thuisblijf), of de prijs verhogen. |
| 2 | **Aquatabs per pakket** | ~~Pak van 50 vs 10 stuks~~ VERVALLEN: de catalogus heeft nu 10 stuks. Nieuw punt: een los 10-pack is niet gevonden; de inkoop rekent 1 strip uit een 50-pack (€ 1,24). | Controleer of elke strip het biocide-etiket draagt, anders een los 10-pack zoeken. |
| 3 | **Tas of doos** | Action-rugzak €2,47 (na kwaliteitscheck), rugzak met logo uit China ~€6,35–8,50, bedrukte doos ~€2–2,50. | Eerst de Action-rugzak testen. |
| 4 | **Minimumprijs configurator** | Een pakket kan via "Heb je al?" niet onder 40% van de pakketprijs. Bij Basis 72 is dat al bereikt na het weghalen van radio en EHBO-set. | Verlagen naar 30%. |
| 5 | **Batterijen bij de hoofdlamp** | 6 AAA (inkoop-action, nu in gebruik), 4 (inkoop-one-stop) of 8 (leveranciers). | 6 (2 sets van 3). |
| 6 | **Verkoopprijzen Lite, Pro en Max liggen onder inkoop** | Bij gekozen bronnen is de brutomarge van Lite −31%, Pro −22% en Max −17% (Basis 0%). Zie prijzen-en-marges.md. | Inkoop van gasstel, powerstation, slaapzak, zonnepaneel, jerrycan verlagen óf pakketprijzen verhogen. |
| 7 | **Blusdeken zonder testrapport** | Chinese EN 1869-deken € 1,89 is voorwaardelijk; EU-fallback € 18–21 excl. | Sample + testrapport aanvragen. |
| 8 | **Productteksten vs. bron** | Fleece 130 × 160 (Action) i.p.v. 130 × 170; noodtoiletzakken hebben gelbekleding i.p.v. poeder; lantaarn-batterijen nog niet gezien; slaapzak 0 °C en fluitketel zonder geziene prijs; Action-powerbank 10.000 mAh: USB-C en CE niet bevestigd. | Catalogusteksten laten aanpassen of een andere bron kiezen. |
| 9 | **Multitool vervallen** | De catalogus heeft nu alleen ducttape; de MOQ-kwestie (multitool ≥ 240) is daarmee opgelost. | Geen actie. |

## Verschillen tussen documenten (ter info)

| Onderwerp | Waar wat staat | Actueel (leidend) |
|---|---|---|
| Seven Oceans-rantsoen, inkoopprijs | leveranciers €3,50–4,00 · inkoop-action €3,75 · inkoop-one-stop €4,25 · Birlin-Mühle-winkelprijs €5,14 excl. btw (in de admin) | €5,14 tot er een groothandelsofferte is |
| Rantsoenen in de oude Basis 72 | onderzoek/leveranciers: 2 · catalogus: 3 | 3 | (vervallen: nu 4 rantsoenen en 6 flesjes voor 2 personen)
| Water in de oude Basis 72 | onderzoek: 9 L of 6 L + tabletten · nu: 3 L + tabletten | 3 L + tabletten; de site adviseert de rest zelf op te slaan | (vervallen: nu 4 rantsoenen en 6 flesjes voor 2 personen)
| Noodtoiletzakken in Basis | 3 of 5 zakken | catalogus: 1 set van 5 |
| Nooddekens in Basis | leveranciers: 2 · catalogus: 1 | 1 |
| ~~EHBO-set gezin~~ | VERVALLEN: product is uit de catalogus gehaald (alleen ehbo-compact). | n.v.t. |
| Lucifers bij Action | leveranciers: €0,99 [GEZIEN] · inkoop-action: niet gevonden | aansteker in plaats van lucifers |
| CE/FM van de Action-radio | leveranciers: "CE via Action" · inkoop-action: nergens vermeld | eerst 1 kopen en controleren |
| Gascartouche | onderzoek: 2 cartouches in pakket C | geen cartouche meegeleverd (verzendregels) |
| Datrex-rantsoen | leveranciers: via EU-distributeur · inkoop-one-stop: geen distributeur in NL/DE | niet gebruikt |
| Verkoopprijzen | onderzoek: Basis €49–59, Gezin €129–149 (eerste schatting) | Basis €99,95, Lite €189,95, Pro €299,95, Max €799,95; aanbevolen prijzen voor 30% marge staan in prijzen-en-marges.md |
| Inkoop Basis | €51,69–60,14, afhankelijk van document (oude Basis 72) | zie de admin, pagina Leveranciers (rekent live); nu € 85,26 voor Basis (2 personen) |
| Optelfout in inkoop-action | regels tellen op tot €59,76 / €51,31, totalen zeggen €60,14 / €51,69 (verschil = documentenmap) | in het document gemarkeerd met "Let op" |

## Technische opmerking

De webshop en de admin zijn sinds 30-11-2026 **één site** (Vercel-project "noodpakket-shop"). Het oude project "noodpakket-admin" bouwt nog mee bij elke push, maar wordt niet meer gebruikt. Verwijder het in Vercel zodra het je uitkomt (zie setup.md, stap 6).
