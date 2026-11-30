# Design-referenties

> **In het kort:** Dit document laat zien welke websites als inspiratie dienden voor het herontwerp van de webshop (30-11-2026), en wat we daarvan hebben geleerd. We namen alleen de richting over: geen teksten, beelden, logo's of precieze opmaak. Het nieuwe ontwerp is rustig en productgericht: één boodschap ("een pakket voor als stroom en gas uitvallen"), veel witruimte en bij elk product een beeld op een licht getinte tegel. Je hoeft hier niets mee te doen, tenzij je het ontwerp wilt aanpassen.

## Begrippen in dit document

| Begrip | Uitleg |
|---|---|
| **Hero** | Het grote eerste blok bovenaan een webpagina, met de hoofdboodschap en de belangrijkste knop. |
| **Tegel** | Het lichtgrijze vlak met afgeronde hoeken waarop een productbeeld staat. |
| **Compositie** | Eén beeld waarin alle spullen van het pakket samen te zien zijn. |
| **Koopbalk** | De balk met prijs en knop die verschijnt zodra je voorbij de bovenste knop scrolt. |
| **Schreefloos** | Een lettertype zonder schreven (de kleine streepjes aan de uiteinden van letters). |
| **Palet** | De vaste set kleuren van de site. De codes (bijv. `#F4F5F2`) zijn de exacte kleurwaarden. |
| **WCAG AA** | De gangbare norm voor leesbaarheid: genoeg contrast tussen tekst en achtergrond. |
| **land-book.com / supahero.io** | Websites die verzamelingen van goed ontworpen webpagina's en hero-blokken tonen. |

## Hoe is gezocht?

Bekeken op 30-11-2026 in de browser:
- **land-book.com**, met de zoektermen ecommerce, hardware, physical product en outdoor;
- **supahero.io**, een verzameling van hero-blokken, gericht op hardware, productlanceringen en webwinkels.

## De referenties

| # | Referentie | Waar gevonden | Wat we er goed aan vinden | Wat we overnemen (als richting) |
|---|---|---|---|---|
| 1 | Standard Equipment (onderdelen en meubels) | land-book, hardware | De hero is een "flat lay" van losse onderdelen op een egale ondergrond. Daaronder staat elk product gecentreerd op een eigen, identieke lichtgrijze tegel. | **Productweergave:** elk product op een even grote, licht getinte tegel; het pakket als één compositie van alle spullen. |
| 2 | rhode (huidverzorging) | land-book, physical product | Productkaarten met het object in het midden, met daaronder klein de naam en de prijs. Op mobiel veeg je horizontaal door de producten. | **Raster "Wat zit erin":** beeld boven, kort onderschrift eronder. **Mobiel:** de extra's als horizontaal veegbare rij. |
| 3 | Talgh (deodorant) | land-book, physical product | Eén feitelijke zin als eigen blok, met veel lucht eromheen. | **Witruimte:** de regel "Eten en water zitten er niet in." staat als eigen kop, niet verstopt in een alinea. |
| 4 | Apple iMac | supahero | De hele productfamilie staat samen in één beeld, met direct daaronder één knop en een prijsregel. | **CTA-opbouw:** prijs en knop staan direct naast elkaar, zonder extra tekst ertussen. |
| 5 | Yucca Packaging | supahero | Een grote kop in een licht gewicht links, het product rechts op een egale ondergrond. | **Compositie van de hero:** tekst links (5 van 12 kolommen), beeld rechts (7 van 12). |
| 6 | Secchiari Boots | supahero | Contrast in gewicht binnen één kop (dun naast vet, zelfde letter). | **Typografie:** "Een pakket voor als" in een dun gewicht, "stroom en gas uitvallen." vet. Zo springt de kern eruit zonder extra kleur. |
| 7 | Torch (sensor voor vroege branddetectie) | land-book, outdoor | Een veiligheidsproduct dat rustig blijft: één accentkleur, alleen voor de kern en de hoofdknop. | **Kleur:** één actiekleur (dennengroen) voor knoppen en links; geen alarmkleuren. |
| 8 | RODA (buitenmeubels) | land-book, outdoor | Een productraster met het onderschrift ónder het beeld, niet erop. Op mobiel twee kolommen. | **Raster:** vier kolommen op desktop, twee op mobiel; geen labels op de beelden. |

Bewust **niet** overgenomen: donkere SaaS-hero's (bijvoorbeeld Roasti) en modefotografie (bijvoorbeeld Axim). Die passen niet bij een rustig, betrouwbaar huishoudproduct.

## Ons eigen ontwerp in het kort

- **Eén boodschap, één keer:** "Een pakket voor als stroom en gas uitvallen." De pagina heeft daarna alleen nog: wat zit erin, de regel over eten en water met de extra's, vier vragen en de footer.
- **Kleuren: koel lichtgrijs met één actiekleur.**

  | Naam | Code | Waarvoor |
  |---|---|---|
  | Papier | `#F4F5F2` | Achtergrond |
  | Tegel | `#E7EAE5` | Ondergrond van alle productbeelden |
  | Wit | `#FFFFFF` | Kaarten (extra's, totaal, formulieren) |
  | Inkt | `#141917` | Tekst |
  | Grijs | `#565E5A` | Bijtekst (contrast 6,1 : 1 op papier) |
  | Dennengroen | `#1F5041` | Knoppen en links (witte tekst: 9,2 : 1) |
  | Lamplicht | `#F0A236` | Alleen in de illustraties (licht, vlam) en de focusrand |
  | CO-rood | `#A8261D` | Alleen voor de koolmonoxide-waarschuwing |

- **Lettertype:** Geist (schreefloos) voor alles, Geist Mono alleen in de admin. Koppen in halfvet met krappe letterafstand, met dun naast vet als enige accent.
- **Vormen:** knoppen zijn pillen; tegels en kaarten hebben hoeken van 20 px, grote vlakken (het pakketbeeld, het blok met extra's) 28 px; invoervelden 12 px.
- **Productbeelden:** vierkant, `object-contain`, op de tegelkleur. Tijdelijk zijn het eigen illustraties in één stijl (zie `docs/foto-bronnen.md` voor de bestandsnamen, zodat je ze kunt vervangen).
- **Koopgemak:** prijs en knop staan in het eerste scherm, ook op mobiel. Scrol je verder, dan verschijnt een koopbalk (op mobiel onderaan, op desktop als zwevende pil).
- **Bewust vermeden:**
  - angstbeelden en alarmkleuren;
  - nepkortingen, nepreviews en aftellers;
  - logo's van de overheid of de huisstijl van de campagne Denk vooruit;
  - labels of badges op productbeelden.
