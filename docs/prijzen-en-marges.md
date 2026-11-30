# Prijzen en marges

> **In het kort:** Met de bronnen van 30-11-2026 verdient geen enkel niveau genoeg. Basis (€ 99,95) staat op break-even (bruto € 0,10 per pakket) en na verzending en fulfilment verlies je € 16,90. Lite, Pro en Max hebben zelfs een negatieve brutomarge: de inkoop ligt boven de omzet excl. btw. Dat komt vooral door de nieuwe producten voor "zonder gas en stroom" (gasstel € 41, powerstation € 235, slaapzakken, zonnepaneel) die in de catalogus onder of net boven inkoop staan, en doordat een pakket goedkoper is dan de losse producten bij elkaar. Voor ongeveer 30% brutomarge zijn de pakketprijzen ongeveer **€ 136–143 (Basis), € 331–356 (Lite), € 473–525 (Pro) en € 1.254–1.338 (Max)**. Dat is boven de huidige losse prijzen, dus eerst de inkoop van de dure artikelen verlagen. Het powerstation heeft apart maar 5% marge. Alle inkoopprijzen zijn nog zoekresultaten en schattingen; er zijn geen offertes.

## Toegepaste prijzen (30-11-2026, in de webshop)

De verkoopprijzen zijn in de webshop aangepast, zodat niets meer onder de inkoopprijs wordt verkocht. Dat geldt ook voor losse producten bij "zelf bouwen".

| Niveau | Was | Nu | Inkoop (huidige bronnen) | Bruto ca. |
|---|---|---|---|---|
| Basis | € 99,95 | **€ 134,95** | € 85,26 | 25% |
| Lite | € 189,95 | **€ 334,95** | € 212,10 | 25% |
| Pro | € 299,95 | **€ 489,95** | € 313,65 | 25% |
| Max | € 799,95 | **€ 1.249,95** | € 790,88 | 25% |

Deze losse prijzen zijn verhoogd tot ongeveer 28% marge:

| Product | Was | Nu |
|---|---|---|
| Houdbaar water 0,5 L | € 2,49 | € 2,95 |
| Jerrycan 10 L | € 5,95 | € 16,95 |
| Gevriesdroogde maaltijd | € 10,95 | € 16,95 |
| LED-lantaarn | € 9,95 | € 14,95 |
| Zonnepaneel 60 W | € 99,95 | € 137,95 |
| Powerstation | € 299,95 | € 394,95 |
| Slaapzak | € 39,95 | € 69,95 |
| Mobiel gasstel | € 24,95 | € 69,95 |
| Fluitketel | € 12,95 | € 20,95 |
| Documentenmap | € 6,95 | € 8,95 |

**Let op:** een aantal van deze prijzen ligt duidelijk boven wat een klant elders betaalt. Een jerrycan kost in de winkel ongeveer € 7–10, een gasstel € 20–30 en een Jackery 300 ongeveer € 299. Dat komt doordat we die spullen nu zelf tegen winkelprijs inkopen. De echte oplossing is goedkopere inkoop: groothandel, offertes of andere merken (zie de tabel "Producten onder inkoop" hieronder). Daarna kunnen de prijzen weer omlaag.

## Wat moet jij doen?

1. **Beslis over de prijzen.** Kies tussen (a) pakketprijzen verhogen naar de aanbevolen bedragen hieronder, of (b) eerst de inkoop verlagen en dan pas prijzen vaststellen. Tip: begin met de grootste lekken: gasstel, powerstation, slaapzak, zonnepaneel, jerrycan, waterketel en lantaarn staan in de catalogus onder of rond inkoop (zie "Producten onder inkoop").
2. **Controleer drie prijzen die ik niet kon zien:** slaapzak Decathlon Arpenaz 0° (schatting € 49,99 incl.), fluitketel 1,5 L (schatting € 14,99 incl.) en het Jackery-powerstation bij Decathlon NL (nu de Belgische prijs).
3. **Verstuur de offerteaanvraag** voor voedsel en water (`docs/offerte-aanvragen/one-stop-groothandel.md`). Zakelijke prijzen voor rantsoen en maaltijden maken Basis ongeveer € 4,60 goedkoper en Lite € 15, Pro € 31 en Max € 50.
4. **Vraag zakelijke staffelprijzen** bij Decathlon (powerstation, slaapzak), ANWB (gasstel, zonnepaneel) en Anker (Anker 521 is € 37 goedkoper dan de Jackery maar 256 Wh).
5. **Koop 1 sample** van de Chinese blusdeken en vraag het EN 1869-testrapport. Zonder rapport is de fallback ~€ 18–21 per deken.
6. **Beslis over verzendkosten**: een Max-pakket is ~40 kg. Rekenen met gratis verzending is niet haalbaar.
7. **Werk dit document bij** zodra offertes binnen zijn.

## Begrippen in dit document

| Begrip | Uitleg |
|---|---|
| **Verkoopprijs** | Wat de klant betaalt, inclusief btw. |
| **Omzet excl. btw** | De verkoopprijs zonder btw. Dit is wat jij echt ontvangt. Voedsel en water vallen onder 9% btw, de rest onder 21%. Een pakket heeft dus een gemengd btw-tarief. |
| **Inkoop** | Wat je betaalt aan leveranciers voor de inhoud van één pakket, zonder btw. |
| **Brutomarge (bruto)** | Omzet excl. btw min inkoop. Tussen haakjes staat dat als percentage van de omzet excl. btw. |
| **Fulfilment** | Het opslaan, inpakken en klaarmaken van bestellingen door een fulfilmentbedrijf. Hier geschat op € 4,50 per pakket. |
| **Netto** | Brutomarge min verzending min fulfilment (€ 4,50). Dit blijft per pakket over vóór marketing en vaste kosten. |
| **MOQ** | *Minimum order quantity*: de minimale afname per bestelling bij een leverancier. "MOQ ≤ 100" betekent dat je hooguit 100 stuks hoeft af te nemen. |
| **Hefboom** | Een maatregel die de marge flink kan verbeteren. |

---

---

## Actuele berekening (30-11-2026, vier niveaus)

**Basis, Lite, Pro en Max: elk 2 personen, 72 uur, cumulatief.** Gerekend met de gekozen bronnen in de admin (Leveranciers) en 50 pakketten per niveau.

**Aannames (alle schattingen, behalve de prijzen uit `catalog.ts`):**
- **Verkoopprijs:** uit `web/src/data/catalog.ts` (Basis € 99,95 · Lite € 189,95 · Pro € 299,95 · Max € 799,95).
- **Omzet excl. btw:** de pakketprijs is naar rato van de losse prijzen verdeeld; water en voedsel 9% btw, de rest 21%. Daardoor is het btw-tarief per pakket gemengd (Basis en Lite ~17,4% effectief).
- **Inkoop:** uit `sourcing.ts` bij gekozen bronnen, excl. btw. Aantal leveranciers per niveau: Basis 9, Lite 12, Pro 12, Max 13.
- **Verzending (schatting):** gewicht per niveau plus doos/vulling 0,8 kg; tarief ≤ 8 kg € 6,95 · ≤ 15 kg € 12,50 · ≤ 25 kg € 14,00 · > 25 kg € 19,50. Dit zijn eigen aannames, geen tarieven van een vervoerder.
- **Fulfilment:** € 4,50 per pakket.
- **Netto:** bruto − verzending − fulfilment, vóór marketing en vaste kosten.

### Variant A: voedsel en water tegen winkelprijzen (zoals nu in de admin)

Rantsoen € 5,14, gevriesdroogde maaltijd € 10,55, water € 1,90 (nog geen offertes).

| Niveau | Verkoopprijs | Omzet excl. btw | Inkoop | Bruto | Gewicht | Verzending | Fulfilment | Netto |
|---|---|---|---|---|---|---|---|---|
| Basis | € 99,95 | € 85,36 | € 85,26 | € 0,10 (0%) | ~9 kg | € 12,50 | € 4,50 | **−€ 16,90 (−20%)** |
| Lite | € 189,95 | € 162,20 | € 212,10 | **−€ 49,90 (−31%)** | ~18 kg | € 14,00 | € 4,50 | **−€ 68,40 (−42%)** |
| Pro | € 299,95 | € 257,06 | € 313,65 | **−€ 56,59 (−22%)** | ~25 kg | € 14,00 | € 4,50 | **−€ 75,09 (−29%)** |
| Max | € 799,95 | € 676,90 | € 790,88 | **−€ 113,98 (−17%)** | ~40 kg | € 19,50 | € 4,50 | **−€ 137,98 (−20%)** |

### Variant B: zakelijke voedselprijzen (aanname na offerte)

Rantsoen € 4,00 en maaltijd € 6,50 (de richtprijzen uit eerdere onderzoeken; **nog niet bevestigd**).

| Niveau | Inkoop | Bruto | Netto na verzending + fulfilment |
|---|---|---|---|
| Basis | € 80,70 | € 4,66 (5%) | −€ 12,34 (−14%) |
| Lite | € 197,16 | −€ 34,96 (−22%) | −€ 53,46 (−33%) |
| Pro | € 282,51 | −€ 25,45 (−10%) | −€ 43,95 (−17%) |
| Max | € 741,26 | −€ 64,36 (−10%) | −€ 88,36 (−13%) |

### Aanbevolen verkoopprijs voor ongeveer 30% brutomarge

Berekening: inkoop ÷ 0,70 = omzet excl. btw; daarna het gemengde btw-tarief erbij en afgerond naar boven op €x,95.

| Niveau | Huidige prijs | Aanbevolen, variant A (winkelprijs voedsel) | Aanbevolen, variant B (zakelijke voedselprijs) | Verschil A–B | Losse waarde in de catalogus |
|---|---|---|---|---|---|
| Basis | € 99,95 | **€ 142,95** | € 135,95 | € 7,00 | € 154,19 |
| Lite | € 189,95 | **€ 355,95** | € 330,95 | € 25,00 | € 329,43 |
| Pro | € 299,95 | **€ 524,95** | € 472,95 | € 52,00 | € 470,87 |
| Max | € 799,95 | **€ 1.337,95** | € 1.253,95 | € 84,00 | € 1.074,06 |

**Wat de aanname "zakelijke voedselprijs ja of nee" uitmaakt:** vooral voor Pro en Max, omdat daar 6–10 maaltijden en 4–8 rantsoenen in zitten. Pro wordt ~€ 31 goedkoper in inkoop, Max ~€ 50, Lite ~€ 15 en Basis ~€ 4,60. Een prijs met zakelijke voedselprijs is dus alleen veilig na een echte offerte.

**Let op:** de aanbevolen prijzen voor Lite, Pro en Max liggen **boven de losse prijzen bij elkaar**. Dat kan niet werken: de klant betaalt dan meer voor het pakket dan voor de losse producten. Daarom is de echte oplossing de inkoop van de dure artikelen, niet alleen de prijs.

### Producten onder of rond inkoop (catalogusprijs excl. btw tegenover inkoop)

| Product | Verkoop excl. btw | Inkoop | Bruto | Mogelijke oplossing |
|---|---|---|---|---|
| Mobiel gasstel in koffer | € 20,62 | € 41,28 | −100% | Alibaba-OEM ~€ 19,50 (importrisico, EN 521 nodig) of prijs naar ~€ 71,95 (30% marge) |
| Jerrycan 10 L | € 4,92 | € 9,88 | −101% | Gamma € 7,02 (prijs dan ≥ € 12,95); bij Decathlon ≥ € 17,95 |
| Slaapzak 0 °C | € 33,02 | € 41,31 (schatting) | −25% | Prijs naar ~€ 71,95; of Action-slaapzak € 8,22 als die écht 0 °C haalt (onwaarschijnlijk) |
| Fluitketel 1,5 L | € 10,70 | € 12,39 (schatting) | −16% | Goedkopere ketel zoeken |
| Maaltijd gevriesdroogd | € 10,05 | € 10,55 | −5% | Zakelijke prijs ~€ 6,50 |
| LED-lantaarn | € 8,22 | € 8,63 | −5% | Chinese lantaarn ~€ 3,50 landed incl. batterijen (MOQ 100) |
| Zonnepaneel 60 W | € 82,60 | € 81,82 | 1% | Prijs naar ~€ 149,95 |
| Powerstation 300 Wh | € 247,89 | € 234,70 | 5% | Zie hieronder |
| Documentenmap | € 5,74 | € 4,88 | 15% | Goedkopere waterdichte map met MOQ ≤ 100 zoeken |

### Powerstation apart (duur artikel)

| | Jackery 300 Plus (gekozen) | Anker 521 (alternatief) |
|---|---|---|
| Inkoop excl. btw | € 234,70 (€ 283,99 incl., Decathlon BE) [snippet] | € 197,52 (€ 239 incl., tijdelijke aanbieding) [snippet] |
| Verkoopprijs excl. btw (€ 299,95 incl.) | € 247,89 | € 247,89 |
| Bruto | **€ 13,19 (5,3%)** | € 50,37 (20%) |
| Prijs voor 30% marge | **€ 405,95 incl.** | € 345,95 incl. |
| Bij verzending (4 kg) en fulfilment | € 13,19 − € 6,95 − € 4,50 = **€ 1,74** | € 38,92 |

Het powerstation is ruim 30% van de inkoop van Max, maar levert bijna niets op. Als losse verkoop blijft het dus alleen kostendekkend bij een hogere prijs of een goedkopere bron (Anker, of zakelijke prijs). Een Chinees powerstation met MOQ 100 vraagt ~€ 27.000 voorraad, UN38.3-papieren en een veiligheidsbeoordeling: niet doen voor de start.

### Add-on "Extra persoon" (€ 29,95 incl., 9% btw)

Inhoud: 6× water 0,5 L, 2× noodrantsoen, 1× nooddeken (~4,9 kg).

| | Variant A (winkelprijzen) | Variant B (zakelijk) |
|---|---|---|
| Omzet excl. btw | € 27,48 | € 27,48 |
| Inkoop | € 22,53 | € 20,25 |
| Bruto | € 4,95 (18%) | € 7,23 (26%) |
| Verzending € 6,95 + fulfilment € 4,50 | netto **−€ 6,50** | netto **−€ 4,22** |
| Aanbevolen prijs voor 30% bruto | **€ 35,95** | € 31,95 |

Als de add-on samen met een pakket wordt besteld, valt de verzending grotendeels weg (alleen extra gewicht). Daarmee is hij dan nog net positief.

### Risico's in deze berekening

- **Prijzen uit zoekresultaten**, niet van de pagina: jerrycan, lantaarn, powerstation, zonnepaneel, gasstel, nooddeken, blusdeken, noodtoilet, documentenmap. Alles kan nog +/− 20% bewegen.
- **Schattingen zonder bron**: slaapzak, fluitketel, water (Viking Life) en verzending.
- **Chinese blusdeken** (€ 1,89) is voorwaardelijk. Bij de EU-fallback (€ 18,14 excl.) gaat de inkoop van Max met ~€ 16 omhoog.
- **Btw-behandeling bij Duitse/Roemeense winkels** (nooddeken, noodtoilet-alternatief) is conservatief gerekend.

---

## Keuzes die eerder al in de samenstelling zijn gemaakt

Deze aanpassingen zijn gedaan na het allereerste prijsvoorstel. Ze zitten ook in de actuele berekening.

- **De eerste prijzen waren verliesgevend.** Basis kostte toen € 54,95, terwijl de inkoop ongeveer € 57 was.
- **Minder water per pakket.** Er zit 3 L per persoon in, plus zuiveringstabletten of een filter. Houdbaar water kost ongeveer € 3,60 per liter aan inkoop. De site legt uit dat je de rest (tot 9 L per persoon) zelf opslaat. Dat is eerlijk en past bij hoe de winkel zich presenteert.
- **Ander noodrantsoen.** Seven Oceans 500 g (ongeveer € 4 inkoop) in plaats van Datrex 3600 (ongeveer € 8,50).
- **Brander zonder gascartouche.** Gascartouches vallen bij verzending onder de regels voor gevaarlijke stoffen.
- **Thuisblijf 7 dagen:** minder gevriesdroogde maaltijden (€ 6,50 per stuk inkoop) en meer noodrantsoen.

## Ter vergelijking: prijzen van concurrenten

| Aanbieder | Prijs |
|---|---|
| Zelf samenstellen bij Action | ongeveer € 40 |
| DreamGoods | € 70 |
| Stemap | € 95 |
| Noodrantsoen.nl 3-daagse box | € 99 |
| Brixy | € 120 |
| ANWB XL | € 179 |
| ANWB Plus | € 299 |

---

---

## Eerdere berekening (verouderd)

**Gebruik deze cijfers niet meer.** De assortimentsopzet met Basis 72, Gezin 72, Zonder stroom & gas en Thuisblijf 7 dagen is vervangen door Basis, Lite, Pro en Max. De twee oudere berekeningen staan hier alleen om te zien wat er veranderd is.

### Versie 2 (30-11-2026, oude pakketten, na vergelijking met Action)



Deze berekening hoort bij de vergelijking met Action en de eis van een kleine minimale afname.

**Hoe is gekozen waar een artikel vandaan komt?**
- Alleen leveranciers met een minimale afname (MOQ) van 100 stuks of minder.
- Action als die goedkoper is.
- Zo min mogelijk verschillende leveranciers.

**Hoe is gerekend?**
- Met de admin-bestellijst, uitgaande van 50 pakketten.
- Verzending is per pakket geschat op basis van het gewicht.
- Fulfilment is € 4,50 per pakket.

| Pakket | Prijs | Omzet excl. btw | Inkoop | Bruto | Verzending | Netto | Aantal leveranciers |
|---|---|---|---|---|---|---|---|
| Basis 72 | € 89,95 | € 76,89 | € 56,21 | € 20,68 (27%) | € 6,95 | € 9,23 (12%) | 6 |
| Gezin 72 | € 189,95 | € 164,34 | € 134,61 | € 29,73 (18%) | € 12,50 | € 12,73 (8%) | 5 |
| Zonder stroom & gas | € 139,95 | € 118,83 | € 102,90 | € 15,93 (13%) | € 8,50 | € 2,93 (2%) | 7 |
| Thuisblijf 7 dagen | € 299,95 | € 258,78 | € 239,29 | € 19,48 (8%) | € 14,00 | € 0,98 (0%) | 6 |

#### Waarom de marges lager zijn dan in de eerste berekening

- **Voedsel en water zijn nu tegen winkelprijzen gerekend.** Groothandelsprijzen zijn pas bekend na een offerte. Tot die tijd is met de hogere winkelprijs gerekend.
- **De verzending is realistischer geschat.** Een Gezin-pakket weegt ongeveer 13 kg. Dat kost meer dan de vaste € 6,50 die eerst was aangenomen.

#### Grootste hefbomen, in volgorde van belang

1. **Zakelijke prijzen voor voedsel.**
   - Pro Ration-maaltijd: nu € 10,55, met een groothandelsprijs ongeveer € 6,50.
   - Seven Oceans-noodrantsoen: nu € 5,14, met een groothandelsprijs ongeveer € 4.
   - Thuisblijf wordt daarmee ongeveer € 30 per pakket beter, Zonder stroom & gas ongeveer € 10 per pakket.
   - De conceptofferte hiervoor staat in `docs/offerte-aanvragen/one-stop-groothandel.md`.
2. **Aquatabs (waterzuiveringstabletten): 10 stuks in plaats van 50 stuks per pakket.** Dat scheelt ongeveer € 4 per pakket.
3. **Verzending.** Sluit een contract met een vervoerder voor lagere tarieven, of laat de klant verzendkosten betalen bij de zware pakketten.
4. **Verkoopprijzen herzien.** Zonder stroom & gas en Thuisblijf zitten nu te dicht op de inkoopprijs.



### Versie 1 (eerste voorstel, 30-11-2026)


Dit was het eerste voorstel van 30-11-2026. **Gebruik deze cijfers niet meer**: ze zijn vervangen door de actuele berekening hierboven. Ze staan hier alleen om te zien wat er veranderd is.

**Uitgangspunten toen:**
- Inkoopprijzen waren schattingen uit [leveranciers.md](leveranciers.md): zonder btw, inclusief vracht en invoerkosten. Er waren nog geen offertes.
- Fulfilment € 4,50 en gratis verzending (kosten voor jou € 6,50) waren ook schattingen.
- De berekening is gemaakt vóór de vergelijking met Action en vóór de eis van maximaal 100 stuks minimale afname per artikel.

| Pakket | Verkoopprijs | Losse waarde | Omzet excl. btw | Inkoop | Brutomarge | Netto na fulfilment + verzending |
|---|---|---|---|---|---|---|
| Basis 72 | € 89,95 | € 124,34 | € 76,89 | € 57,10 | € 19,79 (26%) | € 8,79 (11%) |
| Gezin 72 | € 189,95 | € 273,47 | € 164,34 | € 122,10 | € 42,24 (26%) | € 31,24 (19%) |
| Zonder stroom & gas | € 139,95 | € 212,14 | € 118,83 | € 80,10 | € 38,73 (33%) | € 27,73 (23%) |
| Thuisblijf 7 dagen | € 299,95 | € 439,03 | € 258,78 | € 181,10 | € 77,68 (30%) | € 66,68 (26%) |

"Losse waarde" is wat alle artikelen samen zouden kosten als je ze los koopt in de webshop.

**Hefbomen die toen zijn genoemd:**
1. **Basis in een bedrukte doos (ongeveer € 2,50) in plaats van een rugzak (ongeveer € 8).** Dat scheelt € 5,50. De netto marge gaat dan naar ongeveer 18%.
2. **Grotere inkoop** van radio, dekens en rugzakken in China, bij een minimale afname van 500 stuks of meer.
3. **Abonnement "Altijd vers" en zakelijke bestellingen.** Daar zit de echte marge, omdat de kosten voor marketing en verzending per stuk laag zijn.
4. **Gezin en Zonder stroom & gas als hoofdproducten** op de site laten zien. Die hadden toen de beste marge en de meeste waarde voor de klant.
