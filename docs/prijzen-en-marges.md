# Prijzen en marges

> **In het kort:** Met de bronnen van 30-11-2026 verdient geen enkel niveau genoeg. Basis (€ 99,95) staat op break-even (bruto € 0,10 per pakket) en na verzending en fulfilment verlies je € 16,90. Lite, Pro en Max hebben zelfs een negatieve brutomarge: de inkoop ligt boven de omzet excl. btw. Dat komt vooral door de nieuwe producten voor "zonder gas en stroom" (gasstel € 41, powerstation € 235, slaapzakken, zonnepaneel) die in de catalogus onder of net boven inkoop staan, en doordat een pakket goedkoper is dan de losse producten bij elkaar. Voor ongeveer 30% brutomarge zijn de pakketprijzen ongeveer **€ 136–143 (Basis), € 331–356 (Lite), € 473–525 (Pro) en € 1.254–1.338 (Max)**. Dat is boven de huidige losse prijzen, dus eerst de inkoop van de dure artikelen verlagen. Het powerstation heeft apart maar 5% marge. Alle inkoopprijzen zijn nog zoekresultaten en schattingen; er zijn geen offertes.

## Het ene pakket (nieuw, 30-11-2026 ronde 2)

> **Let op:** de rest van dit document gaat over de vier oude niveaus (Basis, Lite, Pro, Max) en is verouderd. De webshop heeft nu **één pakket** ("Noodpakket thuis") met upsells. Dit is de actuele berekening, met de gekozen bronnen in `web/src/data/admin/sourcing.ts` (excl. btw), de pakketprijzen uit `web/src/data/package.json` en de losse prijzen en btw-tarieven uit `catalog.ts`. Verzending (zwaar: ± 10 kg voor 2 personen) en fulfilment (€ 4,50) zijn niet meegerekend; dit is **brutomarge**.

**Prijzen:** basisprijs per huishouden € 164,95 incl. btw, € 60,00 per persoon incl. btw.

**Hoe omzet excl. btw is gerekend:** de prijs is naar rato van de losse catalogusprijzen verdeeld over het 9%-deel (water, noodrantsoen: alleen per persoon) en het 21%-deel (de rest). Het huishoudendeel is dus 100% 21% btw; het persoonsdeel is voor 81% van de waarde 9% btw. Omzet excl. btw: **€ 136,32 per huishouden** en **€ 54,01 per persoon**.

### Inkoop per huishouden en per persoon (excl. btw)

| Deel | Artikelen | Inkoop |
|---|---|---|
| Per huishouden | jerrycan Gamma 7,02 · tabletten Shotline24 1,65 · radio Action 8,22 · powerbank 10.000 Action 8,22 · lantaarn Gamma + batterijen 7,97 · hoofdlamp Action 3,18 · 100 waxinelichtjes + aansteker 2,99 · batterijen-set 2,96 · EHBO Action 3,30 · noodtoiletzakken De Online Drogist 5,11 · hygiëneset 2,71 · documentenmap 123inkt 4,88 · rugzak Action 2,47 | **€ 60,68** |
| Per persoon | 6 × water Nootica (6 × 2,74) · 3 × noodrantsoen Gearpoint (3 × 5,95) · nooddeken 123inkt 1,91 · fleecedeken Action 1,48 | **€ 37,68** |

### Marge bij 1, 2 en 4 personen

| Personen | Verkoopprijs incl. btw | Omzet excl. btw | Inkoop | Brutomarge |
|---|---|---|---|---|
| 1 | € 164,95 | € 139,57 | € 98,37 | **€ 41,20 (30%)** |
| 2 (standaard) | € 224,95 | € 192,89 | € 136,05 | **€ 56,84 (29%)** |
| 4 | € 344,95 | € 300,17 | € 211,42 | **€ 88,75 (30%)** |

Rekenregel: de prijs is € 164,95 voor 1 persoon (huishoudendeel + eerste persoon samen) plus € 60,00 per extra persoon. Elke extra persoon levert € 54,01 omzet excl. btw op tegen € 37,68 inkoop (30% marge), dus de marge blijft rond 30% ongeacht de grootte van het huishouden. De admin-pagina **Pakket** rekent dit live na. Het pakket weegt bij 2 personen ± 10 kg: reken op € 12,50-14,00 verzending en € 4,50 fulfilment, die niet in de marge zitten. Water (€ 2,74 inkoop per 0,5 L) is de duurste post per persoon (€ 16,44 van € 37,68).

**Wijzigingen ronde 2 die de pakketprijs niet raken:** gasstel en blusdeken zijn upsells en zitten niet in het pakket. De kern van het pakket is niet goedkoper geworden: niets onder de huidige bronnen gevonden dat aan de regels voldoet (zie tabel hieronder).

### Upsells: marge en aanbevolen verkoopprijs

Aanbevolen = inkoop ÷ 0,70 (30% marge) plus btw, afgerond op x,95; de laatste kolom is de prijs "dicht bij de markt" waar de 30%-prijs boven de markt ligt of ver onder wat de markt toelaat. Marges zijn brutomarges excl. btw.

| Upsell | Inkoop excl. (bron) | Prijs nu incl. | Marge nu | 30%-prijs incl. | Advies (markt) incl. | Marge bij advies | Opmerking |
|---|---|---|---|---|---|---|---|
| Mobiel gasstel (1 pit, cassette) | **€ 12,31** (bol.com/Lava; was € 41,28 ANWB) | € 54,95 | 73% | € 21,95 | **€ 24,95 (40%)**, of € 29,95 (50%) | 40% | Eigenaar wil € 24,95-29,95. Markt voor cassettestellen: € 22-45. Eerst sample en CE/EN 521. Plan B Outwell Etna Solo (inkoop € 24,75): verkoop € 39,95 (marge 38%) |
| CO-melder | € 10,55 (Action) | € 19,95 | 36% | € 18,95 | € 19,95 | 36% | Ongewijzigd; EN 50291 controleren |
| Gevriesdroogde maaltijd | € 10,55 (Urban Survival; Decathlon Forclaz € 6,41 zodra THT bekend) | € 16,95 | 32% | € 16,95 | € 16,95 | 32% | Met Forclaz: € 10,95 geeft 41% (120 g, kleinere portie) |
| Fluitketel 1,5 L | € 12,39 (Kruidvat, prijs niet gezien) | € 20,95 | 28% | € 21,95 | € 19,95 | 25% | Markt € 15-20; niets goedkopers gevonden |
| Powerbank 20.000 + zonnepaneel | € 19,77 (Action) | € 34,95 | 32% | € 34,95 | € 34,95 | 32% | Ongewijzigd |
| Thermosfles 1 L | € 5,74 (Action) | € 14,95 | 54% | € 9,95 | € 12,95 | 46% | Action-markt ± € 8; nu hoog |
| Slaapzak (comfort 0 °C) | € 49,58 (Decathlon Arpenaz) | € 83,95 | 29% | € 85,95 | € 69,95 | 14% | Arpenaz 0° kost bij Decathlon zelf € 59,99: op marktprijs is de marge 0%. Goedkoper: Decathlon comfort 10 °C (inkoop € 20,65, verkoop € 34,95 = 28%) met aangepaste productnaam |
| Handwarmers | € 2,45 (Action) | € 6,95 | 57% | € 4,95 | € 4,95 | 40% | Nu duur t.o.v. de markt |
| Blusdeken | **€ 15,29** (123inkt, 180 × 120; was € 18,14 Mexxo) | € 30,95 | 40% | € 26,95 | € 24,95 | 26% | 123inkt is € 18,50 incl. zelf; markt 120 × 120 € 21,95-24,95. Verkoop 180 × 120 voor € 24,95-26,95 |
| Ducttape 25 m | € 1,21 (Action) | € 4,95 | 70% | € 2,95 | € 2,95-3,95 | 50-60% | Weekactie Action |

### Ronde 2: waar is de inkoop gewijzigd?

| Product | Oude bron en prijs excl. | Nieuwe bron en prijs excl. | Verschil |
|---|---|---|---|
| Mobiel gasstel | ANWB (Rothenberger Premium) € 41,28 | bol.com/Lava (Hofftech/Borvat, plastic koffer, piëzo) € 12,31 | **−€ 28,97** |
| Blusdeken | ANWB (Mexxo 120 × 120) € 18,14 | 123inkt (123schoon 180 × 120) € 15,29 | −€ 2,85 |
| Gevriesdroogde maaltijd | Urban Survival € 10,55 | Decathlon Forclaz € 6,41: nog niet gekozen (THT onbekend) | −€ 4,14 (voorwaardelijk) |
| Slaapzak | Decathlon Arpenaz 0° € 49,58 | Decathlon comfort 10 °C € 20,65: niet gekozen (andere specificatie) | −€ 28,93 (voorwaardelijk) |
| Water, noodrantsoen, fluitketel, rest | | niets goedkopers binnen de regels (≤ 4 werkdagen, geen import) gevonden | 0 |

Effect op leveranciers: ANWB valt weg; bol.com/Lava komt erbij. Gekozen leveranciers: Action, Gamma, 123inkt, Gearpoint, Urban Survival, Decathlon, De Online Drogist, Kruidvat, bol.com/Lava, Nootica en Shotline24 = 11 (Urban Survival kan vervallen als de Forclaz-maaltijd door de THT-controle komt).

### Gasstel: oud tegenover nieuw

| | Oud | Nieuw (gekozen) | Plan B |
|---|---|---|---|
| Product | Rothenberger Premium in koffer | Hofftech/Borvat 1-pits campingkookstel, plastic koffer, piëzo (merkloos) | Outwell Etna Solo (MSF-1A, merk) |
| Bron | ANWB (partner PimXL) | bol.com, verkoper Lava | thecampingstore.eu |
| Inkoop excl. | € 41,28 | **€ 12,31** (€ 14,90 incl.) | € 24,75 (€ 29,95 incl.) |
| Keurmerk | CE (geen EN 521 gezien) | CE "zichtbaar" met pdf op de pagina; EN 521 niet vermeld; Chinees fabrikaat; 3,6/5 uit 47 beoordelingen | CE verwacht; EN 521 niet vermeld |
| Levertijd | niet getoond | 1-2 werkdagen (bol, NL-voorraad) | schatting 3 |

**Cassettes voor het site-advies:** goedkoopste is Action Butaangas navulling 227 g (artikel 2509182) à € 1,49 incl. (€ 1,23 excl.); Dometic/Cadac 227 g € 1,57; bij een stel op Campingaz CP250 kost de cassette € 3,19 (Hornbach) tot € 4 en zijn de stellen duurder. Deze cassettes passen op een gewoon MSF-1A-butaanstel. Advies: 1-2 cassettes van 227 g per 72 uur, alleen koken bij open raam en met CO-melder.

## Toegepaste prijzen (30-11-2026, in de webshop)

De pakketsamenstelling en de pakketprijzen beheer je voortaan zelf in de admin onder **Pakketten**. Daar zie je ook live de inkoop en de marge. Dit is de stand na het weghalen van het powerstation en het 60W-zonnepaneel (die vond je te veel van het goede):

| Niveau | Prijs | Inkoop (huidige bronnen) | Bruto ca. |
|---|---|---|---|
| Basis | **€ 129,95** | € 95,91 (was € 82,40) | 13% |
| Lite | **€ 329,95** | € 229,42 (was € 209,24) | 18% |
| Pro | **€ 479,95** | € 332,52 (was € 307,93) | 19% |
| Max | **€ 789,95** | € 553,72 (was € 504,95) | 18% |

### Inkoop na herbronning volgens de nieuwe regels (30-11-2026)

Gerekend met dezelfde aannames als hierboven (bronnen uit `sourcing.ts`, excl. btw; omzet excl. btw naar rato van de losse prijzen met 9% voor water en voedsel, 21% voor de rest; verzending en fulfilment niet meegenomen). Regels: levertijd ≤ 4 werkdagen, geen import, MOQ ≤ 100 of MOQ × prijs ≤ € 300. Controle: met de oude bronnen komt dezelfde rekenmethode precies op € 82,40 / 209,24 / 307,93 / 504,96 uit.

| Niveau | Prijs | Omzet excl. btw | Inkoop oud | Inkoop nieuw | Bruto nieuw |
|---|---|---|---|---|---|
| Basis | € 129,95 | € 110,76 | € 82,40 | **€ 95,91** | € 14,85 (13%) |
| Lite | € 329,95 | € 281,42 | € 209,24 | **€ 229,42** | € 52,00 (18%) |
| Pro | € 479,95 | € 411,84 | € 307,93 | **€ 332,52** | € 79,33 (19%) |
| Max | € 789,95 | € 676,93 | € 504,96 | **€ 553,72** | € 123,21 (18%) |

**Wat de inkoop omhoog duwt (per stuk):** water Nootica € 2,74 (was € 1,90 schatting Viking Life; Max heeft 24 stuks: + € 20), noodrantsoen Gearpoint € 5,95 (was € 5,14), nooddeken 123inkt € 1,91 (was € 0,85), blusdeken ANWB Mexxo € 18,14 (was Chinese € 1,89; alleen Max: + € 16), waxinelichtjes 100 in plaats van 10 (eigenaar, + € 2,08 per pakket; Action 100 st. € 2,31), EHBO Action € 3,30 (was Hidalgo € 2,05), tabletten Shotline24 € 1,65 (was € 1,24). Lantaarn Gamma is € 0,67 goedkoper dan Decathlon. Grotere zakken waxinelichtjes bij een NL-groothandel mogen binnen de € 300-regel, maar zijn niet gevonden.

**Let op:** de bronnen van water, tabletten, gasstel, blusdeken en waterketel hebben een geschatte levertijd (niet gezien); water tegen € 2,74 inkoop tegenover € 2,71 verkoop excl. is verliesgevend per stuk. Brutomarges liggen ver onder de 25-30% die je wilde; de vorige 25% kwam mede door Chinese blusdeken en goedkoop water. Verzending, fulfilment en Variant B (zakelijke voedselprijzen) zijn niet herberekend.

Losse prijzen die zijn aangepast:

| Product | Prijs | Opmerking |
|---|---|---|
| Jerrycan 10 L | € 12,95 (was € 16,95) | Goedkopere bron: Gamma € 7,02 excl. |
| Mobiel gasstel | € 54,95 (was € 69,95) | Dichter bij de markt; marge maar ±9% tot er een goedkopere gekeurde bron is (zie offerte-aanvragen/gasstel-jerrycan.md) |
| Slaapzak | € 69,95 | Inkoop is gestegen naar ±€ 49,58; marge ±14% |
| Overige | zie de vorige versie | water € 2,95, maaltijd € 16,95, lantaarn € 14,95, fluitketel € 20,95, documentenmap € 8,95 |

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

### Producten onder of rond inkoop (catalogusprijs excl. btw tegenover inkoop) - bijgewerkt 30-11-2026

Aanbevolen prijs = inkoop / 0,70 (30% marge) plus btw, afgerond op x,95. "Marktprijs" is wat de klant elders ongeveer betaalt (prijzen uit zoekresultaten, niet allemaal op de pagina gezien).

| Product | Verkoop nu excl. btw | Inkoop nu (bron) | Oude inkoop | Marktprijs incl. | Aanbevolen verkoopprijs incl. (30%) | Opmerking |
|---|---|---|---|---|---|---|
| Mobiel gasstel in koffer | € 57,81 (€ 69,95) | € 41,28 (ANWB Rothenberger, ongewijzigd) | € 41,28 | € 25-50 | **€ 71,95** (boven markt). Bij Skandika (€ 33,02): € 57,95. Bij Alibaba (± € 19,50): € 33,95 | Geen betrouwbare bron ≤ € 15 gevonden. Lidl Crivit € 19,99 (was € 14,99 in actie) is tijdelijk en DE-only. Doel pas haalbaar met EN 521-rapport + sample, zie offerte-aanvraag |
| Jerrycan 10 L | € 14,01 (€ 16,95) | € 7,02 (Gamma, snippet) | € 9,88 (Decathlon) | € 8,49-18,50 | **€ 12,95**. Met Chinese waterzak (± € 2,03): € 3,95, marktconform dan € 7,95-8,95 | Doel ≤ € 4 alleen met Jinbang (sample + voedselcontact-rapport nodig, MOQ 100 of 200 onduidelijk) |
| Slaapzak 0 °C | € 57,81 (€ 69,95) | € 49,58 (Decathlon Arpenaz 0°, € 59,99 incl. snippet) | € 41,31 (schatting) | ± € 60 | **€ 85,95** (ver boven markt). Op marktprijs € 59,99 is de marge 0% | Inkoop is hoger dan eerder geschat. Geen goedkopere 0 °C-bron gevonden |
| Fluitketel 1,5 L | € 17,31 (€ 20,95) | € 12,39 (Kruidvat, schatting) | € 12,39 | ± € 15-20 | **€ 21,95** | Niets goedkopers gevonden |
| Maaltijd gevriesdroogd | € 15,55 (€ 16,95) | € 10,55 (Urban Survival, winkelprijs) | € 10,55 | € 7-12 | **€ 16,95** (nu). Met Forclaz chili (€ 6,41 excl.): € 10,95 | Forclaz: THT niet vermeld, kleinere portie. Eerst checken |
| LED-lantaarn | € 12,36 (€ 14,95) | € 8,63 (Decathlon + AA) | € 8,63 | € 9-10 | **€ 14,95** | Gamma Penta € 9,19 incl. is € 0,66 goedkoper |
| Powerstation 300 Wh | - | - | - | - | vervallen (eigenaar, 30-11) | Opties blijven in sourcing.ts met chosen: false |
| Zonnepaneel 60 W | - | - | - | - | vervallen (eigenaar, 30-11) | idem |
| Documentenmap | € 7,40 (€ 8,95) | € 4,88 | € 4,88 | - | niet onderzocht | |

**Conclusie:** alleen de jerrycan (Gamma) is nu aantoonbaar goedkoper (-€ 2,86 per stuk). De doelen voor gasstel (≤ € 15) en jerrycan (≤ € 4) vragen een Chinese bron met sample en testrapport; dat is nog niet gedaan. Waarschuwing: de aanbevolen prijzen voor gasstel en slaapzak liggen ver boven de markt, dus kies bij deze producten eventueel voor een lagere marge tot de inkoop verbetert.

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
