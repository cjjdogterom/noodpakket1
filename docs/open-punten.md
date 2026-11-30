# Open punten en tegenstrijdigheden

> **In het kort:** Bij het herschrijven van alle documenten (30-11-2026) zijn plekken gevonden waar documenten elkaar tegenspreken, meestal omdat later onderzoek nieuwere cijfers opleverde. **Leidend zijn altijd de catalogus van de webshop (`web/src/data/catalog.ts`) en de admin-pagina's Leveranciers en Inkoop.** De oudere documenten zijn niet aangepast, zodat je kunt zien hoe het onderzoek is verlopen. Hieronder staat per punt wat er verschilt en wat je moet beslissen.

## Wat moet jij doen?

1. Beslis de punten in de tabel "Te beslissen". Die bepalen inkoop en marge.
2. Laat de leveranciers-inkoper daarna de oudere documenten gelijktrekken, of laat ze staan als geschiedenis.

## Te beslissen

| # | Onderwerp | Wat verschilt | Voorstel |
|---|---|---|---|
| 1 | **Verzendkosten** | De code rekent gratis verzending (`SHIPPING_CENTS = 0`). De margeberekening gaat uit van €6,95–14,00 per pakket. | Gratis bij Basis, verzendkosten bij zware pakketten (Gezin, Thuisblijf), of de prijs verhogen. |
| 2 | **Aquatabs per pakket** | Pak van 50 (€6,20) staat nu in de inkoop. Prijzen-en-marges stelt 10 stuks voor (~€4 goedkoper per pakket). | 10 stuks per persoon. |
| 3 | **Tas of doos** | Action-rugzak €2,47 (na kwaliteitscheck), rugzak met logo uit China ~€6,35–8,50, bedrukte doos ~€2–2,50. | Eerst de Action-rugzak testen. |
| 4 | **Minimumprijs configurator** | Een pakket kan via "Heb je al?" niet onder 40% van de pakketprijs. Bij Basis 72 is dat al bereikt na het weghalen van radio en EHBO-set. | Verlagen naar 30%. |
| 5 | **Batterijen bij de hoofdlamp** | 6 AAA (inkoop-action, nu in gebruik), 4 (inkoop-one-stop) of 8 (leveranciers). | 6 (2 sets van 3). |

## Verschillen tussen documenten (ter info)

| Onderwerp | Waar wat staat | Actueel (leidend) |
|---|---|---|
| Seven Oceans-rantsoen, inkoopprijs | leveranciers €3,50–4,00 · inkoop-action €3,75 · inkoop-one-stop €4,25 · Birlin-Mühle-winkelprijs €5,14 excl. btw (in de admin) | €5,14 tot er een groothandelsofferte is |
| Rantsoenen in Basis 72 | onderzoek/leveranciers: 2 · catalogus: 3 | 3 |
| Water in Basis 72 | onderzoek: 9 L of 6 L + tabletten · nu: 3 L + tabletten | 3 L + tabletten; de site adviseert de rest zelf op te slaan |
| Noodtoiletzakken in Basis | 3 of 5 zakken | catalogus: 1 set van 5 |
| Nooddekens in Basis | leveranciers: 2 · catalogus: 1 | 1 |
| EHBO-set gezin | Hidalgo Tiffany €2,87 (inkoop-action) of geen gezinsset bij Hidalgo, €5 (inkoop-one-stop) | nog geen leverancier (open in de admin) |
| Lucifers bij Action | leveranciers: €0,99 [GEZIEN] · inkoop-action: niet gevonden | aansteker in plaats van lucifers |
| CE/FM van de Action-radio | leveranciers: "CE via Action" · inkoop-action: nergens vermeld | eerst 1 kopen en controleren |
| Gascartouche | onderzoek: 2 cartouches in pakket C | geen cartouche meegeleverd (verzendregels) |
| Datrex-rantsoen | leveranciers: via EU-distributeur · inkoop-one-stop: geen distributeur in NL/DE | niet gebruikt |
| Verkoopprijzen | onderzoek: Basis €49–59, Gezin €129–149 (eerste schatting) | Basis €89,95, Gezin €189,95 |
| Inkoop Basis 72 | €51,69–60,14, afhankelijk van document | zie de admin, pagina Leveranciers (rekent live met de gekozen bronnen) |
| Optelfout in inkoop-action | regels tellen op tot €59,76 / €51,31, totalen zeggen €60,14 / €51,69 (verschil = documentenmap) | in het document gemarkeerd met "Let op" |

## Technische opmerking

De webshop en de admin zijn sinds 30-11-2026 **één site** (Vercel-project "noodpakket-shop"). Het oude project "noodpakket-admin" bouwt nog mee bij elke push, maar wordt niet meer gebruikt. Verwijder het in Vercel zodra het je uitkomt (zie setup.md, stap 6).
