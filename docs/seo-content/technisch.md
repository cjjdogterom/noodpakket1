# Technische SEO: titels, beschrijvingen, interne links en structured data

Stand: 1 december 2026. Ik heb gelezen: `web/src/app/page.tsx`, `web/src/app/pakket/page.tsx`, `faq/page.tsx`, `zakelijk/page.tsx`, `contact/page.tsx`, `layout.tsx`, `config/site.ts`, `components/faq/faq-data.ts`, `components/layout/nav.ts`, `SiteFooter.tsx`, `middleware.ts`, `next.config.ts`. Ik heb niets in `web/src` veranderd. Alles hieronder is een voorstel voor de website-bouwer.

## Wat moet de eigenaar doen?

1. **Veiligheid gasstel (belangrijkste punt).** Lees hieronder "Veiligheid gasstel" en beslis voordat de koken-gids en de gasstel-FAQ online gaan.
2. **Laat de website-bouwer een `/gids`-route bouwen** voor de vier gidsen uit `docs/seo-content/gidsen/`, met de titels en beschrijvingen uit de tabel hieronder.
3. **Laat de website-bouwer een sitemap en robots.txt toevoegen** (nu ontbreken ze) en een canonical op de homepage.
4. **Vervang de pakketafbeelding in de structured data door een echte foto** (nu een `.svg`).
5. **Maak je Google Search Console-account aan** en voeg de site toe. Dat geeft je de echte zoekvolumes, die ik niet heb.
6. **Laat de teksten met "72-uursadvies" nakijken** (zie "Claims in de teksten").

## Veiligheid gasstel

**Wat ik gevonden heb.** Het pakket bevat een "mobiel gasstel (1 pit) in koffer" op butaancassettes van 227 gram. Dat is het type dat in Nederland "koffergastoestel" heet. Op 23 mei 2014 meldde de NOS dat de NVWA 27 modellen (ongeveer 80 procent van de toestellen op de markt) had getest, en dat geen enkel model veilig was. De reden: het gasbusje zit dicht in de behuizing en kan zo warm worden dat er gas lekt of een ontploffing ontstaat. De NVWA adviseerde consumenten uit voorzorg niet meer op deze toestellen te koken. Modellen waarbij de cassette niet in het toestel zit, werden niet afgeraden.

Bronnen: [NOS, 23 mei 2014](https://nos.nl/artikel/651581-nvwa-koffergastoestelletjes-zijn-levensgevaarlijk), [Gezondheid.be, voorzichtig met koffergastoestellen](https://www.gezondheid.be/artikel/veiligheid/voorzichtig-met-koffergastoestellen-16269) (verwijst naar de NVWA, laatst bijgewerkt juli 2022).

**Wat ik niet heb kunnen vinden.** Of dit advies nu nog geldt, of er een nieuwere norm of keuring is, en of jullie model een veiligheidsklep heeft. Ik vond geen NVWA-pagina die het advies intrekt en geen betrouwbare bron die zegt dat de modellen sindsdien veilig zijn. Eén bron die ik niet heb vertrouwd, noemt aangescherpte regels. Ik heb dat dus niet gebruikt.

**Wat ik voorstel (de eigenaar beslist, het is een juridische en veiligheidsvraag):**

1. Zoek op nvwa.nl de huidige stand over koffergastoestellen. Zoek ook welk exact model in het pakket komt.
2. Vraag de leverancier naar CE-markering, de norm (EN 521 voor campingtoestellen op gas) en een testrapport. Contact opnemen is aan jou, ik heb niemand benaderd.
3. Heeft het model geen aantoonbare veiligheidsmaatregelen voor een te warm gasbusje? Overweeg dan een kooktoestel waarbij de cassette buiten de behuizing zit, of haal het gasstel uit het pakket.
4. Tot dit zeker is: zet de gids "Koken zonder gas en stroom" niet online, en gebruik de voorzichtige tekst in `faq-voorstellen.md` voor het gasstel.
5. Geef de juridisch-compliance-agent dit punt ook (er ligt daar al een opdracht over de vervoersregels voor butaan).

**Ook relevant:** een CO-melder zit niet in het pakket (hij staat wel in de catalogus als extra, maar de extra's zijn nu verborgen: `site.showUpsells` staat op `false`). De brandweer adviseert een CO-melder bij apparaten die op gas of vlam werken ([Brandweer, kamperen](https://www.brandweer.nl/onderwerpen/kamperen/)). Dat is een argument om de melder bij het pakket te doen of bij het gasstel te adviseren.

## Claims in de teksten (nakijken)

| Waar | Wat er staat | Probleem | Voorstel |
|---|---|---|---|
| `web/src/config/site.ts`, `tagline` | "Het officiële 72-uursadvies, eerlijk samengesteld." | Wordt nu niet getoond, maar zou "officieel" suggereren. Het pakket bevat geen eten en water, en dus niet het hele advies. Dat staat tegen de schrijfregel "geen officieel goedgekeurd". | Gebruik hem niet, of schrijf: "Een noodpakket voor als stroom en gas uitvallen." |
| `web/src/app/zakelijk/page.tsx`, beschrijving | "Volgens het 72-uursadvies, op maat samengesteld..." | Zelfde punt: het pakket dekt het advies maar deels. | "Noodpakketten voor personeel, bewoners of leerlingen. Per huishouden of per locatie. Vraag een voorstel aan." |
| Homepage en `/pakket` | "Eén doos voor je hele huishouden" | De inhoud is voor 1 à 2 personen (twee fleecedekens, drie reddingsdekens, één jerrycan van 10 liter, drie gascassettes). `package.json` heeft `maxPersons: 1`. | Zeg duidelijk voor hoeveel personen het pakket is. Zie FAQ-vraag 5. |
| Homepage, kopje "Opladen" | "2–3 keer je telefoon" | Ik heb hier geen bron voor. Het hangt van de telefoon af. | Schrijf "meerdere keren je telefoon opladen, afhankelijk van je telefoon", of laat het weg. |
| Homepage, "Licht" | "± 400 uur kaarslicht" | Klopt met 100 × 4 uur, maar waxinelichtjes branden één voor één niet 400 uur achter elkaar. Het zegt dus weinig over hoe lang het licht aan is. | Noem het aantal liever: "100 waxinelichtjes van ± 4 uur". |

## Titels en beschrijvingen per bestaande pagina

De layout zet achter elke titel automatisch " | zonderstroomengas.nl" (22 tekens). Houd de zichtbare titel dus kort. Google toont meestal ongeveer 60 tekens van de titel en ongeveer 155 tekens van de beschrijving. De lengtes hieronder zijn tekens.

| Pagina | Nu (titel / beschrijving) | Probleem | Voorstel titel (totaal) | Voorstel beschrijving |
|---|---|---|---|---|
| `/` | Titel: "zonderstroomengas.nl: noodpakket bij stroom- en gasuitval" (57). Beschrijving (uit layout): 164 tekens. Geen canonical. | Beschrijving te lang. Merknaam staat voorop. | "Noodpakket voor stroom- en gasuitval \| zonderstroomengas.nl" (59). Zet dit als `title: { absolute: ... }` op de homepage. | "Noodpakket thuis voor als stroom en gas uitvallen: licht, warmte, koken, radio en opladen in één doos. € 129,95 incl. btw, gratis verzending in NL en BE." (153) |
| `/pakket` | Titel: "Noodpakket bij stroom- en gasuitval \| zonderstroomengas.nl" (58). Beschrijving: "Het noodpakket voor als stroom en gas wegvallen: koken, licht, warmte, radio en opladen. € 129,95 incl. btw." (108). Canonical aanwezig. | Beschrijving noemt de verzending niet. Titel past niet bij zoekopdracht "noodpakket kopen". | "Noodpakket thuis kopen: 14 onderdelen \| zonderstroomengas.nl" (60) | "Noodpakket thuis met gasstel, lampen, noodradio, powerbank en dekens voor stroom- en gasuitval. € 129,95 incl. btw. Gratis verzending in NL en BE." (146) |
| `/faq` | Titel: "Vragen over het noodpakket bij stroom- en gasuitval \| zonderstroomengas.nl" (74). Beschrijving: 109 tekens. Canonical aanwezig. | Titel wordt afgekapt. | "Vragen over het noodpakket \| zonderstroomengas.nl" (49) | "Korte antwoorden over stroomstoring, het noodpakket, het gasstel, water en eten, verzending en retourneren." (107) |
| `/zakelijk` | Titel: "Zakelijk: noodpakketten voor werkgevers, VvE's en scholen \| zonderstroomengas.nl" (83). Beschrijving: 140 tekens, noemt "72-uursadvies". Geen canonical. | Titel te lang, claim. | "Noodpakketten voor bedrijven en VvE's \| zonderstroomengas.nl" (60) | "Noodpakketten voor personeel, bewoners en leerlingen. Per huishouden of per locatie. Vraag een voorstel aan." (108) |
| `/contact` | Titel: "Contact" (met template: 30). Geen beschrijving. | Geen beschrijving. | Houden. | "Vragen over een pakket of je bestelling? Mail naar info@zonderstroomengas.nl. We antwoorden op werkdagen." (105) |
| `/retour`, `/voorwaarden`, `/privacy` | Korte titels, geen beschrijving. | Laag belang. | Houden. | Optioneel een korte beschrijving per pagina. |
| `/winkelwagen`, `/afrekenen`, `/bedankt` | `robots: { index: false }`. | In orde. | Houden. | Niet nodig. |
| `/admin` | Beschermd in `middleware.ts` en `noindex`. | In orde. | Houden. | Niet nodig. |

**Nieuwe pagina's (de vier gidsen)**

| Pagina | Voorgesteld adres | Titel (totaal) | Beschrijving (uit de gids, max 155) |
|---|---|---|---|
| Gids 1 | `/gids/stroomstoring-wat-te-doen` | "Stroomstoring thuis: wat te doen? \| zonderstroomengas.nl" (56) | Zie bovenaan het bestand, 150 tekens. |
| Gids 2 | `/gids/koken-zonder-gas-en-stroom` | "Koken zonder gas en stroom, veilig \| zonderstroomengas.nl" (57) | Zie bovenaan het bestand, 133 tekens. |
| Gids 3 | `/gids/licht-en-warmte-bij-stroomuitval` | "Licht en warmte bij stroomuitval \| zonderstroomengas.nl" (55) | Zie bovenaan het bestand, 141 tekens. |
| Gids 4 | `/gids/noodpakket-samenstellen` | "Noodpakket samenstellen: Denk Vooruit \| zonderstroomengas.nl" (59) | Zie bovenaan het bestand, 131 tekens. |

## Interne links

**Nu:** de hoofdnavigatie heeft Pakket, Vragen en Zakelijk. De homepage verwijst naar `/pakket` ("Alles over het pakket") en naar `/faq` ("Alle vragen"). Er staat geen enkele link naar informatieve pagina's, want die bestaan niet.

**Voorstel:**

| Van | Naar | Linktekst | Waarom |
|---|---|---|---|
| Footer (nieuw kopje) | `/gids` of de vier gidsen | "Gidsen" of de titel van elke gids | Alle gidsen bereikbaar vanaf elke pagina. |
| Homepage, onder "Wat je ermee kunt" | Gids 3 en gids 2 | "Meer over licht en warmte" en "Koken zonder gas en stroom" | Nu is dat blok het enige inhoudelijke deel op de homepage. |
| Homepage, onder "Wat zit erin" | Gids 4 | "Wat zit wel en niet in het pakket? Lees de gids" | Hoofdzoekwoord noodpakket samenstellen. |
| `/pakket`, onder de inhoudslijst | Gids 4 | "Vergelijk met de lijst van Denk Vooruit" | Bouwt vertrouwen op. |
| `/faq` | Gids 1, 2 en 3 | Per FAQ-antwoord een link ("Lees de gids") | Houdt bezoekers langer op de site. |
| Elke gids | `/pakket` | "Noodpakket thuis" (staat al in de teksten) | De conversiestap. Steeds één rustige verwijzing, niet meer. |
| Elke gids | De andere gidsen | Zoals in de teksten | Onderlinge links. |
| Gids 1 | Gids 3 | "Licht en warmte bij stroomuitval" | Staat al in de tekst. |
| `/zakelijk` | Gids 4 | "Wat adviseert de overheid?" | Voor zakelijke kopers die de bron willen zien. |

Gebruik duidelijke linkteksten, geen "klik hier". Houd per pagina een paar links, niet tientallen.

## Structured data (JSON-LD)

### Homepage: FAQPage

Aanwezig op `/` en `/faq`. De homepage toont de eerste 4 vragen uit `faq-data.ts` zowel zichtbaar als in de JSON-LD. Dat klopt: de gemarkeerde vragen komen overeen met wat de bezoeker ziet. De antwoorden zijn gewone tekst. In orde.

**Let op:** Google toont sinds augustus 2023 FAQ-uitklapblokken in de zoekresultaten alleen nog voor bekende overheids- en gezondheidssites (bron: Google Search Central blog, "Changes to HowTo and FAQ rich results", augustus 2023; controleer dit zelf op developers.google.com). Voor een webshop levert de markup dus waarschijnlijk geen zichtbaar rich result op. Het kan geen kwaad om hem te houden, maar verwacht er geen uitklapblokken van.

### `/pakket`: Product

Aanwezig. Wat er goed is: `name`, `description`, `brand`, `sku`, `url`, `offers` met `price` ("129.95"), `priceCurrency` ("EUR") en `availability`. De prijs komt uit dezelfde bron als de pagina, dus ze lopen gelijk.

**Wat ontbreekt of beter kan:**

| Punt | Nu | Voorstel |
|---|---|---|
| `image` | Verwijst naar `/hero/pakket.svg` (`public/hero` bevat alleen een SVG). | Zet een echte foto van het pakket neer (`public/hero/pakket.png` of `.webp`, minimaal 1200 pixels breed). De code neemt die automatisch op. Google adviseert rasterafbeeldingen voor productresultaten. |
| `offers.url` | Ontbreekt. | Voeg `url` toe (zelfde als de productpagina). |
| `offers.availability` | Staat vast op `InStock`. | Laat dit meebewegen met de voorraad, anders klopt de markup niet als iets uitverkocht is. |
| `offers.priceValidUntil` | Ontbreekt. | Optioneel. Alleen invullen als je dit bijhoudt. |
| Verzending en retour | Ontbreekt. | Optioneel: `shippingDetails` (gratis, NL en BE) en `hasMerchantReturnPolicy` (14 dagen). Dat helpt bij Google Merchant-vermeldingen. |
| `aggregateRating` / `review` | Ontbreekt. | **Niet toevoegen** zolang er geen echte reviews zijn. |
| `gtin`, `mpn` | Ontbreekt. | Niet nodig voor een eigen samengesteld pakket. |

### Organisatie en site

Er is nu geen `Organization`- of `WebSite`-markup. Voeg een eenvoudige `Organization` toe met naam, url en e-mail. Voeg geen KvK-nummer, adres of telefoonnummer toe zolang `company` in `site.ts` leeg is.

### Voor de gidsen

- Gebruik `Article` (met `headline`, `datePublished`, `dateModified`, `author`). Gebruik als auteur de organisatie, niet verzonnen personen.
- Voeg `FAQPage` alleen toe als de pagina zichtbaar vragen en antwoorden heeft.
- Voeg `BreadcrumbList` toe (Home, Gidsen, titel).

## Andere technische punten

| Punt | Stand | Voorstel |
|---|---|---|
| `sitemap.xml` | Niet gevonden in `web/src` of `web/public`. | Voeg `src/app/sitemap.ts` toe met `/`, `/pakket`, `/faq`, `/zakelijk`, `/contact`, de gidsen en de juridische pagina's. Laat winkelwagen, afrekenen, bedankt en admin weg. |
| `robots.txt` | Niet gevonden. | Voeg `src/app/robots.ts` toe: alles toestaan behalve `/admin`, `/api`, `/winkelwagen`, `/afrekenen` en `/bedankt`, en verwijs naar de sitemap. |
| Canonical | Alleen op `/pakket` en `/faq`. | Voeg canonical toe op `/`, `/zakelijk` en de gidsen. |
| Open Graph en Twitter | De layout zet alleen `type`, `locale` en `siteName`. Geen `og:image`, `og:title` of `og:description` per pagina. | Voeg per pagina titel, beschrijving en een afbeelding toe (belangrijk voor delen via WhatsApp en sociale media, waar de storing van 30 november zeker gedeeld wordt). |
| Taal | `<html lang="nl">`. | In orde. |
| Redirects | Oude adressen verwijzen permanent naar `/pakket`. | In orde. |
| Beheer in de footer | `rel="nofollow"`. | In orde. |
| Snelheid en mobiel | Niet getest door mij. | Laat de website-bouwer Lighthouse draaien op `/` en `/pakket`. |
| `lastmod` / datum in gidsen | Nog niet bestaand. | Zet een zichtbare datum "Bijgewerkt op ..." in elke gids. Dat is relevant bij overheidsadviezen die kunnen veranderen. |

## Bronnen en gelezen op 1 december 2026

Liander (liander.nl), Denk Vooruit (denkvooruit.nl), Voedingscentrum (voedingscentrum.nl), Brandweer (brandweer.nl), Veiligheidsregio Amsterdam-Amstelland (veiligheidsregioaa.nl), NH Nieuws (nhnieuws.nl), NOS (nos.nl), Gezondheid.be, Reformatorisch Dagblad via Headliner. De exacte adressen staan in de gidsen en in `faq-voorstellen.md`.

**Verschil met de opdrachtbeschrijving:** de opdracht noemt postcodes 1051, 1056 en 1057 en een "hoogspanningsruimte". NH Nieuws en de veiligheidsregio noemen 1051, 1055, 1056 en 1057 en een "middenspanningsstation" (de veiligheidsregio gebruikt zelf ook de woorden transformatorhuisje en hoogspanningsruimte). Ik heb in gids 1 de postcodes uit de bron gebruikt en "station van Liander" geschreven. Controleer zelf of de postcode 1055 erbij hoort.
