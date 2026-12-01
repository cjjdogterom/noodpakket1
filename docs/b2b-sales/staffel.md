# Staffelkorting voor zakelijke bestellingen

## Wat moet de eigenaar doen?
1. Kies of je dit staffelvoorstel overneemt (5 / 10 / 25 / 50 pakketten: 5%, 8%, 11%, 14% korting op de prijs excl. btw).
2. Controleer de inkoopprijzen: ze komen uit zoekresultaten en snippets, niet uit offertes (zie "Risico's"). Bij echte prijzen rekent u de tabel opnieuw na.
3. Vraag een vervoerder (bijvoorbeeld PostNL, DHL of een pallet-vervoerder) om een tarief voor 25+ pakketten naar één adres. Zonder dat tarief is de verzending bij 25 en 50 pakketten niet te beloven.
4. Bepaal of u accepteert dat de marge na verzending dun is bij grote orders (zie "Na verzending en fulfilment").

## Uitgangspunten
- Verkoopprijs: **€ 129,95 incl. 21% btw** = **€ 107,40 excl. btw** (129,95 / 1,21). Bron: `web/src/data/package.json` (basePriceCents 12995).
- Inkoop per pakket, excl. btw: **€ 72,93**. Bron: de gekozen bronnen (`chosen: true`) in `web/src/data/admin/sourcing.ts`, stand 30 november 2026. Het pakket is 1 persoon, 14 onderdelen.
- Marge in dit document = (verkoopprijs excl. btw - inkoop) / verkoopprijs excl. btw. Dat is brutomarge, vóór verzending, fulfilment, betaalkosten en marketing.
- Eis: **minimaal 20% brutomarge**. De ondergrens is dus 72,93 / 0,80 = **€ 91,16 excl. btw** (€ 110,31 incl. btw).
- Zakelijke klanten krijgen prijzen excl. btw. VvE's en andere partijen die geen btw terugkrijgen krijgen de prijs incl. btw erbij.

## Inkoop per pakket (excl. btw)
| Onderdeel | Aantal | Leverancier (gekozen) | Per pakket |
|---|---|---|---|
| Opvouwbare jerrycan 10 L | 1 | Gamma | 7,02 |
| VARTA LED-lantaarn | 1 | Amazon NL | 7,84 |
| LED-hoofdlamp | 1 | Action | 2,44 |
| LED-zaklamp 350 lm | 1 | Action | 2,44 |
| Waxinelichtjes | 100 | Action | 2,31 |
| Gasaanstekers | 5 | Action | 3,40 |
| Lucifers 4 x 60 | 1 | Albert Heijn | 1,40 |
| Noodradio 4-in-1 | 1 | Action | 8,22 |
| Powerbank 10.000 mAh | 1 | Action | 8,22 |
| Batterijen 20x AA + 20x AAA | 1 set | Action | 4,94 |
| Reddingsdekens | 3 | 123inkt | 5,74 |
| Fleecedeken | 2 | Action | 2,96 |
| Mobiel gasstel in koffer | 1 | bol.com (verkoper Lava) | 12,31 |
| Butaan-gascassettes | 3 | Action | 3,69 |
| **Totaal** | | | **72,93** |

## Voorstel
| Aantal pakketten | Korting | Prijs per pakket excl. btw | Prijs per pakket incl. btw | Inkoop | Brutomarge per pakket | Brutomarge % | Totaal excl. btw | Brutomarge totaal |
|---|---|---|---|---|---|---|---|---|
| 1-4 (winkelprijs) | 0% | 107,40 | 129,95 | 72,93 | 34,47 | 32,1% | | |
| 5-9 | 5% | 102,00 | 123,42 | 72,93 | 29,07 | 28,5% | 5 x = 510,00 | 145,35 |
| 10-24 | 8% | 98,75 | 119,49 | 72,93 | 25,82 | 26,1% | 10 x = 987,50 | 258,20 |
| 25-49 | 11% | 95,50 | 115,55 | 72,93 | 22,57 | 23,6% | 25 x = 2.387,50 | 564,25 |
| 50+ | 14% | 92,25 | 111,62 | 72,93 | 19,32 | 20,9% | 50 x = 4.612,50 | 966,00 |

Prijzen zijn afgerond op hele of halve euro's excl. btw. Alle staffels liggen boven de ondergrens van € 91,16. De werkelijke korting is 5,0%, 8,1%, 11,1% en 14,1%.

Rekenvoorbeeld 25 pakketten: 25 x € 95,50 = € 2.387,50 excl. btw; btw 21% = € 501,38; totaal € 2.888,88. Inkoop 25 x 72,93 = € 1.823,25. Brutowinst € 564,25 = 23,6%.

Voorstel voor de voorwaarden:
- 5 en 10 pakketten: levering naar één adres in NL of BE, verzending inbegrepen (zoals in de webshop).
- 25 en 50 pakketten: levering naar één adres; transport op offerte (pallet of meerdere dozen), want gratis verzending is bij die aantallen niet verstandig zonder vervoerderstarief.
- Geen combinatie met kortingscodes uit de webshop (zoals BAARSJES10).
- Meer dan 50 pakketten: maatwerk; ga niet onder € 91,16 excl. btw per pakket zonder nieuwe berekening.

## Na verzending en fulfilment (let op)
In `docs/prijzen-en-marges.md` staat een eigen aanname van € 12,50 verzending (pakket tot 15 kg) en € 4,50 fulfilment per pakket. Dit zijn aannames, geen offertes. Het gewicht van dit pakket (14 onderdelen, waaronder 3 gascassettes, dekens, gasstel en 10 L jerrycan) is niet gemeten.

| Aantal | Marge na fulfilment (4,50) | Marge na fulfilment en verzending (12,50) |
|---|---|---|
| 1 (winkelprijs) | 29,97 | 17,47 |
| 5 | 24,57 | 12,07 |
| 10 | 21,32 | 8,82 |
| 25 | 18,07 | 5,57 |
| 50 | 14,82 | 2,32 |

Bij 50 pakketten blijft er € 2,32 per pakket over als u de verzending zelf betaalt en niet goedkoper kunt vervoeren. Daarom: bij 25+ rekent u transport apart door of vraagt u eerst een tarief.

## Risico's en open punten
- **Inkoopprijzen zijn niet gecontroleerd met offertes.** Veel regels zijn "snippet" of "schatting" (waaronder fleecedeken, gasstel en de gascassettes). Controleer vóór een eerste offerte de actuele prijs.
- **Winkelleveranciers op volume.** Action, Gamma en Albert Heijn zijn winkels, geen groothandel. Bij 25 of 50 pakketten (bijv. 50 noodradio's en 50 powerbanks) kan de voorraad of het aantal per klant beperkt zijn. Dit moet u per order nagaan. Het kan ook de levertijd van 5 werkdagen raken.
- **Gascassettes.** In `sourcing.ts` staat dat de passing van de Action-cassette op het Lava-gasstel nog niet is bevestigd (eerst testen). Verzending van gasbussen valt in `docs/prijzen-en-marges.md` onder regels voor gevaarlijke stoffen: vraag de vervoerder naar de voorwaarden.
- **Gasstel zonder EN 521-bevestiging.** Zie de notitie in `sourcing.ts`; voor zakelijke klanten (kinderopvang, school) is een CE/EN-onderbouwing belangrijk.
- **Leveranciersregels.** De inkoopregels (levertijd tot 4 werkdagen, MOQ-regel met € 300) gelden ook voor grote orders.
- **Betaalkosten** (Mollie of bank) zijn niet meegerekend.
