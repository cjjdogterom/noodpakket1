# Inventaris productbeelden (stand 1 december 2026)

## Wat moet de eigenaar doen?
1. Vervang eerst de beelden met prioriteit 1 hieronder (te klein, illustratie of niet vierkant). Dat zijn er 5: reddingsdekens, jerrycan, lantaarn, gasstel, lucifers.
2. Doe dat zodra de spullen binnen zijn. Volg `handleiding-telefoon.md`.
3. Let op: de site kiest bestanden in de volgorde **png, jpg, jpeg, webp, svg** (zie `web/src/components/product/visuals.ts`). Een oude `.png` wint dus van een nieuwe `.jpg`. Haal het oude bestand weg (verplaats het naar een map buiten `web/public/products/`) of lever je nieuwe foto ook als `.png` aan.
4. Na het vervangen is een nieuwe build nodig.

## Hoe de site de beelden toont
- Vierkante tegel (1:1), `object-contain`, met `mix-blend-multiply` voor foto's. Een **witte achtergrond** verdwijnt dus in de lichte tegelkleur. Een grijze of gekleurde achtergrond blijft zichtbaar als vlek.
- Hero: 4:3, `object-contain`, bestand `web/public/hero/pakket.png` (nu `pakket.svg`, een illustratie).
- Niet-vierkante beelden worden verkleind met lege randen. Dat ziet er klein uit.

## De 14 onderdelen van het pakket
Afmetingen gemeten met `sips`. Kwaliteit bekeken op een contactblad van de bestanden.

| # | Product-id | Bestand nu | Pixels | Oordeel | Wat moet beter | Prioriteit |
|---|---|---|---|---|---|---|
| 1 | jerrycan-10l | jerrycan-10l.jpg | 200 x 200 | Te klein, wordt wazig op scherm en op retina. Bron: Gamma. | Eigen foto, gevuld met water en met kraantje zichtbaar. Minimaal 1200 x 1200. | 1 |
| 2 | led-lantaarn | led-lantaarn.jpg | 473 x 1500 | Heel smal en hoog, lantaarn wordt klein in de vierkante tegel. Bron: Amazon (VARTA). | Vierkant bijsnijden of opnieuw fotograferen, lantaarn aan en uitgeklapt. | 1 |
| 3 | hoofdlamp-led | hoofdlamp-led.png | 1000 x 1000 | Goed: scherp, vierkant, wit. Bron: Action. Controleer of het model gelijk is aan wat je ontvangt. | Eigen foto, optioneel met lamp aan. | 3 |
| 4 | zaklamp-led | zaklamp-led.webp | 1080 x 1080 | Goed: scherp, vierkant. Zaklamp loopt diagonaal, vult de tegel goed. Bron: Action. | Eigen foto, optioneel met lichtbundel. | 3 |
| 5 | kaarsen-aansteker | kaarsen-aansteker.png | 1000 x 1000 | Redelijk: toont veel losse waxinelichtjes zonder verpakking. Geen foto van wat je echt krijgt. Bron: Action. | Eigen foto van de verpakking en een paar brandende kaarsjes. | 2 |
| 6 | aanstekers | aanstekers.webp | 1080 x 1080 | Redelijk: toont 1 aansteker, het pakket heeft er 5. Bron: Action. | Eigen foto van alle 5 naast elkaar. | 2 |
| 7 | lucifers | lucifers.webp | 800 x 632 | Zwak: niet vierkant, 1 doosje terwijl het er 4 zijn. Bron: Albert Heijn. | Eigen foto van de 4 doosjes (waaier of stapel). | 1 |
| 8 | noodradio-slinger | noodradio-slinger.png | 1000 x 1000 | Goed: scherp, toont het toestel met antenne en usb-kabel. Bron: Action. | Eigen foto, eventueel met de slinger uitgeklapt. | 3 |
| 9 | powerbank-10000 | powerbank-10000.png | 1000 x 1000 | Redelijk: scherp, maar het is een Philips-model. Controleer of dat klopt met wat je levert. Bron: Action. | Eigen foto met usb-kabel erbij. | 2 |
| 10 | batterijen-set | batterijen-set.png | 1000 x 1000 | Redelijk: toont alleen 20x AA. Het pakket heeft ook 20x AAA. Bron: Action. | Eigen foto met beide verpakkingen. | 2 |
| 11 | nooddeken | nooddeken.svg | vector | Illustratie, geen foto. Er is geen fotobron gevonden. | Eigen foto: 3 reddingsdekens, 1 uitgevouwen en 2 in verpakking. | 1 |
| 12 | fleece-deken | fleece-deken.png | 1000 x 1000 | Goed: bordeauxrode deken, netjes gevouwen. Controleer kleur en maat (pakket heeft er 2). Bron: Action. | Eigen foto van 2 dekens op elkaar. | 3 |
| 13 | kooktoestel-cartouche | kooktoestel-cartouche.jpg | 550 x 366 | Zwak: laag in resolutie, liggend formaat, lichtgrijze achtergrond met rand. Bron: bol.com. | Eigen foto, koffer open met brandend gasstel, en dicht. | 1 |
| 14 | gascassettes-3 | gascassettes-3.png | 1000 x 1000 | Redelijk: toont 1 bus, het pakket heeft er 3. Bron: Action. | Eigen foto van 3 bussen naast elkaar. | 2 |

## Overige beelden (alleen extra's in de configurator, niet in het pakket)
| Product-id | Bestand nu | Opmerking |
|---|---|---|
| water-pakje-500 | .jpg 265 x 265 | Te klein. |
| noodrantsoen-3600 | .jpg 446 x 297 | Klein en liggend. |
| waterzuivering-tabletten, brandblusdeken, slaapzak, noodtoilet-zakken, maaltijd-gevriesdroogd, co-melder | alleen .svg | Illustraties. |
| powerbank-solar-20000, handwarmers, thermosfles, ehbo-compact, multitool-ducttape | .png 1000 x 1000 | Action-foto's, goed bruikbaar tot er eigen foto's zijn. |
| waterketel, hygiene-set, documentenmap, tas-noodpakket | geen bestand | Geen beeld. Alleen fotograferen als ze in de shop komen. |
| hero (`web/public/hero/pakket.svg`) | illustratie | Zie `hero-schets.md`. |

## Eerst vervangen (volgorde)
1. **Hero** (pakket als geheel): de eerste indruk van de site. Nu een illustratie.
2. **nooddeken** (reddingsdekens): enige onderdeel zonder foto.
3. **jerrycan-10l**: 200 px, het slechtste beeld.
4. **kooktoestel-cartouche**: het duurste onderdeel, nu klein en liggend.
5. **led-lantaarn**: te smal, wordt piepklein getoond.
6. **lucifers**: niet vierkant, toont 1 van 4 doosjes.
7. Daarna prioriteit 2: aanstekers (5), gascassettes (3), batterijen (AA + AAA), kaarsen, powerbank.
8. Als laatste prioriteit 3: hoofdlamp, zaklamp, radio, fleece (Action-foto's zijn goed genoeg).

Juridisch: de huidige foto's zijn van leveranciers. De eigenaar heeft dat risico op 30-11-2026 geaccepteerd (`docs/foto-bronnen.md`). Eigen foto's halen dat risico weg.
